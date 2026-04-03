from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.usuario import Usuario
from app.schemas.reference import (
    CategoriaCreate,
    CategoriaPaginatedResponse,
    CategoriaResponse,
    CategoriaUpdate,
    PrioridadeCreate,
    PrioridadePaginatedResponse,
    PrioridadeResponse,
    PrioridadeUpdate,
)
from app.services.reference_service import (
    create_categoria,
    create_prioridade,
    delete_categoria,
    delete_prioridade,
    list_categorias_paginated,
    list_prioridades_paginated,
    update_categoria,
    update_prioridade,
)


router = APIRouter()


@router.get("/categorias", response_model=CategoriaPaginatedResponse)
def get_categorias(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> CategoriaPaginatedResponse:
    items, total = list_categorias_paginated(db, page=page, page_size=page_size)
    return CategoriaPaginatedResponse(
        items=[CategoriaResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post("/categorias", response_model=CategoriaResponse, status_code=status.HTTP_201_CREATED)
def post_categoria(
    payload: CategoriaCreate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> CategoriaResponse:
    return CategoriaResponse.model_validate(create_categoria(db, payload))


@router.put("/categorias/{categoria_id}", response_model=CategoriaResponse)
def put_categoria(
    categoria_id: int,
    payload: CategoriaUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> CategoriaResponse:
    return CategoriaResponse.model_validate(update_categoria(db, categoria_id, payload))


@router.delete("/categorias/{categoria_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_categoria(
    categoria_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> None:
    delete_categoria(db, categoria_id)


@router.get("/prioridades", response_model=PrioridadePaginatedResponse)
def get_prioridades(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> PrioridadePaginatedResponse:
    items, total = list_prioridades_paginated(db, page=page, page_size=page_size)
    return PrioridadePaginatedResponse(
        items=[PrioridadeResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post("/prioridades", response_model=PrioridadeResponse, status_code=status.HTTP_201_CREATED)
def post_prioridade(
    payload: PrioridadeCreate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> PrioridadeResponse:
    return PrioridadeResponse.model_validate(create_prioridade(db, payload))


@router.put("/prioridades/{prioridade_id}", response_model=PrioridadeResponse)
def put_prioridade(
    prioridade_id: int,
    payload: PrioridadeUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> PrioridadeResponse:
    return PrioridadeResponse.model_validate(update_prioridade(db, prioridade_id, payload))


@router.delete("/prioridades/{prioridade_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_prioridade(
    prioridade_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> None:
    delete_prioridade(db, prioridade_id)
