
from backend.mouser_api.client import mouser_client
import json

def test_search():
    keyword = "Texas Instruments New Products"
    print(f"Searching for: {keyword}")
    result = mouser_client.search_keyword(keyword)
    print("Result keys:", result.keys())
    if "SearchResults" in result:
        print("NumberOfResult:", result["SearchResults"].get("NumberOfResult"))
        print("Parts count:", len(result["SearchResults"].get("Parts", [])))
        # print first part if exists
        if result["SearchResults"].get("Parts"):
            print("First part:", result["SearchResults"]["Parts"][0].get("ManufacturerPartNumber"))
    else:
        print("No SearchResults in response")
        print(json.dumps(result, indent=2))

if __name__ == "__main__":
    test_search()
