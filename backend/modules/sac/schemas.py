# Arquivo: backend/modules/sac/schemas.py
from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional

# --- INÍCIO DO CÓDIGO NOVO ---
# (Substitui o placeholder)
# (Define o ClienteSAC, conforme o frontend)

# Schema base para validação
class ClienteSACBase(BaseModel):
    nome: str
    email: Optional[EmailStr] = None
    telefone: Optional[str] = None
    tipo: Optional[str] = None # "Pessoa Física" ou "Pessoa Jurídica"
    documento: Optional[str] = None # CPF/CNPJ
    observacoes: Optional[str] = None
    
# Schema usado para criar um novo cliente
class ClienteSACCreate(ClienteSACBase):
    pass

# Schema usado para retornar dados da API (inclui o ID)
class ClienteSAC(ClienteSACBase):
    id: int
    
    # Configuração para Pydantic v2 (substitui o orm_mode)
    model_config = ConfigDict(from_attributes=True) 

# --- FIM DO CÓDIGO NOVO ---
