"""FR-07 / UC-07 unit tests: AI Brand-Fit & Authenticity Scoring, NFR-05 strict JSON schema validation, NFR-06 30s timeout + 2 exponential-backoff retries, and batch scoring (<=10)."""

import asyncio
import json
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import httpx
from pydantic import ValidationError

from app import schemas
from app.ai.brand_fit import (
    LLMInferenceError,
    call_openai_brand_fit,
    compute_heuristic_brand_fit,
)
from app.routers.intelligence import batch_score_brand_fit, score_creator_brand_fit


class _FakeResult:
    def __init__(self, items=None):
        self._items = items if items is not None else []

    def scalars(self):
        return self

    def first(self):
        return self._items[0] if self._items else None

    def all(self):
        return list(self._items)


class _FakeAsyncDB:
    def __init__(self, execute_results=None):
        self._results = list(execute_results or [])
        self.added = []
        self.committed = False

    async def execute(self, _query):
        if not self._results:
            return _FakeResult()
        return self._results.pop(0)

    def add(self, obj):
        self.added.append(obj)

    async def commit(self):
        self.committed = True


def _fake_request():
    return SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"))


def _sample_campaign():
    return SimpleNamespace(
        id=10,
        user_id=2,
        title="Summer Clean Skincare Launch",
        product_description="Vitamin C barrier repair serum for sensitive skin.",
        target_niche="Clean Skincare",
        target_audience="Women 22-38",
        audience_geography="United States, UK",
        deliverables="1 YouTube review + 2 IG Stories",
        compensation_terms="$500 + 15% affiliate",
        outreach_tone="Casual",
    )


def _sample_creator(cid=101):
    return SimpleNamespace(
        id=cid,
        handle=f"@glowcreator_{cid}",
        name=f"Glow Creator {cid}",
        platform="youtube",
        niche="Clean Skincare",
        role="Clean Skincare",
        followers=85000,
        engagement_rate=6.2,
        country="United States",
        location="United States",
        email="glow@creator.io",
        bio="Honest clean skincare & vitamin C serum ingredient reviews.",
        notes="Honest clean skincare reviews.",
        recent_videos=[{"title": "Best Vitamin C Serums 2026", "views": 42000, "likes": 2900}],
        brand_fit_score=None,
        authenticity_rating=None,
    )


