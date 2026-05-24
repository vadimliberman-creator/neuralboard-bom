import re
import time
import sys
import os

# Copy the exact function from pdf_utils.py manually to ensure we test the current logic
# (Or import it if path allows, but manual copy guarantees we test exactly what we think is there)

def extract_datasheet_fields(text: str) -> dict:
    data = {
        "supply_voltage_vdd": "Not Found",
        "control_input_currents": "Not Found",
        "receiver_input_differential": "Not Found",
        "lead_temperature": "Not Found"
    }
    
    # 1. Supply Voltage (VDD)
    start_vdd = time.time()
    vdd_match = re.search(r"(?:Supply Voltage|VDD|VCC)(?:\s*\(.*?\))?\s*(?:Min|Max|Typ|[.:=\s-]+)*\s*([0-9.]+\s*V)", text, re.IGNORECASE)
    
    if vdd_match:
        val_str = vdd_match.group(1)
        if "7" in val_str and "V" in val_str:
             print("Triggering secondary VDD regex...")
             op_match = re.search(r"(?:Operating|Recommended).*?(?:Supply|VDD|VCC).*?([0-9.]+\s*V)", text, re.IGNORECASE | re.DOTALL)
             if op_match:
                 data["supply_voltage_vdd"] = op_match.group(1)
             else:
                 data["supply_voltage_vdd"] = val_str
        else:
            data["supply_voltage_vdd"] = val_str
    print(f"VDD Regex took: {time.time() - start_vdd:.4f}s")

    # 2. Control Input Current
    start_curr = time.time()
    curr_match = re.search(r"(?:Control Input|Input|Supply)\s*(?:Current|Voltage|Icc|Iin)(?:\s*\(.*?\))?\s*(?:Min|Max|Typ|[.:=\s-]+)*\s*([0-9.]+\s*(?:uA|mA|A))", text, re.IGNORECASE)
    if not curr_match:
         curr_match = re.search(r"(?:Current)\s*[.:=\s-]*\s*([0-9.]+\s*(?:uA|mA))", text, re.IGNORECASE)
         
    if curr_match:
        data["control_input_currents"] = curr_match.group(1)
    print(f"Current Regex took: {time.time() - start_curr:.4f}s")

    # 3. Lead Temperature
    start_temp = time.time()
    temp_match = re.search(r"(?:Lead Temperature|Soldering)(?:\s*\(.*?\))?\s*(?:Min|Max|Typ|[.:=\s-]+)*\s*([0-9]+\s*°?C)", text, re.IGNORECASE)
    if temp_match:
        data["lead_temperature"] = temp_match.group(1)
    print(f"Temp Regex took: {time.time() - start_temp:.4f}s")
        
    return data

if __name__ == "__main__":
    # Simulate a large text file (e.g. 50 pages of datasheet)
    print("Generating large dummy text...")
    dummy_text = "Content " * 10000 
    dummy_text += "\nABSOLUTE MAXIMUM RATINGS\nSupply Voltage ... 7V\n"
    dummy_text += "Padding " * 50000  # Large gap
    dummy_text += "\nRECOMMENDED OPERATING CONDITIONS\nSupply Voltage ... 5.0V\n"
    dummy_text += "More Padding " * 10000
    
    print(f"Text size: {len(dummy_text)} chars")
    
    print("Starting extraction...")
    start_total = time.time()
    result = extract_datasheet_fields(dummy_text)
    print(f"Total time: {time.time() - start_total:.4f}s")
    print("Result:", result)
