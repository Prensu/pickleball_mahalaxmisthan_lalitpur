from datetime import datetime, time
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, PlainSerializer, model_validator

# Times travel as "06:00", without seconds.
ClockTime = Annotated[time, PlainSerializer(lambda value: value.strftime("%H:%M"), return_type=str)]


class SettingsBase(BaseModel):
    model_config = ConfigDict(from_attributes=True, str_strip_whitespace=True)

    price_per_hour: int = Field(ge=0, le=100_000)
    open_time: ClockTime
    close_time: ClockTime
    slot_minutes: Literal[30, 60, 90, 120]
    max_days_ahead: int = Field(ge=1, le=180)
    announcement: str = Field(default="", max_length=200)


class SettingsOut(SettingsBase):
    pass


class SettingsIn(SettingsBase):
    @model_validator(mode="after")
    def check_hours(self):
        today = datetime.now().date()
        opening = datetime.combine(today, self.open_time.replace(tzinfo=None))
        closing = datetime.combine(today, self.close_time.replace(tzinfo=None))
        if (closing - opening).total_seconds() < self.slot_minutes * 60:
            raise ValueError("Closing time must leave room for at least one session after opening.")
        return self
