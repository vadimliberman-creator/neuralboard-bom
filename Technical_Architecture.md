# Full-Stack Technical Architecture Document: Component Engineering System
**Version:** 1.1.0
**Author:** CTO & Lead System Architect, AI Power Engineering System
**Date:** 2026-02-03

---

## Executive Summary
This document serves as the technical blueprint for the "AI Power Engineering System" Component Engineering Dashboard. It details the implementation of a futuristic, high-performance system integrating AI-driven decision making, 4D interactive models, and real-time geopolitical data analysis.

---

## Module 1: System Overview & Navigation

### 1.1 Application Shell Architecture
The application is a Single Page Application (SPA) built with **React** (Frontend) and **Python/FastAPI** (Backend).
*   **Format**: The Dashboard interface relies on semantic HTML5 structure for accessibility and SEO, wrapper in React components.

### 1.2 Main Navigation Menu
The sidebar/navigation drawer must contain the following high-level entries:

1.  **AI OBS System**: Automated Obsolescence Management module.
2.  **Chat-bot**: The central decision engine (see Module 2).
3.  **Component Comparison**: 
    -   **Limit**: Maximum 3 items.
    -   **Visual Feature**: Differences between parameters must be highlighted in **RED**.
4.  **Geopolitical Situation**: Interactive 4D Earth Model.
5.  **Component Status + Roadmap**: Interactive 4D Robot Hand visualization.

### 1.3 Taxonomy & Categorization (HTML Menu Structure)
The system must rigidly follow the **Mouser Electronics** taxonomy for all component selection menus and chatbot logic. See **Appendix A** for the exact definitions.

---

## Module 2: Chatbot Logic (Backend State Machine)

The chatbot functions as a finite state machine implemented in Python.

### 2.1 State Flow Pseudo-Code

```python
class ChatbotStateMachine:
    def start_session(self):
        return "Target? [New Component] OR [Replacement Component]"

    def process_input(self, user_selection):
        if user_selection == "New Component":
            return self.new_component_flow()
        elif user_selection == "Replacement Component":
            return self.replacement_component_flow()

    def new_component_flow(self):
        # Iterative Drill-down based on Appendix A Taxonomy
        # 1. Ask for Main Category (e.g., Semiconductors, Connectors)
        # 2. Ask for Sub-Category (e.g., Diodes, headers)
        # 3. Final Action: Search Database
        results = database.search(criteria=params, status="ACTIVE") 
        return results

    def replacement_component_flow(self):
        part_number = input("Enter Part Number (Mandatory): ")
        
        compatibility_mode = input("Select Mode: [FFF Compatible] or [Non-FFF]")
        
        search_params = self.get_params_from_part(part_number)
        
        if compatibility_mode == "FFF Compatible":
            # Logic: Lock critical parameters to original component specs
            # Visual: Button Green
            query = self.build_strict_query(search_params)
        else: # Non-FFF
            # Logic: Release strict parameter locks, allow wider search
            # Visual: Button Red
            query = self.build_relaxed_query(search_params)
            
        # Search Result Logic
        # Show ALL statuses (Active, EOL, Obsolete)
        results = api_search(query)
        self.enrich_with_pdn_links(results) # If Obsolete/EOL
        return results
```

---

## Module 3: Data Visualization & Color Logic (The "Truth")

This logic is central and **shared** between the UI Data Tables and the 3D Textures.

### 3.1 Status Color Codes
| Status | Color | Hex Code (Approx) |
| :--- | :--- | :--- |
| **ACTIVE** | **Green** | `#00FF00` |
| **OBSOLETE** | **Bordeaux Red** | `#800000` |
| **EOL** (End of Life) | **Dark Orange** | `#FF8C00` |
| **NRFND** (Not Recommended) | **Blue** | `#0000FF` |

### 3.2 Stock Logic (Traffic Light System)
| Condition | Color | Logic |
| :--- | :--- | :--- |
| **In Stock** | **Green** | `Stock > 0` |
| **No Stock** (Short Lead) | **Yellow** | `Stock == 0` AND `LeadTime < 10 weeks` |
| **No Stock** (Long Lead) | **Red** | `Stock == 0` AND `LeadTime > 10 weeks` |

