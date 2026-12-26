"""NFR-01 unit tests: Asynchronous AI Job Manager lifecycle, progress tracking, user isolation & 202 Accepted background batch endpoint."""

import asyncio
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from pydantic import ValidationError

from app import schemas
from app.routers.jobs import get_ai_job_status, start_async_brand_fit_batch
from app.services.ai_jobs import AiJobManager


class _FakeResult:
    def __init__(self, items=None):
        self._items = items if items is not None else []

    def scalars(self):
        return self

    def first(self):
        return self._items[0] if self._items else None


class _FakeAsyncDB:
    def __init__(self, execute_results=None):
        self._results = list(execute_results or [])

    async def execute(self, _query):
        if not self._results:
            return _FakeResult()
        return self._results.pop(0)


class TestNFR01AsyncAiJobs(unittest.TestCase):
    def test_job_manager_lifecycle_and_percent_calculation(self):
        mgr = AiJobManager()
        job = mgr.create_job(user_id=2, job_type="brand_fit_batch", title="Batch Test", total=4)
        self.assertEqual(job.status, "queued")
        self.assertEqual(job.percent, 0)

        mgr.start_job(job.job_id, current_item="Creator 1")
        self.assertEqual(job.status, "running")

        mgr.update_progress(job.job_id, completed=2, failed=0, current_item="Creator 3")
        self.assertEqual(job.percent, 50)
        self.assertEqual(job.completed, 2)

        mgr.complete_job(job.job_id, summary="Scored 4 creators.")
        self.assertEqual(job.status, "completed")
        self.assertEqual(job.percent, 100)
        self.assertIsNotNone(job.finished_at)

    def test_job_manager_user_isolation(self):
        mgr = AiJobManager()
        job = mgr.create_job(user_id=2, job_type="brand_fit_batch", title="Private Job", total=2)
        self.assertIsNotNone(mgr.get_job(job.job_id, user_id=2))
        self.assertIsNone(mgr.get_job(job.job_id, user_id=99))

    def test_async_batch_endpoint_returns_queued_job_immediately(self):
        user = SimpleNamespace(id=2, email="mgr@creatorpulse.ai", role="campaign_manager", is_active=True)
        camp = SimpleNamespace(id=10, user_id=2, title="Summer Launch")
        db = _FakeAsyncDB([_FakeResult([camp])])

        async def _run():
            with patch("app.routers.jobs.asyncio.create_task") as mock_task:
                res = await start_async_brand_fit_batch(
                    schemas.BrandFitBatchRequest(campaign_id=10, creator_ids=[101, 102, 103]),
                    user,
                    db,
                )
                # Close unawaited coroutine passed to mocked create_task
                coro = mock_task.call_args.args[0]
                coro.close()
                self.assertEqual(res.status, "queued")
                self.assertEqual(res.total, 3)
                self.assertEqual(res.percent, 0)
                polled = await get_ai_job_status(res.job_id, user)
                self.assertEqual(polled.job_id, res.job_id)

        asyncio.run(_run())

    def test_async_batch_rejects_more_than_10_creators(self):
        with self.assertRaises(ValidationError):
            schemas.BrandFitBatchRequest(campaign_id=10, creator_ids=list(range(1, 12)))


if __name__ == "__main__":
    unittest.main()
