from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.config import get_settings

_client: AsyncIOMotorClient | None = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        settings = get_settings()
        _client = AsyncIOMotorClient(settings.mongo_uri)
    return _client


def get_db() -> AsyncIOMotorDatabase:
    settings = get_settings()
    return get_client()[settings.mongo_db_name]


async def init_indexes() -> None:
    db = get_db()
    await db.families.create_index("normalized_name", unique=True)
    await db.people.create_index("family_id")
    await db.expenses.create_index([("family_id", 1), ("expense_date", -1)])
    await db.expenses.create_index("recurring_group_id")
    await db.expenses.create_index("paid_by_person_id")


async def close_client() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None
