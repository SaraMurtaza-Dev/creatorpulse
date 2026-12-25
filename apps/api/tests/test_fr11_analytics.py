"""FR-11 unit tests: Executive Analytics aggregation, CRM funnel conversion rates, Sentiment breakdown, and CSV/PDF 1.4 export generation."""

import asyncio
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace

from app.routers.analytics import get_executive_analytics
from app.services.report_export import build_campaign_csv, build_executive_pdf


class _FakeResult:
    def __init__(self, items=None, rows=None, scalar_val=None):
        self._items = items if items is not None else []
        self._rows = rows if rows is not None else []
        self._scalar_val = scalar_val

    def scalars(self):
        return self

    def all(self):
        return list(self._rows) if self._rows else list(self._items)

    def scalar(self):
        return self._scalar_val


class _FakeAsyncDB:
    def __init__(self, execute_results=None):
        self._results = list(execute_results or [])

    async def execute(self, _query):
        if not self._results:
            return _FakeResult()
        return self._results.pop(0)


class TestFR11ExecutiveAnalytics(unittest.TestCase):
    def test_executive_analytics_aggregates_funnel_sentiment_and_platforms(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(
            id=10,
            user_id=2,
            title="Summer Glow Launch",
            target_niche="Clean Skincare",
            is_archived=False,
        )
        triage_1 = SimpleNamespace(
            id=1,
            campaign_id=10,
            creator_id=101,
            sender_email="amina@glow.co",
            sentiment="Positive",
            intent="Interested",
            confidence=0.92,
            needs_manual_review=False,
            created_at=datetime.now(timezone.utc),
        )
        triage_2 = SimpleNamespace(
            id=2,
            campaign_id=10,
            creator_id=102,
            sender_email="omar@fit.ca",
            sentiment="Negative",
            intent="Declined",
            confidence=0.90,
            needs_manual_review=False,
            created_at=datetime.now(timezone.utc),
        )

        # execute sequence:
        # 1. creators platform counts
        # 2. campaigns list
        # 3. campaign_creators rows (cid, stage, fit)
        # 4. outreach_emails sent count
        # 5. triage replies join creator name
        # 6. campaign_creators stage lookup
        db = _FakeAsyncDB(
            [
                _FakeResult(rows=[("youtube", 45), ("instagram", 20), ("tiktok", 15)]),
                _FakeResult(items=[camp]),
                _FakeResult(
                    rows=[
                        (10, "Assigned", 80),
                        (10, "Contacted", 84),
                        (10, "Replied", 88),
                        (10, "Negotiating", 92),
                        (10, "Onboarded", 96),
                        (10, "Declined", 60),
                    ]
                ),
                _FakeResult(scalar_val=5),
                _FakeResult(rows=[(triage_1, "Amina Noor"), (triage_2, "Omar Siddiqui")]),
                _FakeResult(rows=[(10, 101, "Onboarded"), (10, 102, "Declined")]),
            ]
        )

        res = asyncio.run(get_executive_analytics(mgr, campaign_id=None, db=db))
        self.assertEqual(res.kpi.total_creators_indexed, 80)
        self.assertEqual(res.kpi.active_campaigns, 1)
        self.assertEqual(res.kpi.total_contacted, 5)  # Contacted + Replied + Negotiating + Onboarded + Declined
        self.assertEqual(res.kpi.total_replied, 4)    # Replied + Negotiating + Onboarded + Declined
        self.assertEqual(res.kpi.total_onboarded, 1)
        self.assertEqual(res.kpi.reply_rate, 80.0)
        self.assertEqual(res.kpi.onboarding_rate, 20.0)

        sent_map = {s.name: s.value for s in res.sentiment_breakdown}
        self.assertEqual(sent_map["Positive"], 1)
        self.assertEqual(sent_map["Negative"], 1)
        self.assertEqual(res.campaign_performance[0].avg_brand_fit, 83.3)

    def test_csv_and_pdf_export_generators_produce_valid_outputs(self):
        sample_analytics = {
            "kpi": {
                "total_creators_indexed": 71,
                "active_campaigns": 2,
                "total_assigned": 5,
                "total_contacted": 4,
                "total_replied": 3,
                "total_negotiating": 2,
                "total_onboarded": 1,
                "total_declined": 1,
                "emails_sent": 4,
                "reply_rate": 75.0,
                "onboarding_rate": 25.0,
            },
            "funnel": [
                {"name": "Assigned", "value": 5, "percent": 100.0},
                {"name": "Contacted", "value": 4, "percent": 80.0},
                {"name": "Onboarded", "value": 1, "percent": 20.0},
            ],
            "sentiment_breakdown": [
                {"name": "Positive", "value": 2, "percent": 66.7},
                {"name": "Negative", "value": 1, "percent": 33.3},
            ],
            "platform_breakdown": [
                {"name": "YouTube", "value": 71, "percent": 100.0},
            ],
            "campaign_performance": [
                {
                    "campaign_id": 10,
                    "title": "Summer Glow Launch",
                    "target_niche": "Clean Skincare",
                    "assigned": 1,
                    "contacted": 1,
                    "replied": 1,
                    "negotiating": 1,
                    "onboarded": 1,
                    "declined": 0,
                    "total_creators": 5,
                    "avg_brand_fit": 91.0,
                }
            ],
        }
        triage_rows = [
            {
                "id": 1,
                "campaign_title": "Summer Glow Launch",
                "creator_name": "Amina Noor",
                "sender_email": "amina@glow.co",
                "sentiment": "Positive",
                "intent": "Interested",
                "confidence": 0.92,
                "needs_manual_review": False,
                "crm_stage": "Onboarded",
                "created_at": "2026-12-25T14:00:00Z",
            }
        ]

        csv_out = build_campaign_csv(sample_analytics, triage_rows)
        self.assertIn("CreatorPulse AI", csv_out)
        self.assertIn("Summer Glow Launch", csv_out)
        self.assertIn("Amina Noor", csv_out)

        pdf_out = build_executive_pdf(sample_analytics, triage_rows, campaign_label="Summer Glow Launch")
        self.assertTrue(pdf_out.startswith(b"%PDF-1.4"))
        self.assertTrue(pdf_out.strip().endswith(b"%%EOF"))
        self.assertIn(b"Summer Glow Launch", pdf_out)


if __name__ == "__main__":
    unittest.main()
