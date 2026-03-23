import requests
import json
import sys
import time

# Test the API
BASE_URL = "http://localhost:8000"

# Generate unique email
timestamp = str(int(time.time() * 1000))
test_email = f"testuser_{timestamp}@example.com"

print("=== Trade Finance Document Upload Test ===\n")

# Test 1: Server connectivity
print("1. Checking server connectivity...")
try:
    response = requests.get(f"{BASE_URL}/docs")
    print(f"   ✓ Server is running (status: {response.status_code})")
except Exception as e:
    print(f"   ✗ Error: {e}")
    sys.exit(1)

# Test 2: Register a new user
print("\n2. Registering a test user...")
register_data = {
    "name": "Test User",
    "email": test_email,
    "password": "password123",
    "role": "corporate",
    "org_name": "Test Corporation"
}

try:
    response = requests.post(f"{BASE_URL}/auth/register", json=register_data)
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        print(f"   ✓ User registered: {response.json()}")
    else:
        print(f"   ℹ Response: {response.text}")
except Exception as e:
    print(f"   ✗ Error: {e}")

# Test 3: Login
print("\n3. Logging in...")
login_data = {
    "email": test_email,
    "password": "password123"
}

token = None
try:
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    print(f"   Status: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        token = result.get("access_token")
        print(f"   ✓ Login successful")
        print(f"   Token: {token[:30]}...")
        print(f"   Role: {result.get('role')}")
    else:
        print(f"   ✗ Login failed: {response.text}")
except Exception as e:
    print(f"   ✗ Error: {e}")

# Test 4: Document upload
if token:
    print("\n4. Testing document upload...")
    
    # Create test file
    with open("test_document.txt", "w") as f:
        f.write("This is a test trade document for invoice tracking.")
    
    try:
        with open("test_document.txt", "rb") as f:
            files = {
                "file": ("test_document.txt", f),
            }
            data = {
                "doc_type": "INVOICE",
                "doc_number": "INV-2024-001",
                "issued_at": "2024-03-10"
            }
            headers = {
                "Authorization": f"Bearer {token}"
            }
            
            response = requests.post(
                f"{BASE_URL}/documents/upload",
                files=files,
                data=data,
                headers=headers
            )
            
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                result = response.json()
                print(f"   ✓ Upload successful!")
                print(f"   Response: {json.dumps(result, indent=2)}")
            else:
                print(f"   ✗ Upload failed: {response.text}")
    except Exception as e:
        print(f"   ✗ Error: {e}")
else:
    print("\n4. Skipping document upload test (no valid token)")

print("\n=== Test Complete ===")


