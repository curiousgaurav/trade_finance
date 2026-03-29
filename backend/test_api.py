import requests
import json

base_url = "http://localhost:8000"
login_url = f"{base_url}/auth/login"
users_url = f"{base_url}/users/"
docs_url = f"{base_url}/documents/"
txs_url = f"{base_url}/transactions/"

# Try this bank user
bank_creds = {"email": "raghav@gmail.com", "password": "14"}

print(f"Logging in as {bank_creds['email']}...")
login_res = requests.post(login_url, json=bank_creds)
if login_res.status_code != 200:
    print(f"Login failed: {login_res.status_code} - {login_res.text}")
    exit()

data = login_res.json()
token = data["access_token"]
role = data["role"]
print(f"Login successful! Role: {role}")

headers = {"Authorization": f"Bearer {token}"}

print("\n--- Testing GET /users/ ---")
res = requests.get(users_url, headers=headers)
print(f"Status: {res.status_code}")
if res.status_code == 200:
    print(f"Count: {len(res.json())}")
    print(f"First element: {json.dumps(res.json()[0], indent=2) if res.json() else 'None'}")

print("\n--- Testing GET /documents/ ---")
res = requests.get(docs_url, headers=headers)
print(f"Status: {res.status_code}")
if res.status_code == 200:
    print(f"Count: {len(res.json())}")

print("\n--- Testing GET /transactions/ ---")
res = requests.get(txs_url, headers=headers)
print(f"Status: {res.status_code}")
if res.status_code == 200:
    print(f"Count: {len(res.json())}")
