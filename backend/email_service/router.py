from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from jinja2 import Template
from .templates import QUOTE_TEMPLATE, COLLEAGUE_TEMPLATE

router = APIRouter(prefix="/email", tags=["email"])

class EmailItem(BaseModel):
    pn: str
    mfr: str
    desc: str
    status: str
    qty: Optional[int] = None
    datasheet: Optional[str] = None

class EmailRequest(BaseModel):
    recipient_type: str # 'QUOTE' or 'COLLEAGUE'
    items: List[EmailItem]

class EmailResponse(BaseModel):
    subject: str
    body_html: str

@router.post("/generate", response_model=EmailResponse)
async def generate_email(request: EmailRequest):
    try:
        if request.recipient_type == 'QUOTE':
            template = Template(QUOTE_TEMPLATE)
            subject = "RFQ: Component Pricing & Lead Time"
        elif request.recipient_type == 'COLLEAGUE':
            template = Template(COLLEAGUE_TEMPLATE)
            subject = "Design Review: Component Selection (Internal)"
        else:
            raise HTTPException(status_code=400, detail="Invalid Recipient Type")

        body = template.render(items=[item.dict() for item in request.items])
        
        return EmailResponse(subject=subject, body_html=body)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
