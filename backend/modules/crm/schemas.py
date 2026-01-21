# Arquivo: backend/modules/crm/schemas.py
from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional

# --- INÍCIO DO CÓDIGO NOVO ---
# (O placeholder anterior estava vazio)

# Schema base para validação
class EmpresaBase(BaseModel):
    nome: str
    cnpj: Optional[str] = None
    email: Optional[EmailStr] = None
    telefone: Optional[str] = None
    setor: Optional[str] = None
    endereco: Optional[str] = None
    cidade: Optional[str] = None
    estado: Optional[str] = None
    
# Schema usado para criar uma nova empresa
class EmpresaCreate(EmpresaBase):
    pass

# Schema usado para atualizar uma empresa (todos os campos são opcionais)
class EmpresaUpdate(BaseModel):
    nome: Optional[str] = None
    cnpj: Optional[str] = None
    email: Optional[EmailStr] = None
    telefone: Optional[str] = None
    setor: Optional[str] = None
    endereco: Optional[str] = None
    cidade: Optional[str] = None
    estado: Optional[str] = None
    model_config = ConfigDict(from_attributes=True) # Usa model_config para Pydantic v2+

# Schema usado para retornar dados da API (inclui o ID)
class Empresa(EmpresaBase):
    id: int
    
    # Configuração para Pydantic v2 (substitui o orm_mode)
    model_config = ConfigDict(from_attributes=True) 

# --- FIM DO CÓDIGO NOVO ---
