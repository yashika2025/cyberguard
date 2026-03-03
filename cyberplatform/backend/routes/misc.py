from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from datetime import datetime

from core.database import get_db
from core.cache import cache_get, cache_set
from models.models import Helpline, Portal, Region, Article

# ── Regions ──────────────────────────────────────────────
regions_router = APIRouter(prefix="/api/regions", tags=["regions"])

@regions_router.get("")
def get_regions(db: Session = Depends(get_db)):
    cached = cache_get("regions:all")
    if cached:
        return cached
    regions = db.query(Region).all()
    result = [{"id": r.id, "name": r.name, "code": r.code, "flag_emoji": r.flag_emoji} for r in regions]
    cache_set("regions:all", result, ttl=86400)
    return result


# ── Helplines ─────────────────────────────────────────────
helplines_router = APIRouter(prefix="/api/helplines", tags=["helplines"])

def helpline_to_dict(h: Helpline) -> dict:
    return {
        "id": h.id,
        "name": h.name,
        "purpose": h.purpose,
        "phone": h.phone,
        "email": h.email,
        "website": h.website,
        "availability": h.availability,
        "is_emergency": h.is_emergency,
        "last_verified": h.last_verified.isoformat() if h.last_verified else None,
    }

@helplines_router.get("")
def get_helplines(
    region: str = Query(...),
    db: Session = Depends(get_db),
):
    cache_key = f"helplines:{region}"
    cached = cache_get(cache_key)
    if cached:
        return cached
    r = db.query(Region).filter(Region.code == region.upper()).first()
    if not r:
        return {"items": []}
    helplines = db.query(Helpline).filter(Helpline.region_id == r.id, Helpline.is_active == True).all()
    result = {"items": [helpline_to_dict(h) for h in helplines]}
    cache_set(cache_key, result, ttl=3600)
    return result


# ── Portals ───────────────────────────────────────────────
portals_router = APIRouter(prefix="/api/portals", tags=["portals"])

def portal_to_dict(p: Portal) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "url": p.url,
        "description": p.description,
        "use_cases": p.use_cases or [],
        "is_official": p.is_official,
        "icon": p.icon,
    }

@portals_router.get("")
def get_portals(
    region: str = Query(...),
    use_case: str = Query(None),
    db: Session = Depends(get_db),
):
    cache_key = f"portals:{region}:{use_case}"
    cached = cache_get(cache_key)
    if cached:
        return cached
    r = db.query(Region).filter(Region.code == region.upper()).first()
    if not r:
        return {"items": []}
    portals = db.query(Portal).filter(Portal.region_id == r.id, Portal.is_active == True).all()
    items = [portal_to_dict(p) for p in portals]
    if use_case:
        items = [p for p in items if use_case in (p["use_cases"] or [])]
    result = {"items": items}
    cache_set(cache_key, result, ttl=3600)
    return result


# ── Dashboard ─────────────────────────────────────────────
dashboard_router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@dashboard_router.get("")
def get_dashboard(
    region: str = Query(...),
    db: Session = Depends(get_db),
):
    cache_key = f"dashboard:{region}"
    cached = cache_get(cache_key)
    if cached:
        return cached

    r = db.query(Region).filter(Region.code == region.upper()).first()
    if not r:
        return {}

    latest_articles = (
        db.query(Article)
        .filter(Article.region_id == r.id, Article.is_active == True)
        .order_by(desc(Article.published_at))
        .limit(5)
        .all()
    )

    type_counts = (
        db.query(Article.article_type, func.count(Article.id))
        .filter(Article.region_id == r.id, Article.is_active == True)
        .group_by(Article.article_type)
        .all()
    )

    helpline_count = db.query(Helpline).filter(Helpline.region_id == r.id, Helpline.is_active == True).count()
    portal_count = db.query(Portal).filter(Portal.region_id == r.id, Portal.is_active == True).count()
    total_articles = db.query(Article).filter(Article.region_id == r.id, Article.is_active == True).count()

    result = {
        "region": {"name": r.name, "code": r.code, "flag_emoji": r.flag_emoji},
        "stats": {
            "total_articles": total_articles,
            "helpline_count": helpline_count,
            "portal_count": portal_count,
            "article_type_breakdown": {t: c for t, c in type_counts},
        },
        "latest_articles": [
            {
                "id": a.id,
                "title": a.title,
                "url": a.url,
                "source": a.source,
                "article_type": a.article_type,
                "published_at": a.published_at.isoformat() if a.published_at else None,
            }
            for a in latest_articles
        ],
        "fetched_at": datetime.utcnow().isoformat(),
    }
    cache_set(cache_key, result, ttl=900)
    return result


# ── Health ─────────────────────────────────────────────────
health_router = APIRouter(prefix="/api", tags=["health"])

@health_router.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}
