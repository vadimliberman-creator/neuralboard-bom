"""
Engineering / BOM router.

Provides the BOM lifecycle endpoints the frontend Analytics dashboard calls:
  GET  /engineering/bom/list                          - list all BOMs in memory
  POST /engineering/bom/demo                          - create a realistic sample BOM
  GET  /engineering/bom/{bom_id}                      - fetch a BOM with all items
  POST /engineering/bom/upload                        - accept an uploaded BOM file
  POST /engineering/bom/{bom_id}/item/{item_id}/enrich - refresh a single item

Storage is in-memory (per backend process); resets on container restart.
The sample BOM is a realistic 10-component mix that tells an obsolescence story
across Active / NRND / EOL / Obsolete — designed to populate the dashboard charts
with a meaningful spread.
"""
from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import Dict
import uuid

router = APIRouter(prefix="/engineering", tags=["engineering"])

# In-memory BOM store. Per process; resets on container restart.
_boms: Dict[str, Dict] = {}

SAMPLE_BOM_ITEMS = [
    {
        "id": "i1",
        "mpn": "LM358P",
        "mfr": "Texas Instruments",
        "desc": "Dual operational amplifier, low power, DIP-8",
        "status": "Active",
        "leadTime": 6, "stock": 152340, "price": 0.34,
        "ltbDate": "N/A", "eolDate": "N/A",
        "riskLevel": "Healthy", "riskScore": 12,
        "datasheet": "https://www.ti.com/lit/ds/symlink/lm358.pdf",
    },
    {
        "id": "i2",
        "mpn": "ATMEGA328P-PU",
        "mfr": "Microchip",
        "desc": "8-bit AVR microcontroller, 32K Flash, DIP-28",
        "status": "NRND",
        "leadTime": 18, "stock": 4200, "price": 2.95,
        "ltbDate": "2027-03-31", "eolDate": "2027-09-30",
        "riskLevel": "Warning", "riskScore": 64,
        "datasheet": "https://www.microchip.com/wwwproducts/en/ATmega328P",
    },
    {
        "id": "i3",
        "mpn": "TPS5430DDA",
        "mfr": "Texas Instruments",
        "desc": "3A wide-input step-down converter, SO-8",
        "status": "EOL",
        "leadTime": 28, "stock": 380, "price": 4.15,
        "ltbDate": "2026-08-15", "eolDate": "2026-12-31",
        "riskLevel": "Critical", "riskScore": 91,
        "datasheet": "https://www.ti.com/lit/ds/symlink/tps5430.pdf",
    },
    {
        "id": "i4",
        "mpn": "ESP32-WROOM-32E",
        "mfr": "Espressif",
        "desc": "Wi-Fi + BLE module, 4MB flash, PCB antenna",
        "status": "Active",
        "leadTime": 8, "stock": 23500, "price": 3.20,
        "ltbDate": "N/A", "eolDate": "N/A",
        "riskLevel": "Healthy", "riskScore": 18,
        "datasheet": "https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf",
    },
    {
        "id": "i5",
        "mpn": "STM32F103C8T6",
        "mfr": "STMicroelectronics",
        "desc": "ARM Cortex-M3 MCU, 64KB Flash, LQFP-48",
        "status": "Active",
        "leadTime": 14, "stock": 8950, "price": 2.40,
        "ltbDate": "N/A", "eolDate": "N/A",
        "riskLevel": "Warning", "riskScore": 42,
        "datasheet": "https://www.st.com/resource/en/datasheet/stm32f103c8.pdf",
    },
    {
        "id": "i6",
        "mpn": "MAX232CPE",
        "mfr": "Maxim Integrated",
        "desc": "RS-232 Line Driver/Receiver, 5V, DIP-16",
        "status": "Obsolete",
        "leadTime": 52, "stock": 0, "price": 0.00,
        "ltbDate": "2024-12-31", "eolDate": "2025-06-30",
        "riskLevel": "Critical", "riskScore": 98,
        "datasheet": "https://datasheets.maximintegrated.com/en/ds/MAX220-MAX249.pdf",
    },
    {
        "id": "i7",
        "mpn": "AD8232ACPZ",
        "mfr": "Analog Devices",
        "desc": "Single-Lead Heart Rate Monitor AFE, LFCSP-20",
        "status": "Active",
        "leadTime": 10, "stock": 1820, "price": 5.45,
        "ltbDate": "N/A", "eolDate": "N/A",
        "riskLevel": "Healthy", "riskScore": 22,
        "datasheet": "https://www.analog.com/media/en/technical-documentation/data-sheets/AD8232.pdf",
    },
    {
        "id": "i8",
        "mpn": "SN74HC595N",
        "mfr": "Texas Instruments",
        "desc": "8-bit Shift Register with Output Latches, DIP-16",
        "status": "Active",
        "leadTime": 5, "stock": 92000, "price": 0.42,
        "ltbDate": "N/A", "eolDate": "N/A",
        "riskLevel": "Healthy", "riskScore": 8,
        "datasheet": "https://www.ti.com/lit/ds/symlink/sn74hc595.pdf",
    },
    {
        "id": "i9",
        "mpn": "MCP23017-E/SP",
        "mfr": "Microchip",
        "desc": "16-bit I/O Expander with I2C, DIP-28",
        "status": "NRND",
        "leadTime": 22, "stock": 1240, "price": 1.85,
        "ltbDate": "2027-06-30", "eolDate": "2028-06-30",
        "riskLevel": "Warning", "riskScore": 58,
        "datasheet": "https://ww1.microchip.com/downloads/en/devicedoc/20001952c.pdf",
    },
    {
        "id": "i10",
        "mpn": "FT232RL-REEL",
        "mfr": "FTDI",
        "desc": "USB to UART Bridge IC, SSOP-28",
        "status": "Active",
        "leadTime": 16, "stock": 5600, "price": 4.80,
        "ltbDate": "N/A", "eolDate": "N/A",
        "riskLevel": "Healthy", "riskScore": 28,
        "datasheet": "https://ftdichip.com/wp-content/uploads/2020/08/DS_FT232R.pdf",
    },
]


