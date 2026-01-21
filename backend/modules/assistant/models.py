from sqlalchemy import Column, Integer, String, DateTime
from backend.database import Base
from datetime import datetime

class Interaction(Base):
    __tablename__ = "assistant_interactions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True) 
    timestamp = Column(DateTime, default=datetime.utcnow)
    user_prompt = Column(String)
    ai_response = Column(String)
