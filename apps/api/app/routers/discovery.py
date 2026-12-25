"""Multi-Criteria Creator Discovery & Filtering Router (FR-05 / UC-05, NFR-01)."""

import time
from typing import Annotated, Dict, List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import desc, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..core import security as auth
from ..db import models
from ..db.session import get_db

router = APIRouter(prefix="/discovery", tags=["Creator Discovery"])


@router.get("/creators", response_model=schemas.DiscoverySearchResponse)
async def search_discovery_creators(
    _current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    q: Optional[str] = Query(None, description="Keyword search across handle, name, niche, bio, country"),
    platform: Optional[str] = Query(None, description="youtube | instagram | tiktok"),
    niche: Optional[str] = Query(None),
    min_followers: Optional[int] = Query(None, ge=0),
    max_followers: Optional[int] = Query(None, ge=0),
    min_engagement: Optional[float] = Query(None, ge=0.0, le=100.0),
    country: Optional[str] = Query(None),
    min_brand_fit: Optional[int] = Query(None, ge=0, le=100),
    sort_by: str = Query(
        "engagement_desc",
        description="engagement_desc | followers_desc | brand_fit_desc | newest",
    ),
    campaign_id: Optional[int] = Query(None, description="Optional active campaign ID to annotate assigned CRM stage"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """
    Execute indexed multi-criteria creator search across 2,000+ profiles in <1s (FR-05 / UC-05 / NFR-01).
    """
    t0 = time.perf_counter()

    filters = []
    if platform and platform.strip():
        filters.append(func.lower(models.Creator.platform) == platform.strip().lower())
    if niche and niche.strip():
        filters.append(func.lower(models.Creator.niche).like(f"%{niche.strip().lower()}%"))
    if min_followers is not None:
        filters.append(models.Creator.followers >= min_followers)
    if max_followers is not None:
        filters.append(models.Creator.followers <= max_followers)
    if min_engagement is not None:
        filters.append(models.Creator.engagement_rate >= min_engagement)
    if country and country.strip():
        filters.append(func.lower(models.Creator.country).like(f"%{country.strip().lower()}%"))
    if min_brand_fit is not None:
        filters.append(models.Creator.brand_fit_score.isnot(None))
        filters.append(models.Creator.brand_fit_score >= min_brand_fit)
    if q and q.strip():
        term = f"%{q.strip().lower()}%"
        filters.append(
            or_(
                func.lower(func.coalesce(models.Creator.handle, "")).like(term),
                func.lower(func.coalesce(models.Creator.name, "")).like(term),
                func.lower(func.coalesce(models.Creator.niche, "")).like(term),
                func.lower(func.coalesce(models.Creator.bio, "")).like(term),
                func.lower(func.coalesce(models.Creator.country, "")).like(term),
            )
        )

    # Total count query
    count_stmt = select(func.count(models.Creator.id))
    if filters:
        count_stmt = count_stmt.where(*filters)
    total = int((await db.execute(count_stmt)).scalar() or 0)

    # Main sorted + paginated query
    data_stmt = select(models.Creator)
    if filters:
        data_stmt = data_stmt.where(*filters)

    sort_key = (sort_by or "engagement_desc").strip().lower()
    if sort_key == "followers_desc":
        data_stmt = data_stmt.order_by(desc(models.Creator.followers), desc(models.Creator.engagement_rate))
    elif sort_key == "brand_fit_desc":
        data_stmt = data_stmt.order_by(
            models.Creator.brand_fit_score.desc().nullslast(),
            desc(models.Creator.engagement_rate),
        )
    elif sort_key == "newest":
        data_stmt = data_stmt.order_by(desc(models.Creator.created_at), desc(models.Creator.id))
    else:
        data_stmt = data_stmt.order_by(desc(models.Creator.engagement_rate), desc(models.Creator.followers))

    data_stmt = data_stmt.offset(offset).limit(limit)
    creators = (await db.execute(data_stmt)).scalars().all()

    # Optional campaign assignment annotation
    assigned_stage_map: Dict[int, str] = {}
    campaign_score_map: Dict[int, Optional[int]] = {}
    if campaign_id is not None and creators:
        creator_ids = [c.id for c in creators]
        assign_rows = await db.execute(
            select(
                models.CampaignCreator.creator_id,
                models.CampaignCreator.crm_stage,
                models.CampaignCreator.brand_fit_score,
            ).where(
                models.CampaignCreator.campaign_id == campaign_id,
                models.CampaignCreator.creator_id.in_(creator_ids),
            )
        )
        for cid, stage, cscore in assign_rows.all():
            assigned_stage_map[cid] = stage
            if cscore is not None:
                campaign_score_map[cid] = cscore

    # Distinct facets for filter dropdowns
    niches_res = await db.execute(
        select(models.Creator.niche)
        .where(models.Creator.niche.isnot(None), models.Creator.niche != "")
        .distinct()
        .order_by(models.Creator.niche.asc())
        .limit(60)
    )
    countries_res = await db.execute(
        select(models.Creator.country)
        .where(models.Creator.country.isnot(None), models.Creator.country != "")
        .distinct()
        .order_by(models.Creator.country.asc())
        .limit(60)
    )

    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)

    items = [
        schemas.DiscoveryCreatorOut(
            id=c.id,
            handle=c.handle,
            name=c.name,
            platform=c.platform or "youtube",
            platform_name=c.platform_name,
            niche=c.niche or c.role,
            followers=c.followers or 0,
            engagement_rate=float(c.engagement_rate or 0.0),
            country=c.country or c.location,
            email=c.email,
            bio=c.bio or c.notes,
            social_url=c.social_url,
            brand_fit_score=campaign_score_map.get(c.id, c.brand_fit_score),
            authenticity_rating=c.authenticity_rating,
            source=c.source or "csv",
            assigned_stage=assigned_stage_map.get(c.id),
            created_at=c.created_at,
        )
        for c in creators
    ]

    return schemas.DiscoverySearchResponse(
        total=total,
        query_ms=elapsed_ms,
        limit=limit,
        offset=offset,
        items=items,
        facets=schemas.DiscoveryFacets(
            platforms=["youtube", "instagram", "tiktok"],
            niches=[n for n in niches_res.scalars().all() if n],
            countries=[ct for ct in countries_res.scalars().all() if ct],
        ),
    )