class TestFR07BrandFitScoring(unittest.TestCase):
    def test_nfr05_strict_schema_validation(self):
        valid = schemas.BrandFitLLMOutput(
            brand_fit_score=88,
            authenticity_rating="High",
            summary="Strong niche and engagement alignment.",
            alignment_pros=["Direct clean skincare focus"],
            risk_flags=[],
        )
        self.assertEqual(valid.brand_fit_score, 88)

        with self.assertRaises(ValidationError):
            schemas.BrandFitLLMOutput(
                brand_fit_score=140,
                authenticity_rating="High",
                summary="Out of range score.",
            )
        with self.assertRaises(ValidationError):
            schemas.BrandFitLLMOutput(
                brand_fit_score=75,
                authenticity_rating="SuperHigh",
                summary="Invalid authenticity literal.",
            )

    def test_batch_request_enforces_max_10_creators(self):
        with self.assertRaises(ValidationError):
            schemas.BrandFitBatchRequest(campaign_id=10, creator_ids=list(range(1, 12)))  # 11 IDs rejected

        ok = schemas.BrandFitBatchRequest(campaign_id=10, creator_ids=list(range(1, 11)))  # 10 IDs allowed
        self.assertEqual(len(ok.creator_ids), 10)

    def test_nfr06_openai_retries_twice_on_timeout_then_succeeds(self):
        good_resp = MagicMock()
        good_resp.status_code = 200
        good_resp.json.return_value = {
            "choices": [
                {
                    "message": {
                        "content": json.dumps(
                            {
                                "brand_fit_score": 92,
                                "authenticity_rating": "High",
                                "summary": "Excellent match for clean skincare brief.",
                                "alignment_pros": ["Covers Vitamin C serums", "6.2% engagement"],
                                "risk_flags": [],
                            }
                        )
                    }
                }
            ]
        }

        post_mock = AsyncMock(
            side_effect=[
                httpx.ReadTimeout("timeout 1"),
                httpx.ReadTimeout("timeout 2"),
                good_resp,
            ]
        )

        class _MockClient:
            def __init__(self, *args, **kwargs):
                pass

            async def __aenter__(self):
                return SimpleNamespace(post=post_mock)

            async def __aexit__(self, *args):
                return None

        with (
            patch("app.ai.brand_fit.httpx.AsyncClient", _MockClient),
            patch("app.ai.brand_fit.asyncio.sleep", new=AsyncMock()) as sleep_mock,
        ):
            res = asyncio.run(
                call_openai_brand_fit(
                    {"title": "Test"},
                    {"name": "Creator"},
                    api_key="sk-fake",
                    max_retries=2,
                    backoff_base_s=0.01,
                )
            )
            self.assertEqual(res.brand_fit_score, 92)
            self.assertEqual(res.authenticity_rating, "High")
            self.assertEqual(post_mock.await_count, 3)
            self.assertEqual(sleep_mock.await_count, 2)  # 2 exponential-backoff retries

    def test_nfr06_openai_raises_after_exhausting_retries(self):
        post_mock = AsyncMock(side_effect=httpx.ReadTimeout("always times out"))

        class _MockClient:
            def __init__(self, *args, **kwargs):
                pass

            async def __aenter__(self):
                return SimpleNamespace(post=post_mock)

            async def __aexit__(self, *args):
                return None

        with (
            patch("app.ai.brand_fit.httpx.AsyncClient", _MockClient),
            patch("app.ai.brand_fit.asyncio.sleep", new=AsyncMock()),
        ):
            with self.assertRaises(LLMInferenceError) as ctx:
                asyncio.run(
                    call_openai_brand_fit(
                        {"title": "Test"},
                        {"name": "Creator"},
                        api_key="sk-fake",
                        max_retries=2,
                        backoff_base_s=0.01,
                    )
                )
            self.assertTrue(ctx.exception.retryable)
            self.assertEqual(post_mock.await_count, 3)

    def test_heuristic_fallback_returns_valid_scorecard(self):
        camp = {
            "title": "Summer Clean Skincare Launch",
            "product_description": "Vitamin C serum for sensitive skin.",
            "target_niche": "Clean Skincare",
            "audience_geography": "United States",
            "deliverables": "1 YouTube video",
        }
        creator = {
            "name": "Zara",
            "niche": "Clean Skincare",
            "followers": 85000,
            "engagement_rate": 6.2,
            "country": "United States",
            "email": "zara@glow.co",
            "bio": "Clean skincare & Vitamin C reviews",
            "recent_videos": [{"title": "Vitamin C Serum Test", "views": 50000}],
        }
        res = compute_heuristic_brand_fit(camp, creator)
        self.assertGreaterEqual(res.brand_fit_score, 75)
        self.assertEqual(res.authenticity_rating, "High")
        self.assertTrue(len(res.alignment_pros) >= 2)

    def test_score_endpoint_persists_to_campaign_creator_and_audits(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = _sample_campaign()
        creator = _sample_creator(101)
        # execute sequence: campaign lookup, creator lookup, existing CampaignCreator lookup
        db = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([creator]), _FakeResult([])])

        with (
            patch("app.routers.intelligence._resolve_openai_api_key", new=AsyncMock(return_value=None)),
            patch("app.routers.intelligence.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            res = asyncio.run(
                score_creator_brand_fit(
                    schemas.BrandFitScoreRequest(campaign_id=10, creator_id=101),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.evaluation_mode, "heuristic_fallback")
            self.assertEqual(creator.brand_fit_score, res.brand_fit_score)
            self.assertTrue(db.committed)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "BRAND_FIT_SCORED")

    def test_batch_score_endpoint_scores_multiple_creators(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = _sample_campaign()
        c1, c2 = _sample_creator(101), _sample_creator(102)
        # execute sequence: campaign, creators list, cc lookup for c1, cc lookup for c2
        db = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([c1, c2]), _FakeResult([]), _FakeResult([])])

        with (
            patch("app.routers.intelligence._resolve_openai_api_key", new=AsyncMock(return_value=None)),
            patch("app.routers.intelligence.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            res = asyncio.run(
                batch_score_brand_fit(
                    schemas.BrandFitBatchRequest(campaign_id=10, creator_ids=[101, 102]),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.scored_count, 2)
            self.assertEqual(res.failed_count, 0)
            self.assertTrue(db.committed)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "BRAND_FIT_BATCH_SCORED")


if __name__ == "__main__":
    unittest.main()