### 3.3 FFF Compatibility Indicators
-   **Full Compatibility**: Green
-   **Partial Compatibility**: Orange
-   **No Compatibility**: Red

---

## Module 4: Frontend & 3D Visualization (React + Three.js)

### 4.1 Results Table Component
*   **Tech Data**: Main technical specifications.
*   **Logistics**: Stock levels, Lead time, MOQ.
*   **Datasheet Link**: URL icon.
*   **Roadmap Link**: URL icon.
    *   *Constraint*: If link is `null`, render icon in **Grey** and non-clickable.
*   **Interaction**: `onClick(row)` triggers `update3DModel(componentData)`.

### 4.2 4D Geopolitical Model
*   **Library**: `react-three-fiber` / `three.js`.
*   **Object**: 3D Globe Implementation.
*   **Logic**:
    *   Parse Country of Origin from Component Data.
    *   Color Country Mesh based on "Relations with Israel" lookup table.
    *   Green (Good), Red (Hostile), Grey (Neutral).

### 4.3 4D Component Model (Robot Hand)
*   **Object**: Rigged 3D Robot Hand model holding a Chip/Component.
*   **Dynamic Texture Logic**:
    ```javascript
    function updateChipTexture(componentStatus) {
        const material = chipMesh.material;
        switch(componentStatus) {
            case 'ACTIVE': material.color.setHex(0x00FF00); break;
            case 'OBSOLETE': material.color.setHex(0x800000); break;
            case 'EOL': material.color.setHex(0xFF8C00); break;
            case 'NRFND': material.color.setHex(0x0000FF); break;
        }
    }
    ```
*   **Overlay**: HTML Floating Labels (`<Html>` from `drei` library).
    *   Position: Next to the hand.
    *   Content: "PDN Alert", "Datasheet" links. available on hover.

---

## Module 5: Communication & Automation

### 5.1 Email Trigger Logic
1.  **Selection**: User checks specific components in the Table.
2.  **Action**: User clicks "Send Mail".
3.  **Bot Prompt**: "Recipient Type?" -> [Quote Request] OR [Colleague].

### 5.2 Template Generator (Python/Jinja2)

#### Path A: Quote Request (External/Supplier)
*   **Tone**: Formal.
*   **Recipient**: API selected Distributor/Supplier.
*   **Content**: "Requesting pricing and current lead-time for the following items..."
*   **Attachments**: List of Part Numbers.

#### Path B: Colleague (Internal)
*   **Tone**: Collaborative.
*   **Content**: "Hey, please review these components."
*   **Risk Highlighting**:
    *   IF `Status == OBSOLETE` OR `Status == EOL`:
        *   **Bold Red Text**: "WARNING: High Risk Item included."
    *   Inject direct Datasheet hyperlinks.
    *   Inject Status strings clearly.

### 5.3 External Integrations
*   **Mouser API**:
    *   **Endpoint**: Search/Item retrieval.
    *   **Key**: `79739ba3-abdc-456e-bdff-f2c3c76bc9ca`
    *   **Usage**: Real-time pricing, stock, and datasheet URL retrieval.

---

## Appendix A: Standardized Component Taxonomy (Mouser)
*The Dashboard and Chatbot must utilize this exact hierarchy for component classification navigation.*

