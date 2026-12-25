"""
Idempotent 2,100-creator multi-platform seed script for CreatorPulse AI (NFR-01: <1s queries across 2,000+ profiles).

Usage:
    cd apps/api && .venv/bin/python scripts/seed_creators.py
"""

import asyncio
import os
import random
import sys
from pathlib import Path

from dotenv import load_dotenv

API_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(API_ROOT))
load_dotenv(API_ROOT / ".env")

from sqlalchemy.future import select  # noqa: E402
from app.db.init_db import init_database_schema  # noqa: E402
from app.db import models  # noqa: E402
from app.db.session import AsyncSessionLocal, engine  # noqa: E402

FIRST_NAMES = [
    "Amina", "Zara", "Omar", "Liam", "Maya", "Alex", "Sarah", "Daniel", "Priya", "Noah",
    "Chloe", "Ethan", "Hana", "Lucas", "Sofia", "Tariq", "Elena", "Marcus", "Nadia", "Kenji",
    "Layla", "Owen", "Fatima", "Caleb", "Mina", "Leo", "Hira", "Mateo", "Isla", "Rayan",
]
LAST_NAMES = [
    "Noor", "Malik", "Siddiqui", "Chen", "Lin", "Rivera", "Patel", "Kim", "Brooks", "Vargas",
    "Alvarez", "Tanaka", "Hassan", "Foster", "Bennett", "Kaur", "Rossi", "Park", "Reed", "Qureshi",
]
PLATFORMS = [
    ("youtube", "YouTube", "https://youtube.com/@"),
    ("instagram", "Instagram", "https://instagram.com/"),
    ("tiktok", "TikTok", "https://tiktok.com/@"),
]
NICHES = [
    "Tech & SaaS",
    "Clean Skincare",
    "Fitness & Wellness",
    "Software Engineering",
    "Fashion & Beauty",
    "Gaming & Hardware",
    "Personal Finance",
    "Home & Lifestyle",
    "Food & Nutrition",
    "Sustainability",
]
COUNTRIES = [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "Pakistan",
    "United Arab Emirates",
    "France",
    "Japan",
    "Singapore",
    "Netherlands",
    "Brazil",
]
BIO_TEMPLATES = {
    "Tech & SaaS": "Hands-on SaaS reviews, AI tool breakdowns, and B2B productivity workflows.",
    "Clean Skincare": "Ingredient-first skincare routines, barrier repair tests, and honest reviews.",
    "Fitness & Wellness": "Evidence-based strength training, mobility routines, and daily wellness habits.",
    "Software Engineering": "Full-stack architecture tutorials, cloud benchmarks, and developer tooling.",
    "Fashion & Beauty": "Capsule wardrobes, clean beauty hauls, and seasonal styling guides.",
    "Gaming & Hardware": "Custom PC builds, peripheral benchmarks, and indie game deep dives.",
    "Personal Finance": "Practical investing explainers, creator taxes, and fintech app comparisons.",
    "Home & Lifestyle": "Minimalist apartment makeovers, desk setups, and intentional living.",
    "Food & Nutrition": "High-protein 15-minute recipes, meal prep systems, and kitchen gear tests.",
    "Sustainability": "Zero-waste home swaps, ethical brand audits, and climate-friendly living.",
}


async def seed_creators(target_count: int = 2100) -> int:
    await init_database_schema(engine)
    rng = random.Random(20260619)  # Deterministic seed for reproducible CS619 demos

    async with AsyncSessionLocal() as db:
        # Resolve an owner user_id if any user exists
        user_res = await db.execute(select(models.User.id).limit(1))
        owner_id = user_res.scalars().first()

        existing_res = await db.execute(
            select(models.Creator.platform, models.Creator.handle).where(models.Creator.handle.isnot(None))
        )
        existing_keys = {
            ((p or "").lower(), (h or "").lstrip("@").lower())
            for p, h in existing_res.all()
        }

        to_insert = []
        for idx in range(1, target_count + 1):
            plat, plat_label, url_prefix = PLATFORMS[idx % len(PLATFORMS)]
            first = FIRST_NAMES[rng.randrange(len(FIRST_NAMES))]
            last = LAST_NAMES[rng.randrange(len(LAST_NAMES))]
            niche = NICHES[rng.randrange(len(NICHES))]
            country = COUNTRIES[rng.randrange(len(COUNTRIES))]
            norm_handle = f"{first.lower()}{last.lower()}_{plat[:2]}{idx:04d}"
            if (plat, norm_handle) in existing_keys:
                continue
            existing_keys.add((plat, norm_handle))

            # Realistic follower tiers: micro (5K–50K), mid (50K–250K), macro (250K–2.2M)
            tier_roll = rng.random()
            if tier_roll < 0.50:
                followers = rng.randint(5_000, 50_000)
            elif tier_roll < 0.85:
                followers = rng.randint(50_001, 250_000)
            else:
                followers = rng.randint(250_001, 2_200_000)

            engagement_rate = round(rng.uniform(1.4, 10.8), 2)
            # ~88% have public contact email; ~12% have no email (to demonstrate FR-09 flagging)
            email = f"{norm_handle}@creator-mail.example" if rng.random() < 0.88 else None
            # ~70% have an initial Brand-Fit score so min_brand_fit filter works out of the box
            brand_fit_score = rng.randint(52, 98) if rng.random() < 0.70 else None
            authenticity = (
                "High" if engagement_rate >= 4.0 else ("Medium" if engagement_rate >= 2.2 else "Low")
            )
            bio = BIO_TEMPLATES[niche]

            to_insert.append(
                models.Creator(
                    handle=f"@{norm_handle}",
                    name=f"{first} {last}",
                    email=email,
                    role=niche,
                    platform=plat,
                    platform_name=plat_label,
                    niche=niche,
                    followers=followers,
                    engagement_rate=engagement_rate,
                    country=country,
                    location=country,
                    bio=bio,
                    notes=bio,
                    social_url=f"{url_prefix}{norm_handle}",
                    brand_fit_score=brand_fit_score,
                    authenticity_rating=authenticity,
                    source="seed",
                    stage="Cold",
                    engagement="High" if engagement_rate >= 5.0 else ("Med" if engagement_rate >= 2.0 else "Low"),
                    user_id=owner_id,
                )
            )

        chunk_size = 500
        for i in range(0, len(to_insert), chunk_size):
            db.add_all(to_insert[i : i + chunk_size])
            await db.commit()

        print(f"Seeded {len(to_insert)} new creator profiles (total indexed >= {len(existing_keys)}).")
        return len(to_insert)


if __name__ == "__main__":
    asyncio.run(seed_creators())
