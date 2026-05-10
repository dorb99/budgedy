from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class ExpenseExtractionRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class ExpenseExtraction(BaseModel):
    amount: float | None = None
    wallet_type: Literal["personal", "shared"] | None = None
    category_name: str | None = None
    description: str | None = None
    expense_date: date | None = None
    is_recurring: bool = False
