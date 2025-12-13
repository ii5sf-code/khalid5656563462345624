import requests
import json

url = "http://localhost:8001/api/auth/register"
data = {
    "email": "test_user_123@example.com",
    "password": "password123",
    "name": "Test User",
    "age": 25,
    "gender": "Male",
    "country": "United Kingdom",
    "city": "London",
    "nationality": "United Kingdom",
    "religion": "Islam",
    "sect": "Sunni",
    "marital_status": "Single",
    "looking_for": "Marriage",
    "interests": ["Travel", "Reading", "Coding"],
    "dob": "1998-01-01",
    "bio": "Test bio",
    "photos": [],
    "practising_level": "Practising",
    "prayer_frequency": "Always"
}

try:
    response = requests.post(url, json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
