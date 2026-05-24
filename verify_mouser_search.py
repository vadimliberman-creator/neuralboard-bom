import sys
import os
import json
import urllib.request

# Add parent directory to path to import backend modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from backend.mouser_api.client import mouser_client
except ImportError:
    print("Error: Could not import backend modules.")
    sys.exit(1)

def test_mouser_search_client(part_number):
    print(f"Testing MouserClient search for: {part_number}")
    try:
        result = mouser_client.search_part(part_number)
        print("Result received from Client:")
        print(json.dumps(result, indent=2))
        
        parts = result.get("SearchResults", {}).get("Parts", [])
        print(f"\nFound {len(parts)} parts.")
        if len(parts) > 0:
            print("First part:", parts[0].get("ManufacturerPartNumber"))
        else:
            print("No parts found via Client.")
            
    except Exception as e:
        print(f"Client Search Failed: {e}")

def test_raw_request(part_number):
    print(f"\nTesting RAW HTTP Request for: {part_number}")
    api_key = "79739ba3-abdc-456e-bdff-f2c3c76bc9ca"
    url = f"https://api.mouser.com/api/v1/search/keyword?apiKey={api_key}"
    
    headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
    
    payload = {
        "SearchByKeywordRequest": {
            "keyword": part_number,
            "records": 10, 
            "startingRecord": 0,
            "searchOptions": ""
        }
    }
    
    try:
        req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers=headers, method='POST')
        with urllib.request.urlopen(req, timeout=10) as response:
            print(f"Status Code: {response.status}")
            body = response.read().decode('utf-8')
            data = json.loads(body)
            print("Raw Response Keys:", data.keys())
            if "SearchResults" in data:
                 print("Parts found:", len(data["SearchResults"].get("Parts", [])))
            
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.reason}")
        print(e.read().decode('utf-8'))
    except Exception as e:
        print(f"Raw Request Failed: {e}")

if __name__ == "__main__":
    part = "LTC1685CS8#PBF"
    test_mouser_search_client(part)
    test_raw_request(part)
