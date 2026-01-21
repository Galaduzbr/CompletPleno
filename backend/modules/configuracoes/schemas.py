from pydantic import BaseModel, EmailStr
from typing import Optional

# Schema base
class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
class UserCreate(UserBase):
    password: str
class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    password: Optional[str] = None
