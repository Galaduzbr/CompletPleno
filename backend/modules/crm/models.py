# Arquivo: backend/modules/crm/models.py
from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from backend.database import Base

# --- CÓDIGO NOVO (do Turno 93) ---

class Empresa(Base):
    __tablename__ = "empresas"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False, index=True)
    cnpj = Column(String, unique=True, index=True, nullable=True)
    email = Column(String, unique=True, index=True, nullable=True)
    telefone = Column(String, nullable=True)
    setor = Column(String, nullable=True)
    endereco = Column(String, nullable=True)
    cidade = Column(String, nullable=True)
    estado = Column(String, nullable=True)
    
    # Relacionamento com o módulo Financeiro
    # (Este vínculo agora vai funcionar)
    faturas = relationship("Fatura", back_populates="empresa")

# --- FIM DO CÓDIGO NOVO ---
