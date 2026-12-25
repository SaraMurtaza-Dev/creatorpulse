"""Autonomous Reply Triage, Reply Simulator, Webhook & 6-Stage CRM Pipeline Router (FR-10 / UC-10)."""

import os
from typing import Annotated, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import desc, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..ai.brand_fit import LLMInferenceError
from ..ai.reply_triage import classify_creator_reply, compute_next_crm_stage
from ..core import security as auth
from ..core.audit import record_audit_log
from ..core.crypto import decrypt_secret
from ..db import models
from ..db.session import get_db
from ..services.email_sender import send_email

router = APIRouter(prefix="/triage", tags=["Reply Triage & CRM"])


async def _resolve_openai_key(db: AsyncSession) -> Optional[str]:
    res = await db.execute(select(models.WorkspaceSetting).limit(1))
    ws = res.scalars().first()
    if ws and ws.openai_api_key_enc:
        plain = decrypt_secret(ws.openai_api_key_enc)
        if plain:
            return plain
    return (os.getenv("OPENAI_API_KEY") or "").strip() or None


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


def _serialize_reply(
    r: models.TriageReply,
    creator: models.Creator,
    campaign_title: Optional[str],
    crm_stage: str,
) -> schemas.TriageReplyOut:
    return schemas.TriageReplyOut(
        id=r.id,
        campaign_id=r.campaign_id,
        campaign_title=campaign_title,
        creator_id=r.creator_id,
        creator_name=creator.name,
        creator_handle=creator.handle,
        sender_email=r.sender_email,
        subject=r.subject,
        body=r.body,
        source=r.source,
        sentiment=r.sentiment,
        intent=r.intent,
        confidence=round(float(r.confidence), 2),
        needs_manual_review=bool(r.needs_manual_review),
        suggested_reply=r.suggested_reply,
        classification_mode=r.classification_mode,
        manager_response_sent=bool(r.manager_response_sent),
        crm_stage=crm_stage,
        created_at=r.created_at,
    )


async def _process_incoming_reply(
    db: AsyncSession,
    campaign: models.Campaign,
    creator: models.Creator,
    sender_email: str,
    subject: Optional[str],
    body: str,
    source: str,
    actor_user: Optional[models.User],
    request: Request,
) -> schemas.TriageReplyOut:
    api_key = await _resolve_openai_key(db)
    camp_dict = {
        "title": campaign.title,
        "deliverables": campaign.deliverables,
        "compensation_terms": campaign.compensation_terms,
    }
    creator_dict = {"name": creator.name, "handle": creator.handle}

    try:
        classified, needs_review, mode = await classify_creator_reply(
            camp_dict, creator_dict, body, api_key=api_key
        )
    except LLMInferenceError as exc:
        raise HTTPException(status_code=504 if exc.retryable else 502, detail=exc.message)

    # Fetch or create CampaignCreator pipeline row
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

    prev_stage = cc.crm_stage
    next_stage = compute_next_crm_stage(prev_stage, classified.intent, needs_review)
    cc.crm_stage = next_stage
    db.add(cc)

    # If a genuine (non-OOO) reply arrived, mark Step 1 'Replied' & pause remaining Scheduled follow-ups
    if classified.intent != "Out-of-Office":
        emails_res = await db.execute(
            select(models.OutreachEmail).where(
                models.OutreachEmail.campaign_id == campaign.id,
                models.OutreachEmail.creator_id == creator.id,
            )
        )
        for email_row in emails_res.scalars().all():
            if email_row.step_number == 1 and email_row.status == "Sent":
                email_row.status = "Replied"
                db.add(email_row)
            elif email_row.status == "Scheduled":
                email_row.status = "Paused"
                db.add(email_row)

    reply_row = models.TriageReply(
        campaign_id=campaign.id,
        creator_id=creator.id,
        user_id=actor_user.id if actor_user else campaign.user_id,
        sender_email=sender_email,
        subject=subject or f"Re: {campaign.title}",
        body=body.strip(),
        source=source,
        sentiment=classified.sentiment,
        intent=classified.intent,
        confidence=classified.confidence,
        needs_manual_review=needs_review,
        suggested_reply=classified.suggested_reply,
        classification_mode=mode,
    )
    db.add(reply_row)
    await db.commit()
    await db.refresh(reply_row)

    await record_audit_log(
        db,
        action="REPLY_TRIAGED",
        status="success",
        user=actor_user,
        user_email=actor_user.email if actor_user else sender_email,
        resource=f"triage_replies/{reply_row.id}",
        details={
            "source": source,
            "sentiment": classified.sentiment,
            "intent": classified.intent,
            "confidence": classified.confidence,
            "needs_manual_review": needs_review,
            "crm_stage_transition": f"{prev_stage} -> {next_stage}",
        },
        request=request,
    )

    return _serialize_reply(reply_row, creator, campaign.title, next_stage)


