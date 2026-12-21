"""Phase 1 unit tests: RBAC guards (FR-01), API key encryption at rest (FR-02/NFR-02), and Audit Log schemas (NFR-07)."""

import asyncio
import unittest
from types import SimpleNamespace
from fastapi import HTTPException

from app.core.security import create_access_token, require_admin, SECRET_KEY, ALGORITHM
from app.core.crypto import decrypt_secret, encrypt_secret, mask_secret
from app import schemas
import jwt


class TestPhase1SecurityAndRBAC(unittest.TestCase):
    def test_encrypt_decrypt_roundtrip(self):
        secret = "sk-test-1234567890abcdef"
        cipher = encrypt_secret(secret)
        self.assertIsNotNone(cipher)
        self.assertNotEqual(cipher, secret)
        self.assertEqual(decrypt_secret(cipher), secret)
        self.assertEqual(mask_secret(secret), "sk-t••••••cdef")

    def test_decrypt_invalid_returns_none(self):
        self.assertIsNone(decrypt_secret("not-a-valid-fernet-token"))
        self.assertIsNone(encrypt_secret("   "))

    def test_jwt_contains_role_claim(self):
        token = create_access_token({"sub": "admin@creatorpulse.ai", "role": "admin"})
        decoded = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        self.assertEqual(decoded["sub"], "admin@creatorpulse.ai")
        self.assertEqual(decoded["role"], "admin")

    def test_require_admin_allows_admin_and_blocks_manager(self):
        admin_user = SimpleNamespace(id=1, email="admin@creatorpulse.ai", role="admin", is_active=True)
        manager_user = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)

        result = asyncio.run(require_admin(admin_user))
        self.assertEqual(result.email, "admin@creatorpulse.ai")

        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(require_admin(manager_user))
        self.assertEqual(ctx.exception.status_code, 403)

    def test_workspace_settings_schema(self):
        payload = schemas.WorkspaceSettingsUpdate(
            youtube_api_key="AIzaSyTest12345",
            sandbox_mode=True,
            smtp_port=587,
        )
        self.assertTrue(payload.sandbox_mode)
        self.assertEqual(payload.smtp_port, 587)


if __name__ == "__main__":
    unittest.main()
