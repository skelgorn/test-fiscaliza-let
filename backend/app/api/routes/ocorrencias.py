from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.usuario import Usuario
from app.schemas.ocorrencia import (
    OcorrenciaCreate,
    OcorrenciaDetailResponse,
    OcorrenciaPaginatedResponse,
    OcorrenciaResponse,
    OcorrenciaStatusUpdate,
    OcorrenciaUpdate,
)
from app.services.ocorrencia_service import (
    create_ocorrencia,
    delete_ocorrencia,
    get_ocorrencia_or_404,
    list_ocorrencias,
    update_ocorrencia,
    update_ocorrencia_status,
)


router = APIRouter()


@router.get("", response_model=OcorrenciaPaginatedResponse)
def get_ocorrencias(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    filtro: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> OcorrenciaPaginatedResponse:
    items, total = list_ocorrencias(db, page=page, page_size=page_size, filtro=filtro)
    return OcorrenciaPaginatedResponse(
        items=[OcorrenciaResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{ocorrencia_id}", response_model=OcorrenciaDetailResponse)
def get_ocorrencia(
    ocorrencia_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> OcorrenciaDetailResponse:
    return OcorrenciaDetailResponse.model_validate(get_ocorrencia_or_404(db, ocorrencia_id))


@router.post("", response_model=OcorrenciaDetailResponse, status_code=201)
def post_ocorrencia(
    payload: OcorrenciaCreate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> OcorrenciaDetailResponse:
    return OcorrenciaDetailResponse.model_validate(create_ocorrencia(db, payload))


@router.put("/{ocorrencia_id}", response_model=OcorrenciaDetailResponse)
def put_ocorrencia(
    ocorrencia_id: int,
    payload: OcorrenciaUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> OcorrenciaDetailResponse:
    return OcorrenciaDetailResponse.model_validate(update_ocorrencia(db, ocorrencia_id, payload))


@router.patch("/{ocorrencia_id}/status", response_model=OcorrenciaDetailResponse)
def patch_ocorrencia_status(
    ocorrencia_id: int,
    payload: OcorrenciaStatusUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> OcorrenciaDetailResponse:
    return OcorrenciaDetailResponse.model_validate(
        update_ocorrencia_status(db, ocorrencia_id, payload)
    )


@router.delete("/{ocorrencia_id}", status_code=204)
def remove_ocorrencia(
    ocorrencia_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> None:
    delete_ocorrencia(db, ocorrencia_id)
