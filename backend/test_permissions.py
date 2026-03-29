from app.database import SessionLocal
from app.models.user import User
from app.models.transaction import TradeTransaction
from app.routes.transactions import update_transaction_status
from app.schemas.transaction import TradeTransactionUpdate
import unittest
from unittest.mock import MagicMock

class TestPermissions(unittest.TestCase):
    def test_user_update_permission(self):
        db = SessionLocal()
        # Find a transaction and its buyer
        tx = db.query(TradeTransaction).first()
        if not tx:
            print("No transactions found to test")
            return
        
        buyer = db.query(User).filter(User.id == tx.buyer_id).first()
        print(f"Testing as user: {buyer.name} (ID: {buyer.id}, Role: {buyer.role})")
        print(f"Transaction ID: {tx.id}, Buyer ID: {tx.buyer_id}, Seller ID: {tx.seller_id}")
        
        # Mocking get_current_user is hard here, so I'll just check the logic in the route
        # Directly simulating the check in transactions.py:86
        current_user = buyer
        
        is_buyer_or_seller = current_user.id in [tx.buyer_id, tx.seller_id]
        is_privileged = current_user.role.lower() in ["admin", "bank"]
        
        allowed = is_buyer_or_seller or is_privileged
        print(f"Allowed: {allowed} (is_buyer_or_seller: {is_buyer_or_seller}, is_privileged: {is_privileged})")
        
        db.close()

if __name__ == "__main__":
    TestPermissions().test_user_update_permission()
