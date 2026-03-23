from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.organization import Organization
from app.utils.jwt import get_current_user
from app.models.user import User

router = APIRouter(prefix="/organization")

@router.post("/")
def create_org(data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(403, "Only admins can create organizations")

    org = Organization(
        name=data["name"],
        type=data["type"],
        country=data["country"]
    )

    db.add(org)
    db.commit()

    return {"message": "Organization created"}

@router.get("/")
def get_orgs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    orgs = db.query(Organization).all()
    return orgs