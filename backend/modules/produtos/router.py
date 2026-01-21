# Arquivo: backend/modules/produtos/router.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Annotated

from backend.database import get_db
from backend.security import get_current_active_user
from backend.modules.users.schemas import User
from . import crud, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.Produto])
def read_produtos(
    # vvv --- CORREÇÃO DA ORDEM --- vvv
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db),
    # ^^^ -------------------------- ^^^
    skip: int = 0,
    limit: int = 100
):
    return crud.get_produtos(db=db, skip=skip, limit=limit)

@router.post("/", response_model=schemas.Produto)
def create_produto(
    produto: schemas.ProdutoCreate,
    # vvv --- CORREÇÃO DA ORDEM --- vvv
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Session = Depends(get_db)
    # ^^^ -------------------------- ^^^
):
    # (Esta rota ainda não é usada, mas é bom tê-la)
    return crud.create_produto(db=db, produto=produto)
