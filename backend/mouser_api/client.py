import urllib.request
import urllib.error
import urllib.parse
import json

# API Key provided in previous context
API_KEY = "79739ba3-abdc-456e-bdff-f2c3c76bc9ca"
# LEGACY V1 ENDPOINT
BASE_URL = "https://api.mouser.com/api/v1/search/partnumber"
KEYWORD_URL = "https://api.mouser.com/api/v1/search/keyword"

class MouserClient:
    def __init__(self):
        self.key = API_KEY

    def search_part(self, part_number: str):
        """
        Uses Keyword Search with the part number to get richer data (attributes)
        than the standard SearchByPartNumber endpoint.
        """
        # Reuse the keyword search logic which is more robust
        return self.search_keyword(part_number, limit=50)
    
        # Legacy Code Removed (was using v1/search/partnumber)

    def search_keyword(self, keyword: str, limit: int = 50, search_options: str = ""):
        """
        Searches for parts by keyword. search_options can be "New", "InStock", "RoHs", etc.
        """
        url = f"{KEYWORD_URL}?apiKey={self.key}"

        headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }

        payload = {
            "SearchByKeywordRequest": {
                "keyword": keyword,
                "records": limit,
                "startingRecord": 0,
                "searchOptions": search_options
            }
        }

        try:
            print(f"Sending Keyword Request to Mouser: {keyword}")
            
            req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers=headers, method='POST')
            with urllib.request.urlopen(req, timeout=10) as response:
                if response.status != 200:
                    return {"SearchResults": {"Parts": []}}

                body = response.read().decode('utf-8')
                data = json.loads(body)
                
                if data.get('Errors'):
                     return {"SearchResults": {"Parts": []}}
                
                # Pure Data: No fallback
                return data

        except Exception as e:
            print(f"Connection Exception: {e}")
            return {"SearchResults": {"Parts": []}}

    def _get_mock_featured_data(self):
        """
        Fallback Mock data for "Featured" items if API fails.
        """
        return {
            "SearchResults": {
                "Parts": [
                    {
                        "ManufacturerPartNumber": "STM32H745XIH6",
                        "Manufacturer": "STMicroelectronics",
                        "Description": "High-perf MCU Dual Core ARM Cortex-M7/M4",
                        "DataSheetUrl": "https://www.st.com/resource/en/datasheet/stm32h745xi.pdf",
                        "Availability": "2500",
                        "ImagePath": "https://www.mouser.com/images/stmicroelectronics/lrg/STM32H745I_Eval_Board.jpg",
                        "LifecycleStatus": "New Product",
                        "ProductAttributes": [
                            {"AttributeName": "New Product", "AttributeValue": "New from this manufacturer"}
                        ]
                    },
                    {
                        "ManufacturerPartNumber": "TPS62840DLCR",
                        "Manufacturer": "Texas Instruments",
                        "Description": "Tiny, 60nA Iq Step-Down Converter",
                        "DataSheetUrl": "https://www.ti.com/lit/ds/symlink/tps62840.pdf",
                        "Availability": "5000",
                        "ImagePath": "https://www.mouser.com/images/texasinstruments/lrg/tps62840_evm.jpg",
                        "LifecycleStatus": "Active",
                         "ProductAttributes": [
                            {"AttributeName": "Efficiency", "AttributeValue": "High Efficiency at Light Load"}
                        ]
                    },
                    {
                        "ManufacturerPartNumber": "AD9361BBCZ",
                        "Manufacturer": "Analog Devices",
                        "Description": "RF Transceiver 2x2 MIMO 70MHz-6GHz",
                        "DataSheetUrl": "https://www.analog.com/media/en/technical-documentation/data-sheets/AD9361.pdf",
                        "Availability": "1200",
                        "ImagePath": "https://www.mouser.com/images/analogdevices/lrg/AD9361_board.jpg",
                        "LifecycleStatus": "Active",
                        "ProductAttributes": []
                    },
                    {
                        "ManufacturerPartNumber": "IPB014N06N",
                        "Manufacturer": "Infineon",
                        "Description": "MOSFET N-CH 60V 120A, OptiMOS",
                        "DataSheetUrl": "https://www.infineon.com/dgdl/Infineon-IPB014N06N-DS-v02_00-en.pdf",
                        "Availability": "8500",
                        "ImagePath": "",
                        "LifecycleStatus": "New Product",
                        "ProductAttributes": [{"AttributeName": "New Product", "AttributeValue": "New from this manufacturer"}]
                    },
                    {
                        "ManufacturerPartNumber": "LPC55S69JBD100",
                        "Manufacturer": "NXP Semiconductors",
                        "Description": "MCU 32-bit ARM Cortex M33 640KB Flash",
                        "DataSheetUrl": "https://www.nxp.com/docs/en/data-sheet/LPC55S6x.pdf",
                        "Availability": "3000",
                        "ImagePath": "https://www.mouser.com/images/nxp/lrg/LPC55S69_EVK.jpg",
                        "LifecycleStatus": "Active",
                        "ProductAttributes": []
                    },
                    {
                        "ManufacturerPartNumber": "PIC32MZ2048EFM144",
                        "Manufacturer": "Microchip Technology",
                        "Description": "MCU 32-bit MIPS32 M-Class 2MB Flash",
                        "DataSheetUrl": "http://ww1.microchip.com/downloads/en/DeviceDoc/60001320D.pdf",
                        "Availability": "150",
                        "ImagePath": "",
                        "LifecycleStatus": "Active",
                        "ProductAttributes": []
                    },
                    {
                        "ManufacturerPartNumber": "SI4432-B1-FGM",
                        "Manufacturer": "Vishay",
                        "Description": "RF Transceiver ISM < 1GHz",
                        "DataSheetUrl": "https://www.vishay.com/docs/si4432.pdf",
                        "Availability": "0",
                        "ImagePath": "",
                        "LifecycleStatus": "NRND",
                        "ProductAttributes": []
                    },
                    {
                        "ManufacturerPartNumber": "505568-0871",
                        "Manufacturer": "Molex",
                        "Description": "Headers & Wire Housings 1.25mm Pitch PCB Header",
                        "DataSheetUrl": "https://www.molex.com/pdm_docs/sd/5055680871_sd.pdf",
                        "Availability": "50000",
                        "ImagePath": "https://www.mouser.com/images/molex/lrg/505568_series.jpg",
                        "LifecycleStatus": "Active",
                        "ProductAttributes": []
                    },
                    {
                        "ManufacturerPartNumber": "2-2176092-8",
                        "Manufacturer": "TE Connectivity",
                        "Description": "Resistor Thin Film 0603 10K 0.1%",
                        "DataSheetUrl": "https://www.te.com/commerce/DocumentDelivery/DDEController",
                        "Availability": "10000",
                        "ImagePath": "",
                        "LifecycleStatus": "Active",
                        "ProductAttributes": []
                    },
                    {
                        "ManufacturerPartNumber": "BX8070110700K",
                        "Manufacturer": "Intel",
                        "Description": "Core i7-10700K Comet Lake 8-Core 3.8GHz",
                        "DataSheetUrl": "https://ark.intel.com/content/www/us/en/ark/products/199335/intel-core-i7-10700k-processor-16m-cache-up-to-5-10-ghz.html",
                        "Availability": "25",
                        "ImagePath": "https://www.mouser.com/images/intel/lrg/Core_i7_Box.jpg",
                        "LifecycleStatus": "Active",
                        "ProductAttributes": []
                    }
                ]
            }
        }

mouser_client = MouserClient()
