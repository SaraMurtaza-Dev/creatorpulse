"""Symmetric encryption helpers for storing third-party API keys at rest (NFR-02)."""

import base64
import hashlib
import os
from typing import Optional
from cryptography.fernet import Fernet, InvalidToken


def _get_fernet() -> Fernet:
    """Derive a valid 32-byte Fernet key from ENCRYPTION_KEY or SECRET_KEY."""
    raw_key = os.getenv("ENCRYPTION_KEY") or os.getenv("SECRET_KEY") or "creatorpulse-dev-secret-key"
    # If already a valid Fernet key, use directly; otherwise derive via SHA-256
    try:
        return Fernet(raw_key.encode("utf-8"))
    except Exception:
        digest = hashlib.sha256(raw_key.encode("utf-8")).digest()
        fernet_key = base64.urlsafe_b64encode(digest)
        return Fernet(fernet_key)


def encrypt_secret(plaintext: Optional[str]) -> Optional[str]:
    """Encrypt a plaintext API key/secret for database storage."""
    if plaintext is None:
        return None
    cleaned = plaintext.strip()
    if not cleaned:
        return None
    return _get_fernet().encrypt(cleaned.encode("utf-8")).decode("utf-8")


def decrypt_secret(ciphertext: Optional[str]) -> Optional[str]:
    """Decrypt a stored API key/secret. Returns None if empty or invalid."""
    if not ciphertext:
        return None
    try:
        return _get_fernet().decrypt(ciphertext.encode("utf-8")).decode("utf-8")
    except (InvalidToken, ValueError):
        return None


def mask_secret(plaintext: Optional[str]) -> Optional[str]:
    """Return a masked preview of a secret (e.g. 'sk-••••abcd') for safe UI display."""
    if not plaintext:
        return None
    if len(plaintext) <= 8:
        return "••••••••"
    return f"{plaintext[:4]}••••••{plaintext[-4:]}"
