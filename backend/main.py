# Arquivo: backend/main.py
import os, sys, logging, csv
from fastapi import FastAPI, Depends, HTTPException, status, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pathlib import Path
from typing import Optional 
from datetime import timedelta
from pydantic import BaseModel # Corrigido (estava 'pantic')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

try:
    ROOT_DIR = Path(__file__).resolve().parent.parent
    if str(ROOT_DIR) not in sys.path:
        sys.path.append(str(ROOT_DIR))
except NameError:
    ROOT_DIR = Path.cwd()
    if str(ROOT_DIR) not in sys.path:
        sys.path.append(str(ROOT_DIR))

try:
    # Agora que database.py está corrigido, esta linha vai funcionar
    from backend.database import engine, get_db, Base 
    
    from backend.security import (
        get_current_active_user, Token, create_access_token, 
        ACCESS_TOKEN_EXPIRE_MINUTES
    )
    
    # Importa TODOS os models para que a 'Base' central os veja
    from backend.modules.users import models as user_models, router as users_router, crud as user_crud, schemas as user_schemas
    from backend.modules.assistant import models as assistant_models, router as assistant_router
    from backend.modules.configuracoes import models as config_models, router as configuracoes_router
    from backend.modules.crm import models as crm_models, router as crm_router
    from backend.modules.erp import models as erp_models, router as erp_router 
    from backend.modules.financeiro import models as financeiro_models, router as financeiro_router
    from backend.modules.produtos import models as produtos_models, router as produtos_router, produtos as produtos_loader
    from backend.modules.sac import models as sac_models, router as sac_router
    from backend.modules.tarefas import models as tarefas_models, router as tarefas_router

except ImportError as e:
    logger.error(f"Erro de importação: {e}. Verifique a sintaxe ou a pasta.")
    raise 

def create_initial_admin(db: Session = next(get_db())):
    logger.info("Verificando usuário admin inicial...")
    try:
        admin = user_crud.get_user_by_username(db, username="admin")
        if not admin:
            logger.info("Nenhum usuário 'admin' encontrado. Criando...")
            admin_user_in = user_schemas.UserCreate(
                username="admin",
                email="admin@admin.com", 
                full_name="Administrador do Sistema",
                password="1234@", 
                role="admin"
            )
            user_crud.create_user(db=db, user=admin_user_in)
            logger.info("Usuário 'admin' criado com senha '1234@'.")
        else:
            logger.info("Usuário 'admin' já existe.")
    except Exception as e:
        logger.error(f"Erro ao verificar/criar usuário admin: {e}")
    finally:
        db.close()

logger.info("Criando tabelas no banco de dados (se não existirem)...")
try:
    # Chama o create_all na Base CENTRAL, uma única vez.
    Base.metadata.create_all(bind=engine)
    
    logger.info("Tabelas criadas com sucesso.")
    db_session = next(get_db())
    create_initial_admin(db_session) 
    produtos_loader.populate_initial_produtos(db_session) 
except Exception as e:
    logger.error(f"Erro inesperado ao criar tabelas: {e}")
    
app = FastAPI(
    title="Complet Pleno API",
    description="API central para o aplicativo desktop Complet Pleno.",
    version="1.0.0"
)

origins = ["*", "null"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)

class UserLogin(BaseModel):
    username: str
    password: str

@app.post("/api/token", tags=["Autenticação"]) 
async def login_for_access_token(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):
    user = user_crud.authenticate_user(db, login_data.username, login_data.password) 
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuário ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer", "role": user.role}

logger.info("Incluindo routers da API...")
app.include_router(users_router.router, prefix="/api", tags=["Usuários"]) 
app.include_router(assistant_router.router, prefix="/api/assistant", tags=["Assistant (Bot)"])
app.include_router(configuracoes_router.router, prefix="/api/admin_users", tags=["Configuracoes (Admin)"])
app.include_router(crm_router.router, prefix="/api/crm", tags=["CRM"])
app.include_router(erp_router.router, prefix="/api/erp", tags=["ERP"])
app.include_router(financeiro_router.router, prefix="/api/financeiro", tags=["Financeiro"])
app.include_router(produtos_router.router, prefix="/api/produtos", tags=["Produtos e Multi-Cálculo"])
app.include_router(sac_router.router, prefix="/api/sac", tags=["SAC"])
app.include_router(tarefas_router.router, prefix="/api/tarefas", tags=["Tarefas"])
logger.info("Todos os routers foram incluídos.")

if __name__ == "__main__":
    import uvicorn
    logger.info("Executando o servidor FastAPI diretamente com Uvicorn...")
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True, app_dir="backend")
