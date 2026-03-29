import requests
import json

base_url = "http://localhost:8000"
login_url = f"{base_url}/auth/login"
docs_url = f"{base_url}/documents/"
txs_url = f"{base_url}/transactions/"

# User provided credentials
bank_creds = {"email": "a@gmail.com", "password": "1234"}

def test_filtering():
    print(f"Logging in as {bank_creds['email']}...")
    login_res = requests.post(login_url, json=bank_creds)
    if login_res.status_code != 200:
        print(f"Login failed: {login_res.status_code} - {login_res.text}")
        return

    data = login_res.json()
    token = data["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get all users to pick one
    users_res = requests.get(f"{base_url}/users/", headers=headers)
    users = users_res.json()
    if not users:
        print("No users found.")
        return
    
    target_user = users[0]
    user_id = target_user['id']
    print(f"Testing filtering for User ID: {user_id} ({target_user['name']})")
    
    # Test Transaction Filtering
    print("\n--- Testing Transaction Filtering ---")
    res = requests.get(f"{txs_url}?user_id={user_id}", headers=headers)
    print(f"Status: {res.status_code}")
    if res.status_code == 200:
        txs = res.json()
        print(f"Count for User {user_id}: {len(txs)}")
        for tx in txs:
            if tx['buyer_id'] != user_id and tx['seller_id'] != user_id:
                print(f"Error: Transaction {tx['id']} does not belong to user {user_id}")
            else:
                print(f"OK: Transaction {tx['id']} involves user {user_id}")

    # Test Document Filtering
    print("\n--- Testing Document Filtering ---")
    res = requests.get(f"{docs_url}?user_id={user_id}", headers=headers)
    print(f"Status: {res.status_code}")
    if res.status_code == 200:
        docs = res.json()
        print(f"Count for User {user_id}: {len(docs)}")
        for doc in docs:
            # Note: Document schema uses owner_id
            if doc.get('owner_id') != user_id:
                 # Check if the schema returns owner_id or uploader_id
                 print(f"Info: Document {doc['id']} found. Data: {json.dumps(doc, indent=2)}")
            else:
                print(f"OK: Document {doc['id']} owned by user {user_id}")

if __name__ == "__main__":
    test_filtering()
