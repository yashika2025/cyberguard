from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional
from datetime import datetime

from core.database import get_db
from core.cache import cache_get, cache_set
from models.models import Article, Region

router = APIRouter(prefix="/api/articles", tags=["articles"])


def article_to_dict(a: Article) -> dict:
    return {
        "id": a.id,
        "title": a.title,
        "url": a.url,
        "source": a.source,
        "article_type": a.article_type,
        "summary": a.summary,
        "published_at": a.published_at.isoformat() if a.published_at else None,
        "fetched_at": a.fetched_at.isoformat() if a.fetched_at else None,
        "region_code": a.region.code if a.region else None,
        "region_name": a.region.name if a.region else None,
    }


@router.get("")
def get_articles(
    region: str = Query(..., description="Region code: FR or LU"),
    article_type: Optional[str] = Query(None, description="advisory | case | awareness"),
    limit: int = Query(50, le=100),
    offset: int = Query(0),
    db: Session = Depends(get_db),
):
    cache_key = f"articles:{region}:{article_type}:{limit}:{offset}"
    cached = cache_get(cache_key)
    if cached:
        return cached

    q = (
        db.query(Article)
        .join(Region)
        .filter(Region.code == region.upper(), Article.is_active == True)
    )
    if article_type and article_type != "all":
        q = q.filter(Article.article_type == article_type)

    total = q.count()
    articles = q.order_by(desc(Article.published_at)).offset(offset).limit(limit).all()

    result = {
        "total": total,
        "items": [article_to_dict(a) for a in articles],
        "fetched_at": datetime.utcnow().isoformat(),
    }
    cache_set(cache_key, result, ttl=1800)
    return result
