from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

import pytest

from app.modules.booking.slots import KATHMANDU

TODAY = datetime.now(KATHMANDU).date()
TOMORROW = str(TODAY + timedelta(days=1))


def request_body(**changes):
    return {
        "court_id": 1,
        "date": TOMORROW,
        "start_time": "07:00",
        "customer_name": "Asha Rai",
        "customer_phone": "+977 981-2345678",
        **changes,
    }


def book(client, **changes):
    return client.post("/api/v1/bookings", json=request_body(**changes))


def free_times(client, court_id=1):
    data = client.get("/api/v1/availability", params={"date": TOMORROW}).json()["data"]
    court = next(court for court in data["courts"] if court["court_id"] == court_id)
    return [slot["start"] for slot in court["slots"] if slot["available"]]


def test_booking_takes_the_slot_on_that_court_only(client):
    response = book(client)
    assert response.status_code == 201
    data = response.json()["data"]
    assert data["status"] == "pending"
    assert data["total_npr"] == 1300
    assert "07:00" not in free_times(client, court_id=1)
    assert "07:00" in free_times(client, court_id=2)


def test_longer_booking_takes_every_session_it_covers(client):
    data = book(client, sessions=2).json()["data"]
    assert data["total_npr"] == 2600
    free = free_times(client)
    assert "07:00" not in free and "08:00" not in free and "09:00" in free
    assert book(client, start_time="08:00").status_code == 409


def test_only_one_of_many_simultaneous_requests_wins(client):
    def attempt(number):
        return book(client, customer_phone=f"98100000{number:02}").status_code

    with ThreadPoolExecutor(8) as pool:
        codes = list(pool.map(attempt, range(8)))
    assert sorted(codes) == [201] + [409] * 7


@pytest.mark.parametrize(
    ("changes", "field"),
    [
        ({"customer_phone": "12345"}, "customer_phone"),
        ({"customer_name": " A "}, "customer_name"),
        ({"date": str(TODAY - timedelta(days=1))}, "date"),
        ({"date": str(TODAY + timedelta(days=31))}, "date"),
        ({"start_time": "05:00"}, "start_time"),
        ({"start_time": "07:30"}, "start_time"),
        ({"start_time": "21:00", "sessions": 2}, "start_time"),
        ({"court_id": 99}, "court_id"),
    ],
)
def test_bad_requests_name_the_field(client, changes, field):
    response = book(client, **changes)
    assert response.status_code == 400
    assert field in response.json()["detail"]


def test_hidden_field_stops_bots(client):
    assert book(client, website="https://spam.example").status_code == 400


def test_one_phone_can_hold_three_bookings(client):
    for hour in ("07:00", "08:00", "09:00"):
        assert book(client, start_time=hour).status_code == 201
    response = book(client, start_time="10:00")
    assert response.status_code == 409
    assert "customer_phone" in response.json()["detail"]


def test_customer_can_look_up_and_cancel(client):
    code = book(client).json()["data"]["code"]
    wrong = {"code": code, "phone": "9800000000"}
    right = {"code": code.lower(), "phone": "9812345678"}

    assert client.post("/api/v1/bookings/lookup", json=wrong).status_code == 404
    assert client.post("/api/v1/bookings/cancel", json=wrong).status_code == 404
    assert client.post("/api/v1/bookings/lookup", json=right).json()["data"]["code"] == code
    cancelled = client.post("/api/v1/bookings/cancel", json=right).json()["data"]
    assert cancelled["status"] == "cancelled"
    assert "07:00" in free_times(client)


def test_admin_confirms_and_cannot_reopen_a_retaken_slot(admin):
    book(admin)
    booking = admin.get("/api/v1/bookings", params={"status": "pending"}).json()["data"][0]
    url = f"/api/v1/bookings/{booking['id']}/status"

    assert admin.patch(url, json={"status": "confirmed"}).json()["data"]["status"] == "confirmed"
    assert admin.patch(url, json={"status": "cancelled"}).status_code == 200
    assert book(admin, customer_phone="9811111111").status_code == 201
    assert admin.patch(url, json={"status": "confirmed"}).status_code == 409


def test_admin_adds_a_phone_booking_as_confirmed(admin):
    response = admin.post("/api/v1/bookings/manual", json=request_body())
    assert response.status_code == 201
    assert response.json()["data"]["status"] == "confirmed"


def test_admin_list_searches_and_limits(admin):
    book(admin)
    book(admin, start_time="08:00", customer_name="Bikash", customer_phone="9822222222")
    found = admin.get("/api/v1/bookings", params={"q": "bika"}).json()
    assert [row["customer_name"] for row in found["data"]] == ["Bikash"]
    page = admin.get("/api/v1/bookings", params={"limit": 1, "upcoming": True}).json()
    assert page["meta"] == {"total": 2, "limit": 1, "offset": 0}
    assert admin.get("/api/v1/bookings", params={"limit": 1000}).status_code == 400
