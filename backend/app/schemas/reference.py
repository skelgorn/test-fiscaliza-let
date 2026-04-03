from pydantic import BaseModel, Field, field_validator

from app.core.validators import sanitize_text


class CategoriaBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: str | None = Field(default=None, max_length=255)

    @field_validator("nome")
    @classmethod
    def sanitize_name(cls, value: str) -> str:
        sanitized = sanitize_text(value)
        if len(sanitized) < 2:
            raise ValueError("Nome deve ter ao menos 2 caracteres.")
        return sanitized

    @field_validator("descricao")
    @classmethod
    def sanitize_description(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return sanitize_text(value)


class CategoriaCreate(CategoriaBase):
    pass


class CategoriaUpdate(CategoriaBase):
    nome: str | None = Field(default=None, min_length=2, max_length=100)


class CategoriaResponse(CategoriaBase):
    id: int

    model_config = {"from_attributes": True}


class PrioridadeBase(BaseModel):
    nome: str = Field(min_length=2, max_length=50)
    nivel: int = Field(ge=1, le=10)

    @field_validator("nome")
    @classmethod
    def sanitize_name(cls, value: str) -> str:
        sanitized = sanitize_text(value)
        if len(sanitized) < 2:
            raise ValueError("Nome deve ter ao menos 2 caracteres.")
        return sanitized


class PrioridadeCreate(PrioridadeBase):
    pass


class PrioridadeUpdate(PrioridadeBase):
    nome: str | None = Field(default=None, min_length=2, max_length=50)
    nivel: int | None = Field(default=None, ge=1, le=10)


class PrioridadeResponse(PrioridadeBase):
    id: int

    model_config = {"from_attributes": True}


class CategoriaPaginatedResponse(BaseModel):
    items: list[CategoriaResponse]
    total: int
    page: int
    page_size: int


class PrioridadePaginatedResponse(BaseModel):
    items: list[PrioridadeResponse]
    total: int
    page: int
    page_size: int
