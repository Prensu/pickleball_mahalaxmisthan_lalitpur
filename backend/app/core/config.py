"""The only file that reads environment variables.

If a required value is missing or invalid, the app stops at startup with a clear message.
"""

from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Config(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["development", "production"] = "development"
    database_url: str
    jwt_secret: str = Field(min_length=32)
    trusted_proxy_count: int = Field(default=1, ge=0, le=5)

    # Only seed.py uses these two.
    admin_email: str = ""
    admin_password: str = ""

    # Optional email notifications.
    resend_api_key: str = ""
    email_from: str = ""
    notify_email: str = ""

    @field_validator("database_url")
    @classmethod
    def use_psycopg(cls, url: str) -> str:
        """Hosts give postgres:// or postgresql:// URLs. SQLAlchemy also needs the driver name."""
        for prefix in ("postgres://", "postgresql://"):
            if url.startswith(prefix):
                return "postgresql+psycopg://" + url.removeprefix(prefix)
        return url

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


config = Config()
