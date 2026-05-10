from bson import ObjectId
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.constants import DEFAULT_PERSONAL_CATEGORIES, DEFAULT_SHARED_CATEGORIES
from app.security import hash_password
from app.utils import normalize_family_name, utcnow


async def find_family_by_name(db: AsyncIOMotorDatabase, name: str) -> dict | None:
    return await db.families.find_one({"normalized_name": normalize_family_name(name)})


async def get_family(db: AsyncIOMotorDatabase, family_id: str) -> dict:
    family = await db.families.find_one({"_id": ObjectId(family_id)})
    if not family:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Family not found")
    return family


async def create_family(
    db: AsyncIOMotorDatabase,
    *,
    name: str,
    password: str,
    member_names: list[str] | None = None,
) -> tuple[dict, list[dict]]:
    now = utcnow()
    family_doc = {
        "name": name.strip(),
        "normalized_name": normalize_family_name(name),
        "password_hash": hash_password(password),
        "shared_categories": list(DEFAULT_SHARED_CATEGORIES),
        "created_at": now,
        "updated_at": now,
    }
    insert = await db.families.insert_one(family_doc)
    family_doc["_id"] = insert.inserted_id

    people: list[dict] = []
    for raw_name in member_names or []:
        member_name = raw_name.strip()
        if not member_name:
            continue
        person = {
            "family_id": insert.inserted_id,
            "name": member_name,
            "personal_categories": list(DEFAULT_PERSONAL_CATEGORIES),
            "created_at": now,
            "updated_at": now,
        }
        result = await db.people.insert_one(person)
        person["_id"] = result.inserted_id
        people.append(person)

    return family_doc, people


async def delete_family_cascade(db: AsyncIOMotorDatabase, family_id: ObjectId) -> None:
    await db.expenses.delete_many({"family_id": family_id})
    await db.people.delete_many({"family_id": family_id})
    await db.families.delete_one({"_id": family_id})


async def update_shared_categories(
    db: AsyncIOMotorDatabase, family_id: str, categories: list[str]
) -> dict:
    cleaned = [c.strip() for c in categories if c and c.strip()]
    seen: list[str] = []
    for c in cleaned:
        if c not in seen:
            seen.append(c)
    result = await db.families.find_one_and_update(
        {"_id": ObjectId(family_id)},
        {"$set": {"shared_categories": seen, "updated_at": utcnow()}},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Family not found")
    return result
