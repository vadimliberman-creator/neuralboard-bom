import os
import json
import urllib.request
import urllib.error
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    # Try to find it in the environment or user files if not loaded
    # For test, assuming it's set in the shell or .env
    print("API Key not found in env")
    
url = "https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=" + api_key

headers = {
    "Content-Type": "application/json"
}

data = {
    "instances": [
        {
            "prompt": "A futuristic robot hand holding a glowing microchip, digital art, cyan and white"
        }
    ],
    "parameters": {
        "sampleCount": 1,
        "aspectRatio": "16:9"
    }
}

try:
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers)
    with urllib.request.urlopen(req) as response:
        result = json.loads(response.read().decode('utf-8'))
        print("Success! Response keys:", result.keys())
        if 'predictions' in result:
             print("Image generated.")
        else:
             print("No predictions in response.")
except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code} {e.reason}")
    print(e.read().decode('utf-8'))
except Exception as e:
    print(f"Error: {e}")
