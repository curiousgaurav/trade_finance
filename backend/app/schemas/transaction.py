from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TradeTransactionBase(BaseModel):
    amount: float
    currency: str
    buyer_id: int
    seller_id: int
    status: Optional[str] = "pending"

class TradeTransactionCreate(TradeTransactionBase):
    pass

class TradeTransactionUpdate(BaseModel):
    status: str

class TradeTransaction(TradeTransactionBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
