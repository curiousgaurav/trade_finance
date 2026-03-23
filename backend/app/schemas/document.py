from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from enum import Enum

class DocType(str, Enum):
    LOC = "LOC"
    INVOICE = "INVOICE"
    BILL_OF_LADING = "BILL_OF_LADING"
    PO = "PO"
    COO = "COO"
    INSURANCE_CERT = "INSURANCE_CERT"

class DocumentBase(BaseModel):
    doc_type: DocType
    doc_number: str
    file_url: Optional[str] = None
    hash: str
    issued_at: datetime

class DocumentCreate(DocumentBase):
    pass

class Document(DocumentBase):
    id: int
    owner_id: int
    created_at: datetime
    status: Optional[str] = "Pending"
    owner_name: Optional[str] = None
    organization_name: Optional[str] = None
    transaction_id: Optional[int] = None

    class Config:
        from_attributes = True