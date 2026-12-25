"""Brand Campaign & Product Brief Management Router (FR-04 / UC-04)."""

from typing import Annotated, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..core import security as auth
from ..core.audit import record_audit_log
from ..db import models
from ..db.session import get_db

router = APIRouter(prefix="/campaigns", tags=["Brand Campaigns"])


def _can_access_campaign(campaign: models.Campaign, user: models.User) -> bool:
    return (user.role or "").lower() == "admin" or campaign.user_id == user.id


async def _build_pipeline_map(
    db: AsyncSession, campaign_ids: List[int]
) -> Dict[int, schemas.CampaignPipelineSummary]:
    if not campaign_ids:
        return {}
    rows = await db.execute(
        select(
            models.CampaignCreator.campaign_id,
            models.CampaignCreator.crm_stage,
            func.count(models.CampaignCreator.id),
        )
        .where(models.CampaignCreator.campaign_id.in_(campaign_ids))
        .group_by(models.CampaignCreator.campaign_id, models.CampaignCreator.crm_stage)
    )
    summary_map: Dict[int, Dict[str, int]] = {
        cid: {
            "assigned": 0,
            "contacted": 0,
            "replied": 0,
            "negotiating": 0,
            "onboarded": 0,
            "declined": 0,
            "total": 0,
        }
        for cid in campaign_ids
    }
    stage_key_map = {
        "assigned": "assigned",
        "contacted": "contacted",
        "replied": "replied",
        "negotiating": "negotiating",
        "onboarded": "onboarded",
        "declined": "declined",
    }
    for cid, stage, cnt in rows.all():
        bucket = summary_map.setdefault(
            cid,
            {"assigned": 0, "contacted": 0, "replied": 0, "negotiating": 0, "onboarded": 0, "declined": 0, "total": 0},
        )
        key = stage_key_map.get((stage or "").strip().lower())
        if key:
            bucket[key] += int(cnt)
        bucket["total"] += int(cnt)

    return {cid: schemas.CampaignPipelineSummary(**vals) for cid, vals in summary_map.items()}


def _serialize_campaign(
    c: models.Campaign, pipeline: Optional[schemas.CampaignPipelineSummary] = None
) -> schemas.CampaignOut:
    return schemas.CampaignOut(
        id=c.id,
        user_id=c.user_id,
        title=c.title,
        product_description=c.product_description,
        target_niche=c.target_niche,
        target_audience=c.target_audience,
        audience_geography=c.audience_geography,
        deliverables=c.deliverables,
        compensation_terms=c.compensation_terms,
        outreach_tone=c.outreach_tone,
        status=c.status,
        is_archived=c.is_archived,
        created_at=c.created_at,
        updated_at=c.updated_at,
        pipeline=pipeline or schemas.CampaignPipelineSummary(),
    )


