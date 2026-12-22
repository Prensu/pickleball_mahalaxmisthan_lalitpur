"""Slot and price rules. No database needed."""

from datetime import UTC, date, datetime, time

from app.modules.booking.slots import day_slots, overlaps, total_price

DAY = date(2030, 1, 15)


def test_a_full_day_has_sixteen_hourly_sessions():
    slots = day_slots(DAY, time(6), time(22), 60)
    assert len(slots) == 16
    # 06:00 in Kathmandu is 00:15 UTC (the offset is +5:45).
    assert slots[0][0].astimezone(UTC) == datetime(2030, 1, 15, 0, 15, tzinfo=UTC)


def test_a_session_that_would_pass_closing_time_is_left_out():
    slots = day_slots(DAY, time(6), time(9), 120)
    assert [start.hour for start, _ in slots] == [6]


def test_back_to_back_sessions_do_not_overlap():
    first, second, third = day_slots(DAY, time(6), time(9), 60)
    assert not overlaps(first, second)
    assert overlaps((first[0], third[1]), second)


def test_price_follows_the_session_length():
    assert total_price(1300, 60) == 1300
    assert total_price(1300, 90) == 1950
