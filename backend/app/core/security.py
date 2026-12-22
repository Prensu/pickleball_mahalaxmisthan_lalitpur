"""Password hashing and the signed login token."""

from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash

from app.core.config import config

COOKIE_NAME = "admin_session"
SESSION_LENGTH = timedelta(hours=12)

password_hash = PasswordHash.recommended()
# Checked when the email is unknown, so both failures take the same time.
DUMMY_HASH = password_hash.hash("not-a-real-password")


def create_token(admin_id: int) -> str:
    expires = datetime.now(UTC) + SESSION_LENGTH
    return jwt.encode({"sub": str(admin_id), "exp": expires}, config.jwt_secret, algorithm="HS256")


def read_token(token: str) -> int | None:
    """Return the admin id, or None if the token is missing, changed or expired."""
    try:
        payload = jwt.decode(
            token, config.jwt_secret, algorithms=["HS256"], options={"require": ["sub", "exp"]}
        )
        return int(payload["sub"])
    except (jwt.InvalidTokenError, ValueError):
        return None
