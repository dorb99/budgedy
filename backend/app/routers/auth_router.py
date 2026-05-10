from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.schemas.auth_schema import (
    FamilyBrief,
    LoginRequest,
    LoginResponse,
    MeResponse,
    PersonBrief,
    SelectPersonRequest,
    SessionTokenResponse,
    SwitchPersonRequest,
)
from app.security import (
    SessionContext,
    create_session_jwt,
    current_session,
    verify_password,
)
from app.services.family_service import find_family_by_name

router = APIRouter(prefix="/auth", tags=["auth"])


def _db() -> AsyncIOMotorDatabase:
    return get_db()


@router.post("/login", response_model=LoginResponse)
async def login(payload: LoginRequest, db: AsyncIOMotorDatabase = Depends(_db)) -> LoginResponse:
    family = await find_family_by_name(db, payload.family_name)
    if not family or not verify_password(payload.password, family["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="שם משפחה או סיסמה שגויים",
        )
    people_cursor = db.people.find({"family_id": family["_id"]}).sort("created_at", 1)
    people = [
        PersonBrief(id=str(p["_id"]), name=p["name"]) async for p in people_cursor
    ]
    return LoginResponse(
        family=FamilyBrief(id=str(family["_id"]), name=family["name"]),
        people=people,
    )


@router.post("/select-person", response_model=SessionTokenResponse)
async def select_person(
    payload: SelectPersonRequest, db: AsyncIOMotorDatabase = Depends(_db)
) -> SessionTokenResponse:
    if not ObjectId.is_valid(payload.family_id) or not ObjectId.is_valid(payload.person_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid id")
    family_oid = ObjectId(payload.family_id)
    person_oid = ObjectId(payload.person_id)
    family = await db.families.find_one({"_id": family_oid})
    if not family:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Family not found")
    person = await db.people.find_one({"_id": person_oid, "family_id": family_oid})
    if not person:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Person not found")

    token = create_session_jwt(
        family_id=str(family["_id"]),
        family_name=family["name"],
        person_id=str(person["_id"]),
        person_name=person["name"],
    )
    return SessionTokenResponse(
        token=token,
        family=FamilyBrief(id=str(family["_id"]), name=family["name"]),
        person=PersonBrief(id=str(person["_id"]), name=person["name"]),
    )


@router.post("/switch-person", response_model=SessionTokenResponse)
async def switch_person(
    request: Request,
    payload: SwitchPersonRequest,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> SessionTokenResponse:
    if not ObjectId.is_valid(payload.person_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid person id")
    person = await db.people.find_one(
        {"_id": ObjectId(payload.person_id), "family_id": ObjectId(session.family_id)}
    )
    if not person:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Person not found")
    token = create_session_jwt(
        family_id=session.family_id,
        family_name=session.family_name,
        person_id=str(person["_id"]),
        person_name=person["name"],
    )
    request.state.refresh_token = token
    return SessionTokenResponse(
        token=token,
        family=FamilyBrief(id=session.family_id, name=session.family_name),
        person=PersonBrief(id=str(person["_id"]), name=person["name"]),
    )


@router.get("/me", response_model=MeResponse)
async def me(
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> MeResponse:
    family = await db.families.find_one({"_id": ObjectId(session.family_id)})
    person = await db.people.find_one({"_id": ObjectId(session.person_id)})
    if not family or not person:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Stale session")
    return MeResponse(
        family=FamilyBrief(id=str(family["_id"]), name=family["name"]),
        person=PersonBrief(id=str(person["_id"]), name=person["name"]),
    )


@router.post("/logout")
async def logout() -> dict[str, bool]:
    return {"ok": True}
