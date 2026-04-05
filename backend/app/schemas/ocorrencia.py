from datetime import datetime

from pydantic import BaseModel, Field, field_validator, model_validator

from app.core.validators import sanitize_text, validate_closing_date, validate_cpf
from app.models.ocorrencia import StatusEnum


class OcorrenciaBase(BaseModel):
    cpf_cidadao: str = Field(min_length=11, max_length=14)
    descricao: str = Field(min_length=5, max_length=5000)
    categoria_id: int = Field(gt=0)
    prioridade_id: int = Field(gt=0)
    data_encerramento: datetime | None = None

    @field_validator("cpf_cidadao")
    @classmethod
    def validate_cpf_value(cls, value: str) -> str:
        return validate_cpf(value)

    @field_validator("descricao")
    @classmethod
    def sanitize_description(cls, value: str) -> str:
        sanitized = sanitize_text(value)
        if len(sanitized) < 5:
            raise ValueError("Descricao deve ter ao menos 5 caracteres.")
        return sanitized


class OcorrenciaCreate(OcorrenciaBase):
    pass


class OcorrenciaUpdate(BaseModel):
    cpf_cidadao: str | None = Field(default=None, min_length=11, max_length=14)
    descricao: str | None = Field(default=None, min_length=5, max_length=5000)
    categoria_id: int | None = Field(default=None, gt=0)
    prioridade_id: int | None = Field(default=None, gt=0)
    data_encerramento: datetime | None = None

    @field_validator("cpf_cidadao")
    @classmethod
    def validate_optional_cpf_value(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_cpf(value)

    @field_validator("descricao")
    @classmethod
    def sanitize_optional_description(cls, value: str | None) -> str | None:
        if value is None:
            return None

        sanitized = sanitize_text(value)
        if len(sanitized) < 5:
            raise ValueError("Descricao deve ter ao menos 5 caracteres.")
        return sanitized

    @model_validator(mode="after")
    def validate_dates(self):
        validate_closing_date(None, self.data_encerramento)
        return self


class OcorrenciaStatusUpdate(BaseModel):
    status: StatusEnum
    observacao: str | None = Field(default=None, max_length=255)

    @field_validator("observacao")
    @classmethod
    def sanitize_optional_observation(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return sanitize_text(value)


class CategoriaSummary(BaseModel):
    id: int
    nome: str

    model_config = {"from_attributes": True}


class PrioridadeSummary(BaseModel):
    id: int
    nome: str
    nivel: int

    model_config = {"from_attributes": True}


class HistoricoResponse(BaseModel):
    id: int
    status_anterior: str | None
    status_novo: str
    data_mudanca: datetime | None
    observacao: str | None

    model_config = {"from_attributes": True}


class OcorrenciaResponse(BaseModel):
    id: int
    cpf_cidadao: str
    descricao: str
    status: StatusEnum
    data_abertura: datetime | None
    data_encerramento: datetime | None
    categoria: CategoriaSummary
    prioridade: PrioridadeSummary

    model_config = {"from_attributes": True}


class OcorrenciaDetailResponse(OcorrenciaResponse):
    historico: list[HistoricoResponse] = []


class OcorrenciaPaginatedResponse(BaseModel):
    items: list[OcorrenciaResponse]
    total: int
    page: int
    page_size: int
