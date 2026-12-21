"""Safe startup schema initialization for CreatorPulse AI PostgreSQL database."""

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine
from .session import Base


async def init_database_schema(engine: AsyncEngine) -> None:
    """Create missing tables and apply idempotent column migrations for existing databases."""
    from . import models  # noqa: F401 - register all SQLAlchemy models

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # Idempotent PostgreSQL column additions for pre-existing tables
        if engine.dialect.name == "postgresql":
            await conn.execute(
                text(
                    "ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR NOT NULL DEFAULT 'campaign_manager'"
                )
            )
