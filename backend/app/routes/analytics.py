import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.database import get_db
from app.models.user import User
from app.models.organization import Organization
from app.models.transaction import TradeTransaction
from app.models.document import Document
from app.models.risk_score import RiskScore
from app.models.ledger_entry import LedgerEntry
from app.utils.jwt import get_current_user
from sqlalchemy import func, text
import json
import hashlib
import csv
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
import random
from cachetools import TTLCache
import datetime

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

# Cache for dashboard data (TTL of 5 seconds for near real-time updates)
dashboard_cache = TTLCache(maxsize=10, ttl=5)

@router.get("/dashboard")
async def get_dashboard_metrics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if "dashboard_data" in dashboard_cache:
        return dashboard_cache["dashboard_data"]

    # Returns key metrics for the dashboard
    total_transactions = db.query(TradeTransaction).count()
    completed_transactions = db.query(TradeTransaction).filter(TradeTransaction.status == "completed").count()
    total_volume = db.query(func.sum(TradeTransaction.amount)).scalar() or 0
    total_documents = db.query(Document).count()
    total_organizations = db.query(Organization).count()
    active_users = db.query(User).count()
    
    # Get recent events
    recent_txs = db.query(TradeTransaction).order_by(TradeTransaction.created_at.desc()).limit(5).all()
    recent_events = []
    for tx in recent_txs:
        recent_events.append({
            "id": tx.id,
            "title": f"Transaction {tx.status.capitalize()}",
            "hash": getattr(tx, "tx_hash", f"0x{str(abs(hash(str(tx.id))))[:12]}"),
            "created_at": tx.created_at.isoformat() if tx.created_at else None
        })
    
    # Get recent trade volumes (Mocked for dashboard charts)
    try:
        recent_volumes = db.execute(text("SELECT date_trunc('day', created_at) as date, sum(amount) as volume FROM trade_transactions GROUP BY date_trunc('day', created_at) ORDER BY date DESC LIMIT 7")).fetchall()
        volume_data = [{"date": str(v.date)[0:10], "volume": float(v.volume or 0)} for v in recent_volumes]
    except Exception as e:
        volume_data = []
    
    # Generate some mock data if empty
    if not volume_data:
        volume_data = [{"date": f"2026-03-{10+i}", "volume": random.randint(1000, 50000)} for i in range(7)]

    dashboard_data = {
        "metrics": {
            "total_transactions": total_transactions,
            "completed_transactions": completed_transactions,
            "total_volume": float(total_volume),
            "total_documents": total_documents,
            "total_organizations": total_organizations,
            "active_users": active_users
        },
        "recent_events": recent_events,
        "volume_chart": volume_data
    }
    
    dashboard_cache["dashboard_data"] = dashboard_data
    
    return dashboard_data

def get_wallet_address(user: User) -> str:
    if not user:
        return "0x0000000000000000000000000000000000000000"
    return "0x" + hashlib.sha256(f"{user.id}-{user.email}".encode()).hexdigest()[:40]

