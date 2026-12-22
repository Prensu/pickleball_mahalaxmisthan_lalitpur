from datetime import time

from sqlalchemy import String
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class ClubSettings(Base):
    """One row (id = 1) that the owner edits in the admin."""

    __tablename__ = "settings"

    id: Mapped[int] = mapped_column(primary_key=True)
    price_per_hour: Mapped[int]
    open_time: Mapped[time]
    close_time: Mapped[time]
    slot_minutes: Mapped[int]
    max_days_ahead: Mapped[int]
    announcement: Mapped[str] = mapped_column(String(200), default="")


async def get_settings(session: AsyncSession) -> ClubSettings:
    settings = await session.get(ClubSettings, 1)
    if settings is None:
        raise RuntimeError("Settings are missing. Run: make seed")
    return settings
