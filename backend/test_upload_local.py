import requests
import json
from datetime import datetime

# Backend URL
BASE_URL = "http://localhost:8000"

# Test user credentials (from your database)
TEST_USER = {
    "email": "admin@test.com",
    "password": "123"
}

def login():
    """Login and get JWT token"""
    try:
        response = requests.post(
            f"{BASE_URL}/auth/login",
            json=TEST_USER
        )
        response.raise_for_status()
        data = response.json()
        token = data.get("access_token")
        print(f"✓ Login successful. Token: {token[:20]}...")
        return token
    except Exception as e:
        print(f"✗ Login failed: {e}")
        return None

def upload_document(token, file_path, doc_type, doc_number):
    """Upload a document"""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        
        with open(file_path, 'rb') as f:
            files = {"file": f}
            data = {
                "doc_type": doc_type,
                "doc_number": doc_number,
                "issued_at": datetime.now().isoformat()
            }
            
            response = requests.post(
                f"{BASE_URL}/documents/upload",
                headers=headers,
                files=files,
                data=data
            )
        
        response.raise_for_status()
        result = response.json()
        print(f"✓ Upload successful!")
        print(f"  Document ID: {result['document']['id']}")
        print(f"  File URL: {result['file_url']}")
        print(f"  Hash: {result['document']['hash']}")
        return result
    except Exception as e:
        print(f"✗ Upload failed: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"  Response: {e.response.text}")
        return None

def main():
    print("=" * 60)
    print("Document Upload Test")
    print("=" * 60)
    
    # Create a test file
    test_file = "test_upload.txt"
    with open(test_file, 'w') as f:
        f.write("This is a test invoice document.\n")
        f.write("Invoice Date: 2026-03-10\n")
        f.write("Amount: $5000.00\n")
    print(f"\n1. Created test file: {test_file}")
    
    # Login
    print("\n2. Logging in...")
    token = login()
    if not token:
        return
    
    # Upload document
    print("\n3. Uploading document...")
    upload_document(
        token=token,
        file_path=test_file,
        doc_type="INVOICE",
        doc_number="INV-2026-001"
    )
    
    print("\n" + "=" * 60)

if __name__ == "__main__":
    main()
