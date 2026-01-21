# Arquivo: backend/modules/financeiro/router.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Annotated

from backend.database import get_db
from backend.security import get_current_active_user
from backend.modules.users.schemas import User
from . import crud, schemas

router = APIRouter()

# --- INÍCIO DO CÓDIGO NOVO ---
# (O placeholder anterior estava vazio)

# Rota de Melhoria (KPIs) (Turno 89)
@router.get("/kpis/", response_model=schemas.KPIs)
def read_kpis(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    """
    Retorna os KPIs financeiros (Total a Receber, Total Pago, Saldo).
    """
    return crud.get_kpis(db=db)

# Rota principal de Faturas (que estava faltando, causando o 404)
@router.get("/faturas/", response_model=List[schemas.Fatura])
def read_faturas(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    """
    Lista todas as faturas.
    """
    return crud.get_faturas(db=db, skip=skip, limit=limit)

@router.post("/faturas/", response_model=schemas.Fatura)
def create_fatura(
    fatura: schemas.FaturaCreate, 
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    """
    Cria uma nova fatura (usado pelo Módulo Produtos).
    """
    return crud.create_fatura(db=db, fatura=fatura)

@router.get("/faturas/{fatura_id}", response_model=schemas.Fatura)
def read_fatura(
    fatura_id: int, 
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    """
    Busca uma fatura específica pelo ID.
    """
    db_fatura = crud.get_fatura(db, fatura_id=fatura_id)
    if db_fatura is None:
        raise HTTPException(status_code=404, detail="Fatura não encontrada")
    return db_fatura

@router.put("/faturas/{fatura_id}", response_model=schemas.Fatura)
def update_fatura(
    fatura_id: int,
    fatura_update: schemas.FaturaUpdate,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    """
    Atualiza uma fatura (ex: muda o valor ou status para 'Pago').
    """
    db_fatura = crud.update_fatura(db, fatura_id=fatura_id, fatura_update=fatura_update)
    if db_fatura is None:
        raise HTTPException(status_code=404, detail="Fatura não encontrada")
    return db_fatura

@router.delete("/faturas/{fatura_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_fatura(
    fatura_id: int,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    """
    Deleta uma fatura.
    """
    db_fatura = crud.delete_fatura(db, fatura_id=fatura_id)
    if db_fatura is None:
        raise HTTPException(status_code=404, detail="Fatura não encontrada")
    return {"ok": True}

# --- FIM DO CÓDIGO NOVO ---
