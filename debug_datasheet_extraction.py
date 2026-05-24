import sys
import os
import requests
import io
from PyPDF2 import PdfReader
import re

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def download_pdf(url: str) -> bytes:
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Referer': 'https://www.mouser.com/'
        }
        print(f"Downloading from {url}...")
        response = requests.get(url, headers=headers, timeout=30)
        # Check content type or start of file
        print(f"Content Start: {response.content[:100]}")
        response.raise_for_status()
        return response.content
    except Exception as e:
        print(f"Error downloading PDF: {e}")
        return None

def extract_text(pdf_bytes):
    try:
        reader = PdfReader(io.BytesIO(pdf_bytes))
        text = ""
        for i, page in enumerate(reader.pages):
            page_text = page.extract_text()
            print(f"--- Page {i+1} ---")
            print(page_text[:500] + "...") # Print first 500 chars of each page
            text += page_text + "\n"
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

def test_regex(text):
    print("\n--- Testing Regex ---")
    
    # Supply Voltage
    # Pattern: Supply Voltage (VCC) ...... 7V
    # Needs to handle "(VCC)", dot leaders, and value.
    vdd_pattern = r"(?:Supply Voltage|VDD)(?:\s*\(.*?\))?\s*(?:Min|Max|Typ|[.:=\s-]+)*\s*([0-9.]+\s*V)"
    vdd_match = re.search(vdd_pattern, text, re.IGNORECASE)
    print(f"Supply Voltage Match: {vdd_match.group(1) if vdd_match else 'None'}")
    
    # Input Current
    # "Control Input Current" or just "Input Current" or "Supply Current"
    curr_pattern = r"(?:Control Input|Input|Supply)\s*(?:Current|Icc|Iin)(?:\s*\(.*?\))?\s*(?:Min|Max|Typ|[.:=\s-]+)*\s*([0-9.]+\s*(?:uA|mA))"
    curr_match = re.search(curr_pattern, text, re.IGNORECASE)
    print(f"Input Current Match: {curr_match.group(1) if curr_match else 'None'}")

    # Lead Temp
    # Lead Temperature (Soldering, 10 sec)........... 300°C
    temp_pattern = r"(?:Lead Temperature|Soldering)(?:\s*\(.*?\))?\s*(?:Min|Max|Typ|[.:=\s-]+)*\s*([0-9]+\s*°?C)"
    temp_match = re.search(temp_pattern, text, re.IGNORECASE)
    print(f"Lead Temp Match: {temp_match.group(1) if temp_match else 'None'}")

if __name__ == "__main__":
    # Simulating text extracted from LTC1685 datasheet
    # Based on typical Linear Tech / ADI datasheet format
    text = """
    LTC1685
    
    ABSOLUTE MAXIMUM RATINGS
    (Note 1)
    Supply Voltage (VCC) ........................................................................ 7V
    Control Input Voltage .................................................... -0.3V to VCC + 0.3V
    Driver Input Voltage ...................................................... -0.3V to VCC + 0.3V
    Driver Output Voltage .................................................... -0.3V to VCC + 0.3V
    Receiver Input Voltage ................................................................... +/-25V
    Receiver Output Voltage .............................................. -0.3V to VCC + 0.3V
    Operating Temperature Range
    LTC1685C .......................................................................... 0°C to 70°C
    LTC1685I ........................................................................ -40°C to 85°C
    Storage Temperature Range ............................................... -65°C to 150°C
    Lead Temperature (Soldering, 10 sec)................................................ 300°C
    
    ELECTRICAL CHARACTERISTICS
    Symbol    Parameter                         Conditions                            Min   Typ   Max    Units
    VCC       Supply Voltage                                                          4.75  5.0   5.25   V
    ICC       Supply Current                    No Load, Pin 2 = 0V or Pin 2 = VCC          1.2   2.5    mA
    
    """
    
    print("\n--- SIMULATED TEXT DUMP ---")
    print(text)
    test_regex(text)
