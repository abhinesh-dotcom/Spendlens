from pydantic import BaseModel
from datetime import date
from typing import Optional

class TransactionCreate(BaseModel):
    date: date
    merchant: str
    amount: float
    category: Optional[str] = None
    transaction_type: Optional[str] = "expense"

class TransactionOut(BaseModel):
    id: int
    date: date
    merchant: str
    amount: float
    category: Optional[str]
    cluster_id: Optional[int]
    cluster_name: Optional[str]
    is_anomaly: int
    user_id: Optional[int]
    transaction_type: Optional[str]

    class Config:
        from_attributes = True