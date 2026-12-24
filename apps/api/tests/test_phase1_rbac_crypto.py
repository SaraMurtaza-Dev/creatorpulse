"""Phase 1 & FR-01 unit tests: RBAC guards, user management, password reset, deactivated login block, API key encryption (NFR-02), and Audit Log (NFR-07)."""

import asyncio
import unittest
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import jwt
from fastapi import HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import ValidationError

from app import schemas
from app.core.crypto import decrypt_secret, encrypt_secret, mask_secret
from app.core.security import (
    ALGORITHM,
    SECRET_KEY,
    create_access_token,
    get_password_hash,
    require_admin,
    verify_password,
)
from app.main import confirm_password_reset, login_for_access_token, request_password_reset
from app.routers.admin import create_user_by_admin, update_user_by_admin


class _FakeScalarResult:
    def __init__(self, items=None, scalar_value=None):
        self._items = items if items is not None else []
        self._scalar_value = scalar_value

    def scalars(self):
        return self

    def first(self):
        return self._items[0] if self._items else None

    def all(self):
        return list(self._items)

    def scalar(self):
        return self._scalar_value


class _FakeAsyncDB:
    def __init__(self, execute_results):
        self._results = list(execute_results)
        self.added = []
        self.committed = False

    async def execute(self, _query):
        if not self._results:
            return _FakeScalarResult([])
        return self._results.pop(0)

    def add(self, obj):
        if getattr(obj, "id", None) is None:
            obj.id = 99
        if getattr(obj, "created_at", None) is None:
            obj.created_at = datetime.now(timezone.utc)
        self.added.append(obj)

    async def commit(self):
        self.committed = True

    async def refresh(self, _obj):
        return None


