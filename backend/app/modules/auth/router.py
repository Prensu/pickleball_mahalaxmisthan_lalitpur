from fastapi import APIRouter, Request, Response
from sqlalchemy import select
from starlette.concurrency import run_in_threadpool

from app.core.config import config
from app.core.deps import CurrentAdmin, Session
from app.core.errors import AppError
from app.core.rate_limit import LOGIN_LIMIT, limiter
from app.core.responses import Envelope
from app.core.security import COOKIE_NAME, DUMMY_HASH, SESSION_LENGTH, create_token, password_hash
from app.modules.auth.models import Admin
from app.modules.auth.schemas import AdminOut, LoginIn

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
@limiter.limit(LOGIN_LIMIT)
async def login(
    request: Request, response: Response, body: LoginIn, session: Session
) -> Envelope[AdminOut]:
    admin = await session.scalar(select(Admin).where(Admin.email == body.email.strip().lower()))
    stored_hash = admin.password_hash if admin else DUMMY_HASH
    # Hashing is slow on purpose, so run it off the main loop to keep other requests moving.
    is_valid = await run_in_threadpool(password_hash.verify, body.password, stored_hash)
    if admin is None or not is_valid:
        raise AppError(401, "Email or password is incorrect.")

    response.set_cookie(
        COOKIE_NAME,
        create_token(admin.id),
        max_age=int(SESSION_LENGTH.total_seconds()),
        httponly=True,  # JavaScript cannot read it
        secure=config.is_production,  # HTTPS only in production
        samesite="strict",  # other websites cannot send it
    )
    return Envelope(data=AdminOut.model_validate(admin), message="Signed in")


@router.post("/logout")
async def logout(response: Response) -> Envelope[None]:
    response.delete_cookie(COOKIE_NAME)
    return Envelope(data=None, message="Signed out")


@router.get("/me")
async def me(admin: CurrentAdmin) -> Envelope[AdminOut]:
    return Envelope(data=AdminOut.model_validate(admin))
