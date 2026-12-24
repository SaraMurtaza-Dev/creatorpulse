"""System Administrator routes: API Connectors (FR-02/UC-02) and Immutable Audit Logs (NFR-07)."""

import os
import smtplib
from datetime import datetime, timezone
from typing import Annotated, List, Optional

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, Query, Request, UploadFile, status
from fastapi.responses import PlainTextResponse
from sqlalchemy import func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from .. import schemas
from ..core import security as auth
from ..core.audit import record_audit_log
from ..core.crypto import decrypt_secret, encrypt_secret, mask_secret
from ..db import models
from ..db.session import get_db
from ..services.csv_import import SAMPLE_CSV_TEMPLATE, normalize_handle, parse_and_validate_csv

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


# --- FR-01 / UC-01: System Administrator User & Role Management ---
@router.get("/users", response_model=List[schemas.AdminUserOut])
async def list_users(
    _admin: Annotated[models.User, Depends(auth.require_admin)],
    search: Optional[str] = Query(None),
    role: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """List all workspace user accounts for RBAC administration (FR-01 / UC-01)."""
    query = select(models.User).order_by(models.User.created_at.desc())
    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        query = query.where(
            or_(
                func.lower(models.User.email).like(term),
                func.lower(models.User.full_name).like(term),
            )
        )
    if role and role.strip():
        query = query.where(models.User.role == role.strip().lower())
    if is_active is not None:
        query = query.where(models.User.is_active == is_active)

    result = await db.execute(query)
    return result.scalars().all()


@router.post("/users", response_model=schemas.AdminUserOut, status_code=status.HTTP_201_CREATED)
async def create_user_by_admin(
    payload: schemas.AdminUserCreate,
    request: Request,
    admin: Annotated[models.User, Depends(auth.require_admin)],
    db: AsyncSession = Depends(get_db),
):
    """Create a Campaign Manager or System Administrator account (FR-01 / UC-01)."""
    normalized_email = payload.email.strip().lower()
    existing = await db.execute(
        select(models.User).where(func.lower(models.User.email) == normalized_email)
    )
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="A user with this email already exists")

    new_user = models.User(
        email=normalized_email,
        full_name=payload.full_name.strip(),
        hashed_password=auth.get_password_hash(payload.password),
        role=payload.role,
        is_active=True,
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    await record_audit_log(
        db,
        action="ADMIN_USER_CREATED",
        status="success",
        user=admin,
        resource=f"users/{new_user.id}",
        details={"target_email": new_user.email, "role": new_user.role},
        request=request,
    )
    return new_user


@router.patch("/users/{user_id}", response_model=schemas.AdminUserOut)
async def update_user_by_admin(
    user_id: int,
    payload: schemas.AdminUserUpdate,
    request: Request,
    admin: Annotated[models.User, Depends(auth.require_admin)],
    db: AsyncSession = Depends(get_db),
):
    """Update role, active status, or name for a user account with self-lockout guardrails (FR-01 / UC-01)."""
    result = await db.execute(select(models.User).where(models.User.id == user_id))
    target = result.scalars().first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")

    if target.id == admin.id and payload.is_active is False:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own System Administrator account")

    demoting_admin = (
        target.role == "admin"
        and (
            (payload.role is not None and payload.role != "admin")
            or payload.is_active is False
        )
    )
    if demoting_admin:
        active_admins_res = await db.execute(
            select(func.count(models.User.id)).where(
                models.User.role == "admin",
                models.User.is_active == True,  # noqa: E712
            )
        )
        active_admins = active_admins_res.scalar() or 0
        if active_admins <= 1:
            raise HTTPException(
                status_code=400,
                detail="At least one active System Administrator account is required",
            )

    changes = {}
    if payload.full_name is not None and payload.full_name.strip() != target.full_name:
        target.full_name = payload.full_name.strip()
        changes["full_name"] = target.full_name
    if payload.role is not None and payload.role != target.role:
        changes["role"] = {"from": target.role, "to": payload.role}
        target.role = payload.role
    if payload.is_active is not None and payload.is_active != target.is_active:
        changes["is_active"] = {"from": target.is_active, "to": payload.is_active}
        target.is_active = payload.is_active

    db.add(target)
    await db.commit()
    await db.refresh(target)

    if changes:
        await record_audit_log(
            db,
            action="ADMIN_USER_UPDATED",
            status="success",
            user=admin,
            resource=f"users/{target.id}",
            details={"target_email": target.email, "changes": changes},
            request=request,
        )
    return target


# --- FR-03 / UC-03: Bulk Creator Dataset Import (CSV) ---
async def _load_existing_creator_keys(db: AsyncSession):
    rows = await db.execute(
        select(models.Creator.platform, models.Creator.handle).where(models.Creator.handle.isnot(None))
    )
    keys = set()
    for plat, handle in rows.all():
        if plat and handle:
            keys.add((plat.strip().lower(), normalize_handle(handle)))
    return keys


@router.get("/creators/csv-template")
async def download_creator_csv_template(
    _admin: Annotated[models.User, Depends(auth.require_admin)],
):
    """Download sample multi-platform CSV template for bulk creator import (UC-03 Alternative Path)."""
    return PlainTextResponse(
        content=SAMPLE_CSV_TEMPLATE,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="creatorpulse_creators_template.csv"'},
    )


@router.post("/creators/import/preview", response_model=schemas.CsvImportPreviewResponse)
async def preview_creator_csv_import(
    _admin: Annotated[models.User, Depends(auth.require_admin)],
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """Parse CSV headers, validate schema, detect duplicates, and preview first 10 rows (UC-03 Action 2)."""
    filename = file.filename or "upload.csv"
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")

    raw_bytes = await file.read()
    existing_keys = await _load_existing_creator_keys(db)
    parsed = parse_and_validate_csv(raw_bytes, existing_keys=existing_keys, filename=filename)
    return schemas.CsvImportPreviewResponse(
        valid=parsed["valid"],
        filename=parsed["filename"],
        headers=parsed["headers"],
        missing_columns=parsed["missing_columns"],
        error=parsed["error"],
        total_rows=parsed["total_rows"],
        valid_rows=parsed["valid_rows"],
        duplicate_rows=parsed["duplicate_rows"],
        invalid_rows=parsed["invalid_rows"],
        preview_rows=parsed["preview_rows"],
    )


@router.post("/creators/import/confirm", response_model=schemas.CsvImportConfirmResponse)
async def confirm_creator_csv_import(
    request: Request,
    admin: Annotated[models.User, Depends(auth.require_admin)],
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """Validate CSV, skip duplicate handles, batch-insert creators, and write AuditLog (FR-03 / UC-03, NFR-07)."""
    filename = file.filename or "upload.csv"
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")

    raw_bytes = await file.read()
    existing_keys = await _load_existing_creator_keys(db)
    parsed = parse_and_validate_csv(raw_bytes, existing_keys=existing_keys, filename=filename)

    if not parsed["valid"]:
        await record_audit_log(
            db,
            action="CSV_IMPORTED",
            status="failure",
            user=admin,
            resource="creators/import",
            details={
                "filename": filename,
                "missing_columns": parsed["missing_columns"],
                "error": parsed["error"],
            },
            request=request,
        )
        raise HTTPException(
            status_code=400,
            detail=parsed["error"] or "Malformed CSV schema or missing mandatory columns.",
        )

    records = parsed["valid_records"]
    chunk_size = 500
    for i in range(0, len(records), chunk_size):
        batch = [models.Creator(**rec, user_id=admin.id) for rec in records[i : i + chunk_size]]
        db.add_all(batch)
    await db.commit()

    await record_audit_log(
        db,
        action="CSV_IMPORTED",
        status="success",
        user=admin,
        resource="creators/import",
        details={
            "filename": filename,
            "total_rows": parsed["total_rows"],
            "inserted": len(records),
            "skipped_duplicates": parsed["duplicate_rows"],
            "invalid_rows": parsed["invalid_rows"],
        },
        request=request,
    )

    return schemas.CsvImportConfirmResponse(
        filename=filename,
        total_rows=parsed["total_rows"],
        inserted=len(records),
        skipped_duplicates=parsed["duplicate_rows"],
        invalid_rows=parsed["invalid_rows"],
        message=(
            f"Imported {len(records)} creator(s) into the Discovery Directory"
            + (f" ({parsed['duplicate_rows']} duplicate handle(s) skipped)" if parsed["duplicate_rows"] else "")
            + "."
        ),
    )
