from fastapi import APIRouter

from app.core.deps import CurrentAdmin, Session
from app.core.responses import Envelope
from app.modules.settings.models import get_settings
from app.modules.settings.schemas import SettingsIn, SettingsOut

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("")
async def read_settings(session: Session) -> Envelope[SettingsOut]:
    return Envelope(data=SettingsOut.model_validate(await get_settings(session)))


@router.put("")
async def update_settings(
    body: SettingsIn, session: Session, _: CurrentAdmin
) -> Envelope[SettingsOut]:
    settings = await get_settings(session)
    for field in SettingsIn.model_fields:
        setattr(settings, field, getattr(body, field))
    await session.commit()
    return Envelope(data=SettingsOut.model_validate(settings), message="Settings saved")
