import sys
import os

# Add the parent directory to sys.path to import app modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app.models.user import User
from app.utils.hash import hash_password

def create_test_user():
    db = SessionLocal()
    email = "bank_test@example.com"
    password = "password123"
    
    try:
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"User {email} already exists. Updating password...")
            existing.password = hash_password(password)
            existing.role = "bank"
        else:
            print(f"Creating user {email}...")
            new_user = User(
                name="Bank Test User",
                email=email,
                password=hash_password(password),
                role="bank",
                organization_id=1 # Assuming organization 1 exists
            )
            db.add(new_user)
        
        db.commit()
        print("✓ Success!")
    except Exception as e:
        db.rollback()
        print(f"✗ Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_test_user()
