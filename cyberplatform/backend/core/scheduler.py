"""
Background scheduler for data freshness.
Runs scrapers at regular intervals and seeds DB with static data.
"""
import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.orm import Session
from datetime import datetime

from core.database import SessionLocal
from core.cache import cache_delete_pattern
from core.config import settings
from models.models import Region, Article, Helpline, Portal
from scrapers.france import scrape_france_articles, FRANCE_HELPLINES, FRANCE_PORTALS
from scrapers.luxembourg import scrape_luxembourg_articles, LUXEMBOURG_HELPLINES, LUXEMBOURG_PORTALS

logger = logging.getLogger(__name__)
scheduler = BackgroundScheduler()


def seed_static_data(db: Session):
    """Seed regions, helplines, and portals on startup."""
    # Seed regions
    regions_data = [
        {"name": "France", "code": "FR", "flag_emoji": "🇫🇷", "language": "fr"},
        {"name": "Luxembourg", "code": "LU", "flag_emoji": "🇱🇺", "language": "fr"},
    ]
    for r in regions_data:
        existing = db.query(Region).filter(Region.code == r["code"]).first()
        if not existing:
            db.add(Region(**r))
    db.commit()

    fr = db.query(Region).filter(Region.code == "FR").first()
    lu = db.query(Region).filter(Region.code == "LU").first()

    # Seed helplines
    for hl in FRANCE_HELPLINES:
        existing = db.query(Helpline).filter(
            Helpline.region_id == fr.id, Helpline.name == hl["name"]
        ).first()
        if not existing:
            db.add(Helpline(region_id=fr.id, **hl))

    for hl in LUXEMBOURG_HELPLINES:
        existing = db.query(Helpline).filter(
            Helpline.region_id == lu.id, Helpline.name == hl["name"]
        ).first()
        if not existing:
            db.add(Helpline(region_id=lu.id, **hl))

    # Seed portals
    for p in FRANCE_PORTALS:
        existing = db.query(Portal).filter(
            Portal.region_id == fr.id, Portal.name == p["name"]
        ).first()
        if not existing:
            db.add(Portal(region_id=fr.id, **p))

    for p in LUXEMBOURG_PORTALS:
        existing = db.query(Portal).filter(
            Portal.region_id == lu.id, Portal.name == p["name"]
        ).first()
        if not existing:
            db.add(Portal(region_id=lu.id, **p))

    db.commit()
    logger.info("Static data seeded successfully.")


def run_scrapers():
    """Fetch fresh articles from all sources."""
    db = SessionLocal()
    try:
        fr = db.query(Region).filter(Region.code == "FR").first()
        lu = db.query(Region).filter(Region.code == "LU").first()

        if not fr or not lu:
            logger.warning("Regions not seeded yet — skipping scrape.")
            return

        all_articles = []
        try:
            all_articles += [(a, fr.id) for a in scrape_france_articles()]
        except Exception as e:
            logger.error(f"FR scrape failed: {e}")

        try:
            all_articles += [(a, lu.id) for a in scrape_luxembourg_articles()]
        except Exception as e:
            logger.error(f"LU scrape failed: {e}")

        new_count = 0
        for article_data, region_id in all_articles:
            existing = db.query(Article).filter(Article.url == article_data["url"]).first()
            if not existing:
                article_data.pop("region_code", None)
                db.add(Article(region_id=region_id, **article_data))
                new_count += 1

        db.commit()
        cache_delete_pattern("articles:*")
        cache_delete_pattern("dashboard:*")
        logger.info(f"Scrape complete. {new_count} new articles added.")

    except Exception as e:
        logger.error(f"Scraper job error: {e}")
        db.rollback()
    finally:
        db.close()


def start_scheduler():
    scheduler.add_job(
        run_scrapers,
        trigger=IntervalTrigger(hours=settings.SCRAPE_INTERVAL_HOURS),
        id="scrape_articles",
        replace_existing=True,
    )
    scheduler.add_job(
        run_scrapers,
        trigger=CronTrigger(minute=0, second=0),  # also run at startup-ish
        id="scrape_articles_boot",
        replace_existing=True,
        next_run_time=datetime.now(),
    )
    scheduler.start()
    logger.info("Scheduler started.")


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown()
