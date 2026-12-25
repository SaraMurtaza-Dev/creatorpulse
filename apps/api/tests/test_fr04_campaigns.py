"""FR-04 / UC-04 unit tests: Brand Campaign & Product Brief Management (CRUD, validation, archive, duplicate template, RBAC ownership)."""

import asyncio
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException
from pydantic import ValidationError

from app import schemas
from app.routers.campaigns import (
    archive_campaign,
    create_campaign,
    duplicate_campaign,
    update_campaign,
)


class _FakeResult:
    def __init__(self, items=None, rows=None):
        self._items = items if items is not None else []
        self._rows = rows if rows is not None else []

    def scalars(self):
        return self

    def first(self):
        return self._items[0] if self._items else None

    def all(self):
        return list(self._rows) if self._rows else list(self._items)


class _FakeAsyncDB:
    def __init__(self, execute_results=None):
        self._results = list(execute_results or [])
        self.added = []
        self.committed = False
        self._next_id = 10

    async def execute(self, _query):
        if not self._results:
            return _FakeResult()
        return self._results.pop(0)

    def add(self, obj):
        if getattr(obj, "id", None) is None:
            obj.id = self._next_id
            self._next_id += 1
        if getattr(obj, "created_at", None) is None:
            obj.created_at = datetime.now(timezone.utc)
        self.added.append(obj)

    async def commit(self):
        self.committed = True

    async def refresh(self, _obj):
        return None


def _fake_request():
    return SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"))


def _sample_campaign_payload(**overrides):
    base = {
        "title": "Summer Glow Serum Launch",
        "product_description": "Vitamin C + Niacinamide daily serum formulated for sensitive skin.",
        "target_niche": "Clean Skincare",
        "target_audience": "Women 22-38",
        "audience_geography": "United States, United Kingdom",
        "deliverables": "1 YouTube integration + 2 Instagram Stories",
        "compensation_terms": "$500 flat fee + 15% affiliate commission",
        "outreach_tone": "Casual",
    }
    base.update(overrides)
    return schemas.CampaignCreate(**base)


class TestFR04BrandCampaigns(unittest.TestCase):
    def test_create_campaign_initializes_empty_pipeline_and_audits(self):
        manager = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        db = _FakeAsyncDB()
        payload = _sample_campaign_payload()

        with patch("app.routers.campaigns.record_audit_log", new=AsyncMock()) as mock_audit:
            res = asyncio.run(create_campaign(payload, _fake_request(), manager, db))
            self.assertEqual(res.title, "Summer Glow Serum Launch")
            self.assertEqual(res.status, "Active")
            self.assertFalse(res.is_archived)
            self.assertEqual(res.pipeline.total, 0)
            self.assertEqual(res.pipeline.assigned, 0)
            self.assertTrue(db.committed)
            mock_audit.assert_awaited_once()
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CAMPAIGN_CREATED")

    def test_blank_mandatory_fields_rejected(self):
        with self.assertRaises(ValidationError):
            _sample_campaign_payload(title="   ")
        with self.assertRaises(ValidationError):
            _sample_campaign_payload(product_description="   ")
        with self.assertRaises(ValidationError):
            _sample_campaign_payload(deliverables="")
        with self.assertRaises(ValidationError):
            _sample_campaign_payload(outreach_tone="Aggressive")

    def test_update_and_archive_campaign(self):
        manager = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        existing = SimpleNamespace(
            id=10,
            user_id=2,
            title="Summer Glow Serum Launch",
            product_description="Original description here.",
            target_niche="Clean Skincare",
            target_audience="Women 22-38",
            audience_geography="US",
            deliverables="1 Reel",
            compensation_terms="$300",
            outreach_tone="Casual",
            status="Active",
            is_archived=False,
            created_at=datetime.now(timezone.utc),
            updated_at=None,
        )

        # Update
        db_upd = _FakeAsyncDB([_FakeResult(items=[existing]), _FakeResult(rows=[])])
        with patch("app.routers.campaigns.record_audit_log", new=AsyncMock()) as mock_audit:
            updated = asyncio.run(
                update_campaign(
                    10,
                    schemas.CampaignUpdate(title="Fall Serum Launch", outreach_tone="Executive"),
                    _fake_request(),
                    manager,
                    db_upd,
                )
            )
            self.assertEqual(updated.title, "Fall Serum Launch")
            self.assertEqual(updated.outreach_tone, "Executive")
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CAMPAIGN_UPDATED")

        # Archive
        db_arch = _FakeAsyncDB([_FakeResult(items=[existing]), _FakeResult(rows=[])])
        with patch("app.routers.campaigns.record_audit_log", new=AsyncMock()) as mock_audit:
            archived = asyncio.run(
                archive_campaign(10, schemas.CampaignArchiveRequest(is_archived=True), _fake_request(), manager, db_arch)
            )
            self.assertTrue(archived.is_archived)
            self.assertEqual(archived.status, "Archived")
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CAMPAIGN_ARCHIVED")

    def test_duplicate_campaign_template_creates_active_copy(self):
        manager = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        source = SimpleNamespace(
            id=10,
            user_id=2,
            title="Q3 Tech Launch",
            product_description="AI developer productivity IDE.",
            target_niche="Tech & SaaS",
            target_audience="Software Engineers",
            audience_geography="Global",
            deliverables="1 YouTube Dedicated Video",
            compensation_terms="$1,200 flat fee",
            outreach_tone="Professional",
            status="Archived",
            is_archived=True,
            created_at=datetime.now(timezone.utc),
            updated_at=None,
        )
        db = _FakeAsyncDB([_FakeResult(items=[source])])
        with patch("app.routers.campaigns.record_audit_log", new=AsyncMock()) as mock_audit:
            copy = asyncio.run(duplicate_campaign(10, _fake_request(), manager, db))
            self.assertEqual(copy.title, "Q3 Tech Launch (Copy)")
            self.assertEqual(copy.status, "Active")
            self.assertFalse(copy.is_archived)
            self.assertEqual(copy.pipeline.total, 0)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CAMPAIGN_DUPLICATED")

    def test_ownership_guard_blocks_other_manager_but_allows_admin(self):
        other_mgr = SimpleNamespace(id=99, email="other@creatorpulse.ai", role="campaign_manager", is_active=True)
        admin = SimpleNamespace(id=1, email="admin@creatorpulse.ai", role="admin", is_active=True)
        camp = SimpleNamespace(
            id=10,
            user_id=2,
            title="Private Campaign",
            product_description="Details here.",
            target_niche="Tech",
            target_audience=None,
            audience_geography="US",
            deliverables="1 Video",
            compensation_terms="$500",
            outreach_tone="Professional",
            status="Active",
            is_archived=False,
            created_at=datetime.now(timezone.utc),
            updated_at=None,
        )

        db_other = _FakeAsyncDB([_FakeResult(items=[camp])])
        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(
                archive_campaign(10, schemas.CampaignArchiveRequest(is_archived=True), _fake_request(), other_mgr, db_other)
            )
        self.assertEqual(ctx.exception.status_code, 403)

        db_admin = _FakeAsyncDB([_FakeResult(items=[camp]), _FakeResult(rows=[])])
        with patch("app.routers.campaigns.record_audit_log", new=AsyncMock()):
            res = asyncio.run(
                archive_campaign(10, schemas.CampaignArchiveRequest(is_archived=True), _fake_request(), admin, db_admin)
            )
            self.assertTrue(res.is_archived)


if __name__ == "__main__":
    unittest.main()
