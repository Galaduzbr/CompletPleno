# Arquivo: backend/modules/sac/crud.py
from sqlalchemy.orm import Session
from . import models, schemas
from typing import Optional

# --- INÍCIO DO CÓDIGO NOVO ---
# (Substitui o placeholder)

def get_cliente_by_id(db: Session, cliente_id: int):
    return db.query(models.ClienteSAC).filter(models.ClienteSAC.id == cliente_id).first()

def get_cliente_by_documento(db: Session, documento: str):
    return db.query(models.ClienteSAC).filter(models.ClienteSAC.documento == documento).first()

def get_clientes(db: Session, skip: int = 0, limit: int = 100, nome: Optional[str] = None):
    query = db.query(models.ClienteSAC)
    if nome:
        query = query.filter(models.ClienteSAC.nome.ilike(f"%{nome}%"))
    return query.offset(skip).limit(limit).all()

def create_cliente(db: Session, cliente: schemas.ClienteSACCreate):
    db_cliente = models.ClienteSAC(**cliente.model_dump())
    db.add(db_cliente)
    db.commit()
    db.refresh(db_cliente)
    return db_cliente

def delete_cliente(db: Session, cliente_id: int):
    db_cliente = get_cliente_by_id(db, cliente_id)
    if db_cliente:
        db.delete(db_cliente)
        db.commit()
    return db_cliente

# (Função de Update - ainda não usada pelo frontend, mas pronta)
def update_cliente(db: Session, cliente_id: int, cliente_data: schemas.ClienteSACCreate):
    db_cliente = get_cliente_by_id(db, cliente_id)
    if db_cliente:
        update_data = cliente_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_cliente, key, value)
        db.commit()
        db.refresh(db_cliente)
    return db_cliente

# --- FIM DO CÓDIGO NOVO ---
