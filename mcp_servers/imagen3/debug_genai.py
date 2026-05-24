import sys
import os

print(f"Python Executable: {sys.executable}")
print(f"Python Version: {sys.version}")

try:
    import google.generativeai as genai
    print(f"google.generativeai path: {os.path.dirname(genai.__file__)}")
    print(f"google.generativeai version: {genai.__version__}")
    
    if hasattr(genai, 'ImageGenerationModel'):
        print("ImageGenerationModel: AVAILABLE")
    else:
        print("ImageGenerationModel: MISSING")
        
except ImportError:
    print("google.generativeai: NOT INSTALLED")
except Exception as e:
    print(f"Error checking genai: {e}")
