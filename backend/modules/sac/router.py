# Arquivo: backend/modules/sac/router.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Annotated, Optional

from backend.database import get_db
from backend.security import get_current_active_user
from backend.modules.users.schemas import User
from . import crud, schemas

router = APIRouter()

# --- INÍCIO DO CÓDIGO NOVO ---
# (Substitui o placeholder)
# (Cria a rota /api/sac/clientes/ que estava faltando)

@router.post("/clientes/", response_model=schemas.ClienteSAC)
def create_cliente_sac(
    cliente: schemas.ClienteSACCreate,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    if cliente.documento:
        db_cliente = crud.get_cliente_by_documento(db, documento=cliente.documento)
        if db_cliente:
            raise HTTPException(status_code=400, detail="Documento (CPF/CNPJ) já cadastrado")
    return crud.create_cliente(db=db, cliente=cliente)

@router.get("/clientes/", response_model=List[schemas.ClienteSAC])
def read_clientes_sac(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    nome: Optional[str] = None # Para o filtro de busca
):
    return crud.get_clientes(db=db, skip=skip, limit=limit, nome=nome)

@router.get("/clientes/{cliente_id}", response_model=schemas.ClienteSAC)
def read_cliente_sac(
    cliente_id: int,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    db_cliente = crud.get_cliente_by_id(db, cliente_id=cliente_id)
    if db_cliente is None:
        raise HTTPException(status_code=404, detail="Cliente SAC não encontrado")
    return db_cliente

@router.delete("/clientes/{cliente_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_cliente_sac(
    cliente_id: int,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    db_cliente = crud.delete_cliente(db, cliente_id=cliente_id)
    if db_cliente is None:
        raise HTTPException(status_code=404, detail="Cliente SAC não encontrado")
    return {"ok": True}

# --- FIM DO CÓDIGO NOVO ---
