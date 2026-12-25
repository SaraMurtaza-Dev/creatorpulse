"""FR-08 / UC-08 unit tests: AI Personalized 3-Step Cold Email Sequences, Recent Video vs. Bio/Niche Fallback, Per-Step Tone Regeneration, Mandatory 1-Click Unsubscribe Footer (NFR-08) & Schema Validation (NFR-05)."""

import asyncio
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from pydantic import ValidationError

from app import schemas
from app.ai.copywriter import ensure_unsubscribe_footer, generate_3step_sequence
from app.routers.outreach import (
    generate_creator_outreach_sequence,
    regenerate_outreach_step,
)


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
        self._next_id = 300

    async def execute(self, _query):
        if not self._results:
            return _FakeResult()
        return self._results.pop(0)

    def add(self, obj):
        if getattr(obj, "id", None) is None:
            obj.id = self._next_id
            self._next_id += 1
        if getattr(obj, "updated_at", None) is None:
            obj.updated_at = datetime.now(timezone.utc)
        self.added.append(obj)

    async def commit(self):
        self.committed = True

    async def refresh(self, _obj):
        return None


def _fake_request():
    return SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"))


def _sample_campaign():
    return SimpleNamespace(
        id=10,
        user_id=2,
        title="Summer Clean Skincare Launch",
        product_description="Vitamin C daily barrier serum for sensitive skin.",
        target_niche="Clean Skincare",
        audience_geography="United States",
        deliverables="1 YouTube integration + 2 IG Stories",
        compensation_terms="$500 flat fee + 15% affiliate",
        outreach_tone="Casual",
    )


def _sample_creator(with_videos=True):
    return SimpleNamespace(
        id=101,
        handle="@glowbyzara",
        name="Zara Malik",
        platform="youtube",
        niche="Clean Skincare",
        role="Clean Skincare",
        bio="Dermatologist-backed skincare routines.",
        notes="Dermatologist-backed skincare routines.",
        email="zara@glow.co",
        brand_fit_score=91,
        recent_videos=(
            [{"title": "My 2026 Morning Barrier Repair Routine", "views": 64000, "likes": 4100}]
            if with_videos
            else []
        ),
    )


class TestFR08OutreachSequences(unittest.TestCase):
    def test_nfr05_requires_exact_three_steps(self):
        with self.assertRaises(ValidationError):
            schemas.ThreeStepSequenceLLMOutput(
                steps=[
                    schemas.GeneratedStepLLM(step_number=1, subject="Subj 1", body="A" * 30),
                    schemas.GeneratedStepLLM(step_number=2, subject="Subj 2", body="B" * 30),
                ]
            )

    def test_nfr08_unsubscribe_footer_always_present_and_idempotent(self):
        url = "http://localhost:3000/unsubscribe?token=abc123"
        body = ensure_unsubscribe_footer("Hi Zara, let's collaborate!", url)
        self.assertIn(url, body)
        self.assertEqual(body, ensure_unsubscribe_footer(body, url))  # No duplicate footer

    def test_generate_sequence_references_recent_video_and_stages_pending_approval(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = _sample_campaign()
        creator = _sample_creator(with_videos=True)
        # execute sequence: campaign, creator, existing CampaignCreator, existing OutreachEmail list
        db = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([creator]), _FakeResult([]), _FakeResult([])])

        with (
            patch("app.routers.outreach._resolve_openai_key", new=AsyncMock(return_value=None)),
            patch("app.routers.outreach.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            res = asyncio.run(
                generate_creator_outreach_sequence(
                    schemas.OutreachGenerateRequest(campaign_id=10, creator_id=101),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(len(res.steps), 3)
            self.assertEqual([s.step_label for s in res.steps], ["Initial Pitch", "Value Follow-Up", "Final Bump"])
            self.assertEqual(res.personalization_source, "recent_videos")
            self.assertIn("My 2026 Morning Barrier Repair Routine", res.steps[0].body)
            for s in res.steps:
                self.assertEqual(s.status, "Pending Approval")
                self.assertIn("/unsubscribe?token=", s.body)
            self.assertTrue(db.committed)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "OUTREACH_SEQUENCE_GENERATED")

    def test_bio_niche_fallback_when_creator_has_no_recent_videos(self):
        camp_dict = {
            "title": "Summer Launch",
            "product_description": "Barrier serum",
            "target_niche": "Clean Skincare",
            "deliverables": "1 Reel",
            "compensation_terms": "$500",
        }
        creator_dict = {
            "name": "Zara Malik",
            "handle": "@glowbyzara",
            "platform": "instagram",
            "niche": "Clean Skincare",
            "bio": "Honest ingredient-first routines.",
            "recent_videos": [],
        }
        seq, source, mode, _warn = asyncio.run(
            generate_3step_sequence(
                camp_dict,
                creator_dict,
                tone="Professional",
                unsubscribe_url="http://localhost:3000/unsubscribe?token=t1",
                api_key=None,
            )
        )
        self.assertEqual(source, "bio_niche_fallback")
        self.assertEqual(mode, "template_fallback")
        self.assertIn("Clean Skincare", seq.steps[0].body)
        self.assertEqual(len(seq.steps), 3)

    def test_regenerate_single_step_changes_tone_and_audits(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = _sample_campaign()
        creator = _sample_creator(with_videos=True)
        existing_step2 = SimpleNamespace(
            id=302,
            campaign_id=10,
            creator_id=101,
            user_id=2,
            step_number=2,
            step_label="Value Follow-Up",
            delay_days=3,
            tone="Casual",
            subject="Old Subject",
            body="Old Body",
            status="Pending Approval",
            personalization_source="recent_videos",
            unsubscribe_token="tok-step-2",
            delivery_mode="pending",
            scheduled_at=None,
            sent_at=None,
            error_message=None,
            updated_at=datetime.now(timezone.utc),
        )
        db = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([creator]), _FakeResult([existing_step2])])

        with (
            patch("app.routers.outreach._resolve_openai_key", new=AsyncMock(return_value=None)),
            patch("app.routers.outreach.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            updated = asyncio.run(
                regenerate_outreach_step(
                    schemas.OutreachRegenerateStepRequest(
                        campaign_id=10,
                        creator_id=101,
                        step_number=2,
                        tone="Executive",
                    ),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(updated.step_number, 2)
            self.assertEqual(updated.tone, "Executive")
            self.assertIn("Dear Zara", updated.body)
            self.assertIn("tok-step-2", updated.body)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "OUTREACH_STEP_REGENERATED")


if __name__ == "__main__":
    unittest.main()
