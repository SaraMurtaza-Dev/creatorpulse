"""Safe startup schema initialization for CreatorPulse AI PostgreSQL database."""

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine
from .session import Base


async def init_database_schema(engine: AsyncEngine) -> None:
    """Create missing tables and apply idempotent column migrations for existing databases."""
    from . import models  # noqa: F401 - register all SQLAlchemy models

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # Idempotent PostgreSQL column & index migrations for pre-existing tables
        if engine.dialect.name == "postgresql":
            migrations = [
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR NOT NULL DEFAULT 'campaign_manager'",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS handle VARCHAR",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS niche VARCHAR",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS followers INTEGER DEFAULT 0",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS engagement_rate DOUBLE PRECISION DEFAULT 0.0",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS country VARCHAR",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS bio TEXT",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS recent_videos JSON DEFAULT '[]'",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS brand_fit_score INTEGER",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS authenticity_rating VARCHAR",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS source VARCHAR NOT NULL DEFAULT 'csv'",
                "ALTER TABLE creators ADD COLUMN IF NOT EXISTS unsubscribed BOOLEAN NOT NULL DEFAULT FALSE",
                "ALTER TABLE creators ALTER COLUMN email DROP NOT NULL",
                # B-tree indexes for NFR-01 (<1s multi-criteria queries across 2,000+ creator profiles)
                "CREATE INDEX IF NOT EXISTS idx_creators_platform_handle ON creators (platform, handle)",
                "CREATE INDEX IF NOT EXISTS idx_creators_niche ON creators (niche)",
                "CREATE INDEX IF NOT EXISTS idx_creators_followers ON creators (followers)",
                "CREATE INDEX IF NOT EXISTS idx_creators_engagement_rate ON creators (engagement_rate)",
                "CREATE INDEX IF NOT EXISTS idx_creators_country ON creators (country)",
                "CREATE INDEX IF NOT EXISTS idx_creators_brand_fit_score ON creators (brand_fit_score)",
                "CREATE INDEX IF NOT EXISTS idx_campaigns_user_archived ON campaigns (user_id, is_archived)",
                "CREATE INDEX IF NOT EXISTS idx_campaign_creators_stage ON campaign_creators (campaign_id, crm_stage)",
                "CREATE INDEX IF NOT EXISTS idx_outreach_emails_campaign_status ON outreach_emails (campaign_id, status)",
                "CREATE INDEX IF NOT EXISTS idx_triage_replies_campaign_sentiment ON triage_replies (campaign_id, sentiment)",
                # Functional & composite indexes for NFR-01 (<1s multi-filter search across 2,000+ profiles)
                "CREATE INDEX IF NOT EXISTS idx_creators_lower_platform_er ON creators (lower(platform), engagement_rate DESC)",
                "CREATE INDEX IF NOT EXISTS idx_creators_source_followers ON creators (source, followers DESC)",
                "CREATE INDEX IF NOT EXISTS idx_creators_lower_niche ON creators (lower(niche))",
                "CREATE INDEX IF NOT EXISTS idx_creators_lower_country ON creators (lower(country))",
            ]
            for ddl in migrations:
                await conn.execute(text(ddl))