### Semiconductors
*   Discrete Semiconductors
*   Diodes & Rectifiers
*   Discrete & Power Modules
*   Thyristors
*   Transistors
*   Embedded Processors & Controllers
*   CPLD - Complex Programmable Logic Devices
*   CPU - Central Processing Units
*   Digital Signal Processors & Controllers - DSP, DSC
*   EEPLD - Electronically Erasable Programmable Logic Devices
*   FPGA - Configuration Memory
*   FPGA - Field Programmable Gate Array
*   Microcontrollers - MCU
*   Microprocessors - MPU
*   Processors - Application Specialised
*   RF System on a Chip - SoC
*   SPLD - Simple Programmable Logic Devices
*   Systems on a Chip - SoC
*   Integrated Circuits - ICs
*   Active Filter
*   Amplifier ICs
*   Audio ICs
*   Chipsets
*   Clock & Timer ICs
*   Communication & Networking ICs
*   Counter ICs
*   Data Converter ICs
*   Digital Potentiometer ICs
*   Driver ICs
*   Embedded Processors & Controllers
*   Equalisers
*   Interface ICs
*   Logic ICs
*   Memory ICs
*   Multimedia ICs
*   Optocouplers/Photocouplers
*   Power Management ICs
*   Programmable Logic ICs
*   Security ICs / Authentication ICs
*   Switch ICs
*   Wireless & RF Integrated Circuits
*   Memory ICs
*   DRAM
*   EEPROM
*   eMMC
*   EPROM
*   FIFO
*   F-RAM
*   Managed NAND
*   Memory Controllers
*   Memory IC Development Tools
*   Memory Modules & Memory Cards
*   MRAM
*   Multichip Packages
*   NAND Flash
*   NOR Flash
*   NVRAM
*   SRAM
*   Storage
*   Universal Flash Storage - UFS
*   Wireless & RF Semiconductors
*   PIN Diodes
*   RF Circulators
*   RF Isolators
*   Transistors RF
*   Wireless & RF Integrated Circuits

### Circuit Protection
*   Circuit Breakers & Accessories
*   Circuit Protection Kits
*   ESD Protection Diodes / TVS Diodes
*   Fuse Holders
*   Fuses
*   Gas Discharge Tubes - GDTs / Gas Plasma Arrestors
*   LED Protection Devices
*   Power Outlet Strips
*   Resettable Fuses - PPTC
*   Surge Protective Devices - SPD
*   Thermal Cut-offs
*   Thermistors
*   Thyristors
*   Varistors

### Connectors
*   Audio & Video Connectors
*   Automotive Connectors
*   Backplane Connectors
*   Board to Board & Mezzanine Connectors
*   Cable Assemblies
*   Card Edge Connectors
*   Circular Connectors
*   Contact Probes
*   Data Bus Components
*   D-Sub Connectors
*   EV Connectors
*   FFC / FPC
*   Fibre Optic Connectors
*   Fibre Optic MIL Spec Connectors
*   Headers & Wire Housings
*   I/O Connectors
*   IC & Component Sockets
*   IEEE 1394 Connectors
*   Junction Systems
*   Lighting Connectors
*   Memory Connectors
*   MIL-Spec / MIL-Type
*   Modular Connectors / Ethernet Connectors
*   Pin & Socket Connectors
*   Power Connectors
*   RF Interconnects
*   Solar Connectors / Photovoltaic Connectors
*   Terminal Blocks
*   Terminals
*   Unspecified Connectors
*   USB Connectors
*   Wire & Cable

### Electromechanical
*   Audio Devices
*   Circuit Breakers
*   Encoders
*   Hardware
*   Knobs & Dials
*   Motors & Drives
*   Printers
*   Relays, Contactors & Solenoids
*   Switches

### Embedded Solutions
*   Accelerator Cards
*   Audio Modules
*   Computing
*   Data Conversion Modules
*   Display Modules
*   Energy Harvesting Modules
*   Engineering Tools
*   Ethernet & Communication Modules
*   Interface Modules
*   Memory & Data Storage
*   Modules Accessories
*   Other Modules
*   Power Management Modules
*   Sensor Modules
*   Software
*   Video Modules
*   Wireless & RF Modules

### Enclosures
*   Battery Enclosures
*   Desktop & Rack Mount Panel Enclosures
*   Din Rail Mount Enclosures
*   Electrical Enclosure Accessories
*   Enclosures for Single Board Computing
*   Enclosures, Boxes & Cases
*   Floor Mounted Panel Enclosures
*   Freestanding Panel Enclosures
*   Junction Boxes
*   Miniature Cases – Industrial
*   Operator Console Enclosures
*   Push-button Enclosures
*   Racks & Cabinets
*   Storage Boxes & Cases
*   Wall Mounted Panel Enclosures

