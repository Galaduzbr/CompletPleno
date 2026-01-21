# Arquivo: backend/modules/financeiro/models.py
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from backend.database import Base

class Fatura(Base):
    __tablename__ = "faturas"

    id = Column(Integer, primary_key=True, index=True)
    descricao = Column(String, nullable=False)
    valor = Column(Float, nullable=False)
    status = Column(String, index=True, default="Pendente")
    data_emissao = Column(Date)
    data_vencimento = Column(Date, index=True)
    
    # Vínculo com o Cliente (do Turno 94)
    empresa_id = Column(Integer, ForeignKey("empresas.id"))
    empresa = relationship("Empresa", back_populates="faturas")
    
    # vvv --- INÍCIO DA CORREÇÃO (Elo Perdido) --- vvv
    # Vínculo com o Vendedor (Módulo Users)
    vendedor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    vendedor = relationship("User", back_populates="faturas_vendidas")
    # ^^^ --- FIM DA CORREÇÃO --- ^^^
