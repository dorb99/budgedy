from datetime import datetime
from typing import Any

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.utils import current_month_bounds_utc, local_now, month_bounds_utc

HEBREW_MONTHS = [
    "ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
    "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר",
]


def hebrew_month_label(year: int, month: int) -> str:
    return f"{HEBREW_MONTHS[month - 1]} {year}"


async def _person_names(db: AsyncIOMotorDatabase, family_id: str) -> dict[str, str]:
    cursor = db.people.find({"family_id": ObjectId(family_id)}, {"name": 1})
    return {str(p["_id"]): p["name"] async for p in cursor}


async def dashboard_summary(db: AsyncIOMotorDatabase, family_id: str) -> dict:
    start, end = current_month_bounds_utc()
    now = local_now()
    family_oid = ObjectId(family_id)
    base_match = {
        "family_id": family_oid,
        "expense_date": {"$gte": start, "$lt": end},
    }
    pipeline_shared = [
        {"$match": {**base_match, "wallet_type": "shared"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}},
    ]
    pipeline_personal = [
        {"$match": {**base_match, "wallet_type": "personal"}},
        {"$group": {"_id": "$paid_by_person_id", "total": {"$sum": "$amount"}}},
    ]
    shared_doc = await db.expenses.aggregate(pipeline_shared).to_list(length=1)
    shared_total = float(shared_doc[0]["total"]) if shared_doc else 0.0

    personal_docs = await db.expenses.aggregate(pipeline_personal).to_list(length=None)
    name_by_id = await _person_names(db, family_id)

    personal_totals = []
    seen_ids: set[str] = set()
    for doc in personal_docs:
        pid = str(doc["_id"])
        seen_ids.add(pid)
        personal_totals.append(
            {"person_id": pid, "person_name": name_by_id.get(pid, "?"), "total": float(doc["total"])}
        )
    for pid, name in name_by_id.items():
        if pid not in seen_ids:
            personal_totals.append({"person_id": pid, "person_name": name, "total": 0.0})

    personal_totals.sort(key=lambda r: (-r["total"], r["person_name"]))
    return {
        "year": now.year,
        "month": now.month,
        "month_label": hebrew_month_label(now.year, now.month),
        "shared_total": shared_total,
        "personal_totals": personal_totals,
    }


async def analysis_summary(
    db: AsyncIOMotorDatabase,
    *,
    family_id: str,
    year: int | None,
    month: int | None,
    wallet_type: str | None,
    person_id: str | None,
    category: str | None,
) -> dict[str, Any]:
    from app.services.expense_service import list_expenses

    start: datetime | None = None
    end: datetime | None = None
    if year and month:
        start, end = month_bounds_utc(year, month)

    expenses = await list_expenses(
        db,
        family_id=family_id,
        start=start,
        end=end,
        wallet_type=wallet_type,
        person_id=person_id,
        category=category,
    )

    by_category_map: dict[str, float] = {}
    by_person_map: dict[str, float] = {}
    name_by_id = await _person_names(db, family_id)
    for exp in expenses:
        by_category_map[exp["category_name"]] = (
            by_category_map.get(exp["category_name"], 0.0) + exp["amount"]
        )
        by_person_map[exp["paid_by_person_id"]] = (
            by_person_map.get(exp["paid_by_person_id"], 0.0) + exp["amount"]
        )

    by_category = [
        {"category_name": k, "total": v}
        for k, v in sorted(by_category_map.items(), key=lambda kv: -kv[1])
    ]
    by_person = [
        {"person_id": pid, "person_name": name_by_id.get(pid, "?"), "total": total}
        for pid, total in sorted(by_person_map.items(), key=lambda kv: -kv[1])
    ]
    return {"expenses": expenses, "by_category": by_category, "by_person": by_person}
