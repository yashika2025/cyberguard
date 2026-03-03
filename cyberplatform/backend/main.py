"""
Unified Cyber Resource Intelligence Platform - Backend
FastAPI application entry point
"""
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.database import init_db, SessionLocal
from core.scheduler import start_scheduler, stop_scheduler, seed_static_data, run_scrapers
from routes.articles import router as articles_router
from routes.chatbot import router as chatbot_router
from routes.threats import router as threats_router
from routes.misc import (
    regions_router,
    helplines_router,
    portals_router,
    dashboard_router,
    health_router,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up Cyber Resource Platform...")

    # 1. Create DB tables
    init_db()

    # 2. Seed regions, helplines, portals immediately (fast — no network)
    db = SessionLocal()
    try:
        seed_static_data(db)
        logger.info("Static data ready.")
    finally:
        db.close()

    # 3. Seed articles immediately on first run (includes static fallbacks)
    #    This runs BEFORE the app accepts requests so content is ready instantly
    from models.models import Article
    db2 = SessionLocal()
    try:
        article_count = db2.query(Article).count()
        if article_count == 0:
            logger.info("No articles found — seeding immediately...")
            run_scrapers()          # runs synchronously, fills DB right now
            logger.info("Articles seeded — platform ready with content.")
        else:
            logger.info(f"DB already has {article_count} articles — skipping seed.")
    finally:
        db2.close()

    # 4. Start background scheduler for periodic refresh every 6h
    start_scheduler()

    yield

    logger.info("Shutting down...")
    stop_scheduler()


app = FastAPI(
    title="Unified Cyber Resource Intelligence Platform",
    description="Cybercrime resources, helplines, and advisories for France & Luxembourg",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(articles_router)
app.include_router(threats_router)
app.include_router(chatbot_router)
app.include_router(regions_router)
app.include_router(helplines_router)
app.include_router(portals_router)
app.include_router(dashboard_router)
app.include_router(health_router)


@app.get("/")
def root():
    return {
        "name": "Cyber Resource Intelligence Platform API",
        "version": "1.0.0",
        "docs": "/docs",
        "regions": ["FR", "LU"],
    }
