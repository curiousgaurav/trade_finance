from app.database import SessionLocal
from app.models.user import User
from app.models.organization import Organization
from app.models.transaction import TradeTransaction
from app.models.document import Document

db = SessionLocal()
users = db.query(User).all()

for u in users:
    print(f"ID: {u.id} | Email: {repr(u.email)} | Role: {repr(u.role)}")
db.close()
