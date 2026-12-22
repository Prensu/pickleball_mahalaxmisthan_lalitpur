"""Alembic setup: which database to migrate and which models to compare against."""

from sqlalchemy import create_engine

import app.modules.auth.models
import app.modules.booking.models
import app.modules.contact.models
import app.modules.court.models
import app.modules.settings.models  # noqa: F401  (these imports register the tables)
from alembic import context
from app.core.config import config
from app.db import Base

engine = create_engine(config.database_url, connect_args={"prepare_threshold": None})
with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata, compare_type=True)
    with context.begin_transaction():
        context.run_migrations()
