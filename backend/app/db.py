"""Database connection. Tables are created by Alembic migrations, never from here."""

from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import config

engine = create_async_engine(
    config.database_url,
    pool_pre_ping=True,  # hosted databases close idle connections
    connect_args={"prepare_threshold": None},  # works with Neon and Supabase connection poolers
)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_session() -> AsyncIterator[AsyncSession]:
    """Give each request its own session, closed when the request ends."""
    async with SessionLocal() as session:
        yield session
