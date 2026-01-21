from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.security import get_current_active_user 

router = APIRouter(
    dependencies=[Depends(get_current_active_user)] 
)
@router.get("/")
def read_root_erp():
    return {"module": "erp"}
