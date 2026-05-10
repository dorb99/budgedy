from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.schemas.family_schema import FamilyOut, SharedCategoriesUpdate
from app.security import SessionContext, current_session
from app.services.family_service import get_family, update_shared_categories

router = APIRouter(prefix="/family", tags=["family"])


def _db() -> AsyncIOMotorDatabase:
    return get_db()


def _to_out(family: dict) -> FamilyOut:
    return FamilyOut(
        id=str(family["_id"]),
        name=family["name"],
        shared_categories=family.get("shared_categories", []),
    )


@router.get("", response_model=FamilyOut)
async def get_family_endpoint(
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> FamilyOut:
    family = await get_family(db, session.family_id)
    return _to_out(family)


@router.put("/shared-categories", response_model=FamilyOut)
async def update_shared_categories_endpoint(
    payload: SharedCategoriesUpdate,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> FamilyOut:
    family = await update_shared_categories(db, session.family_id, payload.shared_categories)
    return _to_out(family)
