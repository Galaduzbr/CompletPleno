# Arquivo: backend/modules/tarefas/router.py (CORRIGIDO)

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Annotated, Optional

from backend.database import get_db
from backend.security import get_current_active_user
from backend.modules.users.schemas import User
from . import crud, schemas

router = APIRouter()

@router.post("/", response_model=schemas.Tarefa)
def create_tarefa(
    tarefa: schemas.TarefaCreate,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    # --- CORREÇÃO (user_id faltando) ---
    return crud.create_tarefa(db=db, tarefa=tarefa, user_id=current_user.id)


@router.get("/", response_model=List[schemas.Tarefa])
def read_tarefas(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    
    # --- CORREÇÃO (user_id faltando) ---
    return crud.get_tarefas(db=db, user_id=current_user.id, skip=skip, limit=limit)
    

@router.put("/{tarefa_id}/status", response_model=schemas.Tarefa)
def update_tarefa_status(
    tarefa_id: int,
    status_update: schemas.TarefaUpdate, 
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    if status_update.status is None:
        raise HTTPException(status_code=400, detail="Status é obrigatório")
        
    # --- CORREÇÃO (user_id faltando) ---
    db_tarefa = crud.update_tarefa(db, tarefa_id=tarefa_id, tarefa_update=status_update, user_id=current_user.id)
    
    if db_tarefa is None:
        raise HTTPException(status_code=404, detail="Tarefa não encontrada")
    return db_tarefa

@router.delete("/{tarefa_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tarefa(
    tarefa_id: int,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
):
    # --- CORREÇÃO (user_id faltando) ---
    db_tarefa = crud.delete_tarefa(db, tarefa_id=tarefa_id, user_id=current_user.id)
    
    if db_tarefa is None:
        raise HTTPException(status_code=404, detail="Tarefa não encontrada")
    return {"ok": True}
