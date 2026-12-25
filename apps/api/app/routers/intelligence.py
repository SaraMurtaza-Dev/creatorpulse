"""AI Intelligence Router: Single & Batch Brand-Fit + Authenticity Scoring (FR-07 / UC-07, NFR-05, NFR-06)."""

import asyncio
import os
from typing import Annotated, Any, Dict, List, Optional, Tuple

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..ai.brand_fit import (
    LLMInferenceError,
    call_openai_brand_fit,
    compute_heuristic_brand_fit,
)
from ..core import security as auth
from ..core.audit import record_audit_log
from ..core.crypto import decrypt_secret
from ..db import models
from ..db.session import get_db

router = APIRouter(prefix="/ai", tags=["AI Intelligence"])


async def _resolve_openai_api_key(db: AsyncSession) -> Optional[str]:
    res = await db.execute(select(models.WorkspaceSetting).limit(1))
    ws = res.scalars().first()
    if ws and ws.openai_api_key_enc:
        plain = decrypt_secret(ws.openai_api_key_enc)
        if plain:
            return plain
    return (os.getenv("OPENAI_API_KEY") or "").strip() or None


def _campaign_to_dict(c: models.Campaign) -> Dict[str, Any]:
    return {
        "id": c.id,
        "title": c.title,
        "product_description": c.product_description,
        "target_niche": c.target_niche,
        "target_audience": c.target_audience,
        "audience_geography": c.audience_geography,
        "deliverables": c.deliverables,
        "compensation_terms": c.compensation_terms,
        "outreach_tone": c.outreach_tone,
    }


def _creator_to_dict(c: models.Creator) -> Dict[str, Any]:
    return {
        "id": c.id,
        "handle": c.handle,
        "name": c.name,
        "platform": c.platform,
        "niche": c.niche or c.role,
        "followers": c.followers or 0,
        "engagement_rate": float(c.engagement_rate or 0.0),
        "country": c.country or c.location,
        "email": c.email,
        "bio": c.bio or c.notes,
        "recent_videos": c.recent_videos if isinstance(c.recent_videos, list) else [],
    }


async def _evaluate_pair(
    campaign: models.Campaign,
    creator: models.Creator,
    openai_key: Optional[str],
) -> Tuple[schemas.BrandFitLLMOutput, str, Optional[str]]:
    camp_dict = _campaign_to_dict(campaign)
    creator_dict = _creator_to_dict(creator)

    if openai_key:
        result = await call_openai_brand_fit(camp_dict, creator_dict, api_key=openai_key)
        return result, "llm", None

    result = compute_heuristic_brand_fit(camp_dict, creator_dict)
    warning = (
        "OpenAI API key is not configured yet (Settings → Integrations). "
        "Scored using deterministic engagement & niche rubric."
    )
    return result, "heuristic_fallback", warning


async def _persist_score(
    db: AsyncSession,
    campaign: models.Campaign,
    creator: models.Creator,
    evaluation: schemas.BrandFitLLMOutput,
) -> None:
    # Upsert CampaignCreator row linking evaluation to creator-campaign pair (UC-07 Post-Condition)
    cc_res = await db.execute(
        select(models.CampaignCreator).where(
            models.CampaignCreator.campaign_id == campaign.id,
            models.CampaignCreator.creator_id == creator.id,
        )
    )
    cc = cc_res.scalars().first()
    if cc is None:
        cc = models.CampaignCreator(
            campaign_id=campaign.id,
            creator_id=creator.id,
            crm_stage="Assigned",
            brand_fit_score=evaluation.brand_fit_score,
            authenticity_rating=evaluation.authenticity_rating,
            alignment_pros=evaluation.alignment_pros,
            risk_flags=evaluation.risk_flags,
        )
        db.add(cc)
    else:
        cc.brand_fit_score = evaluation.brand_fit_score
        cc.authenticity_rating = evaluation.authenticity_rating
        cc.alignment_pros = evaluation.alignment_pros
        cc.risk_flags = evaluation.risk_flags
        db.add(cc)

    # Also update indexed columns on Creator for fast Discovery Hub filtering/sorting (FR-05)
    creator.brand_fit_score = evaluation.brand_fit_score
    creator.authenticity_rating = evaluation.authenticity_rating
    db.add(creator)


