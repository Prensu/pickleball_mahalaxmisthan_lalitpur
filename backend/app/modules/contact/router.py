from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Query, Request
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert

from app.core.deps import CurrentAdmin, Session
from app.core.errors import AppError
from app.core.rate_limit import FORM_LIMIT, limiter
from app.core.responses import Envelope, PageMeta
from app.modules.contact.models import ContactMessage, Subscriber
from app.modules.contact.schemas import ContactIn, ContactOut, DoneIn, SubscriberIn, SubscriberOut
from app.services.email import notify_club

router = APIRouter(tags=["contact"])

Limit = Annotated[int, Query(ge=1, le=100)]
Offset = Annotated[int, Query(ge=0)]


@router.post("/contact", status_code=201)
@limiter.limit(FORM_LIMIT)
async def send_message(
    request: Request, body: ContactIn, session: Session, tasks: BackgroundTasks
) -> Envelope[None]:
    body.reject_bots()
    session.add(ContactMessage(**body.model_dump(exclude={"website"})))
    await session.commit()
    text = f"{body.name}, {body.phone}\n\n{body.message}"
    tasks.add_task(notify_club, f"New {body.topic} message", text)
    return Envelope(data=None, message="Message sent")


@router.get("/contact")
async def list_messages(
    session: Session, _: CurrentAdmin, limit: Limit = 25, offset: Offset = 0
) -> Envelope[list[ContactOut]]:
    total = await session.scalar(select(func.count()).select_from(ContactMessage))
    # Messages that still need a reply come first, then newest first.
    rows = await session.scalars(
        select(ContactMessage)
        .order_by(ContactMessage.is_done, ContactMessage.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    return Envelope(
        data=[ContactOut.model_validate(row) for row in rows],
        meta=PageMeta(total=total or 0, limit=limit, offset=offset),
    )


@router.patch("/contact/{message_id}")
async def mark_message(
    message_id: int, body: DoneIn, session: Session, _: CurrentAdmin
) -> Envelope[ContactOut]:
    message = await session.get(ContactMessage, message_id)
    if message is None:
        raise AppError(404, "Message not found.")
    message.is_done = body.is_done
    await session.commit()
    return Envelope(data=ContactOut.model_validate(message), message="Message updated")


@router.post("/subscribers", status_code=201)
@limiter.limit(FORM_LIMIT)
async def subscribe(request: Request, body: SubscriberIn, session: Session) -> Envelope[None]:
    body.reject_bots()
    # Signing up twice is fine. The reply is the same, so it never reveals who is subscribed.
    await session.execute(
        insert(Subscriber).values(email=body.email.lower()).on_conflict_do_nothing()
    )
    await session.commit()
    return Envelope(data=None, message="Subscribed")


@router.get("/subscribers")
async def list_subscribers(
    session: Session, _: CurrentAdmin, limit: Limit = 100, offset: Offset = 0
) -> Envelope[list[SubscriberOut]]:
    total = await session.scalar(select(func.count()).select_from(Subscriber))
    rows = await session.scalars(
        select(Subscriber).order_by(Subscriber.id.desc()).limit(limit).offset(offset)
    )
    return Envelope(
        data=[SubscriberOut.model_validate(row) for row in rows],
        meta=PageMeta(total=total or 0, limit=limit, offset=offset),
    )
