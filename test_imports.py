
import sys
import os

print("Python executable:", sys.executable)
print("CWD:", os.getcwd())
print("Path:", sys.path)

try:
    import requests
    print("requests imported successfully")
except ImportError as e:
    print("Failed to import requests:", e)

try:
    import backend.mouser_api.client
    print("backend.mouser_api.client imported successfully")
except ImportError as e:
    print("Failed to import backend module:", e)
except Exception as e:
    print("Other error during import:", e)
