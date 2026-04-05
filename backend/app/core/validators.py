import re
from datetime import datetime, timezone


CPF_DIGITS_RE = re.compile(r"\D")
SCRIPT_TAG_RE = re.compile(r"<script\b[^>]*>.*?</script>", re.IGNORECASE | re.DOTALL)
HTML_TAG_RE = re.compile(r"<[^>]+>")


def sanitize_digits(value: str) -> str:
    return CPF_DIGITS_RE.sub("", value or "")


def validate_cpf(cpf: str) -> str:
    digits = sanitize_digits(cpf)

    if len(digits) != 11:
        raise ValueError("CPF deve conter 11 digitos.")

    if digits == digits[0] * 11:
        raise ValueError("CPF invalido.")

    for index in range(9, 11):
        total = sum(int(digits[num]) * ((index + 1) - num) for num in range(index))
        check_digit = ((total * 10) % 11) % 10
        if check_digit != int(digits[index]):
            raise ValueError("CPF invalido.")

    return digits


def validate_closing_date(
    opened_at: datetime | None,
    closed_at: datetime | None,
) -> datetime | None:
    if closed_at is None:
        return None

    opened_at = normalize_datetime(opened_at)
    closed_at = normalize_datetime(closed_at)

    if opened_at is not None and closed_at < opened_at:
        raise ValueError("A data de encerramento nao pode ser anterior a data de abertura.")

    return closed_at


def sanitize_text(value: str) -> str:
    sanitized = value or ""
    sanitized = SCRIPT_TAG_RE.sub("", sanitized)
    sanitized = HTML_TAG_RE.sub("", sanitized)
    return " ".join(sanitized.split()).strip()


def normalize_datetime(value: datetime | None) -> datetime | None:
    if value is None:
        return None

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)
