# Arquivo: backend/modules/users/models.py
from sqlalchemy import Boolean, Column, Integer, String
from sqlalchemy.orm import relationship 
from backend.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True)
    full_name = Column(String)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    role = Column(String, default="user") 
    
    # Vínculo com Tarefas (do Turno 11)
    tarefas = relationship("Tarefa", back_populates="owner") 
    
    # vvv --- INÍCIO DA CORREÇÃO (Elo Perdido) --- vvv
    # Vínculo reverso com Faturas (Módulo Financeiro)
    faturas_vendidas = relationship("Fatura", back_populates="vendedor")
    # ^^^ --- FIM DA CORREÇÃO --- ^^^
