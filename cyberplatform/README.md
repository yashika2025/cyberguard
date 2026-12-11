# 🛡️ CyberGuard — Bi-National Threat & Compliance Hub
Unified Cyber Resource Intelligence Platform

> Cybercrime resources, helplines, and AI-powered guidance for **France 🇫🇷** and **Luxembourg 🇱🇺**

---

## Features

- 🌍 **Region-aware** — Switch between France & Luxembourg; all content updates instantly
- 📋 **Live Advisories** — Aggregated from ANSSI/CERT-FR and CIRCL via RSS (auto-refreshed every 6h)
- 📞 **Helplines** — Emergency and support contacts with live status indicators
- 🔍 **Portal Mapper** — "I was a victim of X → use portal Y" use-case matching
- 📊 **Dashboard** — Stats, latest advisories, content breakdown chart
- 🤖 **AI Chatbot** — GPT-powered victim guidance with fallback mode

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Recharts |
| Backend | Python 3.11 + FastAPI |
| Database | PostgreSQL 15 ,SQLite|
| Cache | Redis 7 |
| Scraping | feedparser + BeautifulSoup4 + APScheduler |
| Chatbot | OpenAI GPT-4o-mini (with rule-based fallback) |
| Deploy | Docker Compose |

---

## Quick Start

### Prerequisites
- Docker & Docker Compose installed
- OpenAI API key (optional — chatbot has fallback mode)

### Setup

```bash
git clone <your-repo>
cd cyberplatform

# Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env — add OPENAI_API_KEY if you have one

# Start everything
docker-compose up --build
```

### Access

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

---

## Development (without Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Make sure PostgreSQL and Redis are running
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Project Structure

```
cyberplatform/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── requirements.txt
│   ├── core/
│   │   ├── config.py        # Settings & environment
│   │   ├── database.py      # SQLAlchemy setup
│   │   ├── cache.py         # Redis utilities
│   │   └── scheduler.py     # APScheduler + seeding
│   ├── models/
│   │   └── models.py        # DB models (Region, Article, Helpline, Portal, ChatLog)
│   ├── routes/
│   │   ├── articles.py      # GET /api/articles
│   │   ├── chatbot.py       # POST /api/chatbot
│   │   └── misc.py          # regions, helplines, portals, dashboard, health
│   └── scrapers/
│       ├── france.py        # ANSSI + Cybermalveillance scrapers + static data
│       └── luxembourg.py    # CIRCL + BEE SECURE scrapers + static data
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── context/
│   │   │   └── RegionContext.jsx   # Global region state
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Articles.jsx
│   │   │   ├── Helplines.jsx
│   │   │   ├── Portals.jsx
│   │   │   └── Chatbot.jsx
│   │   ├── components/
│   │   │   ├── layout/Sidebar.jsx
│   │   │   └── ui/Components.jsx   # Reusable cards, badges, etc.
│   │   └── utils/api.js
│   └── ...config files
├── docs/
│   └── ARCHITECTURE.md      # Full documentation + ethics
└── docker-compose.yml
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/regions` | List supported regions |
| GET | `/api/articles?region=FR&type=advisory` | Fetch articles with filters |
| GET | `/api/helplines?region=LU` | Fetch helplines |
| GET | `/api/portals?region=FR&use_case=phishing` | Fetch portals |
| GET | `/api/dashboard?region=FR` | Dashboard aggregate |
| POST | `/api/chatbot` | Chatbot interaction |
| GET | `/api/health` | Health check |

---

## Ethics & Privacy

See `docs/ARCHITECTURE.md` for full documentation on:
- Ethical scraping practices
- Data source credibility ratings
- Privacy policy (no PII stored)
- Emergency disclaimers

---

*Built as a Capstone project — Educational use. Always verify information with official sources.*
