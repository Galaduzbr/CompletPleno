from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.modules.users.schemas import User as UserRead
from .schemas import UserCreate, UserUpdate
from backend.modules.users import crud 
from backend.database import get_db
from backend.security import get_current_active_user

router = APIRouter(
    prefix="/admin_users",
    tags=["Configuracoes (Admin)"],
    dependencies=[Depends(get_current_active_user)] 
)

@router.post("/", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user_admin(user: UserCreate, db: Session = Depends(get_db)):
    if crud.get_user_by_email(db, email=user.email):
        raise HTTPException(status_code=400, detail="Email já registado")
    if crud.get_user_by_username(db, username=user.username):
        raise HTTPException(status_code=400, detail="Nome de utilizador já registado")
    return crud.create_user(db=db, user=user)

@router.get("/", response_model=List[UserRead])
def read_users_admin(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_users(db, skip=skip, limit=limit)

@router.put("/{user_id}", response_model=UserRead)
def update_user_admin(user_id: int, user: UserUpdate, db: Session = Depends(get_db)):
    db_user = crud.update_user(db=db, user_id=user_id, user_update=user)
    if db_user is None:
        raise HTTPException(status_code=404, detail="Utilizador não encontrado")
    return db_user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_admin(user_id: int, db: Session = Depends(get_db)):
    if user_id == 1: 
        raise HTTPException(status_code=403, detail="Não é permitido excluir o admin principal")
    db_user = crud.delete_user(db=db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="Utilizador não encontrado")
    return
