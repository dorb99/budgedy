from calendar import monthrange
from datetime import date, datetime, time, timezone
from uuid import uuid4

from app.utils import local_tz


def _clamp_day(year: int, month: int, day: int) -> int:
    last_day = monthrange(year, month)[1]
    return min(day, last_day)


def _to_utc(d: date) -> datetime:
    naive = datetime.combine(d, time(12, 0))
    aware = naive.replace(tzinfo=local_tz())
    return aware.astimezone(timezone.utc)


def expand_recurring_dates(start: date) -> list[date]:
    """Return one date per month from `start` through Dec 31 of `start.year`,
    clamping the day-of-month to the last valid day of each month."""
    dates: list[date] = []
    year = start.year
    for month in range(start.month, 13):
        day = _clamp_day(year, month, start.day)
        dates.append(date(year, month, day))
    return dates


def build_recurring_documents(base_doc: dict, expense_date: date) -> tuple[list[dict], str]:
    group_id = str(uuid4())
    docs: list[dict] = []
    for d in expand_recurring_dates(expense_date):
        doc = dict(base_doc)
        doc["expense_date"] = _to_utc(d)
        doc["recurring_group_id"] = group_id
        doc["is_recurring"] = True
        docs.append(doc)
    return docs, group_id


def date_to_utc_datetime(d: date) -> datetime:
    return _to_utc(d)
