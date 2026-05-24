# NeuralBoard BOM Obsolescence Radar

> **AI-powered obsolescence and supply-chain risk analysis for hardware engineering.**
> Reads supplier PCN/PDN PDFs in seconds, cross-references against your BOM,
> and surfaces only the parts that actually affect your product.

A components engineer manually reading a manufacturer's PCN takes **20–40 minutes
per notice** — dates, affected parts, replacement tables. This dashboard does it
in seconds with Anthropic Claude + structured extraction, then matches the
affected parts against a loaded BOM.

---

## Why this exists

BOM-vs-database obsolescence lookup is commodity work — SiliconExpert, Z2Data,
Mouser and others do it with traditional code. The genuinely hard, expensive
work is **reading unstructured PCN PDFs from every manufacturer in their own
format** and turning that into structured data an engineer can act on. That's
where AI is uniquely useful, and that's what this tool is built around.

---

## What it does

- 📄 **PCN/PDN PDF → structured JSON** — title, issue/LTB/EOL dates, affected
  parts with recommended replacements. Tested end-to-end on a real Texas
  Instruments PCN: **289 affected parts extracted in under two minutes.**
- 🔁 **BOM × PCN matching** — after extracting a PCN, check whether any of the
  parts on your loaded BOM are affected, with risk and lifecycle context.
- 📊 **BOM health analytics** — Active / NRND / EOL / Obsolete spread, time-to-LTB
  timeline, manufacturer risk concentration, cost-impact view.
- 🌍 **Geopolitical risk** — country of origin, tariff exposure, export
  restrictions, alternative sources, powered by Claude.
- 🏭 **Distributors + RFQ** — preconfigured Israeli distributors and an RFQ
  generator for affected-part replacement quotes.

---

## Architecture

```
┌─────────────────────┐         ┌────────────────────────────┐
│  React / Vite SPA   │   8091  │  FastAPI + gunicorn        │
│  Tailwind, framer   │ ──────► │  Routers: pdn / engineering│
│  served via nginx   │         │           mouser / email   │
└─────────────────────┘         └────────────┬───────────────┘
                                             │
                                  ┌──────────┴───────────┐
                                  │                      │
                          ┌───────▼────────┐    ┌────────▼────────┐
                          │  Anthropic     │    │  Mouser API     │
                          │  Claude 4.6    │    │  (lifecycle,    │
                          │  + pdfplumber  │    │   pricing)      │
                          └────────────────┘    └─────────────────┘
```

**Stack:** Python 3.11 · FastAPI · gunicorn/uvicorn · pdfplumber · Anthropic
SDK · React 18 · Vite · Tailwind · framer-motion · Docker Compose.

---

## Quickstart

1. Add API keys to `backend/.env`:
   ```env
   ANTHROPIC_API_KEY=sk-ant-...
   MOUSER_API_KEY=...           # optional, for live component lookup
   ```
2. Build and run:
   ```sh
   docker compose up --build
   ```
3. Open <http://localhost:8091> — click **Try with real TI PCN** for the
   one-click AI demo, or **Try with sample BOM** for the dashboard analytics
   on a 10-component synthetic BOM.

On first start, a background thread pre-warms the sample PCN cache so the
demo click is instant. Cold extraction takes ~2 minutes (large PCN, ~16K tokens
of structured output).

---

## Repository layout

```
bom-obsolescence/
├── backend/
│   ├── main.py                 # FastAPI app, includes all routers
│   ├── pdn_analyzer/           # ★ AI core — PCN PDF → structured JSON
│   ├── engineering/            # BOM CRUD + synthetic 10-item sample
│   ├── mouser_api/             # Mouser lookup + AI roadmap + geopolitical
│   ├── email_service/          # RFQ email body generation
│   └── Dockerfile
├── frontend/
│   ├── src/components/         # Status, Analytics, Results, Comparison, Home
│   ├── src/config.js           # Central API_BASE
│   └── Dockerfile
├── docker-compose.yml
├── README.md   LICENSE   .gitignore
```

---

## About

Built by [Vadim Liberman](https://www.linkedin.com/in/vadim-liberman-hw-ai) —
hardware operations and NPI professional building AI tools for components,
supply chain and PLM.

Part of the **NeuralBoard** project — AI tooling for hardware engineering.

## License

MIT — see [LICENSE](./LICENSE).
