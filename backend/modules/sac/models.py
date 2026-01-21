# Arquivo: backend/modules/sac/models.py
# (Substitui o ClienteSAC pelo modelo de Ticket)
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from backend.database import Base
from datetime import datetime

# --- INÍCIO DO CÓDIGO NOVO (Turno 159) ---
class Ticket(Base):
    __tablename__ = "sac_tickets"

    id = Column(Integer, primary_key=True, index=True)
    assunto = Column(String, nullable=False, index=True)
    descricao = Column(Text, nullable=True)
    status = Column(String, index=True, default="Aberto") # Ex: Aberto, Em Andamento, Resolvido
    prioridade = Column(String, default="Baixa") # Ex: Baixa, Media, Alta
    tipo = Column(String, nullable=True) # Ex: Fiscal, Contábil, Dúvida
    
    data_abertura = Column(DateTime, default=datetime.now)
    prazo = Column(DateTime, nullable=True) # O "Prazo (Atrasado)"
    
    # Vínculo com o Cliente (Módulo CRM)
    empresa_id = Column(Integer, ForeignKey("empresas.id"), nullable=True)
    # (Ainda não vamos criar o vínculo reverso no 'crm/models.py' para manter simples)
    
    # Vínculo com o Atendente (Módulo Users)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)

# --- FIM DO CÓDIGO NOVO ---
