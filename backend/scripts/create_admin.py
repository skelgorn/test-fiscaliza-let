import sys
from pathlib import Path

from sqlalchemy.orm import Session

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core.config import settings
from app.core.security import get_password_hash
from app.db.session import SessionLocal
from app.models.usuario import Usuario


DEFAULT_ADMIN = {
    "nome": settings.DEFAULT_ADMIN_NAME,
    "email": settings.DEFAULT_ADMIN_EMAIL,
    "senha": settings.DEFAULT_ADMIN_PASSWORD,
}


def create_admin(db: Session) -> str:
    existing_user = db.query(Usuario).filter(Usuario.email == DEFAULT_ADMIN["email"]).first()
    if existing_user is not None:
        existing_user.nome = DEFAULT_ADMIN["nome"]
        existing_user.senha_hash = get_password_hash(DEFAULT_ADMIN["senha"])
        existing_user.ativo = True
        db.commit()
        return "updated"

    admin = Usuario(
        nome=DEFAULT_ADMIN["nome"],
        email=DEFAULT_ADMIN["email"],
        senha_hash=get_password_hash(DEFAULT_ADMIN["senha"]),
        ativo=True,
    )
    db.add(admin)
    db.commit()
    return "created"


def main() -> None:
    db = SessionLocal()
    try:
        result = create_admin(db)
    finally:
        db.close()

    if result == "created":
        print("Admin inicial criado com sucesso.")
        print(f"Email: {DEFAULT_ADMIN['email']}")
        print("Senha carregada da configuracao local do ambiente.")
    else:
        print("Admin inicial atualizado com sucesso.")
        print(f"Email: {DEFAULT_ADMIN['email']}")
        print("Senha carregada da configuracao local do ambiente.")


if __name__ == "__main__":
    main()
