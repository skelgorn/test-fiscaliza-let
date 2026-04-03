from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.ocorrencia import Ocorrencia, StatusEnum
from app.models.usuario import Usuario


router = APIRouter()


@router.get("/status-counts")
def get_status_counts(
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
) -> dict[str, int]:
    rows = db.query(Ocorrencia.status, func.count(Ocorrencia.id)).group_by(Ocorrencia.status).all()
    counts = {status.value: 0 for status in StatusEnum}

    for status, total in rows:
        counts[status.value] = total

    return counts
