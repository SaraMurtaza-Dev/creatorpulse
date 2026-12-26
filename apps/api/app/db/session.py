import os
from pathlib import Path
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

_backend_root = Path(__file__).resolve().parent.parent.parent
load_dotenv(_backend_root / ".env")

DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL and DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://")

connect_args = {}
# Railway often requires SSL for remote connections, which asyncpg doesn't default to
if "rlwy.net" in DATABASE_URL or "railway" in DATABASE_URL:
    connect_args["ssl"] = "require"

sql_echo = os.getenv("SQL_ECHO", "false").strip().lower() in ("true", "1", "yes")

engine = create_async_engine(
    DATABASE_URL,
    echo=sql_echo,
    connect_args=connect_args,
    pool_size=15,        # NFR-01: support 10+ concurrent users without pool starvation
    max_overflow=10,
    pool_timeout=15,
    pool_pre_ping=True,  # Help prevent stale connections
    pool_recycle=3600,   # Reconnect after 1 hour
)
AsyncSessionLocal = sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
