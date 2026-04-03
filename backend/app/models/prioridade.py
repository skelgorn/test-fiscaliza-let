from sqlalchemy import Column, Integer, String
from app.db.base import Base

class Prioridade(Base):
    __tablename__ = "prioridades"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(50), unique=True, nullable=False)
    nivel = Column(Integer, nullable=False)