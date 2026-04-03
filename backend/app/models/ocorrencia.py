from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, event, inspect
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.base import Base
from app.models.historico import Historico

class StatusEnum(str, enum.Enum):
    aberta = "Aberta"
    em_analise = "Em Analise"
    em_andamento = "Em Andamento"
    resolvida = "Resolvida"
    fechada = "Fechada"
    cancelada = "Cancelada"

class Ocorrencia(Base):
    __tablename__ = "ocorrencias"

    id = Column(Integer, primary_key=True, index=True)
    cpf_cidadao = Column(String(11), nullable=False)
    descricao = Column(Text, nullable=False)
    status = Column(Enum(StatusEnum), default=StatusEnum.aberta, nullable=False)
    data_abertura = Column(DateTime(timezone=True), server_default=func.now())
    data_encerramento = Column(DateTime(timezone=True), nullable=True)

    categoria_id = Column(Integer, ForeignKey("categorias.id"), nullable=False)
    prioridade_id = Column(Integer, ForeignKey("prioridades.id"), nullable=False)

    categoria = relationship("Categoria")
    prioridade = relationship("Prioridade")
    historico = relationship("Historico", back_populates="ocorrencia")


@event.listens_for(Ocorrencia, "after_insert")
def create_initial_history(mapper, connection, target) -> None:
    connection.execute(
        Historico.__table__.insert().values(
            ocorrencia_id=target.id,
            status_anterior=None,
            status_novo=target.status.value,
            observacao=getattr(target, "_historico_observacao", None),
        )
    )


@event.listens_for(Ocorrencia, "before_update")
def capture_status_change(mapper, connection, target) -> None:
    history = inspect(target).attrs.status.history
    if not history.has_changes():
        target._status_change = None
        return

    previous_status = history.deleted[0] if history.deleted else None
    new_status = history.added[0] if history.added else target.status
    target._status_change = (previous_status, new_status)


@event.listens_for(Ocorrencia, "after_update")
def create_status_history(mapper, connection, target) -> None:
    status_change = getattr(target, "_status_change", None)
    if status_change is None:
        return

    previous_status, new_status = status_change
    connection.execute(
        Historico.__table__.insert().values(
            ocorrencia_id=target.id,
            status_anterior=previous_status.value if previous_status else None,
            status_novo=new_status.value,
            observacao=getattr(target, "_historico_observacao", None),
        )
    )
    target._status_change = None
    target._historico_observacao = None