@router.get("/ledger")
async def get_global_ledger(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Order by ASC to calculate block correct sequential IDs, but return DESC
    entries = db.query(LedgerEntry).order_by(LedgerEntry.created_at.asc()).all()
    results = []
    
    for idx, e in enumerate(entries):
        block_number = idx + 1
        doc_name = "N/A"
        doc_hash = "N/A"
        user_email = "System"
        wallet_address = "0x00"
        txs = []
        
        # Determine transactions inside
        tx_found = None
        if e.document_id:
            doc = db.query(Document).filter(Document.id == e.document_id).first()
            if doc:
                doc_name = doc.doc_number or (doc.file_url.split("/")[-1] if doc.file_url else "Unknown")
                doc_hash = doc.hash
                if doc.transaction_id:
                    tx_found = db.query(TradeTransaction).filter(TradeTransaction.id == doc.transaction_id).first()

        if e.actor_id:
            user = db.query(User).filter(User.id == e.actor_id).first()
            if user:
                user_email = user.email
                wallet_address = get_wallet_address(user)
                
        if tx_found:
            buyer = db.query(User).filter(User.id == tx_found.buyer_id).first()
            seller = db.query(User).filter(User.id == tx_found.seller_id).first()
            txs.append({
                "sender": get_wallet_address(buyer),
                "receiver": get_wallet_address(seller),
                "amount": float(tx_found.amount or 0),
                "currency": tx_found.currency,
                "status": tx_found.status
            })

        action_name = e.action.value if hasattr(e.action, 'value') else str(e.action)
        
        # Mock Smart Contract payload
        smart_contract = {
            "function": f"execute_{action_name.lower()}",
            "args": {
                "document_hash": doc_hash,
                "actor": wallet_address,
                "timestamp": e.created_at.isoformat() if e.created_at else None
            },
            "status": "0x1 (Success)",
            "gas_used": len(json.dumps(e.entry_metadata)) * 12 if e.entry_metadata else 21000
        }

        # Size estimation based on metadata
        block_size_bytes = 250 + (len(json.dumps(e.entry_metadata)) if e.entry_metadata else 0) + (len(str(txs)) if txs else 0)

        results.append({
            "id": e.id,
            "block_number": block_number,
            "event": action_name.replace("_", " ").title(),
            "doc": doc_name,
            "hash": doc_hash if doc_hash else "No Hash",
            "by": user_email,
            "miner": wallet_address,
            "timestamp": e.created_at.strftime("%d %b %Y %H:%M:%S") if e.created_at else "N/A",
            "block_size": f"{block_size_bytes} Bytes",
            "transactions": txs,
            "smart_contract": json.dumps(smart_contract, indent=2)
        })
        
    # Return newest first
    return list(reversed(results))

@router.get("/wallet/{address}")
async def get_wallet_info(address: str, db: Session = Depends(get_db)):
    # Find user by matching address hash
    users = db.query(User).all()
    target_user = None
    for u in users:
        if get_wallet_address(u).lower() == address.lower():
            target_user = u
            break
            
    if not target_user:
        raise HTTPException(status_code=404, detail="Wallet address not found")
        
    transactions_as_buyer = db.query(TradeTransaction).filter(TradeTransaction.buyer_id == target_user.id).all()
    transactions_as_seller = db.query(TradeTransaction).filter(TradeTransaction.seller_id == target_user.id).all()

    # Calculate mock balance (start with 100,000, subtract buys, add sells)
    balance = 100000.0
    history = []
    
    for tx in transactions_as_buyer:
        if tx.status == "completed":
            balance -= float(tx.amount or 0)
        history.append({
            "type": "Sent",
            "amount": float(tx.amount or 0),
            "currency": tx.currency,
            "to": get_wallet_address(db.query(User).filter(User.id == tx.seller_id).first()),
            "status": tx.status,
            "date": tx.created_at.isoformat() if tx.created_at else None
        })
        
    for tx in transactions_as_seller:
        if tx.status == "completed":
            balance += float(tx.amount or 0)
        history.append({
            "type": "Received",
            "amount": float(tx.amount or 0),
            "currency": tx.currency,
            "from": get_wallet_address(db.query(User).filter(User.id == tx.buyer_id).first()),
            "status": tx.status,
            "date": tx.created_at.isoformat() if tx.created_at else None
        })

    # Sort history newest first
    history.sort(key=lambda x: x["date"] or "", reverse=True)

    return {
        "address": address,
        "owner": target_user.name,
        "email": target_user.email,
        "role": target_user.role,
        "balance": balance,
        "currency": "USD",
        "total_transactions": len(history),
        "history": history
    }

def _calculate_user_risk_score(user_id: int, db: Session) -> Dict[str, Any]:
    # Algorithm: calculate risk based on completed vs disputed transactions, and external mock data
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return {"score": 50.0, "rationale": "User not found."}
        
    transactions_as_buyer = db.query(TradeTransaction).filter(TradeTransaction.buyer_id == user_id).all()
    transactions_as_seller = db.query(TradeTransaction).filter(TradeTransaction.seller_id == user_id).all()
    
    total_tx = len(transactions_as_buyer) + len(transactions_as_seller)
    
    # Deterministic external risk factor based on user ID to prevent random changes on refresh
    # Provides a stable value between 0.8 and 1.2
    external_risk_factor = 0.8 + ((user_id * 13) % 4) * 0.1
    
    base_score = 50.0
    rationale = "No transaction history."
    
    if total_tx > 0:
        completed = sum(1 for t in transactions_as_buyer + transactions_as_seller if t.status == 'completed')
        disputed = sum(1 for t in transactions_as_buyer + transactions_as_seller if t.status == 'disputed')
        
        success_rate = completed / total_tx if total_tx > 0 else 0
        
        # Credit score style: higher is better
        base_score = success_rate * 100 * external_risk_factor
        
        if disputed > 0:
            base_score -= (disputed * 10)
            
        base_score = max(0.0, min(100.0, float(base_score)))
        rationale = f"Calculated based on {total_tx} transactions ({completed} completed, {disputed} disputed). External factor: {external_risk_factor:.2f}"
        
    # Update or create
    risk_score = db.query(RiskScore).filter(RiskScore.user_id == user_id).first()
    if risk_score:
        risk_score.score = base_score
        risk_score.rationale = rationale
    else:
        risk_score = RiskScore(user_id=user_id, score=base_score, rationale=rationale)
        db.add(risk_score)
        
    db.commit()
    db.refresh(risk_score)
    return {"score": float(risk_score.score), "rationale": risk_score.rationale, "id": risk_score.id}

@router.get("/risk-scores")
async def get_risk_scores(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Recalculate for every user to be truly dynamic
    users = db.query(User).all()
    result = []
    
    for user in users:
        # Avoid calculating for internal system if needed, but let's do all for now
        # Skip system if needed, but here we want all counterparties
        score_data = _calculate_user_risk_score(user.id, db)
        
        result.append({
            "id": score_data["id"],
            "user_id": user.id,
            "user_name": user.name,
            "score": score_data["score"],
            "rationale": score_data["rationale"],
            "last_updated": datetime.datetime.now().isoformat()
        })
    
    # Sort by score descending
    result.sort(key=lambda x: x["score"], reverse=True)
    return result

@router.post("/calculate-risk/{user_id}")
async def calculate_risk_score(user_id: int, db: Session = Depends(get_db)):
    res = _calculate_user_risk_score(user_id, db)
    return {"message": "Risk score updated", "score": res["score"], "rationale": res["rationale"]}

@router.get("/export/csv")
async def export_csv(db: Session = Depends(get_db)):
    # Export transactions as CSV
    transactions = db.query(TradeTransaction).all()
    filename = "export.csv"
    with open(filename, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(["ID", "Buyer ID", "Seller ID", "Amount", "Currency", "Status", "Created At"])
        for t in transactions:
            writer.writerow([t.id, t.buyer_id, t.seller_id, float(t.amount), t.currency, t.status, t.created_at])
            
    return FileResponse(filename, filename="transactions_export.csv", media_type="text/csv")

@router.get("/export/pdf")
async def export_pdf(db: Session = Depends(get_db)):
    # Generate simple compliance report PDF
    filename = "compliance_report.pdf"
    c = canvas.Canvas(filename, pagesize=letter)
    c.drawString(100, 750, "Compliance Report")
    
    c.drawString(100, 710, "Summary of Risk Scores:")
    scores = db.query(RiskScore).all()
    y = 690
    for s in scores:
        user = db.query(User).filter(User.id == s.user_id).first()
        uname = user.name if user else "Unknown"
        c.drawString(100, y, f"User: {uname} | Score: {s.score} | Reason: {s.rationale}")
        y -= 20
        if y < 100:
            c.showPage()
            y = 750
            
    c.save()
    return FileResponse(filename, filename="compliance_report.pdf", media_type="application/pdf")
