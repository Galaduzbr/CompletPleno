# Arquivo: backend/modules/tarefas/schemas.py
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

# (O placeholder original será substituído)

class TarefaBase(BaseModel):
    titulo: str
    descricao: Optional[str] = None
    status: Optional[str] = "A Fazer"
    data_alarme: Optional[datetime] = None
    
    # vvv --- INÍCIO DA CORREÇÃO (Prioridade) --- vvv
    prioridade: Optional[str] = "Baixa"
    # ^^^ --- FIM DA CORREÇÃO --- ^^^
    
    empresa_id: Optional[int] = None
    owner_id: Optional[int] = None

class TarefaCreate(TarefaBase):
    pass

class TarefaUpdate(BaseModel):
    titulo: Optional[str] = None
    descricao: Optional[str] = None
    status: Optional[str] = None
    data_alarme: Optional[datetime] = None
    prioridade: Optional[str] = None
    empresa_id: Optional[int] = None
    owner_id: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)

class Tarefa(TarefaBase):
    id: int
    
    # Configuração para Pydantic v2 (substitui o orm_mode)
    model_config = ConfigDict(from_attributes=True)
