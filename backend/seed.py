"""Add the starting data. Safe to run again: it never overwrites what the club has edited.

uv run python seed.py                    first setup
uv run python seed.py --reset-password   set the admin password to ADMIN_PASSWORD
"""

import asyncio
import sys
from datetime import time

from sqlalchemy import select

from app.core.config import config
from app.core.security import password_hash
from app.db import SessionLocal, engine
from app.modules.auth.models import Admin
from app.modules.court.models import Court
from app.modules.settings.models import ClubSettings

COURTS = [
    {
        "slug": "garden",
        "theme": "garden",
        "name": "The Garden Court",
        "description": "Ease into your morning with a gentle rally. Our pick for first games and "
        "finding your rhythm.",
    },
    {
        "slug": "center",
        "theme": "center",
        "name": "Center Court",
        "description": "Bring your regular four and settle in for a doubles match in the heart of "
        "the club.",
    },
    {
        "slug": "terrace",
        "theme": "terrace",
        "name": "The Terrace Court",
        "description": "Round off the day with a few friends and one last game before heading "
        "home.",
    },
]


async def seed(reset_password: bool) -> None:
    async with SessionLocal() as session:
        if await session.get(ClubSettings, 1) is None:
            session.add(
                ClubSettings(
                    id=1,
                    price_per_hour=1300,
                    open_time=time(6),
                    close_time=time(22),
                    slot_minutes=60,
                    max_days_ahead=30,
                )
            )
            print("Settings: added")

        # Only for an empty database, so courts the club renamed do not come back.
        if await session.scalar(select(Court.id).limit(1)) is None:
            session.add_all(Court(**court, sort_order=i) for i, court in enumerate(COURTS, 1))
            print(f"Courts: added {len(COURTS)}")

        email = config.admin_email.strip().lower()
        admin = await session.scalar(select(Admin).where(Admin.email == email))
        if admin is None or reset_password:
            if not email or len(config.admin_password) < 10:
                sys.exit("Set ADMIN_EMAIL and an ADMIN_PASSWORD of 10 or more characters.")
            new_hash = password_hash.hash(config.admin_password)
            if admin:
                admin.password_hash = new_hash
            else:
                session.add(Admin(email=email, password_hash=new_hash))
            print(f"Admin: {email} is ready")

        await session.commit()
    await engine.dispose()
    print("Seed finished")


if __name__ == "__main__":
    asyncio.run(seed("--reset-password" in sys.argv))
