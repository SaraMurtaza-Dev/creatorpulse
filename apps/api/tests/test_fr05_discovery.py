"""FR-05 / UC-05 unit tests: Multi-Criteria Creator Discovery, Filtering, Sorting & Campaign Assignment (CRM stage: Assigned)."""

import asyncio
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException

from app import schemas
from app.routers.campaigns import assign_creators_to_campaign
from app.routers.discovery import search_discovery_creators


class _FakeResult:
    def __init__(self, items=None, rows=None, scalar_val=None):
        self._items = items if items is not None else []
        self._rows = rows if rows is not None else []
        self._scalar_val = scalar_val

    def scalars(self):
        return self

    def first(self):
        return self._items[0] if self._items else None

    def all(self):
        return list(self._rows) if self._rows else list(self._items)

    def scalar(self):
        return self._scalar_val


class _FakeAsyncDB:
    def __init__(self, execute_results=None):
        self._results = list(execute_results or [])
        self.added_all = []
        self.committed = False

    async def execute(self, _query):
        if not self._results:
            return _FakeResult()
        return self._results.pop(0)

    def add_all(self, objs):
        self.added_all.extend(objs)

    async def commit(self):
        self.committed = True


def _fake_request():
    return SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"))


class TestFR05DiscoveryAndAssignment(unittest.TestCase):
    def test_discovery_search_returns_items_facets_and_query_ms(self):
        user = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        creator = SimpleNamespace(
            id=101,
            handle="@techwithamina",
            name="Amina Noor",
            platform="youtube",
            platform_name="YouTube",
            niche="Tech & SaaS",
            role="Tech & SaaS",
            followers=145000,
            engagement_rate=6.4,
            country="United States",
            location="United States",
            email="amina@techwithamina.com",
            bio="Deep-dive SaaS reviews.",
            notes="Deep-dive SaaS reviews.",
            social_url="https://youtube.com/@techwithamina",
            brand_fit_score=91,
            authenticity_rating="High",
            source="csv",
            created_at=datetime.now(timezone.utc),
        )
        # execute sequence: count, creators, campaign_creators annotation, niches facet, countries facet
        db = _FakeAsyncDB(
            [
                _FakeResult(scalar_val=1),
                _FakeResult(items=[creator]),
                _FakeResult(rows=[(101, "Assigned", 91)]),
                _FakeResult(items=["Tech & SaaS", "Clean Skincare"]),
                _FakeResult(items=["United States", "Canada"]),
            ]
        )

        res = asyncio.run(
            search_discovery_creators(
                _current_user=user,
                q="amina",
                platform="youtube",
                niche="Tech",
                min_followers=50000,
                max_followers=500000,
                min_engagement=3.5,
                country="United States",
                min_brand_fit=80,
                sort_by="engagement_desc",
                campaign_id=10,
                limit=25,
                offset=0,
                db=db,
            )
        )
        self.assertEqual(res.total, 1)
        self.assertGreaterEqual(res.query_ms, 0.0)
        self.assertLess(res.query_ms, 1000.0)
        self.assertEqual(len(res.items), 1)
        self.assertEqual(res.items[0].handle, "@techwithamina")
        self.assertEqual(res.items[0].assigned_stage, "Assigned")
        self.assertIn("Tech & SaaS", res.facets.niches)
        self.assertIn("United States", res.facets.countries)

    def test_assign_creators_sets_assigned_stage_and_skips_duplicates(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        campaign = SimpleNamespace(id=10, user_id=2, title="Summer Launch", is_archived=False)
        # execute sequence: campaign lookup, valid creators, existing assigned creator_ids, total count
        db = _FakeAsyncDB(
            [
                _FakeResult(items=[campaign]),
                _FakeResult(rows=[(101, 90), (102, 85), (103, None)]),
                _FakeResult(items=[101]),  # 101 already assigned
                _FakeResult(scalar_val=3),
            ]
        )

        with patch("app.routers.campaigns.record_audit_log", new=AsyncMock()) as mock_audit:
            res = asyncio.run(
                assign_creators_to_campaign(
                    10,
                    schemas.AssignCreatorsRequest(creator_ids=[101, 102, 103]),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.assigned_count, 2)
            self.assertEqual(res.already_assigned_count, 1)
            self.assertEqual(res.total_in_campaign, 3)
            self.assertTrue(db.committed)
            self.assertEqual(len(db.added_all), 2)
            for row in db.added_all:
                self.assertEqual(row.crm_stage, "Assigned")
            mock_audit.assert_awaited_once()
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CREATORS_ASSIGNED")

    def test_assign_to_archived_campaign_rejected_400(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        archived_camp = SimpleNamespace(id=10, user_id=2, title="Old Campaign", is_archived=True)
        db = _FakeAsyncDB([_FakeResult(items=[archived_camp])])

        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(
                assign_creators_to_campaign(
                    10,
                    schemas.AssignCreatorsRequest(creator_ids=[101]),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
        self.assertEqual(ctx.exception.status_code, 400)

    def test_assign_blocks_unauthorized_manager_403(self):
        other_mgr = SimpleNamespace(id=99, email="other@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Private Campaign", is_archived=False)
        db = _FakeAsyncDB([_FakeResult(items=[camp])])

        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(
                assign_creators_to_campaign(
                    10,
                    schemas.AssignCreatorsRequest(creator_ids=[101]),
                    _fake_request(),
                    other_mgr,
                    db,
                )
            )
        self.assertEqual(ctx.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()
