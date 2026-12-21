"""System Administrator routes: API Connectors (FR-02/UC-02) and Immutable Audit Logs (NFR-07)."""

import os
import smtplib
from datetime import datetime, timezone
from typing import Annotated, List, Optional

import httpx
from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..core import security as auth
from ..core.audit import record_audit_log
from ..core.crypto import decrypt_secret, encrypt_secret, mask_secret
from ..db import models
from ..db.session import get_db

router = APIRouter(prefix="/admin", tags=["System Administration"])


async def _get_or_create_settings(db: AsyncSession) -> models.WorkspaceSetting:
    result = await db.execute(select(models.WorkspaceSetting).limit(1))
    settings = result.scalars().first()
    if settings is None:
        settings = models.WorkspaceSetting(
            sandbox_mode=True,
            youtube_status="Active" if os.getenv("YOUTUBE_API_KEY") else "Disconnected",
            openai_status="Active" if os.getenv("OPENAI_API_KEY") else "Disconnected",
            email_status="Sandbox",
        )
        db.add(settings)
        await db.commit()
        await db.refresh(settings)
    return settings


def _serialize_settings(s: models.WorkspaceSetting) -> schemas.WorkspaceSettingsOut:
    yt_plain = decrypt_secret(s.youtube_api_key_enc) or os.getenv("YOUTUBE_API_KEY")
    oai_plain = decrypt_secret(s.openai_api_key_enc) or os.getenv("OPENAI_API_KEY")
    resend_plain = decrypt_secret(s.resend_api_key_enc) or os.getenv("RESEND_API_KEY")
    smtp_pass_plain = decrypt_secret(s.smtp_password_enc) or os.getenv("SMTP_PASSWORD")

    return schemas.WorkspaceSettingsOut(
        youtube_api_key_masked=mask_secret(yt_plain),
        openai_api_key_masked=mask_secret(oai_plain),
        resend_api_key_masked=mask_secret(resend_plain),
        smtp_password_set=bool(smtp_pass_plain),
        smtp_host=s.smtp_host or os.getenv("SMTP_HOST"),
        smtp_port=s.smtp_port or int(os.getenv("SMTP_PORT", "587")),
        smtp_user=s.smtp_user or os.getenv("SMTP_USER"),
        sender_name=s.sender_name or os.getenv("SENDER_NAME", "CreatorPulse AI"),
        sender_email=s.sender_email or os.getenv("SENDER_EMAIL"),
        sandbox_mode=s.sandbox_mode,
        youtube_status=s.youtube_status,
        openai_status=s.openai_status,
        email_status="Sandbox" if s.sandbox_mode else s.email_status,
        last_tested_at=s.last_tested_at,
        updated_at=s.updated_at,
    )


@router.get("/settings/integrations", response_model=schemas.WorkspaceSettingsOut)
async def get_workspace_integrations(
    _admin: Annotated[models.User, Depends(auth.require_admin)],
    db: AsyncSession = Depends(get_db),
):
    """Retrieve masked API connector configuration & status badges (FR-02)."""
    settings = await _get_or_create_settings(db)
    return _serialize_settings(settings)


@router.put("/settings/integrations", response_model=schemas.WorkspaceSettingsOut)
async def update_workspace_integrations(
    payload: schemas.WorkspaceSettingsUpdate,
    request: Request,
    admin: Annotated[models.User, Depends(auth.require_admin)],
    db: AsyncSession = Depends(get_db),
):
    """Encrypt and store external API credentials and Sandbox Mode setting (FR-02, NFR-02)."""
    settings = await _get_or_create_settings(db)
    updated_fields: List[str] = []

    if payload.youtube_api_key is not None and payload.youtube_api_key.strip():
        settings.youtube_api_key_enc = encrypt_secret(payload.youtube_api_key)
        updated_fields.append("youtube_api_key")
    if payload.openai_api_key is not None and payload.openai_api_key.strip():
        settings.openai_api_key_enc = encrypt_secret(payload.openai_api_key)
        updated_fields.append("openai_api_key")
    if payload.resend_api_key is not None and payload.resend_api_key.strip():
        settings.resend_api_key_enc = encrypt_secret(payload.resend_api_key)
        updated_fields.append("resend_api_key")
    if payload.smtp_password is not None and payload.smtp_password.strip():
        settings.smtp_password_enc = encrypt_secret(payload.smtp_password)
        updated_fields.append("smtp_password")

    for field in ("smtp_host", "smtp_port", "smtp_user", "sender_name", "sender_email", "sandbox_mode"):
        val = getattr(payload, field)
        if val is not None:
            setattr(settings, field, val)
            updated_fields.append(field)

    if settings.sandbox_mode:
        settings.email_status = "Sandbox"

    settings.updated_by_id = admin.id
    db.add(settings)
    await db.commit()
    await db.refresh(settings)

    await record_audit_log(
        db,
        action="API_CONFIG_UPDATED",
        status="success",
        user=admin,
        resource="workspace_settings",
        details={"updated_fields": updated_fields, "sandbox_mode": settings.sandbox_mode},
        request=request,
    )
    return _serialize_settings(settings)


async def _test_youtube_key(api_key: Optional[str]) -> schemas.ConnectorTestDetail:
    if not api_key:
        return schemas.ConnectorTestDetail(status="Disconnected", message="No YouTube Data API v3 key configured.")
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://www.googleapis.com/youtube/v3/videos",
                params={"part": "id", "chart": "mostPopular", "maxResults": 1, "key": api_key},
            )
            if resp.status_code == 200:
                return schemas.ConnectorTestDetail(status="Active", message="YouTube Data API v3 connected.")
            return schemas.ConnectorTestDetail(
                status="Disconnected",
                message=f"YouTube API rejected key (HTTP {resp.status_code}).",
            )
    except Exception as exc:
        return schemas.ConnectorTestDetail(status="Disconnected", message=f"YouTube API unreachable: {exc}")


