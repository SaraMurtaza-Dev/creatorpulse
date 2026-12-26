"""Non-Blocking Asynchronous AI Job Registry & Real-Time Progress Tracker (NFR-01)."""

import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional


@dataclass
class AiJobRecord:
    job_id: str
    user_id: int
    job_type: str
    title: str
    status: str = "queued"  # queued | running | completed | failed
    total: int = 0
    completed: int = 0
    failed: int = 0
    percent: int = 0
    current_item: Optional[str] = None
    summary: Optional[str] = None
    error: Optional[str] = None
    results: List[Any] = field(default_factory=list)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    finished_at: Optional[datetime] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "job_id": self.job_id,
            "job_type": self.job_type,
            "title": self.title,
            "status": self.status,
            "total": self.total,
            "completed": self.completed,
            "failed": self.failed,
            "percent": self.percent,
            "current_item": self.current_item,
            "summary": self.summary,
            "error": self.error,
            "created_at": self.created_at,
            "finished_at": self.finished_at,
        }


class AiJobManager:
    """In-memory user-scoped async job tracker for real-time non-blocking AI progress (NFR-01)."""

    def __init__(self, max_jobs: int = 200):
        self._jobs: Dict[str, AiJobRecord] = {}
        self._max_jobs = max_jobs

    def create_job(self, user_id: int, job_type: str, title: str, total: int = 1) -> AiJobRecord:
        job_id = uuid.uuid4().hex[:16]
        job = AiJobRecord(
            job_id=job_id,
            user_id=user_id,
            job_type=job_type,
            title=title,
            status="queued",
            total=max(total, 1),
            percent=0,
        )
        self._jobs[job_id] = job
        self._prune_old()
        return job

    def start_job(self, job_id: str, current_item: Optional[str] = None) -> Optional[AiJobRecord]:
        job = self._jobs.get(job_id)
        if not job:
            return None
        job.status = "running"
        if current_item:
            job.current_item = current_item
        return job

    def update_progress(
        self,
        job_id: str,
        completed: int,
        failed: int = 0,
        current_item: Optional[str] = None,
    ) -> Optional[AiJobRecord]:
        job = self._jobs.get(job_id)
        if not job:
            return None
        job.status = "running"
        job.completed = completed
        job.failed = failed
        job.current_item = current_item
        done = completed + failed
        job.percent = min(99, int(round((done / max(job.total, 1)) * 100)))
        return job

    def complete_job(
        self,
        job_id: str,
        summary: str,
        results: Optional[List[Any]] = None,
    ) -> Optional[AiJobRecord]:
        job = self._jobs.get(job_id)
        if not job:
            return None
        job.status = "completed"
        job.percent = 100
        job.current_item = None
        job.summary = summary
        if results is not None:
            job.results = results
        job.finished_at = datetime.now(timezone.utc)
        return job

    def fail_job(self, job_id: str, error: str) -> Optional[AiJobRecord]:
        job = self._jobs.get(job_id)
        if not job:
            return None
        job.status = "failed"
        job.current_item = None
        job.error = error
        job.finished_at = datetime.now(timezone.utc)
        return job

    def get_job(self, job_id: str, user_id: int) -> Optional[AiJobRecord]:
        job = self._jobs.get(job_id)
        if not job or job.user_id != user_id:
            return None
        return job

    def list_user_jobs(self, user_id: int, limit: int = 10) -> List[AiJobRecord]:
        user_jobs = [j for j in self._jobs.values() if j.user_id == user_id]
        user_jobs.sort(key=lambda j: j.created_at, reverse=True)
        return user_jobs[:limit]

    def _prune_old(self) -> None:
        if len(self._jobs) <= self._max_jobs:
            return
        ordered = sorted(self._jobs.values(), key=lambda j: j.created_at)
        for old in ordered[: len(self._jobs) - self._max_jobs]:
            self._jobs.pop(old.job_id, None)


# Singleton registry used by FastAPI async background workers
job_manager = AiJobManager()
