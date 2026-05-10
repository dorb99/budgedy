from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.schemas.people_schema import (
    PersonalCategoriesUpdate,
    PersonCreate,
    PersonOut,
    PersonUpdate,
)
from app.security import SessionContext, current_session
from app.services import people_service

router = APIRouter(prefix="/people", tags=["people"])


def _db() -> AsyncIOMotorDatabase:
    return get_db()


def _validate_oid(value: str) -> None:
    if not ObjectId.is_valid(value):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid id")


@router.get("", response_model=list[PersonOut])
async def list_endpoint(
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> list[PersonOut]:
    return [PersonOut(**p) for p in await people_service.list_people(db, session.family_id)]


@router.post("", response_model=PersonOut)
async def create_endpoint(
    payload: PersonCreate,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> PersonOut:
    return PersonOut(**await people_service.create_person(db, session.family_id, payload.name))


@router.put("/{person_id}", response_model=PersonOut)
async def update_endpoint(
    person_id: str,
    payload: PersonUpdate,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> PersonOut:
    _validate_oid(person_id)
    return PersonOut(
        **await people_service.update_person(
            db, session.family_id, person_id, name=payload.name
        )
    )


@router.delete("/{person_id}")
async def delete_endpoint(
    person_id: str,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> dict[str, bool]:
    _validate_oid(person_id)
    await people_service.delete_person(db, session.family_id, person_id)
    return {"ok": True}


@router.put("/{person_id}/personal-categories", response_model=PersonOut)
async def update_personal_categories_endpoint(
    person_id: str,
    payload: PersonalCategoriesUpdate,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> PersonOut:
    _validate_oid(person_id)
    return PersonOut(
        **await people_service.update_personal_categories(
            db, session.family_id, person_id, payload.personal_categories
        )
    )
