from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import get_settings
from app.database import close_client, init_indexes
from app.routers import (
    admin_family_router,
    ai_expense_router,
    auth_router,
    expense_router,
    family_router,
    people_router,
    summary_router,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_indexes()
    yield
    await close_client()


class RefreshTokenMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        refresh = getattr(request.state, "refresh_token", None)
        if refresh:
            response.headers["X-Refresh-Token"] = refresh
            response.headers["Access-Control-Expose-Headers"] = "X-Refresh-Token"
        return response


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="Budgedy API", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["X-Refresh-Token"],
    )
    app.add_middleware(RefreshTokenMiddleware)

    app.include_router(auth_router.router)
    app.include_router(admin_family_router.router)
    app.include_router(family_router.router)
    app.include_router(people_router.router)
    app.include_router(expense_router.router)
    app.include_router(ai_expense_router.router)
    app.include_router(summary_router.router)

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
