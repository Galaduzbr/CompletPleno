from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from backend.database import Base

class Placeholder(Base):
    __tablename__ = 'configuracoes_placeholder'
    id = Column(Integer, primary_key=True)

# (Adiciona o relacionamento reverso de Tarefas (Turno 67) ao users/models.py)
# (O script já fez isso no Galho 'users', então aqui apenas garantimos o 'tarefas')
