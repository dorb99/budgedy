import hmac
from datetime import datetime, timedelta, timezone
from typing import Any, Literal

from fastapi import Depends, Header, HTTPException, Request, status
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.config import Settings, get_settings

_pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

TokenKind = Literal["session", "admin"]


def hash_password(plain: str) -> str:
    return _pwd_context.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    return _pwd_context.verify(plain, hashed)


def constant_time_equals(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode("utf-8"), b.encode("utf-8"))


def _create_token(payload: dict[str, Any], ttl_hours: int, settings: Settings) -> str:
    now = datetime.now(timezone.utc)
    to_encode = {
        **payload,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=ttl_hours)).timestamp()),
    }
    return jwt.encode(to_encode, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def create_session_jwt(
    *,
    family_id: str,
    family_name: str,
    person_id: str,
    person_name: str,
    settings: Settings | None = None,
) -> str:
    settings = settings or get_settings()
    return _create_token(
        {
            "kind": "session",
            "family_id": family_id,
            "family_name": family_name,
            "person_id": person_id,
            "person_name": person_name,
        },
        settings.jwt_ttl_hours,
        settings,
    )


def create_admin_jwt(settings: Settings | None = None) -> str:
    settings = settings or get_settings()
    return _create_token(
        {"kind": "admin"},
        settings.admin_jwt_ttl_hours,
        settings,
    )


def decode_jwt(token: str, settings: Settings | None = None) -> dict[str, Any]:
    settings = settings or get_settings()
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except JWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        ) from exc


class SessionContext:
    def __init__(self, payload: dict[str, Any]):
        self.family_id: str = payload["family_id"]
        self.family_name: str = payload["family_name"]
        self.person_id: str = payload["person_id"]
        self.person_name: str = payload["person_name"]


def _extract_bearer(authorization: str | None) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )
    return authorization.split(" ", 1)[1].strip()


async def current_session(
    request: Request,
    authorization: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> SessionContext:
    token = _extract_bearer(authorization)
    payload = decode_jwt(token, settings)
    if payload.get("kind") != "session":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wrong token kind")

    refreshed = create_session_jwt(
        family_id=payload["family_id"],
        family_name=payload["family_name"],
        person_id=payload["person_id"],
        person_name=payload["person_name"],
        settings=settings,
    )
    request.state.refresh_token = refreshed
    return SessionContext(payload)


async def current_admin(
    authorization: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> None:
    token = _extract_bearer(authorization)
    payload = decode_jwt(token, settings)
    if payload.get("kind") != "admin":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Admin token required")
