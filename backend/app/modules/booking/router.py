from datetime import date
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Query, Request
from sqlalchemy import func, or_, select

from app.core.deps import CurrentAdmin, Session
from app.core.errors import AppError
from app.core.rate_limit import BOOKING_LIMIT, limiter
from app.core.responses import Envelope, PageMeta
from app.modules.booking import service
from app.modules.booking.models import Booking
from app.modules.booking.schemas import (
    AvailabilityOut,
    BookingAdminOut,
    BookingIn,
    BookingLookup,
    BookingOut,
    Status,
    StatusIn,
)
from app.modules.booking.slots import KATHMANDU
from app.services.email import notify_club

router = APIRouter(tags=["bookings"])


def describe(booking: Booking) -> str:
    """The plain-text booking details used in emails."""
    start, end = booking.start_at.astimezone(KATHMANDU), booking.end_at.astimezone(KATHMANDU)
    return "\n".join(
        [
            f"{booking.court_name}, {start:%a %d %b %Y}, {start:%H:%M} to {end:%H:%M}",
            f"{booking.customer_name}, {booking.customer_phone}",
            f"NPR {booking.total_npr:,} | {booking.code}",
            booking.note,
        ]
    ).strip()


# ---------- Public ----------


@router.get("/availability")
async def availability(
    session: Session, day: Annotated[date, Query(alias="date")]
) -> Envelope[AvailabilityOut]:
    return Envelope(data=await service.get_availability(session, day))


@router.post("/bookings", status_code=201)
@limiter.limit(BOOKING_LIMIT)
async def create(
    request: Request, body: BookingIn, session: Session, tasks: BackgroundTasks
) -> Envelope[BookingOut]:
    body.reject_bots()
    booking = await service.create_booking(session, body, by_admin=False)
    # Runs after the response is sent, so the visitor never waits for the email.
    tasks.add_task(notify_club, f"New booking request {booking.code}", describe(booking))
    return Envelope(data=BookingOut.model_validate(booking), message="Request received")


@router.post("/bookings/lookup")
@limiter.limit(BOOKING_LIMIT)
async def lookup(request: Request, body: BookingLookup, session: Session) -> Envelope[BookingOut]:
    booking = await service.find_booking(session, body.code, body.phone)
    return Envelope(data=BookingOut.model_validate(booking))


@router.post("/bookings/cancel")
@limiter.limit(BOOKING_LIMIT)
async def cancel(
    request: Request, body: BookingLookup, session: Session, tasks: BackgroundTasks
) -> Envelope[BookingOut]:
    booking = await service.cancel_booking(session, body.code, body.phone)
    tasks.add_task(notify_club, f"Booking cancelled {booking.code}", describe(booking))
    return Envelope(data=BookingOut.model_validate(booking), message="Booking cancelled")


# ---------- Admin ----------


@router.get("/bookings")
async def list_bookings(
    session: Session,
    _: CurrentAdmin,
    status: Status | None = None,
    upcoming: bool = False,
    q: Annotated[str, Query(max_length=80, description="Name, phone or code")] = "",
    limit: Annotated[int, Query(ge=1, le=100)] = 25,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Envelope[list[BookingAdminOut]]:
    filters = []
    if status:
        filters.append(Booking.status == status)
    if upcoming:
        filters.append(Booking.end_at > func.now())
    if q.strip():
        term = q.strip()
        filters.append(
            or_(
                Booking.customer_name.icontains(term, autoescape=True),
                Booking.customer_phone.contains(term, autoescape=True),
                Booking.code.icontains(term, autoescape=True),
            )
        )
    total = await session.scalar(select(func.count()).select_from(Booking).where(*filters))
    # Upcoming: soonest first. History: newest first.
    order = Booking.start_at.asc() if upcoming else Booking.start_at.desc()
    rows = await session.scalars(
        select(Booking).where(*filters).order_by(order, Booking.id).limit(limit).offset(offset)
    )
    return Envelope(
        data=[BookingAdminOut.model_validate(row) for row in rows],
        meta=PageMeta(total=total or 0, limit=limit, offset=offset),
    )


@router.post("/bookings/manual", status_code=201)
async def create_manual(
    body: BookingIn, session: Session, _: CurrentAdmin
) -> Envelope[BookingAdminOut]:
    """For phone calls and walk-ins. Confirmed straight away."""
    booking = await service.create_booking(session, body, by_admin=True)
    # Reload to get created_at, which the database fills in.
    await session.refresh(booking)
    return Envelope(data=BookingAdminOut.model_validate(booking), message="Booking added")


@router.patch("/bookings/{booking_id}/status")
async def change_status(
    booking_id: int, body: StatusIn, session: Session, _: CurrentAdmin
) -> Envelope[BookingAdminOut]:
    booking = await session.get(Booking, booking_id)
    if booking is None:
        raise AppError(404, "Booking not found.")
    booking.status = body.status
    # Reopening a cancelled booking can clash with a newer one, so this may return 409.
    await service.save_or_409(session)
    return Envelope(data=BookingAdminOut.model_validate(booking), message=f"Booking {body.status}")
