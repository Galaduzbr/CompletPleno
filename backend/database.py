# Arquivo: backend/database.py (CORRIGIDO E COMPLETO)

import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base # Importação atualizada

# --- SEU CÓDIGO ORIGINAL (Está correto) ---
user_data_dir = os.environ.get('COMPLETPLENO_DB_PATH')

if user_data_dir:
    # Estamos rodando via Electron (Dev ou Prod)
    db_dir = Path(user_data_dir)
    db_dir.mkdir(parents=True, exist_ok=True) 
    
    db_path = db_dir / "completpleno.db"
    print(f"[DB] Usando banco de dados em: {db_path}")
else:
    # Fallback: rodando o Python manualmente (sem Electron)
    db_path = Path(__file__).parent / "completpleno_dev.db"
    print(f"[DB] AVISO: COMPLETPLENO_DB_PATH não definida. Usando fallback: {db_path}")

# Define a URL de conexão do SQLAlchemy
SQLALCHEMY_DATABASE_URL = f"sqlite:///{db_path}"
# --- FIM DO SEU CÓDIGO ORIGINAL ---


# --- VVVV CÓDIGO CRÍTICO QUE ESTAVA FALTANDO VVVV ---

# 1. O 'engine' que o main.py não estava encontrando
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

# 2. A 'SessionLocal' para criar sessões de banco de dados
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 3. A 'Base' que o main.py precisa para criar as tabelas
Base = declarative_base()

# 4. A função 'get_db' que o main.py e o security.py usam
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
