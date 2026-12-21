"""Immutable audit logging service (NFR-07)."""

from typing import Any, Optional
from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession
from ..db.models import AuditLog, User


def extract_client_ip(request: Optional[Request]) -> Optional[str]:
    if request is None:
        return None
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else None


async def record_audit_log(
    db: AsyncSession,
    *,
    action: str,
    status: str = "success",
    user: Optional[User] = None,
    user_email: Optional[str] = None,
    resource: Optional[str] = None,
    details: Optional[dict[str, Any]] = None,
    request: Optional[Request] = None,
    commit: bool = True,
) -> AuditLog:
    """Append an immutable audit log entry for auth, API config, CSV import, or dispatch."""
    entry = AuditLog(
        user_id=user.id if user else None,
        user_email=user.email if user else user_email,
        action=action,
        resource=resource,
        status=status,
        details=details,
        ip_address=extract_client_ip(request),
    )
    db.add(entry)
    if commit:
        await db.commit()
        await db.refresh(entry)
    return entry
