from sqlalchemy import Column, Integer, String, Float
from backend.database import Base

class Produto(Base):
    __tablename__ = "produtos"
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True, nullable=False) 
    descricao = Column(String, nullable=True)
    mensalidade_reais = Column(Float, nullable=True)
