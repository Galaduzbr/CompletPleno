# Arquivo: backend/modules/crm/router.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Annotated

from backend.database import get_db
from backend.security import get_current_active_user
from backend.modules.users.schemas import User
from . import crud, schemas

router = APIRouter()

@router.get("/empresas/", response_model=List[schemas.Empresa])
def read_empresas(
    # vvv --- CORREÇÃO DA ORDEM --- vvv
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db),
    # ^^^ -------------------------- ^^^
    skip: int = 0,
    limit: int = 100
):
    return crud.get_empresas(db=db, skip=skip, limit=limit)

@router.post("/empresas/", response_model=schemas.Empresa)
def create_empresa(
    empresa: schemas.EmpresaCreate, 
    # vvv --- CORREÇÃO DA ORDEM --- vvv
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
    # ^^^ -------------------------- ^^^
):
    db_empresa = crud.get_empresa_by_cnpj(db, cnpj=empresa.cnpj)
    if db_empresa:
        raise HTTPException(status_code=400, detail="CNPJ já cadastrado")
    return crud.create_empresa(db=db, empresa=empresa)

@router.get("/empresas/{empresa_id}", response_model=schemas.Empresa)
def read_empresa(
    empresa_id: int, 
    # vvv --- CORREÇÃO DA ORDEM --- vvv
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
    # ^^^ -------------------------- ^^^
):
    db_empresa = crud.get_empresa(db, empresa_id=empresa_id)
    if db_empresa is None:
        raise HTTPException(status_code=404, detail="Empresa não encontrada")
    return db_empresa

@router.put("/empresas/{empresa_id}", response_model=schemas.Empresa)
def update_empresa(
    empresa_id: int,
    empresa_update: schemas.EmpresaUpdate,
    # vvv --- CORREÇÃO DA ORDEM --- vvv
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
    # ^^^ -------------------------- ^^^
):
    db_empresa = crud.update_empresa(db, empresa_id=empresa_id, empresa_update=empresa_update)
    if db_empresa is None:
        raise HTTPException(status_code=404, detail="Empresa não encontrada")
    return db_empresa

@router.delete("/empresas/{empresa_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_empresa(
    empresa_id: int,
    # vvv --- CORREÇÃO DA ORDEM --- vvv
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
    # ^^^ -------------------------- ^^^
):
    db_empresa = crud.delete_empresa(db, empresa_id=empresa_id)
    if db_empresa is None:
        raise HTTPException(status_code=404, detail="Empresa não encontrada")
    return {"ok": True}