def _fake_request():
    return SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"))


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

    # --- FR-01 / UC-01 Tests ---
    def test_deactivated_user_blocked_at_login(self):
        deactivated = SimpleNamespace(
            id=5,
            email="inactive@creatorpulse.ai",
            hashed_password=get_password_hash("StrongPass123!"),
            role="campaign_manager",
            is_active=False,
        )
        db = _FakeAsyncDB([_FakeScalarResult([deactivated])])
        form = OAuth2PasswordRequestForm(username="inactive@creatorpulse.ai", password="StrongPass123!", scope="")

        with patch("app.main.record_audit_log", new=AsyncMock()) as mock_audit:
            with self.assertRaises(HTTPException) as ctx:
                asyncio.run(login_for_access_token(_fake_request(), form, db))
            self.assertEqual(ctx.exception.status_code, 403)
            self.assertIn("deactivated", ctx.exception.detail.lower())
            mock_audit.assert_awaited_once()
            self.assertEqual(mock_audit.call_args.kwargs["action"], "AUTH_LOGIN_FAILED")

    def test_password_reset_request_and_confirm_flow(self):
        user = SimpleNamespace(
            id=7,
            email="mgr@creatorpulse.ai",
            full_name="Sara Manager",
            hashed_password=get_password_hash("OldPassword123!"),
            role="campaign_manager",
            is_active=True,
            verification_code=None,
            verification_code_expires_at=None,
        )
        sandbox_ws = SimpleNamespace(sandbox_mode=True)
        db_req = _FakeAsyncDB([_FakeScalarResult([user]), _FakeScalarResult([sandbox_ws])])

        with patch("app.main.record_audit_log", new=AsyncMock()) as mock_audit:
            req_res = asyncio.run(
                request_password_reset(
                    schemas.PasswordResetRequest(email="mgr@creatorpulse.ai"),
                    _fake_request(),
                    db_req,
                )
            )
            self.assertTrue(req_res.sandbox_mode)
            self.assertIsNotNone(req_res.sandbox_code)
            self.assertEqual(len(req_res.sandbox_code), 6)
            self.assertEqual(user.verification_code, req_res.sandbox_code)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "AUTH_PASSWORD_RESET_REQUESTED")

        # Confirm with wrong code -> 400
        db_bad = _FakeAsyncDB([_FakeScalarResult([user])])
        with patch("app.main.record_audit_log", new=AsyncMock()):
            with self.assertRaises(HTTPException) as ctx:
                asyncio.run(
                    confirm_password_reset(
                        schemas.PasswordResetConfirm(
                            email="mgr@creatorpulse.ai",
                            code="000000",
                            new_password="NewStrongPassword123!",
                        ),
                        _fake_request(),
                        db_bad,
                    )
                )
            self.assertEqual(ctx.exception.status_code, 400)

        # Confirm with valid code -> bcrypt updated & code cleared
        db_ok = _FakeAsyncDB([_FakeScalarResult([user])])
        with patch("app.main.record_audit_log", new=AsyncMock()) as mock_audit:
            ok_res = asyncio.run(
                confirm_password_reset(
                    schemas.PasswordResetConfirm(
                        email="mgr@creatorpulse.ai",
                        code=req_res.sandbox_code,
                        new_password="NewStrongPassword123!",
                    ),
                    _fake_request(),
                    db_ok,
                )
            )
            self.assertIn("updated", ok_res["message"].lower())
            self.assertTrue(verify_password("NewStrongPassword123!", user.hashed_password))
            self.assertIsNone(user.verification_code)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "AUTH_PASSWORD_RESET_SUCCESS")

    def test_password_reset_rejects_expired_code(self):
        user = SimpleNamespace(
            id=8,
            email="expired@creatorpulse.ai",
            hashed_password=get_password_hash("OldPassword123!"),
            is_active=True,
            verification_code="654321",
            verification_code_expires_at=datetime.now(timezone.utc) - timedelta(minutes=1),
        )
        db = _FakeAsyncDB([_FakeScalarResult([user])])
        with patch("app.main.record_audit_log", new=AsyncMock()):
            with self.assertRaises(HTTPException) as ctx:
                asyncio.run(
                    confirm_password_reset(
                        schemas.PasswordResetConfirm(
                            email="expired@creatorpulse.ai",
                            code="654321",
                            new_password="NewStrongPassword123!",
                        ),
                        _fake_request(),
                        db,
                    )
                )
            self.assertEqual(ctx.exception.status_code, 400)
            self.assertIn("expired", ctx.exception.detail.lower())

    def test_admin_create_user_and_duplicate_rejection(self):
        admin = SimpleNamespace(id=1, email="admin@creatorpulse.ai", role="admin", is_active=True)
        payload = schemas.AdminUserCreate(
            email="NewMgr@CreatorPulse.ai",
            full_name="Ayesha Khan",
            password="SecurePassword123!",
            role="campaign_manager",
        )
        db_new = _FakeAsyncDB([_FakeScalarResult([])])
        with patch("app.routers.admin.record_audit_log", new=AsyncMock()) as mock_audit:
            created = asyncio.run(create_user_by_admin(payload, _fake_request(), admin, db_new))
            self.assertEqual(created.email, "newmgr@creatorpulse.ai")
            self.assertEqual(created.role, "campaign_manager")
            self.assertTrue(verify_password("SecurePassword123!", created.hashed_password))
            mock_audit.assert_awaited_once()
            self.assertEqual(mock_audit.call_args.kwargs["action"], "ADMIN_USER_CREATED")

        # Duplicate email rejected
        db_dup = _FakeAsyncDB([_FakeScalarResult([created])])
        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(create_user_by_admin(payload, _fake_request(), admin, db_dup))
        self.assertEqual(ctx.exception.status_code, 400)

    def test_admin_update_guardrails_self_deactivate_and_last_admin(self):
        admin = SimpleNamespace(id=1, email="admin@creatorpulse.ai", full_name="Admin", role="admin", is_active=True)

        # Self-deactivation blocked
        db_self = _FakeAsyncDB([_FakeScalarResult([admin])])
        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(
                update_user_by_admin(1, schemas.AdminUserUpdate(is_active=False), _fake_request(), admin, db_self)
            )
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("own", ctx.exception.detail.lower())

        # Demoting last active admin blocked
        db_last = _FakeAsyncDB([_FakeScalarResult([admin]), _FakeScalarResult(scalar_value=1)])
        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(
                update_user_by_admin(
                    1, schemas.AdminUserUpdate(role="campaign_manager"), _fake_request(), admin, db_last
                )
            )
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("at least one active system administrator", ctx.exception.detail.lower())

    def test_admin_user_schema_validation(self):
        with self.assertRaises(ValidationError):
            schemas.AdminUserCreate(email="a@b.com", full_name="Short Pass", password="123", role="campaign_manager")
        with self.assertRaises(ValidationError):
            schemas.AdminUserCreate(email="a@b.com", full_name="Bad Role", password="Password123!", role="superroot")


if __name__ == "__main__":
    unittest.main()
