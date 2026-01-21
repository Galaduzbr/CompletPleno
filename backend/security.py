# Arquivo: backend/security.py
import os
from datetime import datetime, timedelta, timezone
from typing import Annotated, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.modules.users import crud as user_crud, schemas as user_schemas

# --- Configuração do JWT ---
# Crie uma chave secreta forte (ex: use 'openssl rand -hex 32' no terminal)
SECRET_KEY = os.environ.get("SECRET_KEY", "b4f3b8f8a2c2a0d7f6e8a9d1c7e6a5b4f3b8f8a2c2a0d7f6e8a9d1c7e6a5")
# vvv --- A CORREÇÃO ESTÁ AQUI --- vvv
ALGORITHM = "HS256" # Estava "HS2_56"
# ^^^ --------------------------- ^^^
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 8 # 8 horas

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/token")

# --- Schemas de Token ---
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TokenData(BaseModel):
    username: Optional[str] = None

# --- Funções de Criação/Validação ---

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_user_from_token(db: Session, token: str) -> Optional[user_schemas.User]:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Não foi possível validar as credenciais",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except JWTError:
        raise credentials_exception
    
    user = user_crud.get_user_by_username(db, username=token_data.username)
    if user is None:
        raise credentials_exception
    return user

# --- Dependência Principal ---

def get_current_active_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Session = Depends(get_db)
) -> user_schemas.User:
    """
    Decodifica o token, busca o usuário no DB e verifica se está ativo.
    """
    user = get_user_from_token(db, token)
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Usuário inativo")
    return user
