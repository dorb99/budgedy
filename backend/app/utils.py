from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from app.config import get_settings


def normalize_family_name(name: str) -> str:
    return name.strip().casefold()


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def local_tz() -> ZoneInfo:
    return ZoneInfo(get_settings().timezone)


def local_now() -> datetime:
    return datetime.now(local_tz())


def month_bounds_utc(year: int, month: int) -> tuple[datetime, datetime]:
    """Return [start, end) UTC datetimes covering the given local-tz calendar month."""
    tz = local_tz()
    start_local = datetime(year, month, 1, 0, 0, 0, tzinfo=tz)
    if month == 12:
        end_local = datetime(year + 1, 1, 1, 0, 0, 0, tzinfo=tz)
    else:
        end_local = datetime(year, month + 1, 1, 0, 0, 0, tzinfo=tz)
    return start_local.astimezone(timezone.utc), end_local.astimezone(timezone.utc)


def current_month_bounds_utc() -> tuple[datetime, datetime]:
    now = local_now()
    return month_bounds_utc(now.year, now.month)