async def _test_openai_key(api_key: Optional[str]) -> schemas.ConnectorTestDetail:
    if not api_key:
        return schemas.ConnectorTestDetail(status="Disconnected", message="No OpenAI API key configured.")
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://api.openai.com/v1/models",
                headers={"Authorization": f"Bearer {api_key}"},
            )
            if resp.status_code == 200:
                return schemas.ConnectorTestDetail(status="Active", message="OpenAI LLM service connected.")
            return schemas.ConnectorTestDetail(
                status="Disconnected",
                message=f"OpenAI API rejected key (HTTP {resp.status_code}).",
            )
    except Exception as exc:
        return schemas.ConnectorTestDetail(status="Disconnected", message=f"OpenAI API unreachable: {exc}")


async def _test_email_connector(
    sandbox_mode: bool,
    resend_key: Optional[str],
    smtp_host: Optional[str],
    smtp_port: Optional[int],
    smtp_user: Optional[str],
    smtp_pass: Optional[str],
) -> schemas.ConnectorTestDetail:
    if sandbox_mode:
        return schemas.ConnectorTestDetail(
            status="Sandbox",
            message="Sandbox Test Mode enabled — outreach emails run offline without external SMTP.",
        )
    if resend_key:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    "https://api.resend.com/domains",
                    headers={"Authorization": f"Bearer {resend_key}"},
                )
                if resp.status_code in (200, 403):
                    return schemas.ConnectorTestDetail(status="Active", message="Resend API key validated.")
                return schemas.ConnectorTestDetail(
                    status="Disconnected",
                    message=f"Resend API rejected key (HTTP {resp.status_code}).",
                )
        except Exception as exc:
            return schemas.ConnectorTestDetail(status="Disconnected", message=f"Resend unreachable: {exc}")

    if smtp_host and smtp_user and smtp_pass:
        try:
            port = smtp_port or 587
            with smtplib.SMTP(smtp_host, port, timeout=8) as server:
                server.ehlo()
                if port == 587:
                    server.starttls()
                server.login(smtp_user, smtp_pass)
            return schemas.ConnectorTestDetail(status="Active", message=f"SMTP authenticated on {smtp_host}:{port}.")
        except Exception as exc:
            return schemas.ConnectorTestDetail(status="Disconnected", message=f"SMTP connection failed: {exc}")

    return schemas.ConnectorTestDetail(
        status="Disconnected",
        message="No live SMTP or Resend credentials configured (enable Sandbox Mode for offline testing).",
    )


@router.post("/settings/test-connection", response_model=schemas.ConnectionTestResponse)
async def test_and_save_integrations(
    request: Request,
    admin: Annotated[models.User, Depends(auth.require_admin)],
    payload: Optional[schemas.WorkspaceSettingsUpdate] = None,
    db: AsyncSession = Depends(get_db),
):
    """Save optional updates, ping each external connector, and update status badges (UC-02)."""
    if payload is not None:
        await update_workspace_integrations(payload, request, admin, db)

    settings = await _get_or_create_settings(db)
    yt_key = decrypt_secret(settings.youtube_api_key_enc) or os.getenv("YOUTUBE_API_KEY")
    oai_key = decrypt_secret(settings.openai_api_key_enc) or os.getenv("OPENAI_API_KEY")
    resend_key = decrypt_secret(settings.resend_api_key_enc) or os.getenv("RESEND_API_KEY")
    smtp_pass = decrypt_secret(settings.smtp_password_enc) or os.getenv("SMTP_PASSWORD")

    yt_res = await _test_youtube_key(yt_key)
    oai_res = await _test_openai_key(oai_key)
    email_res = await _test_email_connector(
        sandbox_mode=settings.sandbox_mode,
        resend_key=resend_key,
        smtp_host=settings.smtp_host or os.getenv("SMTP_HOST"),
        smtp_port=settings.smtp_port or int(os.getenv("SMTP_PORT", "587")),
        smtp_user=settings.smtp_user or os.getenv("SMTP_USER"),
        smtp_pass=smtp_pass,
    )

    settings.youtube_status = yt_res.status
    settings.openai_status = oai_res.status
    settings.email_status = email_res.status
    settings.last_tested_at = datetime.now(timezone.utc)
    db.add(settings)
    await db.commit()
    await db.refresh(settings)

    await record_audit_log(
        db,
        action="API_CONNECTION_TESTED",
        status="success",
        user=admin,
        resource="workspace_settings",
        details={
            "youtube": yt_res.status,
            "openai": oai_res.status,
            "email": email_res.status,
        },
        request=request,
    )

    return schemas.ConnectionTestResponse(
        youtube=yt_res,
        openai=oai_res,
        email=email_res,
        settings=_serialize_settings(settings),
    )


@router.get("/audit-logs", response_model=List[schemas.AuditLogOut])
async def list_audit_logs(
    _admin: Annotated[models.User, Depends(auth.require_admin)],
    action: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """List immutable audit log records for System Administrators (NFR-07)."""
    query = select(models.AuditLog).order_by(models.AuditLog.created_at.desc())
    if action:
        query = query.where(models.AuditLog.action == action)
    if status_filter:
        query = query.where(models.AuditLog.status == status_filter)
    query = query.offset(offset).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()
