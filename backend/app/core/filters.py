from dataclasses import dataclass
import enum

from fastapi import HTTPException, status
from sqlalchemy import String, cast


ALLOWED_OPERATORS = {"eq", "gt", "lt", "contains"}


@dataclass
class ParsedFilter:
    field: str
    operator: str
    value: str


def parse_filter(raw_filter: str) -> ParsedFilter:
    parts = raw_filter.split(":", 2)
    if len(parts) != 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Filtro invalido. Use o formato campo:operador:valor.",
        )

    field, operator, value = parts
    if operator not in ALLOWED_OPERATORS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Operador de filtro invalido.",
        )

    if not field or value == "":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Filtro invalido. Campo e valor sao obrigatorios.",
        )

    return ParsedFilter(field=field, operator=operator, value=value)


def build_filter_expression(model, raw_filter: str):
    parsed = parse_filter(raw_filter)
    column = getattr(model, parsed.field, None)

    if column is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Campo de filtro invalido.",
        )

    comparison_value = parsed.value
    enum_class = getattr(getattr(column, "type", None), "enum_class", None)
    if enum_class and issubclass(enum_class, enum.Enum):
        comparison_value = _parse_enum_value(enum_class, parsed.value)

    if parsed.operator == "eq":
        return column == comparison_value

    if parsed.operator == "gt":
        return column > comparison_value

    if parsed.operator == "lt":
        return column < comparison_value

    if parsed.operator == "contains":
        return cast(column, String).ilike(f"%{parsed.value}%")

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Operador de filtro invalido.",
    )


def _parse_enum_value(enum_class: type[enum.Enum], raw_value: str):
    for item in enum_class:
        if raw_value in {item.name, getattr(item, "value", None)}:
            return item

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Valor de filtro invalido para campo enumerado.",
    )
