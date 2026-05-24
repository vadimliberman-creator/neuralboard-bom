import requests
import sys

url = "http://localhost:8000/"
try:
    print(f"Checking {url}...")
    response = requests.get(url, timeout=2)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
    print("SUCCESS: Server is reachable.")
except requests.exceptions.ConnectionError:
    print("ERROR: Connection refused. Server is NOT running or port is blocked.")
except Exception as e:
    print(f"ERROR: {e}")
