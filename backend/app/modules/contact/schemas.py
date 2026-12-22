from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.core.fields import NepalMobile, PersonName, PublicForm

Topic = Literal["general", "membership", "tournament"]


class ContactIn(PublicForm):
    topic: Topic = "general"
    name: PersonName
    phone: NepalMobile
    message: str = Field(min_length=5, max_length=1000)


class ContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    topic: Topic
    name: str
    phone: str
    message: str
    is_done: bool
    created_at: datetime


class DoneIn(BaseModel):
    is_done: bool


class SubscriberIn(PublicForm):
    email: EmailStr


class SubscriberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    created_at: datetime
