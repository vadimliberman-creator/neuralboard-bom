"""
PDN/PCN Analyzer — the AI core of the bom-obsolescence dashboard.

A components engineer manually reading a PCN PDF takes 20–40 minutes per notice.
This router uses pdfplumber to extract every page (including table rows that
carry replacement-part mappings) and asks Claude to return a strict JSON
structure with the dates, affected parts and recommended replacements.

Endpoints:
  POST /api/pdn/analyze         - upload your own PCN/PDN PDF
  POST /api/pdn/analyze/sample  - run on the bundled Texas Instruments PCN
"""
import io
import json
import os
import re
from pathlib import Path

import pdfplumber
from anthropic import Anthropic
from fastapi import APIRouter, File, HTTPException, UploadFile
from langsmith import traceable
from langsmith.wrappers import wrap_anthropic

router = APIRouter(prefix="/api/pdn", tags=["pdn"])

# Bundled sample PCN — backend container mounts ./backend at /app, so this
# resolves inside the container to /app/pdn_analyzer/samples/sample_ti_pcn.pdf.
SAMPLE_PCN_PATH = Path(__file__).parent / "samples" / "sample_ti_pcn.pdf"

# Hard cap so we never blow Claude's context with a malformed PDF dump.
MAX_PDF_TEXT_CHARS = 30000


def build_extraction_prompt(text: str) -> str:
    return f'''You are an expert components engineer parsing a manufacturer's Product Change Notice (PCN) or Product Discontinuance Notice (PDN).

Extract structured data from the document below and return ONLY valid JSON with this exact schema (no markdown fences, no commentary):

{{
  "title": "the document's title or subject line",
  "pdn_number": "the PCN/PDN reference number (e.g. 20191218000)",
  "pdn_date": "issue/publish date in YYYY-MM-DD format, or null",
  "ltb_date": "Last Time Buy date in YYYY-MM-DD format, or null",
  "ltd_date": "Last Time Delivery / End of Life / Last Ship date in YYYY-MM-DD format, or null",
  "summary": "1-2 sentence summary of what is changing or being discontinued",
  "affected_parts": [
    {{
      "original_part": "manufacturer part number being affected",
      "replacement_part": "recommended replacement part number, or null if none specified",
      "notes": "brief note such as pin-compatible or requires requalification, or null"
    }}
  ]
}}

Rules:
- If a field cannot be found, use null. Do not invent dates or part numbers.
- For affected_parts: include every original part the document lists, even if the replacement is null.
- Normalize all dates to YYYY-MM-DD. If only a month and year are given, use the first day of that month.

PCN DOCUMENT TEXT:
"""
{text}
"""
'''


def extract_pdf_text(pdf_bytes: bytes) -> str:
    """Pull text + table rows out of a PDF using pdfplumber.

    Tables matter — manufacturers list affected/replacement part pairs in
    tables, and raw .extract_text() can miss them depending on layout.
    """
    parts: list[str] = []
    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            if page_text:
                parts.append(page_text)
            for table in (page.extract_tables() or []):
                for row in table:
                    cells = [(c or "").strip() for c in row if c]
                    if cells:
                        parts.append(" | ".join(cells))
    return "\n".join(parts)


def _parse_json_from_model(text: str) -> dict:
    """Extract and parse the first balanced JSON object from a model response.

    Handles surrounding prose, optional ```json fences, and finds the closing
    brace by counting depth — which a greedy regex gets wrong when the JSON
    itself spans 10k+ chars with nested arrays of affected parts.
    """
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)

    # Fast path: the model returned pure JSON.
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Walk to find a balanced top-level JSON object.
    start = text.find("{")
    if start < 0:
        raise ValueError("No '{' found in model output")

    depth = 0
    in_string = False
    escape = False
    for i in range(start, len(text)):
        ch = text[i]
        if escape:
            escape = False
            continue
        if ch == "\\":
            escape = True
            continue
        if ch == '"':
            in_string = not in_string
            continue
        if in_string:
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return json.loads(text[start:i + 1])

    # Salvage path: the response was truncated mid-array (typical for PCNs with
    # hundreds of affected parts). Chop after the last complete "}," and close
    # the array + root object manually, so we still return the parts we have.
    last_item_end = text.rfind("},", start)
    if last_item_end > start:
        salvaged = text[start:last_item_end + 1] + "]}"
        try:
            return json.loads(salvaged)
        except json.JSONDecodeError:
            pass
    raise ValueError("Unbalanced JSON braces and no recoverable structure")


