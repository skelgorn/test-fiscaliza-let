from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    bearer_scheme,
    revoke_token_payload,
    verify_password,
)
from app.core.rate_limit import limiter
from app.db.session import get_db
from app.models.usuario import Usuario
from app.schemas.auth import LoginRequest, RefreshTokenRequest, TokenResponse


router = APIRouter()


@router.post("/login", response_model=TokenResponse)
@limiter.limit("5/minute")
def login(
    request: Request,
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    user = db.query(Usuario).filter(Usuario.email == payload.email, Usuario.ativo.is_(True)).first()

    if user is None or not verify_password(payload.senha, user.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciais invalidas.",
        )

    return TokenResponse(
        access_token=create_access_token(user.email),
        refresh_token=create_refresh_token(user.email),
    )


@router.post("/refresh", response_model=TokenResponse)
@limiter.limit("10/minute")
def refresh_token(
    request: Request,
    payload: RefreshTokenRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    token_payload = decode_token(payload.refresh_token, expected_type="refresh")
    email = token_payload["sub"]

    user = db.query(Usuario).filter(Usuario.email == email, Usuario.ativo.is_(True)).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario nao encontrado ou inativo.",
        )

    return TokenResponse(
        access_token=create_access_token(user.email),
        refresh_token=create_refresh_token(user.email),
    )


@router.post("/logout")
def logout(
    credentials=Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticacao necessaria.",
        )

    payload = decode_token(credentials.credentials, expected_type="access", allow_revoked=True)
    email = payload["sub"]
    user = db.query(Usuario).filter(Usuario.email == email, Usuario.ativo.is_(True)).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario nao encontrado ou inativo.",
        )

    revoke_token_payload(payload)
    return {"detail": "Logout realizado com sucesso."}
