from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.core.fields import NepalMobile, PersonName, PublicForm
from app.modules.settings.schemas import ClockTime

Status = Literal["pending", "confirmed", "cancelled"]


class BookingIn(PublicForm):
    court_id: int
    date: date
    start_time: ClockTime  # Kathmandu time
    sessions: int = Field(default=1, ge=1, le=3)  # back-to-back sessions
    customer_name: PersonName
    customer_phone: NepalMobile
    note: str = Field(default="", max_length=300)


class BookingLookup(BaseModel):
    code: str = Field(max_length=20)
    phone: NepalMobile


class StatusIn(BaseModel):
    status: Status


class BookingOut(BaseModel):
    """What a customer sees."""

    model_config = ConfigDict(from_attributes=True)

    code: str
    court_name: str
    start_at: datetime
    end_at: datetime
    status: Status
    total_npr: int


class BookingAdminOut(BookingOut):
    """What the club sees."""

    id: int
    customer_name: str
    customer_phone: str
    note: str
    created_at: datetime


class SlotOut(BaseModel):
    start: str  # "06:00", Kathmandu time
    available: bool


class CourtSlots(BaseModel):
    court_id: int
    slots: list[SlotOut]


class AvailabilityOut(BaseModel):
    date: date
    slot_minutes: int
    price_per_hour: int
    courts: list[CourtSlots]
