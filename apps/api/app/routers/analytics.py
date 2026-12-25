"""Executive Analytics, Funnel Reporting & CSV/PDF Export Router (FR-11 / UC-10 Alternative Path)."""

from datetime import datetime, timezone
from typing import Annotated, Dict, List, Optional, Tuple

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse, Response
from sqlalchemy import desc, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..core import security as auth
from ..core.audit import record_audit_log
from ..db import models
from ..db.session import get_db
from ..services.report_export import build_campaign_csv, build_executive_pdf

router = APIRouter(prefix="/analytics", tags=["Executive Analytics"])


async def _compute_executive_analytics(
    db: AsyncSession,
    current_user: models.User,
    campaign_id: Optional[int] = None,
) -> Tuple[schemas.ExecutiveAnalyticsOut, List[Dict], str]:
    # 1. Total indexed real creators + platform breakdown
    creators_res = await db.execute(
        select(models.Creator.platform, func.count(models.Creator.id))
        .where(models.Creator.source != "seed")
        .group_by(models.Creator.platform)
    )
    plat_counts: Dict[str, int] = {"YouTube": 0, "Instagram": 0, "TikTok": 0}
    total_creators_indexed = 0
    for plat, cnt in creators_res.all():
        c = int(cnt or 0)
        total_creators_indexed += c
        p_low = (plat or "").strip().lower()
        if p_low == "youtube":
            plat_counts["YouTube"] += c
        elif p_low == "instagram":
            plat_counts["Instagram"] += c
        elif p_low == "tiktok":
            plat_counts["TikTok"] += c

    platform_breakdown = [
        schemas.LabeledCountOut(
            name=name,
            value=val,
            percent=round((val / total_creators_indexed * 100.0), 1) if total_creators_indexed else 0.0,
        )
        for name, val in plat_counts.items()
    ]

    # 2. Authorized campaigns
    camp_stmt = select(models.Campaign).order_by(models.Campaign.created_at.desc())
    if (current_user.role or "").lower() != "admin":
        camp_stmt = camp_stmt.where(models.Campaign.user_id == current_user.id)
    if campaign_id is not None:
        camp_stmt = camp_stmt.where(models.Campaign.id == campaign_id)

    campaigns = list((await db.execute(camp_stmt)).scalars().all())
    if campaign_id is not None and not campaigns:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign_ids = [c.id for c in campaigns]
    campaign_map = {c.id: c for c in campaigns}
    campaign_label = campaigns[0].title if (campaign_id is not None and campaigns) else "All Campaigns"
    active_campaigns = sum(1 for c in campaigns if not c.is_archived)

    # 3. CRM pipeline counts per campaign
    stage_totals = {
        "Assigned": 0,
        "Contacted": 0,
        "Replied": 0,
        "Negotiating": 0,
        "Onboarded": 0,
        "Declined": 0,
    }
    per_camp: Dict[int, Dict] = {
        cid: {
            "assigned": 0,
            "contacted": 0,
            "replied": 0,
            "negotiating": 0,
            "onboarded": 0,
            "declined": 0,
            "total": 0,
            "fit_scores": [],
        }
        for cid in campaign_ids
    }

    if campaign_ids:
        cc_rows = (
            await db.execute(
                select(
                    models.CampaignCreator.campaign_id,
                    models.CampaignCreator.crm_stage,
                    models.CampaignCreator.brand_fit_score,
                ).where(models.CampaignCreator.campaign_id.in_(campaign_ids))
            )
        ).all()
        for cid, stage, fit in cc_rows:
            bucket = per_camp.get(cid)
            if not bucket:
                continue
            st = (stage or "Assigned").strip()
            if st in stage_totals:
                stage_totals[st] += 1
            key = st.lower()
            if key in bucket:
                bucket[key] += 1
            bucket["total"] += 1
            if fit is not None:
                bucket["fit_scores"].append(int(fit))

    # 4. Outreach emails sent count
    emails_sent = 0
    if campaign_ids:
        sent_res = await db.execute(
            select(func.count(models.OutreachEmail.id)).where(
                models.OutreachEmail.campaign_id.in_(campaign_ids),
                models.OutreachEmail.status.in_(["Sent", "Replied"]),
            )
        )
        emails_sent = int(sent_res.scalar() or 0)

    # 5. Sentiment & Intent breakdown + triage logs for export
    sent_counts = {"Positive": 0, "Neutral": 0, "Negative": 0}
    intent_counts = {
        "Interested": 0,
        "Rate Negotiation": 0,
        "Sample Request": 0,
        "Declined": 0,
        "Out-of-Office": 0,
    }
    triage_export_rows: List[Dict] = []

    if campaign_ids:
        triage_res = await db.execute(
            select(models.TriageReply, models.Creator.name)
            .join(models.Creator, models.Creator.id == models.TriageReply.creator_id)
            .where(models.TriageReply.campaign_id.in_(campaign_ids))
            .order_by(desc(models.TriageReply.created_at))
            .limit(200)
        )
        cc_stage_res = await db.execute(
            select(
                models.CampaignCreator.campaign_id,
                models.CampaignCreator.creator_id,
                models.CampaignCreator.crm_stage,
            ).where(models.CampaignCreator.campaign_id.in_(campaign_ids))
        )
        stage_lookup = {(cid, crid): st for cid, crid, st in cc_stage_res.all()}

        for r, creator_name in triage_res.all():
            if r.sentiment in sent_counts:
                sent_counts[r.sentiment] += 1
            if r.intent in intent_counts:
                intent_counts[r.intent] += 1
            triage_export_rows.append(
                {
                    "id": r.id,
                    "campaign_title": campaign_map[r.campaign_id].title if r.campaign_id in campaign_map else "",
                    "creator_name": creator_name,
                    "sender_email": r.sender_email,
                    "sentiment": r.sentiment,
                    "intent": r.intent,
                    "confidence": r.confidence,
                    "needs_manual_review": r.needs_manual_review,
                    "crm_stage": stage_lookup.get((r.campaign_id, r.creator_id), "Contacted"),
                    "created_at": r.created_at.isoformat() if r.created_at else "",
                }
            )

    total_replies = sum(sent_counts.values())
    sentiment_breakdown = [
        schemas.LabeledCountOut(
            name=name,
            value=val,
            percent=round((val / total_replies * 100.0), 1) if total_replies else 0.0,
        )
        for name, val in sent_counts.items()
    ]
    intent_breakdown = [
        schemas.LabeledCountOut(
            name=name,
            value=val,
            percent=round((val / total_replies * 100.0), 1) if total_replies else 0.0,
        )
        for name, val in intent_counts.items()
    ]

    # Cumulative funnel counts for Contacted -> Replied -> Negotiating -> Onboarded
    ever_contacted = (
        stage_totals["Contacted"]
        + stage_totals["Replied"]
        + stage_totals["Negotiating"]
        + stage_totals["Onboarded"]
        + stage_totals["Declined"]
    )
    ever_replied = (
        stage_totals["Replied"]
        + stage_totals["Negotiating"]
        + stage_totals["Onboarded"]
        + stage_totals["Declined"]
    )
    ever_negotiating = stage_totals["Negotiating"] + stage_totals["Onboarded"]
    onboarded = stage_totals["Onboarded"]
    total_pipeline = sum(stage_totals.values())

    funnel_base = max(total_pipeline, 1)
    funnel = [
        schemas.LabeledCountOut(name="Assigned", value=total_pipeline, percent=round(total_pipeline / funnel_base * 100, 1) if total_pipeline else 0.0),
        schemas.LabeledCountOut(name="Contacted", value=ever_contacted, percent=round(ever_contacted / funnel_base * 100, 1) if total_pipeline else 0.0),
        schemas.LabeledCountOut(name="Replied", value=ever_replied, percent=round(ever_replied / funnel_base * 100, 1) if total_pipeline else 0.0),
        schemas.LabeledCountOut(name="Negotiating", value=ever_negotiating, percent=round(ever_negotiating / funnel_base * 100, 1) if total_pipeline else 0.0),
        schemas.LabeledCountOut(name="Onboarded", value=onboarded, percent=round(onboarded / funnel_base * 100, 1) if total_pipeline else 0.0),
        schemas.LabeledCountOut(name="Declined", value=stage_totals["Declined"], percent=round(stage_totals["Declined"] / funnel_base * 100, 1) if total_pipeline else 0.0),
    ]

    reply_rate = round((ever_replied / ever_contacted * 100.0), 1) if ever_contacted else 0.0
    onboarding_rate = round((onboarded / ever_contacted * 100.0), 1) if ever_contacted else 0.0

    campaign_perf_rows = [
        schemas.CampaignAnalyticsRowOut(
            campaign_id=c.id,
            title=c.title,
            target_niche=c.target_niche,
            assigned=per_camp[c.id]["assigned"],
            contacted=per_camp[c.id]["contacted"],
            replied=per_camp[c.id]["replied"],
            negotiating=per_camp[c.id]["negotiating"],
            onboarded=per_camp[c.id]["onboarded"],
            declined=per_camp[c.id]["declined"],
            total_creators=per_camp[c.id]["total"],
            avg_brand_fit=(
                round(sum(per_camp[c.id]["fit_scores"]) / len(per_camp[c.id]["fit_scores"]), 1)
                if per_camp[c.id]["fit_scores"]
                else None
            ),
        )
        for c in campaigns
    ]

    out = schemas.ExecutiveAnalyticsOut(
        kpi=schemas.ExecutiveKpiOut(
            total_creators_indexed=total_creators_indexed,
            active_campaigns=active_campaigns,
            total_assigned=stage_totals["Assigned"],
            total_contacted=ever_contacted,
            total_replied=ever_replied,
            total_negotiating=ever_negotiating,
            total_onboarded=onboarded,
            total_declined=stage_totals["Declined"],
            emails_sent=emails_sent,
            reply_rate=reply_rate,
            onboarding_rate=onboarding_rate,
        ),
        funnel=funnel,
        sentiment_breakdown=sentiment_breakdown,
        intent_breakdown=intent_breakdown,
        platform_breakdown=platform_breakdown,
        campaign_performance=campaign_perf_rows,
        generated_at=datetime.now(timezone.utc),
    )
    return out, triage_export_rows, campaign_label


