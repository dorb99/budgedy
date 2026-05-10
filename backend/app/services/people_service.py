from bson import ObjectId
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.constants import DEFAULT_PERSONAL_CATEGORIES
from app.utils import utcnow


def _serialize(person: dict) -> dict:
    return {
        "id": str(person["_id"]),
        "name": person["name"],
        "personal_categories": person.get("personal_categories", []),
    }


async def list_people(db: AsyncIOMotorDatabase, family_id: str) -> list[dict]:
    cursor = db.people.find({"family_id": ObjectId(family_id)}).sort("created_at", 1)
    return [_serialize(p) async for p in cursor]


async def create_person(db: AsyncIOMotorDatabase, family_id: str, name: str) -> dict:
    name = name.strip()
    if not name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="שם ריק")
    now = utcnow()
    doc = {
        "family_id": ObjectId(family_id),
        "name": name,
        "personal_categories": list(DEFAULT_PERSONAL_CATEGORIES),
        "created_at": now,
        "updated_at": now,
    }
    result = await db.people.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _serialize(doc)


async def update_person(
    db: AsyncIOMotorDatabase, family_id: str, person_id: str, *, name: str
) -> dict:
    person = await db.people.find_one_and_update(
        {"_id": ObjectId(person_id), "family_id": ObjectId(family_id)},
        {"$set": {"name": name.strip(), "updated_at": utcnow()}},
        return_document=True,
    )
    if not person:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Person not found")
    return _serialize(person)


async def delete_person(db: AsyncIOMotorDatabase, family_id: str, person_id: str) -> None:
    person_oid = ObjectId(person_id)
    family_oid = ObjectId(family_id)
    person = await db.people.find_one({"_id": person_oid, "family_id": family_oid})
    if not person:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Person not found")
    remaining = await db.people.count_documents({"family_id": family_oid})
    if remaining <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="חייב להישאר לפחות בן משפחה אחד",
        )
    await db.expenses.delete_many({"paid_by_person_id": person_oid})
    await db.people.delete_one({"_id": person_oid})


async def update_personal_categories(
    db: AsyncIOMotorDatabase,
    family_id: str,
    person_id: str,
    categories: list[str],
) -> dict:
    cleaned: list[str] = []
    for c in categories:
        c2 = (c or "").strip()
        if c2 and c2 not in cleaned:
            cleaned.append(c2)
    person = await db.people.find_one_and_update(
        {"_id": ObjectId(person_id), "family_id": ObjectId(family_id)},
        {"$set": {"personal_categories": cleaned, "updated_at": utcnow()}},
        return_document=True,
    )
    if not person:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Person not found")
    return _serialize(person)
