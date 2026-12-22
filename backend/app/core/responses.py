"""Every success leaves the API in the same shape: { data, message, meta }."""

from pydantic import BaseModel


class PageMeta(BaseModel):
    total: int
    limit: int
    offset: int


class Envelope[T](BaseModel):
    data: T
    message: str = "OK"
    meta: PageMeta | None = None
