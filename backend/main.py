import threading

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from email_service.router import router as email_router
from mouser_api.router import router as mouser_router
from engineering.router import router as engineering_router
from pdn_analyzer.router import router as pdn_router, warm_sample_cache

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow Frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(email_router)
app.include_router(mouser_router)
app.include_router(engineering_router)
app.include_router(pdn_router)


@app.on_event("startup")
def _warm_pdn_sample():
    """Kick off the sample PCN extraction in a background thread on startup
    so the first user click of 'Try Sample' on the HomePage returns instantly."""
    threading.Thread(target=warm_sample_cache, daemon=True).start()


@app.get("/")
def read_root():
    return {"message": "AI Power Engineering System Backend Online"}
