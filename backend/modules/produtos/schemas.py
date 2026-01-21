# Arquivo: backend/modules/produtos/schemas.py
from pydantic import BaseModel, ConfigDict, computed_field
from typing import Optional

# Esta classe base não muda
class ProdutoBase(BaseModel):
    nome: str
    descricao: Optional[str] = None
    mensalidade_reais: Optional[float] = None

# Esta classe de criação não muda
class ProdutoCreate(ProdutoBase):
    pass

# --- INÍCIO DA CORREÇÃO ---
# Esta é a classe que o frontend recebe (o Response Model)
class Produto(ProdutoBase):
    id: int
    
    # Configuração para Pydantic v2 (substitui o orm_mode)
    model_config = ConfigDict(from_attributes=True) 

    # Campo dinâmico para 'preco'
    # O frontend espera 'preco', então copiamos o valor de 'mensalidade_reais'
    @computed_field
    @property
    def preco(self) -> Optional[float]:
        return self.mensalidade_reais

    # Campo dinâmico para 'categoria'
    # O frontend precisa disso para desabilitar o botão (lógica do multicalculo)
    @computed_field
    @property
    def categoria(self) -> str:
        # Se a mensalidade for Nula (como no item "Premium"), marca como Premium
        if self.mensalidade_reais is None:
            return "Premium"
        else:
            return "Padrão"
# --- FIM DA CORREÇÃO ---
