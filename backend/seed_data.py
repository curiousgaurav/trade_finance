import sys
import os
import random
from datetime import datetime, timedelta

# Add the current directory to sys.path for absolute imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal, Base, engine
from app.models.user import User
from app.models.organization import Organization
from app.models.transaction import TradeTransaction
from app.models.document import Document, DocType
from app.models.ledger_entry import LedgerEntry, LedgerAction
from app.utils.hash import hash_password

def seed_data():
    db = SessionLocal()
    try:
        # 1. Create Organizations
        print("Seeding Organizations...")
        org_data = [
            {"name": "Global Trade Bank", "type": "Bank", "country": "USA"},
            {"name": "EuroExport Ltd", "type": "Exporter", "country": "Germany"},
            {"name": "Asian Logistics Corp", "type": "Logistics", "country": "Singapore"},
            {"name": "Oceanic Shipping Line", "type": "Carrier", "country": "Greece"},
            {"name": "Nordic Textiles", "type": "Manufacturer", "country": "Sweden"},
            {"name": "Swift Payments Inc", "type": "Fintech", "country": "UK"},
            {"name": "Southern Minerals", "type": "Mining", "country": "Australia"},
            {"name": "Eastern Tech Solutions", "type": "Importer", "country": "Japan"},
            {"name": "Middle East Energy", "type": "Energy", "country": "UAE"},
            {"name": "Alpha Commodities", "type": "Trader", "country": "Switzerland"}
        ]
        
        orgs = []
        for o in org_data:
            existing = db.query(Organization).filter(Organization.name == o["name"]).first()
            if not existing:
                new_org = Organization(**o)
                db.add(new_org)
                orgs.append(new_org)
            else:
                orgs.append(existing)
        db.commit()
        
        # 2. Create Users
        print("Seeding Users...")
        user_roles = ["admin", "auditor", "user", "user", "user", "user", "user", "user", "user", "user", "user", "auditor"]
        users = []
        for i, role in enumerate(user_roles):
            email = f"user{i+1}@example.com"
            if i == 0: email = "admin@example.com"
            if role == "auditor" and i == 1: email = "auditor@example.com"
            
            existing = db.query(User).filter(User.email == email).first()
            if not existing:
                u = User(
                    name=f"Sample User {i+1}",
                    email=email,
                    password=hash_password("password123"),
                    role=role,
                    organization_id=orgs[i % len(orgs)].id
                )
                db.add(u)
                users.append(u)
            else:
                users.append(existing)
        db.commit()
        
        # 3. Create Transactions
        print("Seeding Transactions...")
        currencies = ["USD", "EUR", "GBP", "SGD", "JPY"]
        statuses = ["pending", "in_progress", "completed", "disputed"]
        
        txs = []
        regular_users = [u for u in users if u.role == "user"]
        for i in range(15):
            buyer = random.choice(regular_users)
            seller = random.choice([u for u in regular_users if u.id != buyer.id])
            
            tx = TradeTransaction(
                buyer_id=buyer.id,
                seller_id=seller.id,
                amount=random.randint(10000, 1000000),
                currency=random.choice(currencies),
                status=random.choice(statuses)
            )
            db.add(tx)
            txs.append(tx)
        db.commit()
        
        # 4. Create Documents
        print("Seeding Documents...")
        doc_types = list(DocType)
        for i in range(20):
            tx = random.choice(txs)
            d = Document(
                owner_id=tx.buyer_id if i % 2 == 0 else tx.seller_id,
                doc_type=random.choice(doc_types),
                doc_number=f"DOC-{2026}-{1000+i}",
                file_url="/uploads/sample_doc.pdf",
                hash=f"hash_{random.getrandbits(128):032x}",
                issued_at=datetime.now() - timedelta(days=random.randint(1, 30)),
                transaction_id=tx.id
            )
            db.add(d)
            db.flush() # To get ID for ledger
            
            # 5. Create Ledger Entries for each document
            actions = list(LedgerAction)
            for j in range(random.randint(1, 4)):
                le = LedgerEntry(
                    document_id=d.id,
                    action=random.choice(actions),
                    entry_metadata={"note": f"Sample step {j+1} for document {d.doc_number}"}
                )
                db.add(le)
                
        db.commit()
        print("✅ Seeding complete!")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error during seeding: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
