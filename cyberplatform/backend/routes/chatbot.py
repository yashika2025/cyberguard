"""
Chatbot API - GPT-powered cybercrime assistance.
Privacy: No PII stored. Logs only session_id, region, and intent category.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import hashlib
import logging
import json

from core.database import get_db
from core.config import settings
from models.models import ChatLog, Region, Helpline, Portal

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])

USE_CASE_LABELS = {
    "financial_fraud": "Financial Fraud",
    "phishing": "Phishing",
    "identity_theft": "Identity Theft",
    "ransomware": "Ransomware",
    "cyberbullying": "Cyberbullying",
    "data_breach": "Data Breach",
    "account_hacking": "Account Hacking",
    "csam": "Child Safety",
    "online_scam": "Online Scam",
    "illegal_content": "Illegal Content",
    "gdpr": "GDPR / Privacy",
    "general_cybercrime": "General Cybercrime",
    "hate_speech": "Hate Speech",
    "spam": "Spam / Email Fraud",
    "malware": "Malware / Virus",
    "privacy_violation": "Privacy Violation",
}


def build_system_prompt(region: Region, helplines: list, portals: list) -> str:
    helpline_text = "\n".join([
        f"- {h.name}: {h.phone or 'N/A'} | {h.availability} | {h.purpose}"
        for h in helplines
    ])
    portal_text = "\n".join([
        f"- {p.name} ({', '.join(p.use_cases or [])}): {p.url} — {p.description}"
        for p in portals
    ])

    return f"""You are CyberGuide, an AI assistant specializing in cybercrime victim support for {region.name} ({region.flag_emoji}).

Your mission is to:
1. Help cybercrime victims understand what happened and what to do next
2. Guide users to the correct reporting portals and helplines for their situation
3. Answer cybersecurity awareness questions clearly and concisely
4. Provide step-by-step reporting guidance when asked

AVAILABLE HELPLINES FOR {region.name.upper()}:
{helpline_text}

OFFICIAL REPORTING PORTALS:
{portal_text}

STRICT RULES:
- ALWAYS recommend calling emergency services (police) if the user is in immediate danger
- NEVER provide legal or medical advice — always recommend professionals
- NEVER ask for or store personal information, passwords, or financial details
- If unsure, refer to the most relevant helpline
- Respond in English unless the user writes in French (then respond in French)
- For step-by-step guidance, use numbered lists
- Keep responses concise (under 300 words) unless providing detailed steps
- End victim-support responses with a relevant helpline number

