from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.audit_log import AuditLog
from app.models.document import Document
from app.models.user import User
from app.schemas.audit_log import AuditLog as AuditLogSchema
from app.utils.jwt import get_current_user
from app.utils.hash import hash_file
import os

router = APIRouter(prefix="/integrity")

UPLOAD_DIR = "uploads"

@router.get("/alerts")
def get_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.lower() not in ["admin", "auditor"]:
        raise HTTPException(status_code=403, detail="Only admins and auditors can view integrity alerts")

    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).all()
    return [AuditLogSchema.from_orm(l) for l in logs]


@router.post("/run")
def run_integrity_check(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.lower() not in ["admin", "auditor"]:
        raise HTTPException(status_code=403, detail="Only admins and auditors can run integrity checks")

    docs = db.query(Document).all()

    results = []
    intact_count = 0
    tampered_count = 0
    missing_count = 0

    for doc in docs:
        if not doc.file_url:
            results.append({"doc_id": doc.id, "status": "skipped", "reason": "No file_url"})
            continue

        file_key = doc.file_url.split("/")[-1]
        local_path = os.path.join(UPLOAD_DIR, file_key)

        # Remove previous logs for this document to prevent duplicates
        db.query(AuditLog).filter(
            AuditLog.target_type == "Document",
            AuditLog.target_id == doc.id
        ).delete()

        try:
            with open(local_path, "rb") as f:
                content = f.read()

            current_hash = hash_file(content)
            is_intact = current_hash == doc.hash

            if is_intact:
                action_msg = f"Hash integrity verified: Document #{doc.id} is intact"
                intact_count += 1
                status = "intact"
            else:
                action_msg = f"TAMPER ALERT: Hash mismatch for Document #{doc.id}. Stored: {doc.hash[:16]}... Got: {current_hash[:16]}..."
                tampered_count += 1
                status = "tampered"

            log = AuditLog(
                admin_id=current_user.id,
                action=action_msg,
                target_type="Document",
                target_id=doc.id
            )
            db.add(log)
            results.append({
                "doc_id": doc.id,
                "status": status,
                "stored_hash": doc.hash[:20] + "...",
                "current_hash": current_hash[:20] + "..."
            })

        except FileNotFoundError:
            action_msg = f"MISSING FILE: Document #{doc.id} file not found on disk"
            log = AuditLog(
                admin_id=current_user.id,
                action=action_msg,
                target_type="Document",
                target_id=doc.id
            )
            db.add(log)
            missing_count += 1
            results.append({"doc_id": doc.id, "status": "missing"})

    db.commit()

    return {
        "summary": {
            "total": len(docs),
            "intact": intact_count,
            "tampered": tampered_count,
            "missing": missing_count
        },
        "results": results
    }
