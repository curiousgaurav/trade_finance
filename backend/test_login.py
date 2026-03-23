import requests
import json

BASE_URL = "http://localhost:8001"

# Try to login with a known user (let's use existing ones)
login_data = {
    "email": "testuser_1741619424651@example.com",
    "password": "password123"
}

print("Testing login with:", login_data["email"])
response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
print(f"Status: {response.status_code}")
print(f"Response: {response.text}")
