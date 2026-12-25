"""
Send emails via SMTP. Configure with env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM_EMAIL.
Set these in the BACKEND .env (e.g. Railway backend service), not the frontend.
"""
import os
import logging
import smtplib
import asyncio
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.utils import make_msgid


def _is_smtp_configured() -> bool:
    host = os.getenv("SMTP_HOST", "").strip()
    user = os.getenv("SMTP_USER", "").strip()
    return bool(host and user)


def is_smtp_configured() -> bool:
    """Public check for API responses (e.g. email_skip_reason)."""
    return _is_smtp_configured()


def _send_email_sync(
    to_email: str,
    subject: str,
    body: str,
    from_email: str | None = None,
    sender_name: str | None = None,
    unsubscribe_url: str | None = None,
    smtp_override: dict | None = None,
) -> str:
    """Synchronous SMTP send with NFR-08 sender & List-Unsubscribe headers. Returns message_id."""
    cfg = smtp_override or {}
    host = (cfg.get("host") or os.getenv("SMTP_HOST", "")).strip()
    port = int(cfg.get("port") or os.getenv("SMTP_PORT", "587"))
    user = (cfg.get("user") or os.getenv("SMTP_USER", "")).strip()
    password = (cfg.get("password") or os.getenv("SMTP_PASSWORD", "")).strip()
    from_addr = (from_email or cfg.get("from_email") or os.getenv("SMTP_FROM_EMAIL", "").strip() or user)
    display_name = (sender_name or cfg.get("sender_name") or os.getenv("SENDER_NAME", "CreatorPulse AI")).strip()

    if not host or not user:
        raise ValueError("SMTP not configured: set SMTP_HOST and SMTP_USER")
    msg = MIMEMultipart("alternative")
    message_id = make_msgid()
    msg["Message-ID"] = message_id
    msg["Subject"] = subject
    msg["From"] = f"{display_name} <{from_addr}>" if display_name and "<" not in from_addr else from_addr
    msg["To"] = to_email
    if unsubscribe_url:
        msg["List-Unsubscribe"] = f"<{unsubscribe_url}>"
        msg["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"
    msg.attach(MIMEText(body, "plain", "utf-8"))
    html_part = MIMEText(body.replace("\n", "<br>\n"), "html", "utf-8")
    msg.attach(html_part)
    try:
        if port == 465:
            # Use SMTP_SSL for port 465
            with smtplib.SMTP_SSL(host, port) as smtp:
                if user and password:
                    smtp.login(user, password)
                smtp.sendmail(from_addr, [to_email], msg.as_string())
        else:
            # Use SMTP + STARTTLS for other ports (e.g. 587)
            with smtplib.SMTP(host, port) as smtp:
                use_tls = str(os.getenv("SMTP_USE_TLS") or os.getenv("SMTP_TLS") or "true").lower() in ("true", "1", "yes")
                if use_tls:
                    smtp.starttls()
                if user and password:
                    smtp.login(user, password)
                smtp.sendmail(from_addr, [to_email], msg.as_string())
        
        return message_id
    except Exception as e:
        logger.error(f"SMTP Error: {str(e)}")
        raise e


logger = logging.getLogger(__name__)


async def send_email(
    to_email: str,
    subject: str,
    body: str,
    from_email: str | None = None,
    sender_name: str | None = None,
    unsubscribe_url: str | None = None,
    smtp_override: dict | None = None,
) -> str | None:
    """
    Send an email via SMTP (runs in thread pool). Returns message_id if sent, None if SMTP not configured.
    Raises on SMTP error.
    """
    cfg = smtp_override or {}
    has_override = bool((cfg.get("host") or "").strip() and (cfg.get("user") or "").strip())
    if not has_override and not _is_smtp_configured():
        logger.warning(
            "SMTP not configured: set SMTP_HOST, SMTP_USER (and SMTP_PASSWORD) in backend .env to send outreach emails."
        )
        return None
    message_id = await asyncio.to_thread(
        _send_email_sync,
        to_email,
        subject,
        body,
        from_email,
        sender_name,
        unsubscribe_url,
        smtp_override,
    )
    return message_id
