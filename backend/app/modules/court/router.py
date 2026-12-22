from fastapi import APIRouter
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.deps import CurrentAdmin, Session
from app.core.errors import AppError
from app.core.responses import Envelope
from app.modules.court.models import Court
from app.modules.court.schemas import CourtIn, CourtOut

router = APIRouter(prefix="/courts", tags=["courts"])


@router.get("")
async def list_courts(session: Session) -> Envelope[list[CourtOut]]:
    """Courts that visitors can book."""
    courts = await session.scalars(
        select(Court).where(Court.is_active).order_by(Court.sort_order, Court.id)
    )
    return Envelope(data=[CourtOut.model_validate(court) for court in courts])


@router.get("/all")
async def list_all_courts(session: Session, _: CurrentAdmin) -> Envelope[list[CourtOut]]:
    """All courts, including closed ones."""
    courts = await session.scalars(select(Court).order_by(Court.sort_order, Court.id))
    return Envelope(data=[CourtOut.model_validate(court) for court in courts])


async def save(session: Session, court: Court) -> Envelope[CourtOut]:
    try:
        await session.commit()
    except IntegrityError as error:
        message = "Another court already uses this link name."
        raise AppError(409, message, {"slug": message}) from error
    return Envelope(data=CourtOut.model_validate(court), message="Court saved")


@router.post("", status_code=201)
async def create_court(body: CourtIn, session: Session, _: CurrentAdmin) -> Envelope[CourtOut]:
    court = Court(**body.model_dump())
    session.add(court)
    return await save(session, court)


# There is no delete: old bookings still point at their court. Close it with is_active=false.
@router.put("/{court_id}")
async def update_court(
    court_id: int, body: CourtIn, session: Session, _: CurrentAdmin
) -> Envelope[CourtOut]:
    court = await session.get(Court, court_id)
    if court is None:
        raise AppError(404, "Court not found.")
    for field, value in body.model_dump().items():
        setattr(court, field, value)
    return await save(session, court)