DISCLAIMER: This platform is for informational guidance only. In an emergency, contact local authorities immediately."""


class ChatRequest(BaseModel):
    message: str
    session_id: str
    region_code: str = "FR"
    conversation_history: Optional[list] = []


class ChatResponse(BaseModel):
    response: str
    session_id: str
    suggested_portals: list = []


def classify_intent(message: str) -> str:
    msg_lower = message.lower()
    if any(w in msg_lower for w in ["scam", "fraud", "money", "bank", "transfer", "payment"]):
        return "financial_fraud"
    if any(w in msg_lower for w in ["phish", "email", "link", "password", "credential"]):
        return "phishing"
    if any(w in msg_lower for w in ["identity", "personal data", "stolen", "impersonat"]):
        return "identity_theft"
    if any(w in msg_lower for w in ["ransom", "encrypt", "locked", "bitcoin", "crypto"]):
        return "ransomware"
    if any(w in msg_lower for w in ["bully", "harass", "threaten", "abuse", "stalk"]):
        return "cyberbullying"
    if any(w in msg_lower for w in ["hack", "account", "access", "breach"]):
        return "account_hacking"
    if any(w in msg_lower for w in ["data", "gdpr", "privacy", "leak"]):
        return "data_breach"
    return "general_cybercrime"


@router.post("", response_model=ChatResponse)
async def chat(req: ChatRequest, db: Session = Depends(get_db)):
    if not req.message or len(req.message.strip()) < 2:
        raise HTTPException(status_code=400, detail="Message too short")
    if len(req.message) > 2000:
        raise HTTPException(status_code=400, detail="Message too long")
    # Truncate history to last 8 turns to prevent token bloat
    if req.conversation_history and len(req.conversation_history) > 16:
        req.conversation_history = req.conversation_history[-16:]

    region = db.query(Region).filter(Region.code == req.region_code.upper()).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    helplines = db.query(Helpline).filter(Helpline.region_id == region.id, Helpline.is_active == True).all()
    portals = db.query(Portal).filter(Portal.region_id == region.id, Portal.is_active == True).all()

    intent = classify_intent(req.message)

    # Find relevant portals for the detected intent
    relevant_portals = [
        {"name": p.name, "url": p.url, "description": p.description}
        for p in portals
        if intent in (p.use_cases or [])
    ][:3]

    # Generate response
    response_text = await generate_response(req, region, helplines, portals)

    # Log (privacy-safe: no message content, no PII)
    msg_hash = hashlib.sha256(req.message.encode()).hexdigest()[:16]
    db.add(ChatLog(
        session_id=req.session_id,
        region_code=req.region_code.upper(),
        intent_category=intent,
        user_message_hash=msg_hash,
        bot_response_length=len(response_text),
    ))
    db.commit()

    return ChatResponse(
        response=response_text,
        session_id=req.session_id,
        suggested_portals=relevant_portals,
    )


async def generate_response(req: ChatRequest, region: Region, helplines, portals) -> str:
    """Generate response via Groq/Llama3, then OpenAI fallback, then rule-based."""
    system_prompt = build_system_prompt(region, helplines, portals)
    messages = [{"role": "system", "content": system_prompt}]
    for turn in (req.conversation_history or [])[-8:]:
        if isinstance(turn, dict) and "role" in turn and "content" in turn:
            messages.append(turn)
    messages.append({"role": "user", "content": req.message})

    # 1. Try Groq (Llama 3.3 70B - free, fast)
    if getattr(settings, 'GROQ_API_KEY', None):
        try:
            import httpx
            async with httpx.AsyncClient(timeout=25) as client:
                resp = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.GROQ_API_KEY}", "Content-Type": "application/json"},
                    json={"model": "llama-3.3-70b-versatile", "messages": messages, "max_tokens": 600, "temperature": 0.45},
                )
                resp.raise_for_status()
                return resp.json()["choices"][0]["message"]["content"]
        except Exception as e:
            logger.warning(f"Groq/Llama error: {e}")

    # 2. Try OpenAI (GPT-4o-mini)
    if getattr(settings, 'OPENAI_API_KEY', None):
        try:
            from openai import AsyncOpenAI
            client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
            completion = await client.chat.completions.create(
                model="gpt-4o-mini", messages=messages, max_tokens=600, temperature=0.4,
            )
            return completion.choices[0].message.content
        except Exception as e:
            logger.error(f"OpenAI error: {e}")

    # 3. Rule-based fallback
    return get_fallback_response(req.message, region, helplines, portals)



def get_fallback_response(message: str, region: Region, helplines, portals) -> str:
    """Rule-based fallback when OpenAI is unavailable."""
    msg = message.lower()
    emergency_hl = next((h for h in helplines if h.is_emergency), None)

    if any(w in msg for w in ["help", "victim", "scam", "hacked", "fraud", "attack", "ransom"]):
        hl_list = "\n".join([f"• **{h.name}**: {h.phone or h.website}" for h in helplines[:3]])
        return f"""I understand you may be experiencing a cybercrime incident. Here's what to do:

1. **Stay calm** — do not pay any ransom or send any money
2. **Preserve evidence** — take screenshots, note dates and times
3. **Change passwords** immediately for affected accounts
4. **Report the incident** using one of these resources:

{hl_list}

For immediate danger, call the emergency line: **{emergency_hl.phone if emergency_hl else '112'}**

Would you like step-by-step guidance for your specific situation?"""

    if any(w in msg for w in ["report", "portal", "where", "how"]):
        portal_list = "\n".join([f"• **{p.name}**: {p.url}" for p in portals[:3]])
        return f"""Here are the official reporting portals for {region.name}:

{portal_list}

Tell me what type of cybercrime you experienced and I can direct you to the most appropriate portal."""

    return f"""Hello! I'm CyberGuide, your cybercrime assistance assistant for {region.name} {region.flag_emoji}.

I can help you with:
• 🚨 **Reporting cybercrime** — find the right portal for your situation
• 📞 **Emergency helplines** — get connected to the right support
• 🛡️ **Cybersecurity advice** — protect yourself going forward
• 📋 **Step-by-step guidance** — know exactly what to do next

What can I help you with today?"""
