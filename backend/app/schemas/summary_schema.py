from pydantic import BaseModel

from app.schemas.expense_schema import ExpenseOut


class PersonTotal(BaseModel):
    person_id: str
    person_name: str
    total: float


class CategoryTotal(BaseModel):
    category_name: str
    total: float


class DashboardSummary(BaseModel):
    year: int
    month: int
    month_label: str
    shared_total: float
    personal_totals: list[PersonTotal]


class AnalysisSummary(BaseModel):
    expenses: list[ExpenseOut]
    by_category: list[CategoryTotal]
    by_person: list[PersonTotal]
