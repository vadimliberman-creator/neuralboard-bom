import os
import re
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from .client import mouser_client
from anthropic import Anthropic
from langsmith import traceable
from langsmith.wrappers import wrap_anthropic
import json
import time

# 2-week TTL Cache for Roadmap Data (14 days * 24 h * 60 m * 60 s = 1,209,600 seconds)
ROADMAP_CACHE = {}
CACHE_TTL = 1209600

router = APIRouter(
    prefix="/mouser",
    tags=["mouser"]
)

class PartSearchRequest(BaseModel):
    part_number: str

@router.post("/search")
async def search_mouser_part(request: PartSearchRequest):
    result = mouser_client.search_part(request.part_number)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])
    return result

@router.get("/featured")
@traceable
async def get_featured_products(manufacturer: str = None):
    """
    Fetches 'Featured' or 'New' products for the roadmap.
    Now enhanced by Claude to curate and evaluate the roadmap.
    Includes a 2-week cache to save tokens.
    """
    if not manufacturer or manufacturer == "All":
         manufacturer = "Texas Instruments" # Default safety

    current_time = time.time()
    if manufacturer in ROADMAP_CACHE:
        cached_entry = ROADMAP_CACHE[manufacturer]
        if current_time - cached_entry["timestamp"] < CACHE_TTL:
            return cached_entry["data"]

    # Strategy: use Mouser's "New" searchOptions filter + manufacturer name
    # This surfaces genuinely new catalog entries rather than relying on keyword matching
    keyword = f'"{manufacturer}"'

    try:
        # Step 1: Get Raw Data from Mouser with "New" searchOptions filter
        result = mouser_client.search_keyword(keyword, search_options="New")
        parts = result.get("SearchResults", {}).get("Parts", [])

        # Fallback: if New filter returns nothing, try broader search
        if not parts:
            result = mouser_client.search_keyword(f'"{manufacturer}" new product', search_options="")
            parts = result.get("SearchResults", {}).get("Parts", [])

        if not parts:
            return {"SearchResults": {"Parts": []}}

        # Trim data for LLM context — include more fields for better Claude evaluation
        minimal_parts = []
        for p in parts[:12]:
            price_breaks = p.get("PriceBreaks") or []
            unit_price = price_breaks[-1].get("Price", "N/A") if price_breaks else "N/A"
            minimal_parts.append({
                "ManufacturerPartNumber": p.get("ManufacturerPartNumber"),
                "Manufacturer": p.get("Manufacturer"),
                "Description": p.get("Description", ""),
                "LifecycleStatus": p.get("LifecycleStatus", "Active"),
                "Availability": p.get("Availability", "0"),
                "DataSheetUrl": p.get("DataSheetUrl", ""),
                "ImagePath": p.get("ImagePath", ""),
                "ProductDetailUrl": p.get("ProductDetailUrl", ""),
                "UnitPrice": unit_price,
                "ProductAttributes": [a.get("AttributeValue", "") for a in (p.get("ProductAttributes") or [])[:5]]
            })

        api_key = os.getenv("ANTHROPIC_API_KEY", "")
        if not api_key:
            return {"SearchResults": {"Parts": minimal_parts}}

        client = wrap_anthropic(Anthropic(api_key=api_key))

        # Step 2: Claude evaluates components for genuine recency & HW engineer relevance
        prompt = f"""
You are a senior electronics component engineer reviewing new products from {manufacturer} for a company's hardware engineering roadmap.

Your task: Filter and rank these components for HW engineers who are designing NEW schematics and PCB layouts.
They need truly recent, cutting-edge technology — NOT older parts that are just new to Mouser's catalog.

SCORING CRITERIA for each component (score 0-10):
- Technology recency: Does it use newer process nodes, newer standards (GaN, SiC, RISC-V, DDR5, PCIe 5, USB4, Wi-Fi 7, etc.)? (+3 pts)
- Part number pattern: Does the suffix/generation number suggest it's an evolution of an existing product family? (+2 pts)
- LifecycleStatus: "New Product" or "Active" preferred. Drop "Obsolete" or "NRND". (+2 pts)
- Engineering relevance: Is it a core component type (MCU, power IC, RF, analog, sensor, memory)? (+2 pts)
- Availability: In-stock parts are more useful to engineers. (+1 pt)

RULES:
- KEEP only components with score ≥ 6
- DROP obviously generic/passive components (resistors, capacitors, connectors, cables) unless highly specialized
- ADD a concise 1-sentence "RoadmapInsight" appended to the Description field explaining WHY this is relevant for new designs
- Set LifecycleStatus to "New Product" if the component clearly represents new technology
- Return maximum 8 components, sorted by score descending

Reply ONLY with valid JSON, no other text:
{{
    "SearchResults": {{
        "Parts": [
            {{
                "ManufacturerPartNumber": "...",
                "Manufacturer": "...",
                "Description": "original description | RoadmapInsight: your 1-sentence insight",
                "LifecycleStatus": "New Product" or "Active",
                "Availability": "...",
                "DataSheetUrl": "...",
                "ImagePath": "...",
                "ProductDetailUrl": "...",
                "UnitPrice": "...",
                "NewnesScore": 8
            }}
        ]
    }}
}}

Input components to evaluate:
{json.dumps(minimal_parts, indent=2)}
"""
        
        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=2048,
            messages=[{"role": "user", "content": prompt}]
        )
        
        try:
            # Parse the JSON response
            enhanced_json = json.loads(response.content[0].text)
            
            # Save to Cache on success
            ROADMAP_CACHE[manufacturer] = {
                "timestamp": current_time,
                "data": enhanced_json
            }
            return enhanced_json
        except Exception as json_err:
            print(f"Failed to parse Claude JSON: {json_err}")
            # Fallback to raw data if Claude hallucinates format
            fallback_data = {"SearchResults": {"Parts": minimal_parts}}
            ROADMAP_CACHE[manufacturer] = {
                "timestamp": current_time,
                "data": fallback_data
            }
            return fallback_data

    except Exception as e:
        print(f"Router Exception: {e}")
        return {"SearchResults": {"Parts": []}}

