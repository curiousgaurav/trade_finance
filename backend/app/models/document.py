from sqlalchemy import Column, Integer, String, DateTime, Enum, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import enum

class DocType(enum.Enum):
    LOC = "LOC"
    INVOICE = "INVOICE"
    BILL_OF_LADING = "BILL_OF_LADING"
    PO = "PO"
    COO = "COO"
    INSURANCE_CERT = "INSURANCE_CERT"

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    doc_type = Column(Enum(DocType))
    doc_number = Column(String(100))
    file_url = Column(String(255))
    hash = Column(String(255))
    issued_at = Column(DateTime)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    transaction_id = Column(Integer, ForeignKey("trade_transactions.id"), nullable=True)

    owner = relationship("User")
    transaction = relationship("TradeTransaction", back_populates="documents")