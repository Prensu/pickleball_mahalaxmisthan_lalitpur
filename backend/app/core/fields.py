"""Input types shared by the public forms."""

import re
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, Field

from app.core.errors import AppError


def clean_nepal_mobile(value: str) -> str:
    """Accept 98XXXXXXXX with or without +977, spaces and dashes. Keep the 10 digits."""
    digits = re.sub(r"[\s()\-]", "", value)
    match = re.fullmatch(r"(?:\+?977)?(9[678][0-9]{8})", digits)
    if match is None:
        raise ValueError("Enter a Nepal mobile number, such as 98XXXXXXXX.")
    return match.group(1)


NepalMobile = Annotated[str, Field(max_length=24), AfterValidator(clean_nepal_mobile)]
PersonName = Annotated[str, Field(min_length=2, max_length=80)]


class PublicForm(BaseModel):
    """Base for public forms. `website` is a trap: people never see it, but bots fill it in."""

    model_config = ConfigDict(str_strip_whitespace=True)

    website: str = Field(default="", max_length=200)

    def reject_bots(self) -> None:
        if self.website:
            raise AppError(400, "This form could not be sent.")
