"""Tests run against a real, separate Postgres database, because it does the overlap check.

Every test starts with fresh data. The database name must end in "_test" to protect real data.
"""

import os

TEST_URL = os.environ.get(
    "TEST_DATABASE_URL", "postgresql://pickleball:pickleball@localhost:5433/pickleball_test"
)
assert TEST_URL.split("?")[0].endswith("_test"), "TEST_DATABASE_URL must end in _test"

# Set before importing the app, because the app reads its settings on import.
os.environ.update(
    DATABASE_URL=TEST_URL,
    ENVIRONMENT="development",
    JWT_SECRET="test-secret-" * 4,
    ADMIN_EMAIL="owner@example.com",
    ADMIN_PASSWORD="correct-horse-battery",
    RESEND_API_KEY="",
)

import psycopg  # noqa: E402
import pytest  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from alembic import command  # noqa: E402
from app.core.rate_limit import limiter  # noqa: E402
from app.main import app  # noqa: E402
from seed import seed  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def tables():
    command.upgrade(Config("alembic.ini"), "head")


@pytest.fixture
def client():
    with psycopg.connect(TEST_URL) as connection:
        connection.execute(
            "TRUNCATE bookings, courts, settings, admins, contact_messages, subscribers "
            "RESTART IDENTITY CASCADE"
        )
    limiter.reset()
    with TestClient(app) as test_client:
        test_client.portal.call(seed, False)
        yield test_client


@pytest.fixture
def admin(client):
    """The same client, signed in."""
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@example.com", "password": "correct-horse-battery"},
    )
    assert response.status_code == 200
    return client