@traceable(tags=["pdn"])
def analyze_with_claude(text: str) -> dict:
    api_key = os.getenv("ANTHROPIC_API_KEY", "")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    trimmed = text[:MAX_PDF_TEXT_CHARS]
    client = wrap_anthropic(Anthropic(api_key=api_key))

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=16384,
        messages=[{"role": "user", "content": build_extraction_prompt(trimmed)}],
    )
    raw = response.content[0].text

    try:
        data = _parse_json_from_model(raw)
    except (ValueError, json.JSONDecodeError) as exc:
        # Surface the raw output so failures are diagnosable, not silent 500s.
        print(f"PDN extraction failed. Raw (first 800): {raw[:800]!r}")
        print(f"PDN extraction failed. Raw (last 400):  {raw[-400:]!r}")
        raise HTTPException(
            status_code=500,
            detail=f"Could not parse model response as JSON: {exc}",
        )

    # Defensive defaults so the frontend always renders cleanly.
    data.setdefault("title", "PCN/PDN")
    data.setdefault("pdn_number", None)
    data.setdefault("pdn_date", None)
    data.setdefault("ltb_date", None)
    data.setdefault("ltd_date", None)
    data.setdefault("summary", None)
    data.setdefault("affected_parts", [])
    return data


@router.post("/analyze")
async def analyze_pdn(file: UploadFile = File(...)):
    """Analyze an uploaded PCN/PDN PDF."""
    filename = file.filename or ""
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    pdf_bytes = await file.read()
    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        text = extract_pdf_text(pdf_bytes)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"PDF parsing failed: {exc}") from exc

    if not text.strip():
        raise HTTPException(
            status_code=422,
            detail="No text extracted from PDF — the file may be scanned without OCR.",
        )

    result = analyze_with_claude(text)
    result["_source"] = filename
    result["_extracted_chars"] = len(text)
    return result


# Module-level cache for the sample analysis — set once, served from memory.
_SAMPLE_CACHE: dict | None = None


def _run_sample_analysis() -> dict:
    """Run the bundled sample PCN through extraction + Claude.
    Used by both the endpoint and the background startup warmup."""
    if not SAMPLE_PCN_PATH.exists():
        raise FileNotFoundError(f"Sample PCN not found at {SAMPLE_PCN_PATH}")
    pdf_bytes = SAMPLE_PCN_PATH.read_bytes()
    text = extract_pdf_text(pdf_bytes)
    result = analyze_with_claude(text)
    result["_source"] = "Sample — Texas Instruments PCN 20191218000"
    result["_extracted_chars"] = len(text)
    return result


def warm_sample_cache() -> None:
    """Populate the sample cache. Called from a background thread on startup
    so the first user click of 'Try Sample' returns instantly instead of
    waiting ~2 minutes for Claude to extract 289 affected parts."""
    global _SAMPLE_CACHE
    if _SAMPLE_CACHE is not None:
        return
    try:
        _SAMPLE_CACHE = _run_sample_analysis()
        n = len(_SAMPLE_CACHE.get("affected_parts", []))
        print(f"[pdn_analyzer] sample cache warmed: {n} affected parts", flush=True)
    except Exception as exc:
        print(f"[pdn_analyzer] sample warm failed: {exc}", flush=True)


@router.post("/analyze/sample")
async def analyze_sample_pdn():
    """Run the analyzer on the bundled Texas Instruments sample PCN.
    Cached after the first successful run so demo clicks are instant."""
    global _SAMPLE_CACHE
    if _SAMPLE_CACHE is not None:
        return _SAMPLE_CACHE
    try:
        _SAMPLE_CACHE = _run_sample_analysis()
    except FileNotFoundError as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"PDF parsing failed: {exc}") from exc
    return _SAMPLE_CACHE
