from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Theme = Literal["garden", "center", "terrace"]


class CourtIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    slug: str = Field(pattern=r"^[a-z0-9-]{2,40}$")
    name: str = Field(min_length=2, max_length=80)
    description: str = Field(min_length=2, max_length=400)
    theme: Theme = "garden"
    is_active: bool = True
    sort_order: int = Field(default=0, ge=0, le=100)


class CourtOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    description: str
    theme: Theme
    is_active: bool
    sort_order: int
