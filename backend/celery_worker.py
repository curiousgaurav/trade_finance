"""
Celery Background Worker - Integrity Check Tasks
Run this worker with:
  celery -A celery_worker worker --beat -l info
(Requires Redis or another broker - install: pip install celery redis)

NOTE: This worker runs INDEPENDENTLY from the FastAPI server.
      In development, you can also run manual checks from the IntegrityAlerts page.
"""

import hashlib
import os
import sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from celery import Celery
from celery.schedules import crontab

# Setup Celery (using memory/SQLite broker for local dev, no Redis needed)
# For production, replace with: broker="redis://localhost:6379/0"
celery_app = Celery(
    "trade_finance",
    broker="sqla+sqlite:///celery_broker.db",
    backend="db+sqlite:///celery_results.db"
)

celery_app.conf.beat_schedule = {
    "check-integrity-every-6-hours": {
        "task": "celery_worker.check_document_integrity",
        "schedule": crontab(hour="*/6"),  # every 6 hours
    }
}

celery_app.conf.timezone = "UTC"


@celery_app.task(name="celery_worker.check_document_integrity")
def check_document_integrity():
    """
    Fetches all documents, re-hashes the stored file,
    and compares against the stored hash. If mismatch,
    inserts an AuditLog record.
    """
    from app.database import SessionLocal
    from app.models.document import Document
    from app.models.audit_log import AuditLog

    db = SessionLocal()
    UPLOAD_DIR = "uploads"
    results = []

    try:
        docs = db.query(Document).all()

        for doc in docs:
            if not doc.file_url:
                continue

            file_key = doc.file_url.split("/")[-1]
            local_path = os.path.join(UPLOAD_DIR, file_key)

            try:
                with open(local_path, "rb") as f:
                    content = f.read()

                current_hash = hashlib.sha256(content).hexdigest()
                is_intact = current_hash == doc.hash

                action_msg = (
                    "Document integrity verified - Hash matched"
                    if is_intact
                    else f"TAMPER ALERT: Hash mismatch detected for document {doc.id}"
                )

                log = AuditLog(
                    admin_id=None,
                    action=action_msg,
                    target_type="Document",
                    target_id=doc.id
                )
                db.add(log)
                results.append({"doc_id": doc.id, "intact": is_intact})

            except FileNotFoundError:
                log = AuditLog(
                    admin_id=None,
                    action=f"MISSING FILE: Could not locate file for document {doc.id}",
                    target_type="Document",
                    target_id=doc.id
                )
                db.add(log)

        db.commit()
    except Exception as e:
        print(f"Integrity check error: {e}")
    finally:
        db.close()

    return results
