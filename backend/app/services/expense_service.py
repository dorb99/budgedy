from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.expense_schema import ExpenseCreate, ExpenseUpdate
from app.services.recurring_expense_service import (
    build_recurring_documents,
    date_to_utc_datetime,
)
from app.utils import utcnow


def _serialize(expense: dict, person_name_by_id: dict[str, str] | None = None) -> dict:
    paid_by = str(expense["paid_by_person_id"])
    return {
        "id": str(expense["_id"]),
        "family_id": str(expense["family_id"]),
        "paid_by_person_id": paid_by,
        "paid_by_person_name": (person_name_by_id or {}).get(paid_by),
        "amount": float(expense["amount"]),
        "wallet_type": expense["wallet_type"],
        "category_name": expense["category_name"],
        "description": expense.get("description", ""),
        "expense_date": expense["expense_date"],
        "is_recurring": expense.get("is_recurring", False),
        "recurring_group_id": expense.get("recurring_group_id"),
        "source": expense.get("source", "manual"),
        "raw_text": expense.get("raw_text"),
        "created_at": expense.get("created_at"),
    }


async def _name_lookup(db: AsyncIOMotorDatabase, family_id: str) -> dict[str, str]:
    cursor = db.people.find({"family_id": ObjectId(family_id)}, {"name": 1})
    return {str(p["_id"]): p["name"] async for p in cursor}


async def _add_category_if_new(
    db: AsyncIOMotorDatabase,
    *,
    family_id: str,
    person_id: str,
    wallet_type: str,
    category_name: str,
) -> None:
    if wallet_type == "shared":
        await db.families.update_one(
            {"_id": ObjectId(family_id)},
            {"$addToSet": {"shared_categories": category_name}},
        )
    else:
        await db.people.update_one(
            {"_id": ObjectId(person_id), "family_id": ObjectId(family_id)},
            {"$addToSet": {"personal_categories": category_name}},
        )


async def create_expense(
    db: AsyncIOMotorDatabase,
    *,
    family_id: str,
    selected_person_id: str,
    payload: ExpenseCreate,
) -> list[dict]:
    paid_by = payload.paid_by_person_id or selected_person_id
    if payload.wallet_type == "personal" and paid_by != selected_person_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="לא ניתן להוסיף הוצאה אישית בשם בן משפחה אחר",
        )

    person = await db.people.find_one(
        {"_id": ObjectId(paid_by), "family_id": ObjectId(family_id)}
    )
    if not person:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payer not found")

    now = utcnow()
    base_doc: dict[str, Any] = {
        "family_id": ObjectId(family_id),
        "paid_by_person_id": ObjectId(paid_by),
        "amount": float(payload.amount),
        "wallet_type": payload.wallet_type,
        "category_name": payload.category_name,
        "description": payload.description or payload.category_name,
        "expense_date": date_to_utc_datetime(payload.expense_date),
        "is_recurring": False,
        "recurring_group_id": None,
        "source": payload.source,
        "raw_text": payload.raw_text,
        "created_at": now,
        "updated_at": now,
    }

    if payload.is_recurring:
        docs, _group = build_recurring_documents(base_doc, payload.expense_date)
    else:
        docs = [base_doc]

    result = await db.expenses.insert_many(docs)
    for doc, oid in zip(docs, result.inserted_ids):
        doc["_id"] = oid

    await _add_category_if_new(
        db,
        family_id=family_id,
        person_id=paid_by,
        wallet_type=payload.wallet_type,
        category_name=payload.category_name,
    )

    names = await _name_lookup(db, family_id)
    return [_serialize(d, names) for d in docs]


async def update_expense(
    db: AsyncIOMotorDatabase,
    *,
    family_id: str,
    selected_person_id: str,
    expense_id: str,
    payload: ExpenseUpdate,
) -> dict:
    expense = await db.expenses.find_one(
        {"_id": ObjectId(expense_id), "family_id": ObjectId(family_id)}
    )
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")

    update: dict[str, Any] = {"updated_at": utcnow()}
    if payload.amount is not None:
        update["amount"] = float(payload.amount)
    if payload.wallet_type is not None:
        update["wallet_type"] = payload.wallet_type
    if payload.category_name is not None:
        update["category_name"] = payload.category_name.strip()
    if payload.description is not None:
        update["description"] = payload.description
    if payload.expense_date is not None:
        update["expense_date"] = date_to_utc_datetime(payload.expense_date)
    if payload.is_recurring is not None:
        update["is_recurring"] = payload.is_recurring
    if payload.paid_by_person_id is not None:
        new_payer = payload.paid_by_person_id
        new_wallet = update.get("wallet_type", expense["wallet_type"])
        if new_wallet == "personal" and new_payer != selected_person_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="לא ניתן לשייך הוצאה אישית לבן משפחה אחר",
            )
        update["paid_by_person_id"] = ObjectId(new_payer)

    updated = await db.expenses.find_one_and_update(
        {"_id": ObjectId(expense_id), "family_id": ObjectId(family_id)},
        {"$set": update},
        return_document=True,
    )

    if "category_name" in update:
        new_wallet = update.get("wallet_type", updated["wallet_type"])
        payer_id = str(update.get("paid_by_person_id", updated["paid_by_person_id"]))
        await _add_category_if_new(
            db,
            family_id=family_id,
            person_id=payer_id,
            wallet_type=new_wallet,
            category_name=update["category_name"],
        )

    names = await _name_lookup(db, family_id)
    return _serialize(updated, names)


async def delete_expense(db: AsyncIOMotorDatabase, family_id: str, expense_id: str) -> None:
    result = await db.expenses.delete_one(
        {"_id": ObjectId(expense_id), "family_id": ObjectId(family_id)}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")


async def list_expenses(
    db: AsyncIOMotorDatabase,
    *,
    family_id: str,
    start: datetime | None = None,
    end: datetime | None = None,
    wallet_type: str | None = None,
    person_id: str | None = None,
    category: str | None = None,
    limit: int | None = None,
) -> list[dict]:
    query: dict[str, Any] = {"family_id": ObjectId(family_id)}
    if start or end:
        date_q: dict[str, Any] = {}
        if start:
            date_q["$gte"] = start
        if end:
            date_q["$lt"] = end
        query["expense_date"] = date_q
    if wallet_type:
        query["wallet_type"] = wallet_type
    if person_id:
        query["paid_by_person_id"] = ObjectId(person_id)
    if category:
        query["category_name"] = category

    cursor = db.expenses.find(query).sort("expense_date", -1)
    if limit:
        cursor = cursor.limit(limit)
    names = await _name_lookup(db, family_id)
    return [_serialize(doc, names) async for doc in cursor]


async def list_recent_for_person(
    db: AsyncIOMotorDatabase, family_id: str, person_id: str, limit: int = 5
) -> list[dict]:
    cursor = (
        db.expenses.find(
            {"family_id": ObjectId(family_id), "paid_by_person_id": ObjectId(person_id)}
        )
        .sort([("expense_date", -1), ("created_at", -1)])
        .limit(limit)
    )
    names = await _name_lookup(db, family_id)
    return [_serialize(doc, names) async for doc in cursor]
