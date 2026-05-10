import logging

from fastapi import APIRouter, Depends, HTTPException, status

from app.ai.chains.expense_extraction_chain import extract_expense
from app.schemas.ai_schema import ExpenseExtraction, ExpenseExtractionRequest
from app.security import SessionContext, current_session
from app.utils import local_now

router = APIRouter(prefix="/ai", tags=["ai"])

logger = logging.getLogger(__name__)


@router.post("/expenses/extract", response_model=ExpenseExtraction)
async def extract(
    payload: ExpenseExtractionRequest,
    _: SessionContext = Depends(current_session),
) -> ExpenseExtraction:
    try:
        result = await extract_expense(payload.text)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        logger.exception("AI extraction failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="שגיאה בעיבוד הטקסט",
        ) from exc

    if result.expense_date is None:
        result = result.model_copy(update={"expense_date": local_now().date()})
    return result
