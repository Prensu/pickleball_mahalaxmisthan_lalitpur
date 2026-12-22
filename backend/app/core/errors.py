"""Every error leaves the API in the same shape: { code, message, detail }.

`detail` is a flat {field: message} map, so forms can show messages next to inputs.
"""

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from starlette.exceptions import HTTPException

logger = logging.getLogger("app.errors")


class AppError(Exception):
    """Raise this anywhere to return a clean error to the browser."""

    def __init__(self, code: int, message: str, detail: dict[str, str] | None = None):
        super().__init__(message)
        self.code, self.message, self.detail = code, message, detail


def error_response(code: int, message: str, detail: dict[str, str] | None = None) -> JSONResponse:
    return JSONResponse({"code": code, "message": message, "detail": detail}, status_code=code)


async def on_app_error(_: Request, exc: AppError) -> JSONResponse:
    return error_response(exc.code, exc.message, exc.detail)


async def on_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
    detail = {
        ".".join(str(part) for part in error["loc"][1:]): error["msg"].removeprefix("Value error, ")
        for error in exc.errors()
    }
    return error_response(400, "Please check the highlighted fields.", detail)


async def on_http_error(_: Request, exc: HTTPException) -> JSONResponse:
    return error_response(exc.status_code, str(exc.detail))


async def on_rate_limit(request: Request, _: RateLimitExceeded) -> JSONResponse:
    # Helps to check TRUSTED_PROXY_COUNT after deploying (see the README).
    forwarded = request.headers.get("x-forwarded-for")
    logger.warning("Rate limit on %s, X-Forwarded-For: %s", request.url.path, forwarded)
    return error_response(429, "Too many requests. Please wait a few minutes and try again.")


async def on_unexpected_error(_: Request, __: Exception) -> JSONResponse:
    # The full error is in the server log. Visitors only see this.
    return error_response(500, "Something went wrong on our side. Please try again.")


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, on_app_error)
    app.add_exception_handler(RequestValidationError, on_validation_error)
    app.add_exception_handler(HTTPException, on_http_error)
    app.add_exception_handler(RateLimitExceeded, on_rate_limit)
    app.add_exception_handler(Exception, on_unexpected_error)
