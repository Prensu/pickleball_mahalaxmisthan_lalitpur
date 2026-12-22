"""Slot and price rules. Plain functions with no database, so they are easy to test."""

from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

KATHMANDU = ZoneInfo("Asia/Kathmandu")

Period = tuple[datetime, datetime]


def day_slots(day: date, open_time: time, close_time: time, slot_minutes: int) -> list[Period]:
    """Every session of the day as (start, end). Sessions that would pass closing are left out."""
    step = timedelta(minutes=slot_minutes)
    start = datetime.combine(day, open_time, tzinfo=KATHMANDU)
    closing = datetime.combine(day, close_time, tzinfo=KATHMANDU)
    slots = []
    while start + step <= closing:
        slots.append((start, start + step))
        start += step
    return slots


def overlaps(first: Period, second: Period) -> bool:
    """True if two periods share any time. 7-8 and 8-9 touch but do not overlap."""
    return first[0] < second[1] and first[1] > second[0]


def total_price(price_per_hour: int, minutes: int) -> int:
    return round(price_per_hour * minutes / 60)
