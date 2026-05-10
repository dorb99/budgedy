from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

WalletType = Literal["personal", "shared"]


class ExpenseCreate(BaseModel):
    amount: float = Field(gt=0)
    wallet_type: WalletType
    category_name: str = Field(min_length=1)
    description: str = ""
    expense_date: date
    is_recurring: bool = False
    paid_by_person_id: str | None = None
    source: Literal["manual", "ai"] = "manual"
    raw_text: str | None = None

    @field_validator("category_name", "description")
    @classmethod
    def _strip(cls, value: str) -> str:
        return value.strip() if isinstance(value, str) else value


class ExpenseUpdate(BaseModel):
    amount: float | None = Field(default=None, gt=0)
    wallet_type: WalletType | None = None
    category_name: str | None = None
    description: str | None = None
    expense_date: date | None = None
    is_recurring: bool | None = None
    paid_by_person_id: str | None = None


class ExpenseOut(BaseModel):
    id: str
    family_id: str
    paid_by_person_id: str
    paid_by_person_name: str | None = None
    amount: float
    wallet_type: WalletType
    category_name: str
    description: str
    expense_date: datetime
    is_recurring: bool
    recurring_group_id: str | None = None
    source: str
    raw_text: str | None = None
    created_at: datetime | None = None
