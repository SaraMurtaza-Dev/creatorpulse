"""FR-09 / UC-09 unit tests: HITL Approve & Launch Dispatch (Sandbox + Live SMTP failure), Missing/Unsubscribed Exclusion, Pause/Resume Follow-Ups, CRM Stage Assigned -> Contacted & 1-Click Unsubscribe (NFR-08)."""

import asyncio
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException

from app import schemas
from app.routers.outreach import (
    launch_outreach_sequence,
    one_click_unsubscribe,
    pause_or_resume_sequence,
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

    async def execute(self, _query):
        if not self._results:
            return _FakeResult()
        return self._results.pop(0)

    def add(self, obj):
        self.added.append(obj)

    async def commit(self):
        self.committed = True

    async def refresh(self, _obj):
        return None


def _fake_request():
    return SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"))


def _make_steps(status="Pending Approval"):
    return [
        SimpleNamespace(
            id=401,
            campaign_id=10,
            creator_id=101,
            step_number=1,
            step_label="Initial Pitch",
            delay_days=0,
            tone="Casual",
            subject="Pitch 1",
            body="Hello Zara",
            status=status,
            personalization_source="recent_videos",
            unsubscribe_token="tok-1",
            delivery_mode="pending",
            scheduled_at=None,
            sent_at=None,
            error_message=None,
            updated_at=datetime.now(timezone.utc),
        ),
        SimpleNamespace(
            id=402,
            campaign_id=10,
            creator_id=101,
            step_number=2,
            step_label="Value Follow-Up",
            delay_days=3,
            tone="Casual",
            subject="Pitch 2",
            body="Follow up",
            status=status,
            personalization_source="recent_videos",
            unsubscribe_token="tok-2",
            delivery_mode="pending",
            scheduled_at=None,
            sent_at=None,
            error_message=None,
            updated_at=datetime.now(timezone.utc),
        ),
        SimpleNamespace(
            id=403,
            campaign_id=10,
            creator_id=101,
            step_number=3,
            step_label="Final Bump",
            delay_days=7,
            tone="Casual",
            subject="Pitch 3",
            body="Final bump",
            status=status,
            personalization_source="recent_videos",
            unsubscribe_token="tok-3",
            delivery_mode="pending",
            scheduled_at=None,
            sent_at=None,
            error_message=None,
            updated_at=datetime.now(timezone.utc),
        ),
    ]


class TestFR09HitlDispatch(unittest.TestCase):
    def test_launch_in_sandbox_dispatches_step1_schedules_followups_advances_crm_and_audits(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Summer Launch")
        creator = SimpleNamespace(id=101, name="Zara", email="zara@glow.co", unsubscribed=False, brand_fit_score=90)
        steps = _make_steps("Pending Approval")
        ws = SimpleNamespace(sandbox_mode=True)
        cc = SimpleNamespace(campaign_id=10, creator_id=101, crm_stage="Assigned")

        db = _FakeAsyncDB(
            [
                _FakeResult([camp]),
                _FakeResult([creator]),
                _FakeResult(steps),
                _FakeResult([ws]),
                _FakeResult([cc]),
            ]
        )

        with patch("app.routers.outreach.record_audit_log", new=AsyncMock()) as mock_audit:
            res = asyncio.run(
                launch_outreach_sequence(
                    schemas.OutreachLaunchRequest(campaign_id=10, creator_id=101),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.delivery_mode, "sandbox")
            self.assertEqual(res.step1_status, "Sent")
            self.assertEqual(res.scheduled_followups, 2)
            self.assertEqual(res.crm_stage, "Contacted")
            self.assertEqual(steps[0].status, "Sent")
            self.assertEqual(steps[1].status, "Scheduled")
            self.assertEqual(steps[2].status, "Scheduled")
            self.assertEqual(cc.crm_stage, "Contacted")
            mock_audit.assert_awaited_once()
            self.assertEqual(mock_audit.call_args.kwargs["action"], "EMAIL_DISPATCHED")

    def test_missing_email_and_unsubscribed_creators_excluded_400(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Summer Launch")

        # Missing email
        no_email_creator = SimpleNamespace(id=102, name="NoMail", email=None, unsubscribed=False)
        db1 = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([no_email_creator])])
        with self.assertRaises(HTTPException) as ctx1:
            asyncio.run(
                launch_outreach_sequence(
                    schemas.OutreachLaunchRequest(campaign_id=10, creator_id=102),
                    _fake_request(),
                    mgr,
                    db1,
                )
            )
        self.assertEqual(ctx1.exception.status_code, 400)
        self.assertIn("missing", ctx1.exception.detail.lower())

        # Unsubscribed creator
        unsub_creator = SimpleNamespace(id=103, name="OptOut", email="opt@out.com", unsubscribed=True)
        db2 = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([unsub_creator])])
        with self.assertRaises(HTTPException) as ctx2:
            asyncio.run(
                launch_outreach_sequence(
                    schemas.OutreachLaunchRequest(campaign_id=10, creator_id=103),
                    _fake_request(),
                    mgr,
                    db2,
                )
            )
        self.assertEqual(ctx2.exception.status_code, 400)
        self.assertIn("unsubscribe", ctx2.exception.detail.lower())

    def test_live_smtp_failure_marks_delivery_failed_and_alerts(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Summer Launch")
        creator = SimpleNamespace(id=101, name="Zara", email="zara@glow.co", unsubscribed=False, brand_fit_score=90)
        steps = _make_steps("Pending Approval")
        ws = SimpleNamespace(
            sandbox_mode=False,
            smtp_host="smtp.gmail.com",
            smtp_port=587,
            smtp_user="sender@gmail.com",
            smtp_password_enc=None,
            sender_email="sender@gmail.com",
            sender_name="CreatorPulse AI",
        )
        db = _FakeAsyncDB([_FakeResult([camp]), _FakeResult([creator]), _FakeResult(steps), _FakeResult([ws])])

        with (
            patch("app.routers.outreach.send_email", new=AsyncMock(side_effect=RuntimeError("SMTP 550 bounce"))),
            patch("app.routers.outreach.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            with self.assertRaises(HTTPException) as ctx:
                asyncio.run(
                    launch_outreach_sequence(
                        schemas.OutreachLaunchRequest(campaign_id=10, creator_id=101),
                        _fake_request(),
                        mgr,
                        db,
                    )
                )
            self.assertEqual(ctx.exception.status_code, 502)
            self.assertEqual(steps[0].status, "Delivery Failed")
            self.assertIn("550 bounce", steps[0].error_message)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "EMAIL_DISPATCH_FAILED")

    def test_pause_and_resume_followups(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Summer Launch")
        steps = _make_steps("Scheduled")
        steps[0].status = "Sent"
        steps[1].scheduled_at = datetime.now(timezone.utc)
        steps[2].scheduled_at = datetime.now(timezone.utc)

        db_pause = _FakeAsyncDB([_FakeResult([camp]), _FakeResult(steps)])
        with patch("app.routers.outreach.record_audit_log", new=AsyncMock()) as mock_audit:
            res = asyncio.run(
                pause_or_resume_sequence(
                    schemas.OutreachPauseRequest(campaign_id=10, creator_id=101, pause=True),
                    _fake_request(),
                    mgr,
                    db_pause,
                )
            )
            self.assertEqual(res[0].status, "Sent")
            self.assertEqual(res[1].status, "Paused")
            self.assertEqual(res[2].status, "Paused")
            self.assertEqual(mock_audit.call_args.kwargs["action"], "OUTREACH_SEQUENCE_PAUSED")

        db_resume = _FakeAsyncDB([_FakeResult([camp]), _FakeResult(steps)])
        with patch("app.routers.outreach.record_audit_log", new=AsyncMock()) as mock_audit:
            res2 = asyncio.run(
                pause_or_resume_sequence(
                    schemas.OutreachPauseRequest(campaign_id=10, creator_id=101, pause=False),
                    _fake_request(),
                    mgr,
                    db_resume,
                )
            )
            self.assertEqual(res2[1].status, "Scheduled")
            self.assertEqual(res2[2].status, "Scheduled")
            self.assertEqual(mock_audit.call_args.kwargs["action"], "OUTREACH_SEQUENCE_RESUMED")

    def test_one_click_unsubscribe_opts_out_creator_and_pauses_followups(self):
        steps = _make_steps("Scheduled")
        creator = SimpleNamespace(id=101, name="Zara Malik", email="zara@glow.co", unsubscribed=False)
        db = _FakeAsyncDB([_FakeResult([steps[0]]), _FakeResult([creator]), _FakeResult([steps[1], steps[2]])])

        with patch("app.routers.outreach.record_audit_log", new=AsyncMock()) as mock_audit:
            res = asyncio.run(
                one_click_unsubscribe(schemas.UnsubscribeRequest(token="tok-1"), _fake_request(), db)
            )
            self.assertTrue(res.unsubscribed)
            self.assertTrue(creator.unsubscribed)
            self.assertEqual(res.paused_emails, 2)
            self.assertEqual(steps[1].status, "Paused")
            self.assertEqual(steps[2].status, "Paused")
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CREATOR_UNSUBSCRIBED")


if __name__ == "__main__":
    unittest.main()
