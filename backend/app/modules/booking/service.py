"""Booking rules that need the database."""

import secrets
from datetime import UTC, date, datetime, time, timedelta

from psycopg.errors import ExclusionViolation
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.modules.booking.models import Booking
from app.modules.booking.schemas import AvailabilityOut, BookingIn, CourtSlots, SlotOut
from app.modules.booking.slots import KATHMANDU, Period, day_slots, overlaps, total_price
from app.modules.court.models import Court
from app.modules.settings.models import ClubSettings, get_settings

ACTIVE = ("pending", "confirmed")  # these hold their slot
MAX_ACTIVE_PER_PHONE = 3
CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"  # no 0/O or 1/I/L, easier to read out loud
SLOT_TAKEN = "Someone just booked this time. Please choose another."


def new_code() -> str:
    return "VP-" + "".join(secrets.choice(CODE_LETTERS) for _ in range(6))


def day_bounds(day: date) -> Period:
    """Midnight to midnight in Kathmandu."""
    start = datetime.combine(day, time.min, tzinfo=KATHMANDU)
    return start, start + timedelta(days=1)


def check_bookable_day(day: date, settings: ClubSettings) -> None:
    today = datetime.now(KATHMANDU).date()
    if day < today:
        raise AppError(400, "Choose today or a later date.", {"date": "This date has passed."})
    if day > today + timedelta(days=settings.max_days_ahead):
        message = f"You can book up to {settings.max_days_ahead} days ahead."
        raise AppError(400, message, {"date": message})


async def save_or_409(session: AsyncSession) -> None:
    """Commit. If the database reports an overlap, tell the visitor the slot is taken."""
    try:
        await session.commit()
    except IntegrityError as error:
        await session.rollback()
        if isinstance(error.orig, ExclusionViolation):
            raise AppError(409, SLOT_TAKEN, {"start_time": SLOT_TAKEN}) from error
        raise


async def get_availability(session: AsyncSession, day: date) -> AvailabilityOut:
    settings = await get_settings(session)
    check_bookable_day(day, settings)

    courts = await session.scalars(
        select(Court).where(Court.is_active).order_by(Court.sort_order, Court.id)
    )
    day_start, day_end = day_bounds(day)
    rows = await session.execute(
        select(Booking.court_id, Booking.start_at, Booking.end_at).where(
            Booking.status.in_(ACTIVE), Booking.start_at < day_end, Booking.end_at > day_start
        )
    )
    taken: dict[int, list[Period]] = {}
    for court_id, start_at, end_at in rows:
        taken.setdefault(court_id, []).append((start_at, end_at))

    slots = day_slots(day, settings.open_time, settings.close_time, settings.slot_minutes)
    now = datetime.now(UTC)

    def is_free(court_id: int, slot: Period) -> bool:
        return slot[0] > now and not any(overlaps(slot, used) for used in taken.get(court_id, []))

    return AvailabilityOut(
        date=day,
        slot_minutes=settings.slot_minutes,
        price_per_hour=settings.price_per_hour,
        courts=[
            CourtSlots(
                court_id=court.id,
                slots=[
                    SlotOut(start=slot[0].strftime("%H:%M"), available=is_free(court.id, slot))
                    for slot in slots
                ],
            )
            for court in courts
        ],
    )


async def create_booking(session: AsyncSession, body: BookingIn, *, by_admin: bool) -> Booking:
    """Save a booking. Visitors' bookings wait for the club; the club's own are confirmed."""
    settings = await get_settings(session)
    check_bookable_day(body.date, settings)

    court = await session.get(Court, body.court_id)
    if court is None or not court.is_active:
        raise AppError(400, "Choose an available court.", {"court_id": "Court not available."})

    # The start must be one of the day's sessions, with enough sessions left before closing.
    slots = day_slots(body.date, settings.open_time, settings.close_time, settings.slot_minutes)
    starts = [start.strftime("%H:%M") for start, _ in slots]
    wanted = body.start_time.strftime("%H:%M")
    first = starts.index(wanted) if wanted in starts else len(starts)
    last = first + body.sessions - 1
    if last >= len(slots):
        message = "Choose a time within opening hours."
        raise AppError(400, message, {"start_time": message})
    start_at, end_at = slots[first][0], slots[last][1]
    if start_at <= datetime.now(UTC):
        message = "This time has already started. Choose a later one."
        raise AppError(400, message, {"start_time": message})

    if not by_admin:
        active = await session.scalar(
            select(func.count())
            .select_from(Booking)
            .where(
                Booking.customer_phone == body.customer_phone,
                Booking.status.in_(ACTIVE),
                Booking.end_at > func.now(),
            )
        )
        if active >= MAX_ACTIVE_PER_PHONE:
            message = f"This number has {active} upcoming bookings. Contact the club to add more."
            raise AppError(409, message, {"customer_phone": message})

    booking = Booking(
        code=new_code(),
        court=court,
        start_at=start_at,
        end_at=end_at,
        customer_name=body.customer_name,
        customer_phone=body.customer_phone,
        note=body.note,
        status="confirmed" if by_admin else "pending",
        total_npr=total_price(settings.price_per_hour, settings.slot_minutes * body.sessions),
    )
    session.add(booking)
    await save_or_409(session)
    return booking


async def find_booking(session: AsyncSession, code: str, phone: str) -> Booking:
    """Customers have no account, so they need both the code and the phone number."""
    booking = await session.scalar(
        select(Booking).where(Booking.code == code.strip().upper(), Booking.customer_phone == phone)
    )
    if booking is None:
        raise AppError(404, "No booking matches this code and phone number.")
    return booking


async def cancel_booking(session: AsyncSession, code: str, phone: str) -> Booking:
    booking = await find_booking(session, code, phone)
    if booking.status == "cancelled":
        return booking
    if booking.start_at <= datetime.now(UTC):
        raise AppError(409, "This session has already started. Please contact the club.")
    booking.status = "cancelled"
    await session.commit()
    return booking
