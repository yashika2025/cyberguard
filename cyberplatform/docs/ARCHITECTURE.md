# CyberGuard Platform — Documentation

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                   │
│  Dashboard | Articles | Helplines | Portals | Chat  │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP/REST
┌──────────────────────▼──────────────────────────────┐
│               Backend API (FastAPI)                  │
│  /api/articles  /api/helplines  /api/portals        │
│  /api/dashboard  /api/chatbot  /api/regions         │
└────────┬────────────────┬────────────────┬──────────┘
         │                │                │
┌────────▼───────┐ ┌──────▼──────┐ ┌──────▼──────────┐
│  PostgreSQL DB  │ │  Redis Cache│ │  OpenAI GPT API │
│  (persistent)   │ │  (TTL: 1h)  │ │  (chatbot)      │
└────────▲────────┘ └─────────────┘ └─────────────────┘
         │
┌────────┴─────────────────────────────────────────────┐
│              Background Scheduler (APScheduler)       │
│  - Scrape RSS feeds every 6 hours                    │
│  - Check helpline updates daily at 2AM               │
└──────────────────────────────────────────────────────┘
         │
┌────────▼─────────────────────────────────────────────┐
│                  External Sources                     │
│  CERT-FR/ANSSI RSS | Cybermalveillance RSS           │
│  CIRCL Luxembourg RSS | BEE SECURE RSS               │
└──────────────────────────────────────────────────────┘
```

## Data Sources & Credibility

| Source | Country | Type | Credibility |
|--------|---------|------|-------------|
| CERT-FR / ANSSI | France | RSS Feed | ⭐⭐⭐⭐⭐ Official government CERT |
| Cybermalveillance.gouv.fr | France | RSS Feed | ⭐⭐⭐⭐⭐ Official government platform |
| CIRCL Luxembourg | Luxembourg | RSS Feed | ⭐⭐⭐⭐⭐ Official national CERT |
| BEE SECURE | Luxembourg | RSS Feed | ⭐⭐⭐⭐⭐ Government-backed awareness |
| Police Grand-Ducale | Luxembourg | Static | ⭐⭐⭐⭐⭐ Official police portal |

## Ethical Scraping Practices

1. **robots.txt compliance** — All scrapers check and respect robots.txt before accessing any page.
2. **Rate limiting** — Minimum 2-second delay between requests to any single domain.
3. **User-Agent identification** — All requests use `CyberPlatform-Capstone/1.0` identifying the bot.
4. **RSS-first approach** — We prioritize official RSS feeds over HTML scraping wherever available.
5. **Caching** — Data is cached in Redis for up to 6 hours; we never re-scrape unnecessarily.
6. **No victim data** — We never scrape victim reports, personal testimonials, or user-submitted content.
7. **Public data only** — All scraped content is publicly available without authentication.

## Privacy Considerations

- **Chatbot logs**: Only `session_id` (random UUID), `region_code`, `intent_category`, and `response_length` are stored. No message content, no IP addresses, no PII.
- **No user accounts**: The platform requires no registration or login.
- **No tracking**: No analytics cookies, no cross-site tracking.
- **GDPR compliance**: No personal data is collected or processed. Disclaimer shown prominently.
- **Message hashing**: For deduplication only — one-way SHA-256 hash of user message, non-reversible.

## Emergency Disclaimers

The following disclaimer appears on all Helplines and Portal pages:

> **This platform is for informational guidance only. Information may change; always verify with official sources. In an emergency, contact local authorities immediately. This platform is not a substitute for legal or medical advice.**

## Limitations

- Article content is fetched from RSS summaries only — full article text is not stored or displayed (copyright compliance).
- Helpline numbers are verified at deployment time. Call volumes and availability may vary.
- The AI chatbot uses a fallback rule-based system if the OpenAI API is unavailable.
- The platform does not currently support languages other than English and French.

## Running Locally

```bash
# 1. Clone and navigate
git clone <repo>
cd cyberplatform

# 2. Start all services
cp backend/.env.example backend/.env
# Edit backend/.env and add your OPENAI_API_KEY

docker-compose up --build

# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

## Team Roles (Recommended)

| Role | Responsibilities |
|------|-----------------|
| Backend Lead | FastAPI routes, DB models, scraper maintenance |
| Frontend Lead | React pages, UI components, region context |
| Data & Chatbot Lead | Scrapers, scheduler, chatbot prompts, documentation |
