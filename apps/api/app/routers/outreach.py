"""AI Outreach Sequence Generation & Staging Editor Router (FR-08 / UC-08, NFR-08)."""

import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from typing import Annotated, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..ai.brand_fit import LLMInferenceError
from ..ai.copywriter import (
    STEP_METADATA,
    ensure_unsubscribe_footer,
    generate_3step_sequence,
    regenerate_single_step,
)
from ..core import security as auth
from ..core.audit import record_audit_log
from ..core.crypto import decrypt_secret
from ..db import models
from ..db.session import get_db
from ..services.email_sender import send_email

EMAIL_VALID_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

router = APIRouter(prefix="/outreach", tags=["Outreach Sequences"])


def _build_unsubscribe_url(token: str) -> str:
    base = (os.getenv("PUBLIC_APP_URL") or "http://localhost:3000").rstrip("/")
    return f"{base}/unsubscribe?token={token}"


async def _resolve_openai_key(db: AsyncSession) -> Optional[str]:
    res = await db.execute(select(models.WorkspaceSetting).limit(1))
    ws = res.scalars().first()
    if ws and ws.openai_api_key_enc:
        plain = decrypt_secret(ws.openai_api_key_enc)
        if plain:
            return plain
    return (os.getenv("OPENAI_API_KEY") or "").strip() or None


def _campaign_dict(c: models.Campaign) -> Dict:
    return {
        "id": c.id,
        "title": c.title,
        "product_description": c.product_description,
        "target_niche": c.target_niche,
        "audience_geography": c.audience_geography,
        "deliverables": c.deliverables,
        "compensation_terms": c.compensation_terms,
        "outreach_tone": c.outreach_tone,
    }


def _creator_dict(c: models.Creator) -> Dict:
    return {
        "id": c.id,
        "name": c.name,
        "handle": c.handle,
        "platform": c.platform,
        "niche": c.niche or c.role,
        "bio": c.bio or c.notes,
        "email": c.email,
        "recent_videos": c.recent_videos if isinstance(c.recent_videos, list) else [],
    }


def _serialize_email(e: models.OutreachEmail) -> schemas.OutreachEmailOut:
    return schemas.OutreachEmailOut(
        id=e.id,
        campaign_id=e.campaign_id,
        creator_id=e.creator_id,
        step_number=e.step_number,
        step_label=e.step_label,
        delay_days=e.delay_days,
        tone=e.tone,
        subject=e.subject,
        body=e.body,
        status=e.status,
        personalization_source=e.personalization_source,
        unsubscribe_token=e.unsubscribe_token,
        delivery_mode=e.delivery_mode or "pending",
        scheduled_at=e.scheduled_at,
        sent_at=e.sent_at,
        error_message=e.error_message,
        updated_at=e.updated_at,
    )


async def _get_authorized_campaign(
    db: AsyncSession, campaign_id: int, user: models.User
) -> models.Campaign:
    res = await db.execute(select(models.Campaign).where(models.Campaign.id == campaign_id))
    campaign = res.scalars().first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if (user.role or "").lower() != "admin" and campaign.user_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this campaign")
    return campaign


@router.get("/sequences", response_model=List[schemas.CreatorOutreachSequenceOut])
async def list_campaign_outreach_sequences(
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    campaign_id: int = Query(..., description="Active campaign ID"),
    db: AsyncSession = Depends(get_db),
):
    """List all assigned creators for a campaign alongside their 3-step staged email drafts (FR-08 / FR-09)."""
    campaign = await _get_authorized_campaign(db, campaign_id, current_user)

    assignments_res = await db.execute(
        select(models.CampaignCreator, models.Creator)
        .join(models.Creator, models.Creator.id == models.CampaignCreator.creator_id)
        .where(models.CampaignCreator.campaign_id == campaign_id)
        .order_by(models.CampaignCreator.assigned_at.desc())
    )
    pairs = assignments_res.all()

    emails_res = await db.execute(
        select(models.OutreachEmail)
        .where(models.OutreachEmail.campaign_id == campaign_id)
        .order_by(models.OutreachEmail.step_number.asc())
    )
    emails_by_creator: Dict[int, List[models.OutreachEmail]] = {}
    for e in emails_res.scalars().all():
        emails_by_creator.setdefault(e.creator_id, []).append(e)

    results: List[schemas.CreatorOutreachSequenceOut] = []
    for cc, creator in pairs:
        steps = emails_by_creator.get(creator.id, [])
        results.append(
            schemas.CreatorOutreachSequenceOut(
                campaign_id=campaign.id,
                campaign_title=campaign.title,
                creator_id=creator.id,
                creator_name=creator.name,
                creator_handle=creator.handle,
                creator_email=creator.email,
                missing_email=not bool((creator.email or "").strip()),
                unsubscribed=bool(getattr(creator, "unsubscribed", False)),
                crm_stage=cc.crm_stage,
                brand_fit_score=cc.brand_fit_score if cc.brand_fit_score is not None else creator.brand_fit_score,
                personalization_source=steps[0].personalization_source if steps else None,
                steps=[_serialize_email(s) for s in steps],
            )
        )
    return results


