# Arquivo: backend/modules/financeiro/crud.py
from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas
from datetime import date

# --- INÍCIO DO CÓDIGO NOVO ---
# (O placeholder anterior estava vazio)

def get_fatura(db: Session, fatura_id: int):
    return db.query(models.Fatura).filter(models.Fatura.id == fatura_id).first()

def get_faturas(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Fatura).order_by(models.Fatura.data_vencimento.desc()).offset(skip).limit(limit).all()

def create_fatura(db: Session, fatura: schemas.FaturaCreate):
    # Define a data de emissão como hoje se não for fornecida
    if not fatura.data_emissao:
        fatura.data_emissao = date.today()
        
    db_fatura = models.Fatura(**fatura.model_dump())
    db.add(db_fatura)
    db.commit()
    db.refresh(db_fatura)
    return db_fatura

def update_fatura(db: Session, fatura_id: int, fatura_update: schemas.FaturaUpdate):
    db_fatura = get_fatura(db, fatura_id)
    if db_fatura:
        update_data = fatura_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_fatura, key, value)
        db.commit()
        db.refresh(db_fatura)
    return db_fatura

def delete_fatura(db: Session, fatura_id: int):
    db_fatura = get_fatura(db, fatura_id)
    if db_fatura:
        db.delete(db_fatura)
        db.commit()
    return db_fatura

# Função de Melhoria (KPIs) (Turno 89)
def get_kpis(db: Session):
    # Total que ainda está 'Pendente' ou 'Atrasado'
    total_receber_query = db.query(func.sum(models.Fatura.valor)).filter(
        models.Fatura.status.in_(["Pendente", "Atrasado"])
    ).scalar()
    
    # Total que já foi 'Pago'
    total_pago_query = db.query(func.sum(models.Fatura.valor)).filter(
        models.Fatura.status == "Pago"
    ).scalar()
    
    total_receber = total_receber_query or 0.0
    total_pago = total_pago_query or 0.0
    
    # Saldo atual (simples, pode ser melhorado)
    saldo_atual = total_pago - 0 # (Se tivéssemos "despesas", subtrairíamos aqui)

    return schemas.KPIs(
        total_receber=total_receber,
        total_pago=total_pago,
        saldo_atual=saldo_atual
    )

# --- FIM DO CÓDIGO NOVO ---
