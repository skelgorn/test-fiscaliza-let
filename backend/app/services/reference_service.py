from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.categoria import Categoria
from app.models.ocorrencia import Ocorrencia
from app.models.prioridade import Prioridade
from app.schemas.reference import (
    CategoriaCreate,
    CategoriaUpdate,
    PrioridadeCreate,
    PrioridadeUpdate,
)


def list_categorias(db: Session) -> list[Categoria]:
    return db.query(Categoria).order_by(Categoria.nome.asc()).all()


def list_categorias_paginated(
    db: Session,
    page: int,
    page_size: int,
) -> tuple[list[Categoria], int]:
    query = db.query(Categoria).order_by(Categoria.nome.asc())
    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return items, total


def create_categoria(db: Session, payload: CategoriaCreate) -> Categoria:
    existing = db.query(Categoria.id).filter(Categoria.nome == payload.nome).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Categoria ja existe.")

    categoria = Categoria(**payload.model_dump())
    db.add(categoria)
    db.commit()
    db.refresh(categoria)
    return categoria


def update_categoria(db: Session, categoria_id: int, payload: CategoriaUpdate) -> Categoria:
    categoria = db.query(Categoria).filter(Categoria.id == categoria_id).first()
    if categoria is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Categoria nao encontrada.")

    data = payload.model_dump(exclude_unset=True)
    if "nome" in data:
        existing = (
            db.query(Categoria.id)
            .filter(Categoria.nome == data["nome"], Categoria.id != categoria_id)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Categoria ja existe.",
            )

    for field, value in data.items():
        setattr(categoria, field, value)

    db.commit()
    db.refresh(categoria)
    return categoria


def delete_categoria(db: Session, categoria_id: int) -> None:
    categoria = db.query(Categoria).filter(Categoria.id == categoria_id).first()
    if categoria is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Categoria nao encontrada.")

    has_dependencies = (
        db.query(Ocorrencia.id)
        .filter(Ocorrencia.categoria_id == categoria_id)
        .first()
    )
    if has_dependencies:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Categoria possui ocorrencias vinculadas e nao pode ser removida.",
        )

    db.delete(categoria)
    db.commit()


def list_prioridades(db: Session) -> list[Prioridade]:
    return db.query(Prioridade).order_by(Prioridade.nivel.asc()).all()


def list_prioridades_paginated(
    db: Session,
    page: int,
    page_size: int,
) -> tuple[list[Prioridade], int]:
    query = db.query(Prioridade).order_by(Prioridade.nivel.asc())
    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return items, total


def create_prioridade(db: Session, payload: PrioridadeCreate) -> Prioridade:
    existing = db.query(Prioridade.id).filter(Prioridade.nome == payload.nome).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Prioridade ja existe.")

    prioridade = Prioridade(**payload.model_dump())
    db.add(prioridade)
    db.commit()
    db.refresh(prioridade)
    return prioridade


def update_prioridade(db: Session, prioridade_id: int, payload: PrioridadeUpdate) -> Prioridade:
    prioridade = db.query(Prioridade).filter(Prioridade.id == prioridade_id).first()
    if prioridade is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prioridade nao encontrada.",
        )

    data = payload.model_dump(exclude_unset=True)
    if "nome" in data:
        existing = (
            db.query(Prioridade.id)
            .filter(Prioridade.nome == data["nome"], Prioridade.id != prioridade_id)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Prioridade ja existe.",
            )

    for field, value in data.items():
        setattr(prioridade, field, value)

    db.commit()
    db.refresh(prioridade)
    return prioridade


def delete_prioridade(db: Session, prioridade_id: int) -> None:
    prioridade = db.query(Prioridade).filter(Prioridade.id == prioridade_id).first()
    if prioridade is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prioridade nao encontrada.",
        )

    has_dependencies = (
        db.query(Ocorrencia.id)
        .filter(Ocorrencia.prioridade_id == prioridade_id)
        .first()
    )
    if has_dependencies:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Prioridade possui ocorrencias vinculadas e nao pode ser removida.",
        )

    db.delete(prioridade)
    db.commit()
