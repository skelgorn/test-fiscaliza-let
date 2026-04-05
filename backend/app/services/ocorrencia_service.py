from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload, selectinload

from app.core.filters import build_filter_expression
from app.core.validators import validate_closing_date
from app.models.categoria import Categoria
from app.models.historico import Historico
from app.models.ocorrencia import Ocorrencia, StatusEnum
from app.models.prioridade import Prioridade
from app.schemas.ocorrencia import (
    OcorrenciaCreate,
    OcorrenciaStatusUpdate,
    OcorrenciaUpdate,
)


ALLOWED_STATUS_TRANSITIONS = {
    StatusEnum.aberta: {StatusEnum.em_analise, StatusEnum.cancelada},
    StatusEnum.em_analise: {StatusEnum.em_andamento},
    StatusEnum.em_andamento: {StatusEnum.resolvida},
    StatusEnum.resolvida: {StatusEnum.fechada},
    StatusEnum.fechada: set(),
    StatusEnum.cancelada: set(),
}

TERMINAL_STATUSES = {StatusEnum.resolvida, StatusEnum.fechada, StatusEnum.cancelada}


def ensure_reference_exists(db: Session, categoria_id: int, prioridade_id: int) -> None:
    categoria = db.query(Categoria.id).filter(Categoria.id == categoria_id).first()
    if categoria is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Categoria nao encontrada.",
        )

    prioridade = db.query(Prioridade.id).filter(Prioridade.id == prioridade_id).first()
    if prioridade is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prioridade nao encontrada.",
        )


def get_ocorrencia_or_404(db: Session, ocorrencia_id: int) -> Ocorrencia:
    ocorrencia = (
        db.query(Ocorrencia)
        .options(
            joinedload(Ocorrencia.categoria),
            joinedload(Ocorrencia.prioridade),
            selectinload(Ocorrencia.historico),
        )
        .filter(Ocorrencia.id == ocorrencia_id)
        .first()
    )
    if ocorrencia is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ocorrencia nao encontrada.",
        )
    return ocorrencia


def list_ocorrencias(
    db: Session,
    page: int,
    page_size: int,
    filtro: str | None,
) -> tuple[list[Ocorrencia], int]:
    query = db.query(Ocorrencia).options(
        joinedload(Ocorrencia.categoria),
        joinedload(Ocorrencia.prioridade),
    )

    if filtro:
        query = query.filter(build_filter_expression(Ocorrencia, filtro))

    total = query.count()
    items = (
        query.order_by(Ocorrencia.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return items, total


def create_ocorrencia(db: Session, payload: OcorrenciaCreate) -> Ocorrencia:
    ensure_reference_exists(db, payload.categoria_id, payload.prioridade_id)

    opened_at = datetime.now(timezone.utc)
    validate_closing_date(opened_at, payload.data_encerramento)

    ocorrencia = Ocorrencia(
        cpf_cidadao=payload.cpf_cidadao,
        descricao=payload.descricao,
        categoria_id=payload.categoria_id,
        prioridade_id=payload.prioridade_id,
        data_abertura=opened_at,
        data_encerramento=payload.data_encerramento,
        status=StatusEnum.aberta,
    )

    ocorrencia._historico_observacao = "Ocorrencia criada."
    db.add(ocorrencia)
    db.commit()
    db.refresh(ocorrencia)
    return get_ocorrencia_or_404(db, ocorrencia.id)


def update_ocorrencia(db: Session, ocorrencia_id: int, payload: OcorrenciaUpdate) -> Ocorrencia:
    ocorrencia = get_ocorrencia_or_404(db, ocorrencia_id)

    update_data = payload.model_dump(exclude_unset=True)
    categoria_id = update_data.get("categoria_id", ocorrencia.categoria_id)
    prioridade_id = update_data.get("prioridade_id", ocorrencia.prioridade_id)
    ensure_reference_exists(db, categoria_id, prioridade_id)

    opened_at = ocorrencia.data_abertura
    closed_at = update_data.get("data_encerramento", ocorrencia.data_encerramento)
    validate_closing_date(opened_at, closed_at)

    for field, value in update_data.items():
        setattr(ocorrencia, field, value)

    db.commit()
    db.refresh(ocorrencia)
    return get_ocorrencia_or_404(db, ocorrencia.id)


def validate_status_transition(current_status: StatusEnum, new_status: StatusEnum) -> None:
    if new_status == StatusEnum.cancelada and current_status != StatusEnum.aberta:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cancelamento so e permitido quando a ocorrencia estiver Aberta.",
        )

    if new_status not in ALLOWED_STATUS_TRANSITIONS[current_status]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Transicao de status invalida.",
        )


def update_ocorrencia_status(
    db: Session,
    ocorrencia_id: int,
    payload: OcorrenciaStatusUpdate,
) -> Ocorrencia:
    ocorrencia = get_ocorrencia_or_404(db, ocorrencia_id)

    if ocorrencia.status == payload.status:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Novo status deve ser diferente do status atual.",
        )

    validate_status_transition(ocorrencia.status, payload.status)

    ocorrencia.status = payload.status
    ocorrencia._historico_observacao = payload.observacao

    if payload.status in TERMINAL_STATUSES and ocorrencia.data_encerramento is None:
        ocorrencia.data_encerramento = datetime.now(timezone.utc)
    elif payload.status not in TERMINAL_STATUSES:
        ocorrencia.data_encerramento = None

    db.commit()
    db.refresh(ocorrencia)
    return get_ocorrencia_or_404(db, ocorrencia.id)


def delete_ocorrencia(db: Session, ocorrencia_id: int) -> None:
    ocorrencia = db.query(Ocorrencia).filter(Ocorrencia.id == ocorrencia_id).first()
    if ocorrencia is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ocorrencia nao encontrada.",
        )

    db.query(Historico).filter(Historico.ocorrencia_id == ocorrencia_id).delete()
    db.delete(ocorrencia)
    db.commit()
