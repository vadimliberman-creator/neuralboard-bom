
import sys
import os
import json

# Add project root to path
sys.path.append(os.getcwd())

try:
    from backend.mouser_api.client import mouser_client
    
    print("Testing 'Texas Instruments' search using URLLIB client...")
    manufacturer = "Texas Instruments"
    keyword = f"{manufacturer} New Products"
    
    result = mouser_client.search_keyword(keyword)
    
    if "SearchResults" in result:
        parts = result["SearchResults"].get("Parts", [])
        print(f"Success! Found {len(parts)} parts.")
        if len(parts) > 0:
            print(f"Sample Part: {parts[0].get('ManufacturerPartNumber')}")
    else:
        print("Failed! No SearchResults key found.")
        print(json.dumps(result, indent=2))

except Exception as e:
    print(f"Runtime Error: {e}")
