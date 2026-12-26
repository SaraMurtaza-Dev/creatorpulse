"""
Reproducible NFR-01 Performance & Concurrency Benchmark Script.

Verifies that multi-filter queries across 2,000+ creator profiles return within 1 second
for a single user AND up to 10 concurrent users, then cleans up temporary benchmark rows
so the real Discovery Hub remains 100% real-data-only.

Usage:
    cd apps/api && .venv/bin/python scripts/benchmark_nfr01.py
"""

import asyncio
import random
import statistics
import sys
import time
from pathlib import Path

from dotenv import load_dotenv

API_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(API_ROOT))
load_dotenv(API_ROOT / ".env")

from sqlalchemy import delete, desc, func  # noqa: E402
from sqlalchemy.future import select  # noqa: E402
from app.db import models  # noqa: E402
from app.db.init_db import init_database_schema  # noqa: E402
from app.db.session import AsyncSessionLocal, engine  # noqa: E402

PLATFORMS = ["youtube", "instagram", "tiktok"]
NICHES = ["Tech & SaaS", "Clean Skincare", "Fitness & Wellness", "Gaming", "Personal Finance", "Lifestyle"]
COUNTRIES = ["United States", "United Kingdom", "Canada", "Germany", "Australia", "Pakistan"]


async def _run_multi_filter_query() -> tuple[int, float]:
    t0 = time.perf_counter()
    async with AsyncSessionLocal() as db:
        filters = [
            func.lower(models.Creator.platform) == "youtube",
            func.lower(models.Creator.niche).like("%tech%"),
            models.Creator.followers >= 25_000,
            models.Creator.engagement_rate >= 3.5,
            func.lower(models.Creator.country).like("%united states%"),
        ]
        total = int((await db.execute(select(func.count(models.Creator.id)).where(*filters))).scalar() or 0)
        rows = (
            await db.execute(
                select(models.Creator)
                .where(*filters)
                .order_by(desc(models.Creator.engagement_rate), desc(models.Creator.followers))
                .limit(25)
            )
        ).scalars().all()
    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    return len(rows) if total >= 0 else 0, elapsed_ms


async def main() -> None:
    await init_database_schema(engine)
    rng = random.Random(20260619)

    print("Inserting 2,100 temporary benchmark rows (source='benchmark_tmp')...")
    async with AsyncSessionLocal() as db:
        batch = []
        for i in range(1, 2101):
            plat = PLATFORMS[i % 3]
            niche = NICHES[rng.randrange(len(NICHES))]
            country = COUNTRIES[rng.randrange(len(COUNTRIES))]
            batch.append(
                models.Creator(
                    handle=f"@bench_creator_{i:04d}",
                    name=f"Benchmark Creator {i}",
                    platform=plat,
                    platform_name=plat.title(),
                    niche=niche,
                    followers=rng.randint(5_000, 1_500_000),
                    engagement_rate=round(rng.uniform(1.5, 10.5), 2),
                    country=country,
                    brand_fit_score=rng.randint(50, 99),
                    source="benchmark_tmp",
                )
            )
        for j in range(0, len(batch), 500):
            db.add_all(batch[j : j + 500])
            await db.commit()

    try:
        # Warm-up query
        await _run_multi_filter_query()

        # 1. Single-user benchmark (5 runs)
        single_times = []
        for _ in range(5):
            _, ms = await _run_multi_filter_query()
            single_times.append(ms)

        # 2. 10-concurrent-user benchmark
        t_wall = time.perf_counter()
        concurrent_res = await asyncio.gather(*[_run_multi_filter_query() for _ in range(10)])
        wall_ms = round((time.perf_counter() - t_wall) * 1000.0, 2)
        conc_times = [r[1] for r in concurrent_res]

        print("\n=== NFR-01 LATENCY BENCHMARK REPORT (2,100+ Creator Profiles) ===")
        print(
            f"Single User (5 runs)      : min={min(single_times):.2f}ms | "
            f"median={statistics.median(single_times):.2f}ms | max={max(single_times):.2f}ms"
        )
        print(
            f"10 Concurrent Users       : min={min(conc_times):.2f}ms | "
            f"median={statistics.median(conc_times):.2f}ms | max={max(conc_times):.2f}ms | total_wall={wall_ms:.2f}ms"
        )
        passed = max(single_times) < 1000.0 and max(conc_times) < 1000.0
        print(f"NFR-01 SLA (< 1,000 ms)   : {'PASS' if passed else 'FAIL'}\n")
        if not passed:
            sys.exit(1)
    finally:
        async with AsyncSessionLocal() as db:
            res = await db.execute(delete(models.Creator).where(models.Creator.source == "benchmark_tmp"))
            await db.commit()
            print(f"Cleaned up {res.rowcount} temporary benchmark rows (Discovery Hub remains real-data-only).")


if __name__ == "__main__":
    asyncio.run(main())