def _fresh_sample():
    """Return a fresh deep copy of the sample BOM items."""
    return [dict(item) for item in SAMPLE_BOM_ITEMS]


@router.get("/bom/list")
def list_boms():
    return [
        {"id": bid, "name": b["name"], "count": len(b["items"])}
        for bid, b in _boms.items()
    ]


@router.post("/bom/demo")
def create_demo_bom():
    bom_id = str(uuid.uuid4())
    _boms[bom_id] = {
        "name": "Sample BOM — Industrial Sensor Board v2.3",
        "items": _fresh_sample(),
    }
    return {"bom_id": bom_id, "name": _boms[bom_id]["name"]}


@router.get("/bom/{bom_id}")
def get_bom(bom_id: str):
    if bom_id not in _boms:
        raise HTTPException(status_code=404, detail="BOM not found")
    return {
        "name": _boms[bom_id]["name"],
        "items": _boms[bom_id]["items"],
    }


@router.post("/bom/upload")
async def upload_bom(file: UploadFile = File(...)):
    # Minimal stub: accept any file, return the sample BOM under its filename.
    # Real CSV/Excel parsing is a follow-up iteration.
    bom_id = str(uuid.uuid4())
    _boms[bom_id] = {
        "name": file.filename or "Uploaded BOM",
        "items": _fresh_sample(),
    }
    return {"bom_id": bom_id, "name": _boms[bom_id]["name"]}


@router.post("/bom/{bom_id}/item/{item_id}/enrich")
def enrich_item(bom_id: str, item_id: str):
    if bom_id not in _boms:
        raise HTTPException(status_code=404, detail="BOM not found")
    item = next((i for i in _boms[bom_id]["items"] if i["id"] == item_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"item": item}
