from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.organization import Organization
from app.models.user import User
from app.utils.hash import hash_password, verify_password
from app.utils.jwt import create_token
from app.schemas.user import UserCreate, UserLogin

router = APIRouter(prefix="/auth")

@router.post("/register")
def register(data: UserCreate, db: Session = Depends(get_db)):
    # Only 'user' role can self-register; bank/auditor/admin must be added by an admin
    allowed_self_register_roles = ["user"]
    if data.role.lower() not in allowed_self_register_roles:
        raise HTTPException(
            status_code=403,
            detail="Only the 'user' role can self-register. Bank, auditor, and admin accounts must be created by an administrator."
        )
    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == data.email).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Check if organization already exists
        org = db.query(Organization).filter_by(
            name=data.org_name,
        ).first()

        if not org:
            org = Organization(
                name=data.org_name,
                type="Unknown",
                country="Unknown"
            )
            db.add(org)
            db.commit()
            db.refresh(org)

        # Create user
        user = User(
            name=data.name,
            email=data.email,
            password=hash_password(data.password),
            role=data.role,
            organization_id=org.id
        )

        db.add(user)
        db.commit()

        return {"message": "User created successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@router.post("/login")
def login(data: UserLogin, db: Session = Depends(get_db)):
    try:
        user = db.query(User).filter(User.email == data.email).first()

        if not user:
            raise HTTPException(status_code=400, detail="User not found")

        if not verify_password(data.password, user.password):
            raise HTTPException(status_code=400, detail="Wrong password")

        token = create_token({"id": user.id, "role": user.role})

        # Get organization name
        org = db.query(Organization).filter(Organization.id == user.organization_id).first()
        org_name = org.name if org else "Unknown"

        return {
            "access_token": token,
            "role": user.role,
            "user": user.name,
            "organization": org_name,
            "id": user.id
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@router.post("/reset-password")
def reset_password(data: dict, db: Session = Depends(get_db)):
    email = data.get("email")
    new_password = data.get("password")
    
    if not email or not new_password:
        raise HTTPException(status_code=400, detail="Email and new password are required")
    
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User with this email not found")
    
    user.password = hash_password(new_password)
    db.commit()
    return {"message": "Password reset successfully"}