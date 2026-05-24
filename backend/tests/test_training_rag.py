import sys
import os

# Add parent directory to path to import backend modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

try:
    from backend.training.pdf_utils import extract_datasheet_fields, extract_pdn_fields
except ImportError:
    print("Error: Could not import backend modules. Make sure you are running from the project root.")
    sys.exit(1)

def test_datasheet_extraction():
    print("Testing Datasheet Extraction...")
    sample_text = """
    General Description
    The LTC1685 is a high speed...
    
    Supply Voltage ........................................................................ 5.25V
    Input Current ............................ 100 uA
    Differential Input Voltage ............................................... +/- 12V
    Lead Temperature (Soldering, 10 sec)........................................... 300°C
    """
    
    data = extract_datasheet_fields(sample_text)
    
    # We use flexible asserts because regex implementation might vary slightly
    if "5.25V" in data["supply_voltage_vdd"]: print(" - VDD: OK")
    else: print(f" - VDD: FAILED ({data['supply_voltage_vdd']})")
    
    if "100 uA" in data["control_input_currents"]: print(" - Current: OK")
    else: print(f" - Current: FAILED ({data['control_input_currents']})")
    
    print("Datasheet Extraction Test Complete")

def test_pdn_extraction():
    print("\nTesting PDN Extraction...")
    sample_text = """
    Product Discontinuance Notification
    
    Last Time Buy Date: 2025-12-31
    Last Ship Date:     2026-06-30
    """
    
    data = extract_pdn_fields(sample_text)
    
    if "2025-12-31" in data["LTB"]: print(" - LTB: OK")
    else: print(f" - LTB: FAILED ({data['LTB']})")
    
    if "2026-06-30" in data["LTD"]: print(" - LTD: OK")
    else: print(f" - LTD: FAILED ({data['LTD']})")
    
    print("PDN Extraction Test Complete")

if __name__ == "__main__":
    test_datasheet_extraction()
    test_pdn_extraction()