class GeoRequest(BaseModel):
    query: str  # manufacturer name or part number

@router.post("/geopolitical/analyze")
@traceable
async def analyze_geopolitical(request: GeoRequest):
    """
    Uses Claude to generate a real geopolitical risk analysis for a manufacturer/component.
    """
    api_key = os.getenv("ANTHROPIC_API_KEY", "")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    client = wrap_anthropic(Anthropic(api_key=api_key))

    prompt = f"""You are a senior geopolitical supply chain analyst specializing in the global semiconductor industry.
Analyze the geopolitical risk profile for this electronics manufacturer or component: "{request.query}"

Use your knowledge of:
- Where this manufacturer's HQ and primary fabs are located
- Current US tariff schedules (Section 301, IRA, CHIPS Act implications)
- Export control regulations (ITAR, EAR99, CCL, Entity List status)
- Current geopolitical tensions affecting supply chains (Taiwan Strait, US-China trade war, Russia sanctions, etc.)
- Alternative sourcing regions

Return ONLY valid JSON with this exact structure, no other text:
{{
  "manufacturer": "Full official manufacturer name",
  "country_of_origin": "Primary country of manufacturing/HQ",
  "fab_countries": ["Country1", "Country2"],
  "risk_level": "LOW",
  "risk_score": 15,
  "tariff_rate_usa": "0%",
  "export_restrictions": "None",
  "supply_chain_risk": "One sentence summary of main supply chain risk.",
  "geopolitical_notes": "2-3 sentences on key geopolitical exposure and context.",
  "alternative_sources": ["Alternative manufacturer 1", "Alternative manufacturer 2"],
  "risk_factors": ["Risk factor 1", "Risk factor 2", "Risk factor 3"]
}}

Risk levels: LOW (score 0-25), MODERATE (26-50), HIGH (51-75), CRITICAL (76-100)
"""

    try:
        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}]
        )
        text = response.content[0].text
        json_match = re.search(r'\{.*\}', text, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return json.loads(text)
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse analysis: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class KeywordSearchRequest(BaseModel):
    keyword: str

@router.post("/search_keyword")
async def search_mouser_keyword(request: KeywordSearchRequest):
    result = mouser_client.search_keyword(request.keyword, limit=50) # Use 50 for full lists
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])
    return result
