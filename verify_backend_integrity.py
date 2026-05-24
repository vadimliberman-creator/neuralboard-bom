import sys
import os

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

print("Attempting to import backend modules...")
try:
    from backend.main import app
    print("SUCCESS: backend.main imported successfully.")
except ImportError as e:
    print(f"ERROR: ImportError: {e}")
except Exception as e:
    print(f"ERROR: Exception during import: {e}")

try:
    from backend.training.router import router
    print("SUCCESS: backend.training.router imported successfully.")
except Exception as e:
    print(f"ERROR: Failed to import training router: {e}")