@router.post("/sequences/generate", response_model=schemas.CreatorOutreachSequenceOut)
async def generate_creator_outreach_sequence(
    payload: schemas.OutreachGenerateRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Generate and stage a 3-step personalized cold email sequence in 'Pending Approval' state (FR-08 / UC-08)."""
    campaign = await _get_authorized_campaign(db, payload.campaign_id, current_user)

    creator_res = await db.execute(select(models.Creator).where(models.Creator.id == payload.creator_id))
    creator = creator_res.scalars().first()
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")

    # Ensure creator is linked to campaign (CRM stage: Assigned)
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
            brand_fit_score=creator.brand_fit_score,
        )
        db.add(cc)

    tone = payload.tone or campaign.outreach_tone or "Professional"
    api_key = await _resolve_openai_key(db)

    # Check existing steps so we preserve tokens if regenerating
    existing_res = await db.execute(
        select(models.OutreachEmail).where(
            models.OutreachEmail.campaign_id == campaign.id,
            models.OutreachEmail.creator_id == creator.id,
        )
    )
    existing_map = {e.step_number: e for e in existing_res.scalars().all()}

    shared_token_prefix = secrets.token_urlsafe(12)
    preview_unsub_url = _build_unsubscribe_url(f"{shared_token_prefix}-1")

    try:
        seq_out, source, mode, warning = await generate_3step_sequence(
            campaign=_campaign_dict(campaign),
            creator=_creator_dict(creator),
            tone=tone,
            unsubscribe_url=preview_unsub_url,
            api_key=api_key,
        )
    except LLMInferenceError as exc:
        raise HTTPException(status_code=504 if exc.retryable else 502, detail=exc.message)

    saved_emails: List[models.OutreachEmail] = []
    for gen_step in seq_out.steps:
        step_label, delay_days = STEP_METADATA[gen_step.step_number]
        existing = existing_map.get(gen_step.step_number)
        token = existing.unsubscribe_token if existing else f"{shared_token_prefix}-{gen_step.step_number}"
        step_unsub_url = _build_unsubscribe_url(token)
        # Ensure each step embeds its exact unique token URL
        body_with_token = gen_step.body.replace(preview_unsub_url, step_unsub_url)
        body_with_token = ensure_unsubscribe_footer(body_with_token, step_unsub_url)

        if existing:
            existing.subject = gen_step.subject
            existing.body = body_with_token
            existing.tone = tone
            existing.status = "Pending Approval"
            existing.personalization_source = source
            db.add(existing)
            saved_emails.append(existing)
        else:
            row = models.OutreachEmail(
                campaign_id=campaign.id,
                creator_id=creator.id,
                user_id=current_user.id,
                step_number=gen_step.step_number,
                step_label=step_label,
                delay_days=delay_days,
                tone=tone,
                subject=gen_step.subject,
                body=body_with_token,
                status="Pending Approval",
                personalization_source=source,
                unsubscribe_token=token,
                delivery_mode="pending",
            )
            db.add(row)
            saved_emails.append(row)

    await db.commit()
    for row in saved_emails:
        await db.refresh(row)

    await record_audit_log(
        db,
        action="OUTREACH_SEQUENCE_GENERATED",
        status="success",
        user=current_user,
        resource=f"campaigns/{campaign.id}/creators/{creator.id}",
        details={"tone": tone, "personalization_source": source, "mode": mode},
        request=request,
    )

    return schemas.CreatorOutreachSequenceOut(
        campaign_id=campaign.id,
        campaign_title=campaign.title,
        creator_id=creator.id,
        creator_name=creator.name,
        creator_handle=creator.handle,
        creator_email=creator.email,
        missing_email=not bool((creator.email or "").strip()),
        unsubscribed=bool(getattr(creator, "unsubscribed", False)),
        crm_stage=cc.crm_stage,
        brand_fit_score=cc.brand_fit_score,
        personalization_source=source,
        generation_mode=mode,
        warning=warning,
        steps=[_serialize_email(e) for e in sorted(saved_emails, key=lambda x: x.step_number)],
    )


@router.post("/sequences/regenerate-step", response_model=schemas.OutreachEmailOut)
async def regenerate_outreach_step(
    payload: schemas.OutreachRegenerateStepRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Regenerate a single step (1, 2, or 3) with a different tone (UC-08 Alternative Path)."""
    campaign = await _get_authorized_campaign(db, payload.campaign_id, current_user)

    creator_res = await db.execute(select(models.Creator).where(models.Creator.id == payload.creator_id))
    creator = creator_res.scalars().first()
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")

    step_res = await db.execute(
        select(models.OutreachEmail).where(
            models.OutreachEmail.campaign_id == campaign.id,
            models.OutreachEmail.creator_id == creator.id,
            models.OutreachEmail.step_number == payload.step_number,
        )
    )
    existing = step_res.scalars().first()
    token = existing.unsubscribe_token if existing else f"{secrets.token_urlsafe(12)}-{payload.step_number}"
    unsub_url = _build_unsubscribe_url(token)
    api_key = await _resolve_openai_key(db)

    try:
        gen_step, source, mode, _warning = await regenerate_single_step(
            campaign=_campaign_dict(campaign),
            creator=_creator_dict(creator),
            step_number=payload.step_number,
            tone=payload.tone,
            unsubscribe_url=unsub_url,
            api_key=api_key,
        )
    except LLMInferenceError as exc:
        raise HTTPException(status_code=504 if exc.retryable else 502, detail=exc.message)

    step_label, delay_days = STEP_METADATA[payload.step_number]
    if existing:
        existing.subject = gen_step.subject
        existing.body = gen_step.body
        existing.tone = payload.tone
        existing.status = "Pending Approval"
        existing.personalization_source = source
        db.add(existing)
        target = existing
    else:
        target = models.OutreachEmail(
            campaign_id=campaign.id,
            creator_id=creator.id,
            user_id=current_user.id,
            step_number=payload.step_number,
            step_label=step_label,
            delay_days=delay_days,
            tone=payload.tone,
            subject=gen_step.subject,
            body=gen_step.body,
            status="Pending Approval",
            personalization_source=source,
            unsubscribe_token=token,
            delivery_mode="pending",
        )
        db.add(target)

    await db.commit()
    await db.refresh(target)

    await record_audit_log(
        db,
        action="OUTREACH_STEP_REGENERATED",
        status="success",
        user=current_user,
        resource=f"outreach_emails/{target.id}",
        details={"step_number": payload.step_number, "tone": payload.tone, "mode": mode},
        request=request,
    )
    return _serialize_email(target)


@router.put("/emails/{email_id}", response_model=schemas.OutreachEmailOut)
async def update_outreach_email_draft(
    email_id: int,
    payload: schemas.OutreachEmailUpdateRequest,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Save manual edits to a staged email draft while preserving the 1-click unsubscribe footer (FR-08 / FR-09)."""
    res = await db.execute(select(models.OutreachEmail).where(models.OutreachEmail.id == email_id))
    email_row = res.scalars().first()
    if not email_row:
        raise HTTPException(status_code=404, detail="Outreach email draft not found")
    await _get_authorized_campaign(db, email_row.campaign_id, current_user)

    unsub_url = _build_unsubscribe_url(email_row.unsubscribe_token)
    email_row.subject = payload.subject.strip()
    email_row.body = ensure_unsubscribe_footer(payload.body, unsub_url)
    db.add(email_row)
    await db.commit()
    await db.refresh(email_row)
    return _serialize_email(email_row)


# --- FR-09 / UC-09: HITL Approve & Launch Dispatch, Pause/Resume & 1-Click Unsubscribe ---
@router.post("/sequences/launch", response_model=schemas.OutreachLaunchResponse)
async def launch_outreach_sequence(
    payload: schemas.OutreachLaunchRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """
    Approve & dispatch Step 1 via live SMTP or Sandbox Test Mode, schedule Steps 2 & 3,
    advance CRM stage from Assigned -> Contacted, and record EMAIL_DISPATCHED audit log (FR-09 / UC-09 / NFR-07 / NFR-08).
    """
    campaign = await _get_authorized_campaign(db, payload.campaign_id, current_user)

    creator_res = await db.execute(select(models.Creator).where(models.Creator.id == payload.creator_id))
    creator = creator_res.scalars().first()
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")

    if getattr(creator, "unsubscribed", False):
        raise HTTPException(
            status_code=400,
            detail="Creator has opted out via 1-click unsubscribe and is excluded from outreach (NFR-08).",
        )

    recipient_email = (creator.email or "").strip()
    if not recipient_email or not EMAIL_VALID_RE.match(recipient_email):
        raise HTTPException(
            status_code=400,
            detail="Creator is missing a valid recipient email address and has been flagged/excluded from dispatch (FR-09).",
        )

    steps_res = await db.execute(
        select(models.OutreachEmail)
        .where(
            models.OutreachEmail.campaign_id == campaign.id,
            models.OutreachEmail.creator_id == creator.id,
        )
        .order_by(models.OutreachEmail.step_number.asc())
    )
    steps = list(steps_res.scalars().all())
    if not steps:
        raise HTTPException(status_code=400, detail="Generate a 3-step sequence before launching outreach.")

    step1 = next((s for s in steps if s.step_number == 1), steps[0])
    if step1.status == "Sent":
        raise HTTPException(status_code=400, detail="Step 1 has already been dispatched for this creator.")

    # Resolve Sandbox Mode & optional WorkspaceSetting SMTP config (FR-02)
    ws_res = await db.execute(select(models.WorkspaceSetting).limit(1))
    ws = ws_res.scalars().first()
    sandbox_mode = True if ws is None else bool(ws.sandbox_mode)

    now = datetime.now(timezone.utc)
    delivery_mode = "sandbox" if sandbox_mode else "smtp"
    unsub_url = _build_unsubscribe_url(step1.unsubscribe_token)
    step1.body = ensure_unsubscribe_footer(step1.body, unsub_url)

    if not sandbox_mode:
        smtp_override = None
        if ws and ws.smtp_host and ws.smtp_user:
            smtp_override = {
                "host": ws.smtp_host,
                "port": ws.smtp_port or 587,
                "user": ws.smtp_user,
                "password": decrypt_secret(ws.smtp_password_enc) if ws.smtp_password_enc else os.getenv("SMTP_PASSWORD"),
                "from_email": ws.sender_email or ws.smtp_user,
                "sender_name": ws.sender_name or "CreatorPulse AI",
            }
        try:
            msg_id = await send_email(
                to_email=recipient_email,
                subject=step1.subject,
                body=step1.body,
                from_email=ws.sender_email if ws else None,
                sender_name=(ws.sender_name if ws else "CreatorPulse AI"),
                unsubscribe_url=unsub_url,
                smtp_override=smtp_override,
            )
            if msg_id is None:
                raise RuntimeError("Live SMTP is not configured in Admin Settings or .env.")
        except Exception as exc:
            step1.status = "Delivery Failed"
            step1.delivery_mode = "smtp"
            step1.error_message = str(exc)
            db.add(step1)
            await db.commit()
            await record_audit_log(
                db,
                action="EMAIL_DISPATCH_FAILED",
                status="failure",
                user=current_user,
                resource=f"outreach_emails/{step1.id}",
                details={"recipient": recipient_email, "error": str(exc)},
                request=request,
            )
            raise HTTPException(
                status_code=502,
                detail=f"Delivery Failed: {exc}. Marked thread as 'Delivery Failed'.",
            )

    # Mark Step 1 Sent and schedule Follow-Ups (Steps 2 & 3)
    step1.status = "Sent"
    step1.delivery_mode = delivery_mode
    step1.sent_at = now
    step1.error_message = None
    db.add(step1)

    scheduled_count = 0
    for s in steps:
        if s.step_number > 1 and s.status in ("Pending Approval", "Paused", "Delivery Failed"):
            s.status = "Scheduled"
            s.delivery_mode = delivery_mode
            s.scheduled_at = now + timedelta(days=s.delay_days or (3 if s.step_number == 2 else 7))
            db.add(s)
            scheduled_count += 1

    # Advance CRM pipeline stage from Assigned -> Contacted (FR-09 / UC-09 Post-Condition)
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
            crm_stage="Contacted",
            brand_fit_score=creator.brand_fit_score,
        )
    elif cc.crm_stage == "Assigned":
        cc.crm_stage = "Contacted"
    db.add(cc)

    await db.commit()
    for s in steps:
        await db.refresh(s)

    await record_audit_log(
        db,
        action="EMAIL_DISPATCHED",
        status="success",
        user=current_user,
        resource=f"campaigns/{campaign.id}/creators/{creator.id}",
        details={
            "recipient": recipient_email,
            "delivery_mode": delivery_mode,
            "scheduled_followups": scheduled_count,
            "crm_stage": cc.crm_stage,
        },
        request=request,
    )

    return schemas.OutreachLaunchResponse(
        campaign_id=campaign.id,
        creator_id=creator.id,
        delivery_mode=delivery_mode,
        step1_status=step1.status,
        scheduled_followups=scheduled_count,
        crm_stage=cc.crm_stage,
        message=(
            f"Dispatched Step 1 to {recipient_email} via "
            f"{'Sandbox Test Mode' if delivery_mode == 'sandbox' else 'Live SMTP'}, "
            f"scheduled {scheduled_count} follow-up(s), and updated CRM stage to {cc.crm_stage}."
        ),
        steps=[_serialize_email(s) for s in steps],
    )


@router.post("/sequences/pause", response_model=List[schemas.OutreachEmailOut])
async def pause_or_resume_sequence(
    payload: schemas.OutreachPauseRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Pause or resume scheduled follow-up emails for a creator (UC-09 Alternative Path)."""
    await _get_authorized_campaign(db, payload.campaign_id, current_user)

    steps_res = await db.execute(
        select(models.OutreachEmail)
        .where(
            models.OutreachEmail.campaign_id == payload.campaign_id,
            models.OutreachEmail.creator_id == payload.creator_id,
        )
        .order_by(models.OutreachEmail.step_number.asc())
    )
    steps = list(steps_res.scalars().all())
    if not steps:
        raise HTTPException(status_code=404, detail="No outreach sequence found for this creator.")

    changed = 0
    for s in steps:
        if payload.pause and s.status in ("Scheduled", "Pending Approval"):
            s.status = "Paused"
            db.add(s)
            changed += 1
        elif not payload.pause and s.status == "Paused":
            s.status = "Scheduled" if s.scheduled_at else "Pending Approval"
            db.add(s)
            changed += 1

    await db.commit()
    for s in steps:
        await db.refresh(s)

    await record_audit_log(
        db,
        action="OUTREACH_SEQUENCE_PAUSED" if payload.pause else "OUTREACH_SEQUENCE_RESUMED",
        status="success",
        user=current_user,
        resource=f"campaigns/{payload.campaign_id}/creators/{payload.creator_id}",
        details={"affected_steps": changed},
        request=request,
    )
    return [_serialize_email(s) for s in steps]


@router.post("/unsubscribe", response_model=schemas.UnsubscribeResponse)
async def one_click_unsubscribe(
    payload: schemas.UnsubscribeRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Public 1-click opt-out/unsubscribe handler (NFR-08). No authentication required."""
    email_res = await db.execute(
        select(models.OutreachEmail).where(models.OutreachEmail.unsubscribe_token == payload.token.strip())
    )
    email_row = email_res.scalars().first()
    if not email_row:
        raise HTTPException(status_code=404, detail="Invalid or expired unsubscribe token.")

    creator_res = await db.execute(select(models.Creator).where(models.Creator.id == email_row.creator_id))
    creator = creator_res.scalars().first()
    creator_name = creator.name if creator else None
    if creator:
        creator.unsubscribed = True
        db.add(creator)

    # Pause all remaining unsent outreach emails for this creator across all campaigns
    pending_res = await db.execute(
        select(models.OutreachEmail).where(
            models.OutreachEmail.creator_id == email_row.creator_id,
            models.OutreachEmail.status.in_(["Pending Approval", "Scheduled"]),
        )
    )
    pending_emails = list(pending_res.scalars().all())
    for e in pending_emails:
        e.status = "Paused"
        db.add(e)

    await db.commit()

    await record_audit_log(
        db,
        action="CREATOR_UNSUBSCRIBED",
        status="success",
        user=None,
        user_email=creator.email if creator else None,
        resource=f"creators/{email_row.creator_id}",
        details={"paused_emails": len(pending_emails)},
        request=request,
    )

    return schemas.UnsubscribeResponse(
        unsubscribed=True,
        creator_name=creator_name,
        paused_emails=len(pending_emails),
        message="You have been unsubscribed from future CreatorPulse AI partnership outreach emails.",
    )
