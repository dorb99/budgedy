from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.config import Settings, get_settings
from app.database import get_db
from app.schemas.admin_schema import (
    AdminFamilyBrief,
    AdminPasskeyRequest,
    AdminTokenResponse,
    CreateFamilyRequest,
    CreateFamilyResponse,
)
from app.security import constant_time_equals, create_admin_jwt, current_admin
from app.services.family_service import (
    create_family,
    delete_family_cascade,
    find_family_by_name,
)

router = APIRouter(prefix="/admin", tags=["admin"])


def _db() -> AsyncIOMotorDatabase:
    return get_db()


@router.post("/verify-passkey", response_model=AdminTokenResponse)
async def verify_passkey(
    payload: AdminPasskeyRequest, settings: Settings = Depends(get_settings)
) -> AdminTokenResponse:
    if not constant_time_equals(payload.passkey, settings.admin_passkey):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="קוד אדמין שגוי",
        )
    return AdminTokenResponse(token=create_admin_jwt(settings))


@router.get("/families", response_model=list[AdminFamilyBrief])
async def list_families(
    _: None = Depends(current_admin), db: AsyncIOMotorDatabase = Depends(_db)
) -> list[AdminFamilyBrief]:
    out: list[AdminFamilyBrief] = []
    async for fam in db.families.find().sort("created_at", -1):
        members_count = await db.people.count_documents({"family_id": fam["_id"]})
        created_at = fam.get("created_at")
        out.append(
            AdminFamilyBrief(
                id=str(fam["_id"]),
                name=fam["name"],
                members_count=members_count,
                created_at=created_at.isoformat() if created_at else None,
            )
        )
    return out


@router.post("/families", response_model=CreateFamilyResponse)
async def create_family_endpoint(
    payload: CreateFamilyRequest,
    _: None = Depends(current_admin),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> CreateFamilyResponse:
    existing = await find_family_by_name(db, payload.name)
    if existing:
        if not payload.overwrite:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="משפחה עם שם זה כבר קיימת",
            )
        await delete_family_cascade(db, existing["_id"])

    family_doc, people = await create_family(
        db,
        name=payload.name,
        password=payload.password,
        member_names=payload.member_names,
    )
    members_count = len(people)
    created_at = family_doc.get("created_at")
    brief = AdminFamilyBrief(
        id=str(family_doc["_id"]),
        name=family_doc["name"],
        members_count=members_count,
        created_at=created_at.isoformat() if created_at else None,
    )
    return CreateFamilyResponse(family=brief, members=[p["name"] for p in people])


@router.delete("/families/{family_id}")
async def delete_family_endpoint(
    family_id: str,
    _: None = Depends(current_admin),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> dict[str, bool]:
    if not ObjectId.is_valid(family_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid id")
    await delete_family_cascade(db, ObjectId(family_id))
    return {"ok": True}
