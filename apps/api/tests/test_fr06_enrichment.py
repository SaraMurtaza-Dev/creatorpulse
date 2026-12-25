"""FR-06 / UC-06 unit tests: YouTube Data API v3 query parsing, public email extraction, SSRF-safe web/Linktree parser, upsert & NFR-03 cached DB fallback."""

import asyncio
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from app import schemas
from app.routers.discovery import enrich_creator_from_web_url, enrich_youtube_creators
from app.services.enrichment import (
    WebParserError,
    YouTubeEnrichmentError,
    _validate_public_url,
    extract_public_email,
    parse_profile_html,
    parse_youtube_query,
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
        self._next_id = 500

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


class TestFR06Enrichment(unittest.TestCase):
    def test_parse_youtube_query_modes(self):
        self.assertEqual(parse_youtube_query("@mkbhd"), {"mode": "handle", "value": "mkbhd"})
        self.assertEqual(
            parse_youtube_query("https://www.youtube.com/@TechWithAmina/videos"),
            {"mode": "handle", "value": "TechWithAmina"},
        )
        self.assertEqual(
            parse_youtube_query("https://youtube.com/channel/UCBJycsmduvYEL83R_U4JriQ"),
            {"mode": "channel_id", "value": "UCBJycsmduvYEL83R_U4JriQ"},
        )
        self.assertEqual(
            parse_youtube_query("clean skincare reviews"),
            {"mode": "keyword", "value": "clean skincare reviews"},
        )

    def test_extract_public_email_filters_junk(self):
        bio = "For sponsorships reach out to collabs@amina-tech.io or ignore noreply@youtube.com and icon@2x.png"
        self.assertEqual(extract_public_email(bio), "collabs@amina-tech.io")
        self.assertIsNone(extract_public_email("Contact noreply@brand.com or test@example.com"))

    def test_ssrf_blocks_localhost_and_private_ips(self):
        for bad_url in (
            "http://127.0.0.1:8000/admin",
            "http://localhost/secret",
            "http://169.254.169.254/latest/meta-data",
            "http://10.0.0.5/internal",
            "http://192.168.1.1",
        ):
            with self.assertRaises(WebParserError):
                _validate_public_url(bad_url)
        self.assertEqual(_validate_public_url("linktr.ee/amina"), "https://linktr.ee/amina")

    def test_parse_profile_html_extracts_bio_email_and_social_links(self):
        html = """
        <html>
          <head>
            <title>Amina Noor | Linktree</title>
            <meta property="og:description" content="SaaS & AI Creator. Business: biz@aminanoor.com" />
          </head>
          <body>
            <a href="https://youtube.com/@techwithamina">YouTube</a>
            <a href="https://instagram.com/techwithamina">Instagram</a>
          </body>
        </html>
        """
        parsed = parse_profile_html(html, "https://linktr.ee/techwithamina")
        self.assertEqual(parsed["name"], "Amina Noor")
        self.assertEqual(parsed["handle"], "@techwithamina")
        self.assertEqual(parsed["email"], "biz@aminanoor.com")
        self.assertEqual(len(parsed["extracted_links"]), 2)
        self.assertEqual(parsed["source"], "web_parser")

    def test_youtube_enrich_success_upserts_and_audits(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        # execute sequence: existing creator lookup -> None (insert new)
        db = _FakeAsyncDB([_FakeResult(items=[])])
        fake_channels = [
            {
                "handle": "@techwithamina",
                "name": "Tech With Amina",
                "platform": "youtube",
                "platform_name": "YouTube",
                "followers": 150000,
                "engagement_rate": 6.2,
                "country": "US",
                "email": "amina@tech.io",
                "bio": "Weekly SaaS breakdowns.",
                "social_url": "https://www.youtube.com/@techwithamina",
                "recent_videos": [
                    {"video_id": "abc1", "title": "Top 5 AI Tools", "views": 42000, "likes": 2600, "url": "https://www.youtube.com/watch?v=abc1"}
                ],
                "source": "youtube_api",
            }
        ]

        with (
            patch("app.routers.discovery._resolve_youtube_api_key", new=AsyncMock(return_value="AIzaFakeKey")),
            patch("app.routers.discovery.fetch_youtube_channels", new=AsyncMock(return_value=fake_channels)),
            patch("app.routers.discovery.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            res = asyncio.run(
                enrich_youtube_creators(
                    schemas.YouTubeEnrichRequest(query="@techwithamina", max_results=5),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.source, "youtube_api")
            self.assertIsNone(res.warning)
            self.assertEqual(res.enriched_count, 1)
            self.assertEqual(len(res.creators[0].recent_videos), 1)
            self.assertTrue(db.committed)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CREATOR_ENRICHED_YOUTUBE")

    def test_youtube_enrich_quota_exceeded_falls_back_to_cached_db(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        cached_creator = SimpleNamespace(
            id=11,
            handle="@cached_yt",
            name="Cached Creator",
            platform="youtube",
            platform_name="YouTube",
            niche="Tech",
            role="Tech",
            followers=50000,
            engagement_rate=4.5,
            country="US",
            location="US",
            email="cached@yt.io",
            bio="Cached bio",
            notes="Cached bio",
            social_url="https://youtube.com/@cached_yt",
            brand_fit_score=80,
            authenticity_rating="High",
            source="csv",
            recent_videos=[],
            created_at=datetime.now(timezone.utc),
        )
        db = _FakeAsyncDB([_FakeResult(items=[cached_creator])])

        with (
            patch("app.routers.discovery._resolve_youtube_api_key", new=AsyncMock(return_value="AIzaFakeKey")),
            patch(
                "app.routers.discovery.fetch_youtube_channels",
                new=AsyncMock(side_effect=YouTubeEnrichmentError("quota_exceeded", "Quota exceeded")),
            ),
            patch("app.routers.discovery.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            res = asyncio.run(
                enrich_youtube_creators(
                    schemas.YouTubeEnrichRequest(query="cached", max_results=5),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.source, "cached_fallback")
            self.assertIn("quota exceeded", (res.warning or "").lower())
            self.assertEqual(len(res.creators), 1)
            self.assertEqual(res.creators[0].handle, "@cached_yt")
            self.assertEqual(mock_audit.call_args.kwargs["status"], "failure")

    def test_web_url_enrich_persists_creator_and_audits(self):
        mgr = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        db = _FakeAsyncDB([_FakeResult(items=[])])
        parsed_web = {
            "handle": "@glowbyzara",
            "name": "Zara Malik",
            "platform": "instagram",
            "platform_name": "Instagram",
            "bio": "Skincare routines",
            "email": "zara@glow.co",
            "social_url": "https://linktr.ee/glowbyzara",
            "extracted_links": ["https://instagram.com/glowbyzara"],
            "source": "web_parser",
        }
        with (
            patch("app.routers.discovery.parse_web_profile_url", new=AsyncMock(return_value=parsed_web)),
            patch("app.routers.discovery.record_audit_log", new=AsyncMock()) as mock_audit,
        ):
            res = asyncio.run(
                enrich_creator_from_web_url(
                    schemas.WebEnrichRequest(url="https://linktr.ee/glowbyzara", niche="Clean Skincare"),
                    _fake_request(),
                    mgr,
                    db,
                )
            )
            self.assertEqual(res.creator.handle, "@glowbyzara")
            self.assertEqual(res.creator.niche, "Clean Skincare")
            self.assertEqual(res.creator.email, "zara@glow.co")
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CREATOR_ENRICHED_WEB")


if __name__ == "__main__":
    unittest.main()
