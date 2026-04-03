import sys
from pathlib import Path

from sqlalchemy.orm import Session

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core.security import get_password_hash
from app.db.session import SessionLocal
from app.models.usuario import Usuario


DEFAULT_ADMIN = {
    "nome": "Admin Fiscaliza",
    "email": "admin@fiscaliza.local",
    "senha": "Admin@123",
}


def create_admin(db: Session) -> bool:
    existing_user = db.query(Usuario).filter(Usuario.email == DEFAULT_ADMIN["email"]).first()
    if existing_user is not None:
        return False

    admin = Usuario(
        nome=DEFAULT_ADMIN["nome"],
        email=DEFAULT_ADMIN["email"],
        senha_hash=get_password_hash(DEFAULT_ADMIN["senha"]),
        ativo=True,
    )
    db.add(admin)
    db.commit()
    return True


def main() -> None:
    db = SessionLocal()
    try:
        created = create_admin(db)
    finally:
        db.close()

    if created:
        print("Admin inicial criado com sucesso.")
        print(f"Email: {DEFAULT_ADMIN['email']}")
        print(f"Senha: {DEFAULT_ADMIN['senha']}")
    else:
        print("Admin inicial ja existe.")


if __name__ == "__main__":
    main()
