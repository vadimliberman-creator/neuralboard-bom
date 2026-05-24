
import urllib.request
import urllib.error
import json

API_KEY = "79739ba3-abdc-456e-bdff-f2c3c76bc9ca"
KEYWORD_URL = "https://api.mouser.com/api/v1/search/keyword"

def test_mouser():
    print("Testing Mouser API with urllib...")
    keyword = "Texas Instruments New Products"
    
    url = f"{KEYWORD_URL}?apiKey={API_KEY}"
    
    payload = {
        "SearchByKeywordRequest": {
            "keyword": keyword,
            "records": 10,
            "startingRecord": 0,
            "searchOptions": ""
        }
    }
    
    headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }

    try:
        data_bytes = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(url, data=data_bytes, headers=headers, method='POST')
        
        with urllib.request.urlopen(req, timeout=10) as response:
            status = response.status
            print(f"Status Code: {status}")
            
            if status == 200:
                body = response.read().decode('utf-8')
                data = json.loads(body)
                
                if data.get('Errors'):
                    print("API returned logical errors:", data['Errors'])
                else:
                    parts = data.get('SearchResults', {}).get('Parts', [])
                    print(f"Found {len(parts)} parts.")
                    if parts:
                        p = parts[0]
                        print("Sample Part:")
                        print(f"  MPN: {p.get('ManufacturerPartNumber')}")
                        print(f"  Image: {p.get('ImagePath')}")
                        print(f"  Status: {p.get('LifecycleStatus')}")
            else:
                print("HTTP Error:", status)

    except urllib.error.URLError as e:
        print(f"Connection Error: {e}")
    except Exception as e:
        print(f"General Error: {e}")

if __name__ == "__main__":
    test_mouser()
