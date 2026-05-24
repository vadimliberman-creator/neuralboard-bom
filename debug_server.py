import sys
import traceback

print("Attempting to import backend.engineering.router...")
try:
    from backend.engineering import router
    print("Import successful!")
except Exception:
    print("Import failed!")
    traceback.print_exc()

print("Attempting to import backend.main...")
try:
    from backend import main
    print("Main Import successful!")
except Exception:
    print("Main Import failed!")
    traceback.print_exc()