### Engineering Development Tools
*   Analogue & Digital IC Development Tools
*   Assortment Kits
*   Communication Development Tools
*   Development Software
*   Display Development Tools
*   Embedded Processor Development Kits
*   Embedded Tools & Accessories
*   Fibre Optic Development Tools
*   LED Lighting Development Tools
*   Memory IC Development Tools
*   Optoelectronic Development Tools
*   Power Management IC Development Tools
*   Programmable Logic IC Development Tools
*   RF / Wireless Development Tools
*   Security/Authentication Development Tools
*   Sensor Development Tools

### Industrial Automation
*   Circuit Breakers, Surge Protectors & Fuses
*   Contactors & Relays
*   Controllers
*   Enclosures & Racks
*   Field I/O
*   HMI & Industrial PCs
*   Lighting & Indication
*   Motors & Motor Drives
*   Network & Communications
*   Panel Meters
*   Power Products
*   Pushbuttons & Electromechanical Switches
*   Robotics
*   Sensors & Transducers
*   Terminal Blocks & Connectors
*   Tools, Test Equipment & Hardware
*   Valves
*   Wire & Cable Assemblies
*   Wire & Cable Management

### LED Lighting
*   LED Bulbs & Modules
*   LED Lighting Electronics
*   LED Lighting Mechanical
*   LED Lighting Optics
*   LEDs - Light Emitting Diodes
*   Lighting Connectors

### Opto-electronics
*   Backlighting Components
*   Cameras & Accessories
*   Displays
*   Drivers
*   Fibre Optics
*   Infrared Communications
*   Lamps, Holders & Accessories
*   Lasers
*   LED Indication
*   LED Lighting
*   LEDs
*   Optical Detectors & Sensors
*   Optical Switches
*   Optocouplers/Photocouplers

### Passive Components
*   Antenna Accessories
*   Antennas
*   Audio Transformers / Signal Transformers
*   Capacitors
*   EMI Filters / EMI Suppression
*   Encoders
*   Ferrites
*   Filters
*   Frequency Control & Timing Devices
*   Inductors, Chokes & Coils
*   Potentiometers, Trimmers & Rheostats
*   Resistors
*   Signal Conditioning
*   Thermistors - NTC
*   Thermistors - PTC
*   Varistors

### Power
*   AC Power Entry Modules
*   AC Power Leads
*   AC Power Plugs & Receptacles
*   Batteries
*   Battery Chargers
*   Battery Holders, Clips & Contacts
*   Buffer Modules
*   DC Power Connectors
*   DC Power Cords
*   DC/DC Converters
*   E-Mobility
*   Power Condition
*   Power Inverters
*   Power Management ICs
*   Power Supplies
*   Redundancy Modules
*   Solar Panels & Solar Cells
*   Supercapacitors
*   Transformers

### RF & Wireless
*   Antennas & Accessories
*   NFC/RFID Solutions
*   RF / Wireless Development Tools
*   RF Cables & Connectors
*   RF Capacitors
*   RF Inductors
*   RF Integrated Circuits
*   RF Relays
*   RF Resistors
*   RF Test Equipment
*   RF Transistors
*   Wireless Modules
*   Semiconductors
*   Discrete Semiconductors
*   Embedded Processors & Controllers
*   Integrated Circuits - ICs
*   Memory ICs
*   Wireless & RF Semiconductors

### Sensors
*   Audio Sensors
*   Biometric Sensors
*   Capacitive Touch Sensors
*   Current Sensors
*   Encoders
*   Environmental Sensors
*   Flow Sensors
*   Flow Sensors – Industrial
*   Force Sensors & Load Cells
*   Force Sensors & Load Cells - Industrial
*   Level Sensors
*   Linear Displacement Sensors
*   Magnetic Sensors
*   Motion & Position Sensors
*   Optical Sensors
*   Pressure Sensors
*   Proximity Sensors
*   Proximity Sensors - Industrial
*   Sensor Development Tools
*   Sensor Fixings & Accessories
*   Temperature Sensors
*   Vision Sensors

**End of Document**
