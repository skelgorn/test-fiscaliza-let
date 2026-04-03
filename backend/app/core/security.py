from datetime import datetime, timedelta, timezone
from uuid import uuid4

import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.models.usuario import Usuario

bearer_scheme = HTTPBearer(auto_error=False)
revoked_tokens: dict[str, int] = {}


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def get_password_hash(password: str) -> str:
    password_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password_bytes, salt).decode("utf-8")


def _create_token(subject: str, expires_delta: timedelta, token_type: str) -> str:
    expire = datetime.now(timezone.utc) + expires_delta
    payload = {
        "sub": subject,
        "exp": expire,
        "type": token_type,
        "jti": str(uuid4()),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_access_token(subject: str) -> str:
    return _create_token(
        subject=subject,
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
        token_type="access",
    )


def create_refresh_token(subject: str) -> str:
    return _create_token(
        subject=subject,
        expires_delta=timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        token_type="refresh",
    )


def decode_token(token: str, expected_type: str, allow_revoked: bool = False) -> dict:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token invalido ou expirado.",
    )

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )
    except JWTError as exc:
        raise credentials_exception from exc

    subject = payload.get("sub")
    token_type = payload.get("type")

    if not subject or token_type != expected_type:
        raise credentials_exception

    token_id = payload.get("jti")
    if not token_id:
        raise credentials_exception

    if not allow_revoked and is_token_revoked(token_id):
        raise credentials_exception

    return payload


def revoke_token(token: str, expected_type: str) -> None:
    payload = decode_token(token, expected_type=expected_type)
    revoke_token_payload(payload)


def revoke_token_payload(payload: dict) -> None:
    token_id = payload["jti"]
    expires_at = int(payload["exp"])
    revoked_tokens[token_id] = expires_at
    cleanup_revoked_tokens()


def is_token_revoked(token_id: str) -> bool:
    cleanup_revoked_tokens()
    return token_id in revoked_tokens


def cleanup_revoked_tokens() -> None:
    now = int(datetime.now(timezone.utc).timestamp())
    expired_ids = [token_id for token_id, exp in revoked_tokens.items() if exp <= now]
    for token_id in expired_ids:
        revoked_tokens.pop(token_id, None)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Usuario:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticacao necessaria.",
        )

    payload = decode_token(credentials.credentials, expected_type="access")
    email = payload["sub"]

    user = db.query(Usuario).filter(Usuario.email == email, Usuario.ativo.is_(True)).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario nao encontrado ou inativo.",
        )

    return user
