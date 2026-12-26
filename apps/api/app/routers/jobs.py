"""Asynchronous AI Background Jobs Router with Real-Time Progress Polling (NFR-01)."""

import asyncio
from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..ai.brand_fit import LLMInferenceError
from ..core import security as auth
from ..core.audit import record_audit_log
from ..db import models
from ..db.session import AsyncSessionLocal, get_db
from ..routers.intelligence import _evaluate_pair, _persist_score, _resolve_openai_api_key
from ..services.ai_jobs import job_manager

router = APIRouter(prefix="/jobs", tags=["Async AI Jobs"])


async def _run_batch_brand_fit_worker(
    job_id: str,
    user_id: int,
    user_email: str,
    campaign_id: int,
    creator_ids: List[int],
) -> None:
    """Background asyncio worker scoring up to 10 creators while streaming live progress (NFR-01)."""
    job_manager.start_job(job_id, current_item="Initializing AI Brand-Fit evaluation...")
    try:
        async with AsyncSessionLocal() as db:
            camp_res = await db.execute(select(models.Campaign).where(models.Campaign.id == campaign_id))
            campaign = camp_res.scalars().first()
            if not campaign:
                job_manager.fail_job(job_id, "Campaign not found.")
                return

            creators_res = await db.execute(
                select(models.Creator).where(models.Creator.id.in_(creator_ids))
            )
            creators = list(creators_res.scalars().all())
            if not creators:
                job_manager.fail_job(job_id, "No matching creators found.")
                return

            openai_key = await _resolve_openai_api_key(db)
            completed = 0
            failed = 0
            scored_summary: List[dict] = []

            for c in creators:
                job_manager.update_progress(
                    job_id,
                    completed=completed,
                    failed=failed,
                    current_item=f"Evaluating {c.name} ({c.handle or c.platform})...",
                )
                try:
                    evaluation, mode, _warning = await _evaluate_pair(campaign, c, openai_key)
                    await _persist_score(db, campaign, c, evaluation)
                    await db.commit()
                    completed += 1
                    scored_summary.append(
                        {
                            "creator_id": c.id,
                            "creator_name": c.name,
                            "score": evaluation.brand_fit_score,
                            "mode": mode,
                        }
                    )
                except LLMInferenceError:
                    failed += 1
                except Exception:
                    failed += 1

                job_manager.update_progress(
                    job_id,
                    completed=completed,
                    failed=failed,
                    current_item=f"Completed {completed + failed}/{len(creators)} creators",
                )

            await record_audit_log(
                db,
                action="BRAND_FIT_BATCH_SCORED",
                status="success" if completed > 0 else "failure",
                user=None,
                user_email=user_email,
                resource=f"campaigns/{campaign_id}",
                details={"job_id": job_id, "scored_count": completed, "failed_count": failed},
            )

            job_manager.complete_job(
                job_id,
                summary=(
                    f"Scored {completed} creator(s) for '{campaign.title}'"
                    + (f" ({failed} failed)" if failed else ".")
                ),
                results=scored_summary,
            )
    except Exception as exc:
        job_manager.fail_job(job_id, f"Background AI task error: {exc}")


@router.get("", response_model=List[schemas.AiJobOut])
async def list_my_ai_jobs(
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
):
    """List recent active and completed asynchronous AI jobs for the current user (NFR-01)."""
    jobs = job_manager.list_user_jobs(current_user.id, limit=10)
    return [schemas.AiJobOut(**j.to_dict()) for j in jobs]


@router.get("/{job_id}", response_model=schemas.AiJobOut)
async def get_ai_job_status(
    job_id: str,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
):
    """Poll real-time progress (0–100%) of an asynchronous AI task without blocking UI navigation (NFR-01)."""
    job = job_manager.get_job(job_id, current_user.id)
    if not job:
        raise HTTPException(status_code=404, detail="AI job not found")
    return schemas.AiJobOut(**job.to_dict())


@router.post("/brand-fit/batch", response_model=schemas.AiJobOut, status_code=status.HTTP_202_ACCEPTED)
async def start_async_brand_fit_batch(
    payload: schemas.BrandFitBatchRequest,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Launch non-blocking background batch AI Brand-Fit scoring (up to 10 creators) returning 202 Accepted (NFR-01)."""
    camp_res = await db.execute(select(models.Campaign).where(models.Campaign.id == payload.campaign_id))
    campaign = camp_res.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if (current_user.role or "").lower() != "admin" and campaign.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to score creators for this campaign")

    unique_ids = list(dict.fromkeys(payload.creator_ids))[:10]
    job = job_manager.create_job(
        user_id=current_user.id,
        job_type="brand_fit_batch",
        title=f"AI Brand-Fit Batch ({len(unique_ids)} creators)",
        total=len(unique_ids),
    )

    asyncio.create_task(
        _run_batch_brand_fit_worker(
            job_id=job.job_id,
            user_id=current_user.id,
            user_email=current_user.email,
            campaign_id=campaign.id,
            creator_ids=unique_ids,
        )
    )
    return schemas.AiJobOut(**job.to_dict())
