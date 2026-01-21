# Arquivo: backend/modules/financeiro/schemas.py
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date

# --- INÍCIO DO CÓDIGO NOVO ---
# (O placeholder anterior estava vazio)

# Schema base para validação
class FaturaBase(BaseModel):
    descricao: str
    valor: float
    status: Optional[str] = "Pendente"
    data_emissao: Optional[date] = None
    data_vencimento: Optional[date] = None
    empresa_id: Optional[int] = None

# Schema usado para criar uma nova fatura
class FaturaCreate(FaturaBase):
    pass

# Schema usado para atualizar uma fatura (todos os campos são opcionais)
class FaturaUpdate(BaseModel):
    descricao: Optional[str] = None
    valor: Optional[float] = None
    status: Optional[str] = None
    data_vencimento: Optional[date] = None
    empresa_id: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)

# Schema usado para retornar dados da API (inclui o ID)
class Fatura(FaturaBase):
    id: int
    
    # Configuração para Pydantic v2 (substitui o orm_mode)
    model_config = ConfigDict(from_attributes=True)

# Schema para os KPIs (Melhoria do Turno 89)
class KPIs(BaseModel):
    total_receber: float
    total_pago: float
    saldo_atual: float
    
# --- FIM DO CÓDIGO NOVO ---
