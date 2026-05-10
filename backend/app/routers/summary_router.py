from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.schemas.summary_schema import AnalysisSummary, DashboardSummary
from app.security import SessionContext, current_session
from app.services import summary_service

router = APIRouter(prefix="/summary", tags=["summary"])


def _db() -> AsyncIOMotorDatabase:
    return get_db()


@router.get("/dashboard", response_model=DashboardSummary)
async def dashboard(
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> DashboardSummary:
    data = await summary_service.dashboard_summary(db, session.family_id)
    return DashboardSummary(**data)


@router.get("/analysis", response_model=AnalysisSummary)
async def analysis(
    year: int | None = Query(default=None),
    month: int | None = Query(default=None, ge=1, le=12),
    wallet_type: str | None = Query(default=None),
    person_id: str | None = Query(default=None),
    category: str | None = Query(default=None),
    session: SessionContext = Depends(current_session),
    db: AsyncIOMotorDatabase = Depends(_db),
) -> AnalysisSummary:
    if person_id and not ObjectId.is_valid(person_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid id")
    data = await summary_service.analysis_summary(
        db,
        family_id=session.family_id,
        year=year,
        month=month,
        wallet_type=wallet_type,
        person_id=person_id,
        category=category,
    )
    return AnalysisSummary(**data)
