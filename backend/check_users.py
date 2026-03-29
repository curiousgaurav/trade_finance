from app.database import SessionLocal, Base, engine
from app.models.user import User
from app.models.organization import Organization
from app.models.transaction import TradeTransaction
from app.models.document import Document

# Metadata is already loaded via imports
db = SessionLocal()
users = db.query(User).all()

print("ID | Name | Email | Role | Organization ID")
print("-" * 50)
for u in users:
    print(f"{u.id} | {u.name} | {u.email} | {u.role} | {u.organization_id}")
db.close()
