from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.transaction import TradeTransaction
from app.models.user import User
from app.schemas.transaction import TradeTransactionCreate, TradeTransactionUpdate, TradeTransaction as TradeTransactionSchema
from app.utils.jwt import get_current_user

router = APIRouter(prefix="/transactions")

@router.post("/", response_model=TradeTransactionSchema)
def create_transaction(
    data: TradeTransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.id != data.buyer_id and current_user.id != data.seller_id:
        raise HTTPException(status_code=403, detail="You must be the buyer or seller to create a transaction")

    transaction = TradeTransaction(
        buyer_id=data.buyer_id,
        seller_id=data.seller_id,
        amount=data.amount,
        currency=data.currency,
        status="pending"
    )

    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    
    return transaction

@router.get("/")
def get_transactions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.lower() in ["admin", "auditor"]:
        transactions = db.query(TradeTransaction).all()
    else:
        transactions = db.query(TradeTransaction).filter(
            (TradeTransaction.buyer_id == current_user.id) | 
            (TradeTransaction.seller_id == current_user.id)
        ).all()

    return [TradeTransactionSchema.from_orm(t) for t in transactions]

@router.get("/{tx_id}")
def get_transaction(
    tx_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    tx = db.query(TradeTransaction).filter(TradeTransaction.id == tx_id).first()
    
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")

    if current_user.role.lower() not in ["admin", "auditor"] and current_user.id not in [tx.buyer_id, tx.seller_id]:
        raise HTTPException(status_code=403, detail="Not authorized to view this transaction")

    return TradeTransactionSchema.from_orm(tx)

@router.put("/{tx_id}/status")
def update_transaction_status(
    tx_id: int,
    data: TradeTransactionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    tx = db.query(TradeTransaction).filter(TradeTransaction.id == tx_id).first()
    
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")

    if current_user.id not in [tx.buyer_id, tx.seller_id] and current_user.role.lower() not in ["admin"]:
        raise HTTPException(status_code=403, detail="Not authorized to update this transaction")

    tx.status = data.status
    db.commit()
    db.refresh(tx)

    return TradeTransactionSchema.from_orm(tx)