@router.post("/brand-fit/score", response_model=schemas.BrandFitScoreOut)
async def score_creator_brand_fit(
    payload: schemas.BrandFitScoreRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Run AI Brand-Fit & Authenticity Scoring for a single creator against a campaign brief (FR-07 / UC-07)."""
    camp_res = await db.execute(select(models.Campaign).where(models.Campaign.id == payload.campaign_id))
    campaign = camp_res.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if (current_user.role or "").lower() != "admin" and campaign.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to score creators for this campaign")

    creator_res = await db.execute(select(models.Creator).where(models.Creator.id == payload.creator_id))
    creator = creator_res.scalars().first()
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")

    openai_key = await _resolve_openai_api_key(db)
    try:
        evaluation, mode, warning = await _evaluate_pair(campaign, creator, openai_key)
    except LLMInferenceError as exc:
        await record_audit_log(
            db,
            action="BRAND_FIT_SCORED",
            status="failure",
            user=current_user,
            resource=f"campaigns/{campaign.id}/creators/{creator.id}",
            details={"error": exc.message},
            request=request,
        )
        raise HTTPException(status_code=504 if exc.retryable else 502, detail=exc.message)

    await _persist_score(db, campaign, creator, evaluation)
    await db.commit()

    await record_audit_log(
        db,
        action="BRAND_FIT_SCORED",
        status="success",
        user=current_user,
        resource=f"campaigns/{campaign.id}/creators/{creator.id}",
        details={
            "score": evaluation.brand_fit_score,
            "authenticity": evaluation.authenticity_rating,
            "mode": mode,
        },
        request=request,
    )

    return schemas.BrandFitScoreOut(
        campaign_id=campaign.id,
        creator_id=creator.id,
        creator_name=creator.name,
        creator_handle=creator.handle,
        brand_fit_score=evaluation.brand_fit_score,
        authenticity_rating=evaluation.authenticity_rating,
        summary=evaluation.summary,
        alignment_pros=evaluation.alignment_pros,
        risk_flags=evaluation.risk_flags,
        evaluation_mode=mode,
        warning=warning,
    )


@router.post("/brand-fit/batch", response_model=schemas.BrandFitBatchResponse)
async def batch_score_brand_fit(
    payload: schemas.BrandFitBatchRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Run batch AI Brand-Fit scoring on up to 10 selected creators simultaneously (UC-07 Alternative Path)."""
    camp_res = await db.execute(select(models.Campaign).where(models.Campaign.id == payload.campaign_id))
    campaign = camp_res.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if (current_user.role or "").lower() != "admin" and campaign.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to score creators for this campaign")

    unique_ids = list(dict.fromkeys(payload.creator_ids))[:10]
    creators_res = await db.execute(select(models.Creator).where(models.Creator.id.in_(unique_ids)))
    creators = list(creators_res.scalars().all())
    if not creators:
        raise HTTPException(status_code=404, detail="No valid creators found for the provided IDs")

    openai_key = await _resolve_openai_api_key(db)
    sem = asyncio.Semaphore(5)

    async def _run_one(c: models.Creator):
        async with sem:
            try:
                evaluation, mode, warning = await _evaluate_pair(campaign, c, openai_key)
                return ("ok", c, evaluation, mode, warning)
            except LLMInferenceError as exc:
                return ("err", c, exc.message, None, None)

    outcomes = await asyncio.gather(*[_run_one(c) for c in creators])

    results: List[schemas.BrandFitScoreOut] = []
    errors: List[Dict[str, Any]] = []

    for status_tag, c, payload_or_err, mode, warning in outcomes:
        if status_tag == "ok":
            evaluation = payload_or_err
            await _persist_score(db, campaign, c, evaluation)
            results.append(
                schemas.BrandFitScoreOut(
                    campaign_id=campaign.id,
                    creator_id=c.id,
                    creator_name=c.name,
                    creator_handle=c.handle,
                    brand_fit_score=evaluation.brand_fit_score,
                    authenticity_rating=evaluation.authenticity_rating,
                    summary=evaluation.summary,
                    alignment_pros=evaluation.alignment_pros,
                    risk_flags=evaluation.risk_flags,
                    evaluation_mode=mode,
                    warning=warning,
                )
            )
        else:
            errors.append({"creator_id": c.id, "creator_name": c.name, "error": payload_or_err})

    if results:
        await db.commit()

    await record_audit_log(
        db,
        action="BRAND_FIT_BATCH_SCORED",
        status="success" if results else "failure",
        user=current_user,
        resource=f"campaigns/{campaign.id}",
        details={"scored_count": len(results), "failed_count": len(errors)},
        request=request,
    )

    return schemas.BrandFitBatchResponse(
        campaign_id=campaign.id,
        scored_count=len(results),
        failed_count=len(errors),
        results=results,
        errors=errors,
    )
