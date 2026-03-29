from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models.document import Document, DocType
from app.models.ledger_entry import LedgerEntry, LedgerAction
from app.models.organization import Organization
from app.models.user import User
from app.schemas.document import Document as DocumentSchema
from app.schemas.ledger_entry import LedgerEntryCreate, LedgerEntry as LedgerEntrySchema
from app.utils.jwt import get_current_user
from app.utils.hash import hash_file
import os
from datetime import datetime
# import boto3
# from botocore.exceptions import NoCredentialsError

router = APIRouter(prefix="/documents")

# Upload directory (backup/local)
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# All document types
ALL_DOC_TYPES = ["LOC", "INVOICE", "BILL_OF_LADING", "PO", "COO", "INSURANCE_CERT"]

# Role-based access control
ALLOWED_DOC_TYPES = {
    "corporate": ALL_DOC_TYPES,
    "user": ALL_DOC_TYPES,
    "bank": ALL_DOC_TYPES,
    "admin": ALL_DOC_TYPES,
    "auditor": []
}

# S3 Configuration (DISABLED - Using local storage only)
# S3_BUCKET = os.getenv("S3_BUCKET_NAME")
# S3_REGION = os.getenv("AWS_REGION", "us-east-1")
# 
# s3_client = boto3.client(
#     "s3",
#     aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
#     aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
#     region_name=S3_REGION
# )

# ==============================
# Upload Document
# ==============================
@router.post("/upload")
def upload_document(
    file: UploadFile = File(...),
    doc_type: str = Form(...),
    doc_number: str = Form(...),
    issued_at: str = Form(...),
    transaction_id: str = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if not file:
        raise HTTPException(status_code=400, detail="No file provided")
    
    # Validate file extension
    allowed_extensions = {'.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png', '.txt'}
    file_ext = os.path.splitext(file.filename)[1].lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400, 
            detail=f"File type '{file_ext}' not allowed. Allowed types: {', '.join(allowed_extensions)}"
        )

    doc_type = doc_type.upper()

    user_role = current_user.role.lower()

    if user_role not in ALLOWED_DOC_TYPES or doc_type not in ALLOWED_DOC_TYPES[user_role]:
        raise HTTPException(
            status_code=403,
            detail=f"User role '{current_user.role}' is not allowed to upload '{doc_type}' documents"
        )

    # Read file
    file_content = file.file.read()

    # Generate SHA256 hash
    file_hash = hash_file(file_content)

    # Save to local storage
    s3_key = f"{file_hash}_{file.filename}"
    local_path = os.path.join(UPLOAD_DIR, s3_key)
    with open(local_path, "wb") as f:
        f.write(file_content)
    file_url = f"/uploads/{s3_key}"

    # Parse issued_at - try multiple formats
    issued_date = datetime.now()
    if issued_at:
        try:
            # Try full ISO format first (with timezone)
            issued_date = datetime.fromisoformat(issued_at.replace('Z', '+00:00'))
        except:
            try:
                # Try without timezone
                issued_date = datetime.fromisoformat(issued_at)
            except Exception as e:
                print(f"Date parsing error for '{issued_at}': {e}")
                issued_date = datetime.now()

    # Create document record
    try:
        doc = Document(
            owner_id=current_user.id,
            doc_type=DocType(doc_type),
            doc_number=doc_number,
            file_url=file_url,
            hash=file_hash,
            issued_at=issued_date,
            transaction_id=int(transaction_id) if transaction_id and transaction_id != "null" else None
        )

        db.add(doc)
        db.commit()
        db.refresh(doc)

        # Create ledger entry
        ledger_entry = LedgerEntry(
            document_id=doc.id,
            action=LedgerAction.ISSUED,
            actor_id=current_user.id,
            entry_metadata={
                "uploaded_by": current_user.name,
                "role": current_user.role
            }
        )

        db.add(ledger_entry)
        db.commit()

        return {
            "message": "Document uploaded successfully",
            "document": DocumentSchema.from_orm(doc),
            "file_url": file_url
        }
    
    except Exception as e:
        db.rollback()
        print(f"Database Error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create document record: {str(e)}"
        )


