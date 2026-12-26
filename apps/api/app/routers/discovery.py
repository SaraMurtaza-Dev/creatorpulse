"""Multi-Criteria Creator Discovery & Filtering Router (FR-05 / UC-05, NFR-01)."""

import os
import time
from typing import Annotated, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import desc, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..core import security as auth
from ..core.audit import record_audit_log
from ..core.crypto import decrypt_secret
from ..db import models
from ..db.session import get_db
from ..services.enrichment import (
    WebParserError,
    YouTubeEnrichmentError,
    fetch_youtube_channels,
    parse_web_profile_url,
)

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

    filters = [models.Creator.source.notin_(["seed", "benchmark_tmp"])]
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


def _serialize_creator_detail(
    c: models.Creator,
    campaign_link: Optional[models.CampaignCreator] = None,
) -> schemas.DiscoveryCreatorDetailOut:
    raw_videos = c.recent_videos if isinstance(c.recent_videos, list) else []
    videos = [
        schemas.RecentVideoOut(
            video_id=v.get("video_id"),
            title=v.get("title") or "Untitled Video",
            views=int(v.get("views", 0) or 0),
            likes=int(v.get("likes", 0) or 0),
            published_at=v.get("published_at"),
            url=v.get("url"),
        )
        for v in raw_videos
        if isinstance(v, dict)
    ]
    return schemas.DiscoveryCreatorDetailOut(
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
        brand_fit_score=(
            campaign_link.brand_fit_score
            if campaign_link and campaign_link.brand_fit_score is not None
            else c.brand_fit_score
        ),
        authenticity_rating=(
            campaign_link.authenticity_rating
            if campaign_link and campaign_link.authenticity_rating
            else c.authenticity_rating
        ),
        source=c.source or "csv",
        assigned_stage=campaign_link.crm_stage if campaign_link else None,
        created_at=c.created_at,
        recent_videos=videos,
        alignment_pros=list(campaign_link.alignment_pros or []) if campaign_link else [],
        risk_flags=list(campaign_link.risk_flags or []) if campaign_link else [],
    )


async def _resolve_youtube_api_key(db: AsyncSession) -> Optional[str]:
    res = await db.execute(select(models.WorkspaceSetting).limit(1))
    ws = res.scalars().first()
    if ws and ws.youtube_api_key_enc:
        plain = decrypt_secret(ws.youtube_api_key_enc)
        if plain:
            return plain
    return (os.getenv("YOUTUBE_API_KEY") or "").strip() or None


async def _upsert_enriched_creator(
    db: AsyncSession, payload: Dict, user_id: int
) -> models.Creator:
    norm_handle = (payload.get("handle") or "").strip().lower()
    plat = (payload.get("platform") or "youtube").strip().lower()

    existing_res = await db.execute(
        select(models.Creator).where(
            func.lower(models.Creator.platform) == plat,
            func.lower(models.Creator.handle) == norm_handle,
        )
    )
    creator = existing_res.scalars().first()

    if creator is None:
        creator = models.Creator(
            handle=norm_handle,
            name=payload.get("name") or norm_handle,
            platform=plat,
            platform_name=payload.get("platform_name") or plat.title(),
            niche=payload.get("niche"),
            role=payload.get("niche"),
            followers=int(payload.get("followers", 0) or 0),
            engagement_rate=float(payload.get("engagement_rate", 0.0) or 0.0),
            country=payload.get("country"),
            location=payload.get("country"),
            email=payload.get("email"),
            bio=payload.get("bio"),
            notes=payload.get("bio"),
            social_url=payload.get("social_url"),
            recent_videos=payload.get("recent_videos") or [],
            source=payload.get("source") or "youtube_api",
            stage="Cold",
            user_id=user_id,
        )
        db.add(creator)
    else:
        creator.name = payload.get("name") or creator.name
        if payload.get("followers"):
            creator.followers = int(payload["followers"])
        if payload.get("engagement_rate"):
            creator.engagement_rate = float(payload["engagement_rate"])
        if payload.get("country"):
            creator.country = payload["country"]
            creator.location = payload["country"]
        if payload.get("email"):
            creator.email = payload["email"]
        if payload.get("bio"):
            creator.bio = payload["bio"]
            creator.notes = payload["bio"]
        if payload.get("social_url"):
            creator.social_url = payload["social_url"]
        if payload.get("recent_videos"):
            creator.recent_videos = payload["recent_videos"]
        if payload.get("niche"):
            creator.niche = payload["niche"]
            creator.role = payload["niche"]
        creator.source = payload.get("source") or creator.source
        db.add(creator)

    return creator


