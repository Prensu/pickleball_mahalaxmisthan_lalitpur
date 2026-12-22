"""Shared dependencies. Add `_: CurrentAdmin` to a route to make it admin-only."""

from typing import Annotated

from fastapi import Cookie, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.core.security import COOKIE_NAME, read_token
from app.db import get_session
from app.modules.auth.models import Admin

Session = Annotated[AsyncSession, Depends(get_session)]


async def get_current_admin(
    session: Session, token: Annotated[str | None, Cookie(alias=COOKIE_NAME)] = None
) -> Admin:
    admin_id = read_token(token) if token else None
    admin = await session.get(Admin, admin_id) if admin_id else None
    if admin is None:
        raise AppError(401, "Please sign in.")
    return admin


CurrentAdmin = Annotated[Admin, Depends(get_current_admin)]