@router.get("/replies", response_model=List[schemas.TriageReplyOut])
async def list_triage_replies(
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    campaign_id: Optional[int] = Query(None),
    intent: Optional[str] = Query(None),
    sentiment: Optional[str] = Query(None),
    needs_review: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """List NLP-triaged creator replies with current CRM pipeline stage (FR-10 / UC-10)."""
    stmt = (
        select(models.TriageReply, models.Creator, models.Campaign.title)
        .join(models.Creator, models.Creator.id == models.TriageReply.creator_id)
        .join(models.Campaign, models.Campaign.id == models.TriageReply.campaign_id)
        .order_by(desc(models.TriageReply.created_at))
    )
    if (current_user.role or "").lower() != "admin":
        stmt = stmt.where(models.Campaign.user_id == current_user.id)
    if campaign_id is not None:
        stmt = stmt.where(models.TriageReply.campaign_id == campaign_id)
    if intent and intent.strip():
        stmt = stmt.where(models.TriageReply.intent == intent.strip())
    if sentiment and sentiment.strip():
        stmt = stmt.where(models.TriageReply.sentiment == sentiment.strip())
    if needs_review is not None:
        stmt = stmt.where(models.TriageReply.needs_manual_review == needs_review)

    rows = (await db.execute(stmt.limit(150))).all()
    if not rows:
        return []

    # Load CRM stages for all (campaign_id, creator_id) pairs
    camp_ids = list({r.campaign_id for r, _, _ in rows})
    cc_res = await db.execute(
        select(
            models.CampaignCreator.campaign_id,
            models.CampaignCreator.creator_id,
            models.CampaignCreator.crm_stage,
        ).where(models.CampaignCreator.campaign_id.in_(camp_ids))
    )
    stage_map: Dict[tuple, str] = {(cid, crid): st for cid, crid, st in cc_res.all()}

    return [
        _serialize_reply(
            r,
            creator,
            camp_title,
            stage_map.get((r.campaign_id, r.creator_id), "Contacted"),
        )
        for r, creator, camp_title in rows
    ]


@router.post("/simulate", response_model=schemas.TriageReplyOut)
async def simulate_creator_reply(
    payload: schemas.SimulateReplyRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Interactive Reply Simulator console for deterministic offline testing & CS619 demos (FR-10 / UC-10)."""
    campaign = await _get_authorized_campaign(db, payload.campaign_id, current_user)
    creator_res = await db.execute(select(models.Creator).where(models.Creator.id == payload.creator_id))
    creator = creator_res.scalars().first()
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")

    sender_email = creator.email or f"{(creator.handle or 'creator').lstrip('@')}@simulated.creatorpulse.ai"
    return await _process_incoming_reply(
        db=db,
        campaign=campaign,
        creator=creator,
        sender_email=sender_email,
        subject=payload.subject,
        body=payload.body,
        source="simulator",
        actor_user=current_user,
        request=request,
    )


@router.post("/webhook", response_model=schemas.TriageReplyOut)
async def ingest_webhook_reply(
    payload: schemas.WebhookReplyRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Ingest incoming creator email reply via webhook and run autonomous NLP triage (FR-10 / UC-10)."""
    norm_email = payload.sender_email.strip().lower()
    creator_res = await db.execute(
        select(models.Creator).where(func.lower(models.Creator.email) == norm_email)
    )
    creator = creator_res.scalars().first()
    if not creator:
        raise HTTPException(status_code=404, detail=f"No creator matched sender email '{norm_email}'.")

    campaign = None
    if payload.campaign_id is not None:
        c_res = await db.execute(select(models.Campaign).where(models.Campaign.id == payload.campaign_id))
        campaign = c_res.scalars().first()
    else:
        cc_res = await db.execute(
            select(models.Campaign)
            .join(models.CampaignCreator, models.CampaignCreator.campaign_id == models.Campaign.id)
            .where(models.CampaignCreator.creator_id == creator.id)
            .order_by(desc(models.CampaignCreator.updated_at))
            .limit(1)
        )
        campaign = cc_res.scalars().first()

    if not campaign:
        raise HTTPException(status_code=404, detail="No active campaign found for this creator.")

    return await _process_incoming_reply(
        db=db,
        campaign=campaign,
        creator=creator,
        sender_email=norm_email,
        subject=payload.subject,
        body=payload.body,
        source="webhook",
        actor_user=None,
        request=request,
    )


@router.patch("/crm-stage")
async def confirm_crm_pipeline_stage(
    payload: schemas.ConfirmCrmStageRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Allow Campaign Manager to confirm final Onboarded / Declined outcome or update CRM stage (FR-10 / UC-10)."""
    await _get_authorized_campaign(db, payload.campaign_id, current_user)

    cc_res = await db.execute(
        select(models.CampaignCreator).where(
            models.CampaignCreator.campaign_id == payload.campaign_id,
            models.CampaignCreator.creator_id == payload.creator_id,
        )
    )
    cc = cc_res.scalars().first()
    if not cc:
        raise HTTPException(status_code=404, detail="Creator is not assigned to this campaign.")

    prev_stage = cc.crm_stage
    cc.crm_stage = payload.crm_stage
    db.add(cc)

    if payload.reply_id is not None:
        r_res = await db.execute(select(models.TriageReply).where(models.TriageReply.id == payload.reply_id))
        reply_row = r_res.scalars().first()
        if reply_row:
            reply_row.needs_manual_review = False
            db.add(reply_row)

    await db.commit()

    await record_audit_log(
        db,
        action="CRM_STAGE_CONFIRMED",
        status="success",
        user=current_user,
        resource=f"campaigns/{payload.campaign_id}/creators/{payload.creator_id}",
        details={"from": prev_stage, "to": payload.crm_stage},
        request=request,
    )
    return {
        "campaign_id": payload.campaign_id,
        "creator_id": payload.creator_id,
        "previous_stage": prev_stage,
        "crm_stage": payload.crm_stage,
        "message": f"Updated CRM pipeline stage to '{payload.crm_stage}'.",
    }


@router.post("/replies/{reply_id}/send-response")
async def send_smart_reply_response(
    reply_id: int,
    payload: schemas.SendSmartReplyRequest,
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db),
):
    """Send the manager-approved Smart Reply draft back to the creator (Sandbox or Live SMTP)."""
    r_res = await db.execute(select(models.TriageReply).where(models.TriageReply.id == reply_id))
    reply_row = r_res.scalars().first()
    if not reply_row:
        raise HTTPException(status_code=404, detail="Reply thread not found")
    await _get_authorized_campaign(db, reply_row.campaign_id, current_user)

    ws_res = await db.execute(select(models.WorkspaceSetting).limit(1))
    ws = ws_res.scalars().first()
    sandbox_mode = True if ws is None else bool(ws.sandbox_mode)
    subject = payload.subject or f"Re: {reply_row.subject or 'Partnership Opportunity'}"

    if not sandbox_mode:
        try:
            await send_email(reply_row.sender_email, subject, payload.body)
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"SMTP send failed: {exc}")

    reply_row.suggested_reply = payload.body
    reply_row.manager_response_sent = True
    reply_row.needs_manual_review = False
    db.add(reply_row)
    await db.commit()

    await record_audit_log(
        db,
        action="SMART_REPLY_SENT",
        status="success",
        user=current_user,
        resource=f"triage_replies/{reply_row.id}",
        details={"recipient": reply_row.sender_email, "mode": "sandbox" if sandbox_mode else "smtp"},
        request=request,
    )
    return {
        "reply_id": reply_row.id,
        "delivery_mode": "sandbox" if sandbox_mode else "smtp",
        "message": f"Sent reply to {reply_row.sender_email} ({'Sandbox Mode' if sandbox_mode else 'Live SMTP'}).",
    }
