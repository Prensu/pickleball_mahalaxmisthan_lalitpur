import pytest

from app.core.rate_limit import visitor_ip


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/auth/me"),
        ("GET", "/bookings"),
        ("POST", "/bookings/manual"),
        ("PATCH", "/bookings/1/status"),
        ("GET", "/courts/all"),
        ("POST", "/courts"),
        ("PUT", "/courts/1"),
        ("PUT", "/settings"),
        ("GET", "/contact"),
        ("PATCH", "/contact/1"),
        ("GET", "/subscribers"),
    ],
)
def test_admin_routes_need_a_login(client, method, path):
    assert client.request(method, "/api/v1" + path, json={}).status_code == 401


def test_login_uses_a_safe_cookie_and_logout_clears_it(client):
    login = {"email": "OWNER@example.com", "password": "correct-horse-battery"}
    cookie = client.post("/api/v1/auth/login", json=login).headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=strict" in cookie
    assert client.get("/api/v1/auth/me").json()["data"]["email"] == "owner@example.com"
    client.post("/api/v1/auth/logout")
    assert client.get("/api/v1/auth/me").status_code == 401


def test_a_changed_token_is_refused(admin):
    admin.cookies.set("admin_session", admin.cookies["admin_session"][:-3] + "abc")
    assert admin.get("/api/v1/auth/me").status_code == 401


def test_wrong_passwords_are_rate_limited(client):
    body = {"email": "owner@example.com", "password": "wrong"}
    codes = [client.post("/api/v1/auth/login", json=body).status_code for _ in range(11)]
    assert codes == [401] * 10 + [429]


def test_visitors_cannot_fake_their_ip():
    class FakeRequest:
        client = None
        headers = {"x-forwarded-for": "6.6.6.6, 1.2.3.4"}

    assert visitor_ip(FakeRequest()) == "1.2.3.4"


def test_settings_change_price_and_hours(admin):
    settings = admin.get("/api/v1/settings").json()["data"]
    assert settings["open_time"] == "06:00"
    changed = {**settings, "price_per_hour": 1500, "announcement": "Closed on Saturday"}
    assert admin.put("/api/v1/settings", json=changed).status_code == 200
    assert admin.get("/api/v1/settings").json()["data"] == changed
    bad = {**settings, "close_time": "05:00"}
    assert admin.put("/api/v1/settings", json=bad).status_code == 400


def test_a_closed_court_disappears_from_the_site(admin):
    court = admin.get("/api/v1/courts").json()["data"][0]
    response = admin.put(f"/api/v1/courts/{court['id']}", json={**court, "is_active": False})
    assert response.status_code == 200
    assert len(admin.get("/api/v1/courts").json()["data"]) == 2
    assert len(admin.get("/api/v1/courts/all").json()["data"]) == 3


def test_court_link_names_are_unique(admin):
    court = admin.get("/api/v1/courts").json()["data"][0]
    assert admin.post("/api/v1/courts", json=court).status_code == 409


def test_messages_and_newsletter(admin):
    message = {
        "topic": "membership",
        "name": "Asha",
        "phone": "9812345678",
        "message": "Weekly play for four?",
    }
    assert admin.post("/api/v1/contact", json=message).status_code == 201
    saved = admin.get("/api/v1/contact").json()["data"][0]
    assert saved["topic"] == "membership"
    done = admin.patch(f"/api/v1/contact/{saved['id']}", json={"is_done": True})
    assert done.json()["data"]["is_done"] is True

    for _ in range(2):  # signing up twice is fine
        response = admin.post("/api/v1/subscribers", json={"email": "Asha@example.com"})
        assert response.status_code == 201
    assert admin.get("/api/v1/subscribers").json()["meta"]["total"] == 1


def test_health_and_unknown_pages(client):
    assert client.get("/health").json() == {"status": "ok", "database": "up"}
    assert client.get("/nope").json() == {"code": 404, "message": "Not Found", "detail": None}
