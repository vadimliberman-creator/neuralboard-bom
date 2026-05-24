import os
import json
import urllib.request
import urllib.error
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")

# URL for Imagen 4
url = "https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=" + api_key

headers = {
    "Content-Type": "application/json"
}

data = {
    "instances": [
        {
            "prompt": "A metallic terminator-style robotic face with glowing red eye, text 'AI' on forehead, surrounded by glowing multicolored fiber optic nerves flowing in background, dark cybernetic atmosphere, high contrast, 8k resolution, cinematic lighting"
        }
    ],
    "parameters": {
        "sampleCount": 1,
        "aspectRatio": "16:9"
    }
}

print(f"Testing URL: {url.split('?')[0]}")

try:
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers)
    with urllib.request.urlopen(req) as response:
        result = json.loads(response.read().decode('utf-8'))
        print("Success! Response keys:", result.keys())
        if 'predictions' in result:
             print("Image generated successfully.")
             # Optionally save it to verify
             import base64
             b64 = result['predictions'][0]['bytesBase64Encoded']
             with open("test_imagen4.png", "wb") as f:
                 f.write(base64.b64decode(b64))
             print("Saved to test_imagen4.png")
        else:
             print("No predictions in response.")
             print(result)
except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code} {e.reason}")
    print(e.read().decode('utf-8'))
except Exception as e:
    print(f"Error: {e}")