async def _fallback_cached_youtube(db: AsyncSession, query: str, limit: int) -> List[models.Creator]:
    term = f"%{query.strip().lstrip('@').lower()}%"
    res = await db.execute(
        select(models.Creator)
        .where(
            func.lower(models.Creator.platform) == "youtube",
            or_(
                func.lower(func.coalesce(models.Creator.handle, "")).like(term),
                func.lower(func.coalesce(models.Creator.name, "")).like(term),
                func.lower(func.coalesce(models.Creator.niche, "")).like(term),
                func.lower(func.coalesce(models.Creator.bio, "")).like(term),
            ),
        )
        .order_by(desc(models.Creator.followers))
        .limit(limit)
    )
    return list(res.scalars().all())


@router.get("/creators/{creator_id}", response_model=schemas.DiscoveryCreatorDetailOut)
async def get_creator_detail(
    creator_id: int,
    _current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    campaign_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Fetch full enriched creator profile including recent 5–10 video metrics and Brand-Fit scorecard."""
    res = await db.execute(select(models.Creator).where(models.Creator.id == creator_id))
    creator = res.scalars().first()
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")
    campaign_link = None
    if campaign_id is not None:
        cc_res = await db.execute(
            select(models.CampaignCreator).where(
                models.CampaignCreator.campaign_id == campaign_id,
                models.CampaignCreator.creator_id == creator_id,
            )
        )
        campaign_link = cc_res.scalars().first()
    return _serialize_creator_detail(creator, campaign_link=campaign_link)


@router.post("/enrich/youtube", response_model=schemas.YouTubeEnrichResponse)
async def enrich_youtube_creators(
    payload: schemas.YouTubeEnrichRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """
    Search or enrich YouTube channels via YouTube Data API v3 (FR-06 / UC-06).
    Falls back gracefully to cached PostgreSQL records if key is missing or quota is exceeded (NFR-03).
    """
    api_key = await _resolve_youtube_api_key(db)
    if not api_key:
        cached = await _fallback_cached_youtube(db, payload.query, payload.max_results)
        return schemas.YouTubeEnrichResponse(
            source="cached_fallback",
            warning="YouTube Data API v3 key is not configured yet (Settings → Integrations). Showing matching cached database records instead.",
            enriched_count=len(cached),
            creators=[_serialize_creator_detail(c) for c in cached],
        )

    try:
        live_channels = await fetch_youtube_channels(
            query=payload.query,
            api_key=api_key,
            max_results=payload.max_results,
        )
    except YouTubeEnrichmentError as exc:
        cached = await _fallback_cached_youtube(db, payload.query, payload.max_results)
        await record_audit_log(
            db,
            action="CREATOR_ENRICHED_YOUTUBE",
            status="failure",
            user=current_user,
            resource="discovery/enrich/youtube",
            details={"query": payload.query, "error_code": exc.code, "fallback_count": len(cached)},
            request=request,
        )
        return schemas.YouTubeEnrichResponse(
            source="cached_fallback",
            warning=f"{exc.message} Showing {len(cached)} matching cached database record(s).",
            enriched_count=len(cached),
            creators=[_serialize_creator_detail(c) for c in cached],
        )

    persisted: List[models.Creator] = []
    for ch in live_channels:
        c = await _upsert_enriched_creator(db, ch, current_user.id)
        persisted.append(c)
    await db.commit()
    for c in persisted:
        await db.refresh(c)

    await record_audit_log(
        db,
        action="CREATOR_ENRICHED_YOUTUBE",
        status="success",
        user=current_user,
        resource="discovery/enrich/youtube",
        details={"query": payload.query, "enriched_count": len(persisted)},
        request=request,
    )
    return schemas.YouTubeEnrichResponse(
        source="youtube_api",
        warning=None,
        enriched_count=len(persisted),
        creators=[_serialize_creator_detail(c) for c in persisted],
    )


@router.post("/enrich/web-url", response_model=schemas.WebEnrichResponse)
async def enrich_creator_from_web_url(
    payload: schemas.WebEnrichRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Extract bio, public contact email, and social links from a public social or Linktree URL (UC-06 Alternative Path)."""
    try:
        parsed = await parse_web_profile_url(payload.url)
    except WebParserError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    if payload.niche and payload.niche.strip():
        parsed["niche"] = payload.niche.strip()

    creator = await _upsert_enriched_creator(db, parsed, current_user.id)
    await db.commit()
    await db.refresh(creator)

    await record_audit_log(
        db,
        action="CREATOR_ENRICHED_WEB",
        status="success",
        user=current_user,
        resource="discovery/enrich/web-url",
        details={"url": payload.url, "handle": creator.handle, "email_found": bool(creator.email)},
        request=request,
    )

    return schemas.WebEnrichResponse(
        creator=_serialize_creator_detail(creator),
        extracted_links=parsed.get("extracted_links", []),
        message=f"Enriched profile '{creator.name}' ({creator.handle}) from public web metadata.",
    )