@router.get("", response_model=List[schemas.CampaignOut])
async def list_campaigns(
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    q: Optional[str] = Query(None, description="Search across title, product description, niche, geography, deliverables"),
    status_filter: str = Query("active", alias="status", description="active | archived | all"),
    tone: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Search and list Brand Campaigns with pipeline stage counts (FR-04 / UC-04)."""
    query = select(models.Campaign).order_by(models.Campaign.created_at.desc())

    if (current_user.role or "").lower() != "admin":
        query = query.where(models.Campaign.user_id == current_user.id)

    norm_status = (status_filter or "active").strip().lower()
    if norm_status == "active":
        query = query.where(models.Campaign.is_archived == False)  # noqa: E712
    elif norm_status == "archived":
        query = query.where(models.Campaign.is_archived == True)  # noqa: E712

    if tone and tone.strip():
        query = query.where(func.lower(models.Campaign.outreach_tone) == tone.strip().lower())

    if q and q.strip():
        term = f"%{q.strip().lower()}%"
        query = query.where(
            or_(
                func.lower(models.Campaign.title).like(term),
                func.lower(models.Campaign.product_description).like(term),
                func.lower(models.Campaign.target_niche).like(term),
                func.lower(models.Campaign.audience_geography).like(term),
                func.lower(models.Campaign.deliverables).like(term),
            )
        )

    result = await db.execute(query)
    campaigns = result.scalars().all()
    pipeline_map = await _build_pipeline_map(db, [c.id for c in campaigns])
    return [_serialize_campaign(c, pipeline_map.get(c.id)) for c in campaigns]


@router.post("", response_model=schemas.CampaignOut, status_code=status.HTTP_201_CREATED)
async def create_campaign(
    payload: schemas.CampaignCreate,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Create a new Brand Campaign & Product Brief with an empty outreach pipeline (FR-04 / UC-04)."""
    campaign = models.Campaign(
        user_id=current_user.id,
        title=payload.title.strip(),
        product_description=payload.product_description.strip(),
        target_niche=payload.target_niche.strip(),
        target_audience=(payload.target_audience or "").strip() or None,
        audience_geography=payload.audience_geography.strip(),
        deliverables=payload.deliverables.strip(),
        compensation_terms=payload.compensation_terms.strip(),
        outreach_tone=payload.outreach_tone,
        status="Active",
        is_archived=False,
    )
    db.add(campaign)
    await db.commit()
    await db.refresh(campaign)

    await record_audit_log(
        db,
        action="CAMPAIGN_CREATED",
        status="success",
        user=current_user,
        resource=f"campaigns/{campaign.id}",
        details={"title": campaign.title, "target_niche": campaign.target_niche},
        request=request,
    )
    return _serialize_campaign(campaign, schemas.CampaignPipelineSummary())


@router.get("/{campaign_id}", response_model=schemas.CampaignOut)
async def get_campaign(
    campaign_id: int,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Retrieve a single Brand Campaign brief and pipeline summary."""
    result = await db.execute(select(models.Campaign).where(models.Campaign.id == campaign_id))
    campaign = result.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if not _can_access_campaign(campaign, current_user):
        raise HTTPException(status_code=403, detail="Not authorized to access this campaign")

    pipeline_map = await _build_pipeline_map(db, [campaign.id])
    return _serialize_campaign(campaign, pipeline_map.get(campaign.id))


@router.put("/{campaign_id}", response_model=schemas.CampaignOut)
async def update_campaign(
    campaign_id: int,
    payload: schemas.CampaignUpdate,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Update a Brand Campaign & Product Brief (FR-04 / UC-04)."""
    result = await db.execute(select(models.Campaign).where(models.Campaign.id == campaign_id))
    campaign = result.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if not _can_access_campaign(campaign, current_user):
        raise HTTPException(status_code=403, detail="Not authorized to update this campaign")

    updated_fields: List[str] = []
    for field in (
        "title",
        "product_description",
        "target_niche",
        "target_audience",
        "audience_geography",
        "deliverables",
        "compensation_terms",
        "outreach_tone",
    ):
        val = getattr(payload, field)
        if val is not None:
            cleaned = val.strip() if isinstance(val, str) else val
            if field != "target_audience" and isinstance(cleaned, str) and not cleaned:
                raise HTTPException(status_code=400, detail=f"{field} cannot be blank")
            setattr(campaign, field, cleaned or None if field == "target_audience" else cleaned)
            updated_fields.append(field)

    db.add(campaign)
    await db.commit()
    await db.refresh(campaign)

    if updated_fields:
        await record_audit_log(
            db,
            action="CAMPAIGN_UPDATED",
            status="success",
            user=current_user,
            resource=f"campaigns/{campaign.id}",
            details={"title": campaign.title, "updated_fields": updated_fields},
            request=request,
        )

    pipeline_map = await _build_pipeline_map(db, [campaign.id])
    return _serialize_campaign(campaign, pipeline_map.get(campaign.id))


@router.post("/{campaign_id}/archive", response_model=schemas.CampaignOut)
async def archive_campaign(
    campaign_id: int,
    payload: schemas.CampaignArchiveRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Archive or restore a Brand Campaign (FR-04)."""
    result = await db.execute(select(models.Campaign).where(models.Campaign.id == campaign_id))
    campaign = result.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if not _can_access_campaign(campaign, current_user):
        raise HTTPException(status_code=403, detail="Not authorized to archive this campaign")

    campaign.is_archived = payload.is_archived
    campaign.status = "Archived" if payload.is_archived else "Active"
    db.add(campaign)
    await db.commit()
    await db.refresh(campaign)

    await record_audit_log(
        db,
        action="CAMPAIGN_ARCHIVED" if payload.is_archived else "CAMPAIGN_RESTORED",
        status="success",
        user=current_user,
        resource=f"campaigns/{campaign.id}",
        details={"title": campaign.title, "is_archived": campaign.is_archived},
        request=request,
    )

    pipeline_map = await _build_pipeline_map(db, [campaign.id])
    return _serialize_campaign(campaign, pipeline_map.get(campaign.id))


@router.post("/{campaign_id}/duplicate", response_model=schemas.CampaignOut, status_code=status.HTTP_201_CREATED)
async def duplicate_campaign(
    campaign_id: int,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Duplicate an existing campaign template to launch a seasonal variant quickly (UC-04 Alternative Path)."""
    result = await db.execute(select(models.Campaign).where(models.Campaign.id == campaign_id))
    source = result.scalars().first()
    if not source:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if not _can_access_campaign(source, current_user):
        raise HTTPException(status_code=403, detail="Not authorized to duplicate this campaign")

    cloned = models.Campaign(
        user_id=current_user.id,
        title=f"{source.title} (Copy)",
        product_description=source.product_description,
        target_niche=source.target_niche,
        target_audience=source.target_audience,
        audience_geography=source.audience_geography,
        deliverables=source.deliverables,
        compensation_terms=source.compensation_terms,
        outreach_tone=source.outreach_tone,
        status="Active",
        is_archived=False,
    )
    db.add(cloned)
    await db.commit()
    await db.refresh(cloned)

    await record_audit_log(
        db,
        action="CAMPAIGN_DUPLICATED",
        status="success",
        user=current_user,
        resource=f"campaigns/{cloned.id}",
        details={"source_campaign_id": source.id, "title": cloned.title},
        request=request,
    )
    return _serialize_campaign(cloned, schemas.CampaignPipelineSummary())


@router.post("/{campaign_id}/assign", response_model=schemas.AssignCreatorsResponse)
async def assign_creators_to_campaign(
    campaign_id: int,
    payload: schemas.AssignCreatorsRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Assign selected creators to an active campaign with CRM stage 'Assigned' (FR-05 / UC-05)."""
    result = await db.execute(select(models.Campaign).where(models.Campaign.id == campaign_id))
    campaign = result.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if not _can_access_campaign(campaign, current_user):
        raise HTTPException(status_code=403, detail="Not authorized to assign creators to this campaign")
    if campaign.is_archived:
        raise HTTPException(status_code=400, detail="Cannot assign creators to an archived campaign")

    unique_ids = list(dict.fromkeys(payload.creator_ids))

    # Verify requested creator IDs exist
    valid_creators_res = await db.execute(
        select(models.Creator.id, models.Creator.brand_fit_score).where(models.Creator.id.in_(unique_ids))
    )
    valid_creator_scores = {cid: score for cid, score in valid_creators_res.all()}
    if not valid_creator_scores:
        raise HTTPException(status_code=404, detail="No valid creator records found for the provided IDs")

    # Skip already-assigned creators
    existing_res = await db.execute(
        select(models.CampaignCreator.creator_id).where(
            models.CampaignCreator.campaign_id == campaign_id,
            models.CampaignCreator.creator_id.in_(list(valid_creator_scores.keys())),
        )
    )
    existing_ids = set(existing_res.scalars().all())

    to_insert = [
        models.CampaignCreator(
            campaign_id=campaign_id,
            creator_id=cid,
            crm_stage="Assigned",
            brand_fit_score=valid_creator_scores.get(cid),
        )
        for cid in valid_creator_scores
        if cid not in existing_ids
    ]

    if to_insert:
        db.add_all(to_insert)
        await db.commit()

    total_res = await db.execute(
        select(func.count(models.CampaignCreator.id)).where(models.CampaignCreator.campaign_id == campaign_id)
    )
    total_in_campaign = int(total_res.scalar() or len(existing_ids) + len(to_insert))

    await record_audit_log(
        db,
        action="CREATORS_ASSIGNED",
        status="success",
        user=current_user,
        resource=f"campaigns/{campaign_id}",
        details={
            "campaign_title": campaign.title,
            "assigned_count": len(to_insert),
            "already_assigned_count": len(existing_ids),
            "creator_ids": [row.creator_id for row in to_insert],
        },
        request=request,
    )

    return schemas.AssignCreatorsResponse(
        campaign_id=campaign_id,
        assigned_count=len(to_insert),
        already_assigned_count=len(existing_ids),
        total_in_campaign=total_in_campaign,
        message=(
            f"Assigned {len(to_insert)} creator(s) to '{campaign.title}' (CRM stage: Assigned)"
            + (f"; {len(existing_ids)} already assigned." if existing_ids else ".")
        ),
    )
