from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.user import User
from app.models.organization import Organization
from app.utils.jwt import get_current_user
from app.utils.hash import hash_password, verify_password

router = APIRouter(prefix="/users")
@router.get("/")
def get_all_users(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() not in ["admin", "bank"]:
        raise HTTPException(403, "Only admins and banks can view all users")
    users = db.query(User).options(joinedload(User.organization)).all()
    return [
        {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "organization": user.organization.name if user.organization else None,
            "created_at": user.created_at
        }
        for user in users
    ]

@router.get("/me")
def get_current_user_info(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "organization": current_user.organization.name if current_user.organization else None
    }

@router.post("/")
def create_user(data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(403, "Only admins can create users")
    
    # Check if organization exists
    org_id = data.get("organization_id")
    if not org_id:
        raise HTTPException(400, "Organization ID is required")
    
    org = db.query(Organization).filter_by(id=org_id).first()
    if not org:
        raise HTTPException(400, "Organization not found")

    user = User(
        name=data["name"],
        email=data["email"],
        password=hash_password(data["password"]),
        role=data["role"],
        organization_id=org.id
    )
    db.add(user)
    db.commit()
    return {"message": "User created"}

@router.get("/{user_id}")
def get_user_detail(user_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() not in ["admin", "bank"] and current_user.id != user_id:
        raise HTTPException(403, "You do not have permission to view this user's details")
    
    user = db.query(User).options(joinedload(User.organization)).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
        
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "organization": user.organization.name if user.organization else None,
        "created_at": user.created_at
    }

@router.put("/change-password")
def change_password(data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    old_password = data.get("old_password")
    new_password = data.get("new_password")
    
    if not old_password or not new_password:
        raise HTTPException(400, "Old password and new password are required")
    
    if not verify_password(old_password, current_user.password):
        raise HTTPException(400, "Old password is incorrect")
    
    current_user.password = hash_password(new_password)
    db.commit()
    return {"message": "Password changed successfully"}