# ==============================
# Auditor Verification
# ==============================
@router.post("/verify/{doc_id}")
def verify_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() not in ["auditor", "admin"]:
        raise HTTPException(status_code=403, detail="Only auditors and admins can verify documents")

    doc = db.query(Document).filter_by(id=doc_id).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    ledger_entry = LedgerEntry(
        document_id=doc.id,
        action=LedgerAction.VERIFIED,
        actor_id=current_user.id,
        entry_metadata={
            "verified_by": current_user.name,
            "role": current_user.role
        }
    )

    db.add(ledger_entry)
    db.commit()

    return {"message": "Document verified successfully"}


# ==============================
# Get User Documents
# ==============================
@router.get("/")
def get_documents(
    user_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() in ["admin", "auditor", "bank"]:
        query = db.query(Document)
        if user_id:
            query = query.filter_by(owner_id=user_id)
        docs = query.all()
    else:
        # Standard users only see their own
        docs = db.query(Document).filter_by(owner_id=current_user.id).all()

    result = []
    for doc in docs:
        doc_schema = DocumentSchema.from_orm(doc)
        is_verified = db.query(LedgerEntry).filter_by(document_id=doc.id, action=LedgerAction.VERIFIED).first()
        doc_schema.status = "Verified" if is_verified else "Pending"
        
        # Populate owner and organization details
        owner = db.query(User).filter_by(id=doc.owner_id).first()
        if owner:
            doc_schema.owner_name = owner.name
            if owner.organization_id:
                org = db.query(Organization).filter_by(id=owner.organization_id).first()
                if org:
                    doc_schema.organization_name = org.name
        
        result.append(doc_schema)

    return result


# ==============================
# Get Single Document
# ==============================
@router.get("/{doc_id}")
def get_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() in ["admin", "auditor", "bank"]:
        doc = db.query(Document).filter_by(id=doc_id).first()
    else:
        doc = db.query(Document).filter_by(
            id=doc_id,
            owner_id=current_user.id
        ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    doc_schema = DocumentSchema.from_orm(doc)
    is_verified = db.query(LedgerEntry).filter_by(document_id=doc.id, action=LedgerAction.VERIFIED).first()
    doc_schema.status = "Verified" if is_verified else "Pending"

    return doc_schema


# ==============================
# Ledger Timeline
# ==============================
@router.get("/{doc_id}/ledger")
def get_document_ledger(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() in ["admin", "auditor", "bank"]:
        doc = db.query(Document).filter_by(id=doc_id).first()
    else:
        doc = db.query(Document).filter_by(
            id=doc_id,
            owner_id=current_user.id
        ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    entries = db.query(LedgerEntry).filter_by(
        document_id=doc_id
    ).order_by(LedgerEntry.created_at).all()

    return [LedgerEntrySchema.from_orm(entry) for entry in entries]


# ==============================
# Verify Document Hash
# ==============================
@router.post("/{doc_id}/verify")
def verify_document_hash(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() not in ["auditor", "admin"]:
        raise HTTPException(status_code=403, detail="Only auditors and admins can verify documents")

    doc = db.query(Document).filter_by(id=doc_id).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    s3_key = doc.file_url.split("/")[-1]

    local_path = os.path.join(UPLOAD_DIR, s3_key)

    try:
        with open(local_path, "rb") as f:
            file_content = f.read()
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to retrieve file from local storage")

    current_hash = hash_file(file_content)

    verified = current_hash == doc.hash

    ledger_entry = LedgerEntry(
        document_id=doc_id,
        action=LedgerAction.VERIFIED,
        actor_id=current_user.id,
        entry_metadata={
            "verified": verified,
            "checked_hash": current_hash
        }
    )

    db.add(ledger_entry)
    db.commit()

    return {
        "verified": verified,
        "stored_hash": doc.hash,
        "current_hash": current_hash
    }


# ==============================
# Add Ledger Entry
# ==============================
@router.post("/{doc_id}/ledger")
def add_ledger_entry(
    doc_id: int,
    entry: LedgerEntryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    doc = db.query(Document).filter_by(
        id=doc_id,
        owner_id=current_user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    ledger_entry = LedgerEntry(
        document_id=doc_id,
        action=entry.action,
        actor_id=current_user.id,
        entry_metadata=entry.entry_metadata
    )

    db.add(ledger_entry)
    db.commit()
    db.refresh(ledger_entry)

    return {
        "message": "Ledger entry added",
        "entry": ledger_entry
    }