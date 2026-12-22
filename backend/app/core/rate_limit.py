"""Rate limits per visitor. Counts are kept in memory, so they reset when the API restarts."""

from slowapi import Limiter
from starlette.requests import Request

from app.core.config import config


def visitor_ip(request: Request) -> str:
    """Find the visitor's IP behind our proxies.

    Each proxy adds the address it saw to the END of X-Forwarded-For. Visitors can fake the
    start of that list, so we count from the end, past only the proxies we trust.
    """
    hops = config.trusted_proxy_count
    forwarded = [
        ip.strip() for ip in request.headers.get("x-forwarded-for", "").split(",") if ip.strip()
    ]
    if hops and len(forwarded) >= hops:
        return forwarded[-hops]
    return request.client.host if request.client else "unknown"


limiter = Limiter(key_func=visitor_ip, default_limits=["600 per 15 minutes"])

LOGIN_LIMIT = "10 per 15 minutes"
FORM_LIMIT = "30 per hour"
BOOKING_LIMIT = "30 per 15 minutes"
