from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.schemas.expense_schema import ExpenseCreate, ExpenseOut, ExpenseUpdate
from app.security import SessionContext, current_session
from app.services import expense_service
from app.utils import month_bounds_utc

router = APIRouter(prefix="/expenses", tags=["expenses"])


def _db() -> AsyncIOMotorDatabase:
    return get_db()


def _validate_oid(value: str) -> None:
    if not ObjectId.is_valid(value):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid id")


@router.get("/recent", response_model=list[ExpenseOut])
async def recent(
    limit: int = Query(default=5, ge=1, le=50),
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> list[ExpenseOut]:
    docs = await expense_service.list_recent_for_person(
        db, session.family_id, session.person_id, limit=limit
    )
    return [ExpenseOut(**d) for d in docs]


@router.get("", response_model=list[ExpenseOut])
async def list_endpoint(
    year: int | None = Query(default=None),
    month: int | None = Query(default=None, ge=1, le=12),
    wallet_type: str | None = Query(default=None),
    person_id: str | None = Query(default=None),
    category: str | None = Query(default=None),
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> list[ExpenseOut]:
    if person_id:
        _validate_oid(person_id)
    start = end = None
    if year and month:
        start, end = month_bounds_utc(year, month)
    docs = await expense_service.list_expenses(
        db,
        family_id=session.family_id,
        start=start,
        end=end,
        wallet_type=wallet_type,
        person_id=person_id,
        category=category,
    )
    return [ExpenseOut(**d) for d in docs]


@router.post("", response_model=list[ExpenseOut])
async def create_endpoint(
    payload: ExpenseCreate,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> list[ExpenseOut]:
    if payload.paid_by_person_id:
        _validate_oid(payload.paid_by_person_id)
    docs = await expense_service.create_expense(
        db,
        family_id=session.family_id,
        selected_person_id=session.person_id,
        payload=payload,
    )
    return [ExpenseOut(**d) for d in docs]


@router.put("/{expense_id}", response_model=ExpenseOut)
async def update_endpoint(
    expense_id: str,
    payload: ExpenseUpdate,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> ExpenseOut:
    _validate_oid(expense_id)
    if payload.paid_by_person_id:
        _validate_oid(payload.paid_by_person_id)
    doc = await expense_service.update_expense(
        db,
        family_id=session.family_id,
        selected_person_id=session.person_id,
        expense_id=expense_id,
        payload=payload,
    )
    return ExpenseOut(**doc)


@router.delete("/{expense_id}")
async def delete_endpoint(
    expense_id: str,
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> dict[str, bool]:
    _validate_oid(expense_id)
    await expense_service.delete_expense(db, session.family_id, expense_id)
    return {"ok": True}
