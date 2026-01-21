# Arquivo: backend/modules/tarefas/models.py
# (Corrigido o erro de digitação 'back_pop_ulates')
# (Mantém 'empresa_id' e 'prioridade' como planejado)
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from backend.database import Base

class Tarefa(Base):
    __tablename__ = "tarefas"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String, nullable=False, index=True)
    descricao = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="A Fazer") 
    data_alarme = Column(DateTime, nullable=True)
    
    # Vínculo com o Dono/Atendente (Módulo Users)
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    # vvv --- INÍCIO DA CORREÇÃO (Erro de digitação) --- vvv
    owner = relationship("User", back_populates="tarefas")
    # ^^^ --- FIM DA CORREÇÃO --- ^^^
    
    # Vínculo com o Cliente (Módulo CRM)
    empresa_id = Column(Integer, ForeignKey("empresas.id"), nullable=True)
    
    # Prioridade (Baixa, Media, Alta)
    prioridade = Column(String, default="Baixa")
