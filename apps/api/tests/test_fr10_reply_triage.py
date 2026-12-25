"""FR-10 / UC-10 unit tests: Autonomous Reply Triage, Sentiment & Intent NLP Classification, Low-Confidence Needs Manual Review Flag, Exact CRM Stage Transitions, Reply Simulator & Manager Outcome Confirmation."""

import asyncio
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from pydantic import ValidationError

from app import schemas
from app.ai.reply_triage import classify_creator_reply, compute_next_crm_stage
from app.routers.triage import confirm_crm_pipeline_stage, simulate_creator_reply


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
        self._next_id = 600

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


class TestFR10ReplyTriage(unittest.TestCase):
    def test_exact_srs_crm_stage_transitions(self):
        # Interested -> Replied
        self.assertEqual(compute_next_crm_stage("Contacted", "Interested", False), "Replied")
        # Rate Negotiation / Sample Request -> Negotiating
        self.assertEqual(compute_next_crm_stage("Contacted", "Rate Negotiation", False), "Negotiating")
        self.assertEqual(compute_next_crm_stage("Replied", "Sample Request", False), "Negotiating")
        # Out-of-Office -> unchanged
        self.assertEqual(compute_next_crm_stage("Contacted", "Out-of-Office", False), "Contacted")
        # Low confidence (Needs Manual Review) -> unchanged
        self.assertEqual(compute_next_crm_stage("Contacted", "Interested", True), "Contacted")

    def test_nlp_classifier_covers_all_five_intents_and_ambiguous_low_confidence(self):
        camp = {"title": "Summer Glow", "deliverables": "1 Video", "compensation_terms": "$500"}
        creator = {"name": "Amina Noor", "handle": "@amina"}

        cases = [
            ("I am out of office on vacation until Monday.", "Out-of-Office", "Neutral", False),
            ("No thanks, I have to pass on this campaign.", "Declined", "Negative", False),
            ("My rate card is $800 flat fee for a video integration.", "Rate Negotiation", "Neutral", False),
            ("Would love to try it — where should I send my shipping address for a sample?", "Sample Request", "Positive", False),
            ("Count me in! I'd love to collaborate, please send the brief.", "Interested", "Positive", False),
            ("Hmm maybe later.", "Interested", "Neutral", True),  # Low-confidence -> Needs Manual Review
        ]

        for text, exp_intent, exp_sentiment, exp_review in cases:
            out, needs_review, mode = asyncio.run(classify_creator_reply(camp, creator, text, api_key=None))
            self.assertEqual(out.intent, exp_intent, msg=f"Failed intent for: {text}")
            self.assertEqual(out.sentiment, exp_sentiment, msg=f"Failed sentiment for: {text}")
            self.assertEqual(needs_review, exp_review, msg=f"Failed review flag for: {text}")
            self.assertEqual(mode, "rule_fallback")
            self.assertTrue(len(out.suggested_reply) >= 10)

    def test_simulate_reply_updates_crm_stage_pauses_followups_and_audits(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Summer Glow", deliverables="1 Video", compensation_terms="$500")
        creator = SimpleNamespace(id=101, name="Amina Noor", handle="@amina", email="amina@tech.io", brand_fit_score=91)
        cc = SimpleNamespace(campaign_id=10, creator_id=101, crm_stage="Contacted")
        step1 = SimpleNamespace(step_number=1, status="Sent")
        step2 = SimpleNamespace(step_number=2, status="Scheduled")

        db = _FakeAsyncDB(
            [
                _FakeResult([camp]),
                _FakeResult([creator]),
                _FakeResult([cc]),
                _FakeResult([step1, step2]),
            ]
        )

        with (
            patch("app.routers.triage._resolve_openai_key", new=AsyncMock(return_value=None)),
            patch("app.routers.triage.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            res = asyncio.run(
                simulate_creator_reply(
                    schemas.SimulateReplyRequest(
                        campaign_id=10,
                        creator_id=101,
                        body="Would love to try the serum — where should I send my shipping address?",
                    ),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.intent, "Sample Request")
            self.assertEqual(res.sentiment, "Positive")
            self.assertFalse(res.needs_manual_review)
            self.assertEqual(res.crm_stage, "Negotiating")
            self.assertEqual(cc.crm_stage, "Negotiating")
            self.assertEqual(step1.status, "Replied")
            self.assertEqual(step2.status, "Paused")
            self.assertEqual(mock_audit.call_args.kwargs["action"], "REPLY_TRIAGED")

    def test_manager_confirms_onboarded_and_clears_manual_review(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Summer Glow")
        cc = SimpleNamespace(campaign_id=10, creator_id=101, crm_stage="Negotiating")
        reply = SimpleNamespace(id=600, needs_manual_review=True)

        db = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([cc]), _FakeResult([reply])])
        with patch("app.routers.triage.record_audit_log", new=AsyncMock()) as mock_audit:
            res = asyncio.run(
                confirm_crm_pipeline_stage(
                    schemas.ConfirmCrmStageRequest(
                        campaign_id=10, creator_id=101, crm_stage="Onboarded", reply_id=600
                    ),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res["crm_stage"], "Onboarded")
            self.assertEqual(cc.crm_stage, "Onboarded")
            self.assertFalse(reply.needs_manual_review)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CRM_STAGE_CONFIRMED")

    def test_nfr05_reply_triage_schema_validation(self):
        with self.assertRaises(ValidationError):
            schemas.ReplyTriageLLMOutput(
                sentiment="Happy",  # invalid literal
                intent="Interested",
                confidence=0.9,
                suggested_reply="Hello there!",
            )


if __name__ == "__main__":
    unittest.main()
