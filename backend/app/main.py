"""Builds the app: middleware, error handlers and routes.

There is no CORS setup because browsers never call this API directly.
The Next.js site forwards /api/* here (see frontend/next.config.ts).
"""

import logging

from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import JSONResponse
from slowapi.middleware import SlowAPIMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import config
from app.core.errors import register_error_handlers
from app.core.rate_limit import limiter
from app.db import SessionLocal
from app.modules.auth.router import router as auth_router
from app.modules.booking.router import router as booking_router
from app.modules.contact.router import router as contact_router
from app.modules.court.router import router as court_router
from app.modules.settings.router import router as settings_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logging.getLogger("httpx").setLevel(logging.WARNING)

app = FastAPI(
    title="Valley Pickleball Club API",
    docs_url=None if config.is_production else "/docs",
    redoc_url=None,
    openapi_url=None if config.is_production else "/openapi.json",
)
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)
register_error_handlers(app)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "same-origin"
    response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/health", tags=["health"])
@limiter.exempt
async def health():
    try:
        async with SessionLocal() as session:
            await session.execute(text("SELECT 1"))
    except SQLAlchemyError:
        return JSONResponse({"status": "error", "database": "down"}, status_code=503)
    return {"status": "ok", "database": "up"}


api = APIRouter(prefix="/api/v1")
for module_router in (auth_router, court_router, settings_router, booking_router, contact_router):
    api.include_router(module_router)
app.include_router(api)
