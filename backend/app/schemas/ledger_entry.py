from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any
from enum import Enum

class LedgerAction(str, Enum):
    ISSUED = "ISSUED"
    AMENDED = "AMENDED"
    SHIPPED = "SHIPPED"
    RECEIVED = "RECEIVED"
    PAID = "PAID"
    CANCELLED = "CANCELLED"
    VERIFIED = "VERIFIED"

class LedgerEntryBase(BaseModel):
    action: LedgerAction
    entry_metadata: Optional[Dict[str, Any]] = None

class LedgerEntryCreate(LedgerEntryBase):
    document_id: int

class LedgerEntry(LedgerEntryBase):
    id: int
    document_id: int
    actor_id: int
    created_at: datetime

    class Config:
        from_attributes = True