@router.get("/executive", response_model=schemas.ExecutiveAnalyticsOut)
async def get_executive_analytics(
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    campaign_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve live Executive Analytics, CRM Funnel metrics, Sentiment & Platform breakdown (FR-11)."""
    out, _, _ = await _compute_executive_analytics(db, current_user, campaign_id=campaign_id)
    return out


@router.get("/export/csv")
async def export_analytics_csv(
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    campaign_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Export filtered campaign performance and inbox triage logs to CSV (FR-11 / UC-10 Alternative Path)."""
    out, triage_rows, label = await _compute_executive_analytics(db, current_user, campaign_id=campaign_id)
    csv_text = build_campaign_csv(out.model_dump(), triage_rows)

    await record_audit_log(
        db,
        action="REPORT_EXPORTED",
        status="success",
        user=current_user,
        resource="analytics/export/csv",
        details={"format": "csv", "scope": label, "triage_rows": len(triage_rows)},
        request=request,
    )
    return PlainTextResponse(
        content=csv_text,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="creatorpulse_campaign_report.csv"'},
    )


@router.get("/export/pdf")
async def export_analytics_pdf(
    request: Request,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    campaign_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Export filtered campaign performance and inbox triage logs to PDF (FR-11 / UC-10 Alternative Path)."""
    out, triage_rows, label = await _compute_executive_analytics(db, current_user, campaign_id=campaign_id)
    pdf_bytes = build_executive_pdf(out.model_dump(), triage_rows, campaign_label=label)

    await record_audit_log(
        db,
        action="REPORT_EXPORTED",
        status="success",
        user=current_user,
        resource="analytics/export/pdf",
        details={"format": "pdf", "scope": label, "triage_rows": len(triage_rows)},
        request=request,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="creatorpulse_campaign_report.pdf"'},
    )
