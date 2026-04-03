import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.db.session import SessionLocal
from app.models.categoria import Categoria
from app.models.prioridade import Prioridade


CATEGORIAS = [
    {"nome": "Reclamacao", "descricao": "Registro de reclamacao do cidadao."},
    {"nome": "Denuncia", "descricao": "Registro de denuncia do cidadao."},
    {"nome": "Solicitacao", "descricao": "Registro de solicitacao do cidadao."},
]

PRIORIDADES = [
    {"nome": "Baixa", "nivel": 1},
    {"nome": "Media", "nivel": 2},
    {"nome": "Alta", "nivel": 3},
    {"nome": "Critica", "nivel": 4},
]


def main() -> None:
    db = SessionLocal()
    try:
        for categoria_data in CATEGORIAS:
            exists = db.query(Categoria.id).filter(Categoria.nome == categoria_data["nome"]).first()
            if exists is None:
                db.add(Categoria(**categoria_data))

        for prioridade_data in PRIORIDADES:
            exists = db.query(Prioridade.id).filter(Prioridade.nome == prioridade_data["nome"]).first()
            if exists is None:
                db.add(Prioridade(**prioridade_data))

        db.commit()
    finally:
        db.close()

    print("Dados de referencia garantidos com sucesso.")


if __name__ == "__main__":
    main()
