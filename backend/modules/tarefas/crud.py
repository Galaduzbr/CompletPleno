# Arquivo: backend/modules/tarefas/crud.py
# (Corrigido o SyntaxError)

from sqlalchemy.orm import Session
from typing import List, Optional
from . import models, schemas
from datetime import datetime

def get_tarefa(db: Session, tarefa_id: int, user_id: int) -> Optional[models.Tarefa]:
    return db.query(models.Tarefa).filter(
        models.Tarefa.id == tarefa_id, 
        models.Tarefa.owner_id == user_id
    ).first()

def get_tarefas(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[models.Tarefa]:
    """
    Recupera UMA LISTA de tarefas para um usuário específico.
    """
    
    # --- INÍCIO DA CORREÇÃO (AttributeError) ---
    
    # VERSÃO COM ERRO (T54 - Comentada CORRETAMENTE agora):
    # return db.query(models.Tarefa).filter(
    #     models.Tarefa.owner_id == user_id
    # ).order_by(
    #     models.Tarefa.data_criacao.desc() # <-- ERRO AQUI
    # ).offset(skip).limit(limit).all()

    # VERSÃO CORRIGIDA (Do Turno 62, que estava certa na lógica):
    return db.query(models.Tarefa).filter(
        models.Tarefa.owner_id == user_id
    ).order_by(
        models.Tarefa.id.desc() # Ordenar pelo ID (mais recente primeiro)
    ).offset(skip).limit(limit).all()

    # --- FIM DA CORREÇÃO ---

def create_tarefa(db: Session, tarefa: schemas.TarefaCreate, user_id: int) -> models.Tarefa:
    db_tarefa = models.Tarefa(
        **tarefa.model_dump(), 
        owner_id=user_id
    )
    
    if hasattr(db_tarefa, 'data_criacao'):
        db_tarefa.data_criacao = datetime.utcnow()

    db.add(db_tarefa)
    db.commit()
    db.refresh(db_tarefa)
    return db_tarefa

def update_tarefa(db: Session, tarefa_id: int, tarefa_update: schemas.TarefaUpdate, user_id: int) -> Optional[models.Tarefa]:
    db_tarefa = get_tarefa(db, tarefa_id=tarefa_id, user_id=user_id)
    
    if db_tarefa:
        update_data = tarefa_update.model_dump(exclude_unset=True)
        
        for key, value in update_data.items():
            setattr(db_tarefa, key, value)
        
        if 'concluida' in update_data:
            if hasattr(db_tarefa, 'data_conclusao'):
                 db_tarefa.data_conclusao = datetime.utcnow() if update_data['concluida'] else None
        
        if hasattr(db_tarefa, 'data_atualizacao'):
            db_tarefa.data_atualizacao = datetime.utcnow()
        
        db.commit()
        db.refresh(db_tarefa)
        
    return db_tarefa

def delete_tarefa(db: Session, tarefa_id: int, user_id: int) -> Optional[models.Tarefa]:
    db_tarefa = get_tarefa(db, tarefa_id=tarefa_id, user_id=user_id)
    if db_tarefa:
        db.delete(db_tarefa)
        db.commit()
    return db_tarefa
