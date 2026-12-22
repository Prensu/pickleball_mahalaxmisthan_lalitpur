"""Optional email to the club. A failed email is logged and never breaks a booking."""

import logging

import httpx

from app.core.config import config

logger = logging.getLogger("app.email")

is_configured = bool(config.resend_api_key and config.email_from and config.notify_email)


async def notify_club(subject: str, text: str) -> None:
    if not is_configured:
        return
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {config.resend_api_key}"},
                json={
                    "from": config.email_from,
                    "to": [config.notify_email],
                    "subject": subject,
                    "text": text,
                },
            )
            response.raise_for_status()
    except httpx.HTTPError:
        logger.exception("Could not send email: %s", subject)
