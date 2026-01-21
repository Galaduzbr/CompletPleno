from sqlalchemy.orm import Session
from . import models

def save_interaction(db: Session, user_id: int, prompt: str, response: str):
    db_interaction = models.Interaction(
        user_id=user_id,
        user_prompt=prompt,
        ai_response=response
    )
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction
