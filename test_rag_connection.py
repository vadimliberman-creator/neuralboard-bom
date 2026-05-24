import os
import time
import sys
from dotenv import load_dotenv

# Load env from backend/.env
env_path = os.path.join(os.path.dirname(__file__), 'backend', '.env')
load_dotenv(env_path)

print(f"Loading env from: {env_path}")
key = os.environ.get("ANTHROPIC_API_KEY")
if key:
    print(f"API Key found: {key[:10]}...")
else:
    print("ERROR: ANTHROPIC_API_KEY not found in environment!")
    sys.exit(1)

# Import the RAG utility
sys.path.append(os.path.join(os.path.dirname(__file__)))
try:
    from backend.training.rag_utils import extract_data_with_llm
except ImportError as e:
    print(f"Import Error: {e}")
    sys.exit(1)

# Dummy text
dummy_text = """
This is a test datasheet for component XYZ123.
Supply Voltage (VDD): 3.3V to 5V.
Absolute Maximum Supply: 7V.
Control Input Current: 10uA.
Lead Temperature (Soldering, 10 sec): 260C.
"""

print("\n--- Starting RAG Test ---")
start_time = time.time()
try:
    print("Calling extract_data_with_llm...")
    data = extract_data_with_llm(dummy_text)
    print("\nResult received:")
    print(data)
except Exception as e:
    print(f"\nTest Failed: {e}")

print(f"\nTime taken: {time.time() - start_time:.2f} seconds")
