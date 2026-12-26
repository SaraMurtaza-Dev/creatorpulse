import os
import asyncio
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import List, Tuple, Any
from fastapi import FastAPI, HTTPException, Request
from dotenv import load_dotenv
from .schemas import OutreachRequest, EmailPromptRequest, ChatRequest, OnboardingAnalysisRequest, ReplySendRequest
from .ai.agents import outreach_agent, get_system_agent
from .ai.onboarding_agent import extract_business_intelligence
from openai import OpenAI

# Load .env from backend project root (so it works regardless of cwd when starting the server)
_backend_root = Path(__file__).resolve().parent.parent
load_dotenv(_backend_root / ".env")

# Set the default API key for the 'agents' library
from agents import set_default_openai_key
if os.getenv("OPENAI_API_KEY"):
    set_default_openai_key(os.getenv("OPENAI_API_KEY"))

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="CreatorPulse AI - Influencer Agent API")

# Enable CORS: allow frontend origin(s) so deployment can call the API
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://0.0.0.0:3000",
    "http://0.0.0.0:3001",
]
# Add production frontend URL(s) - set PRODUCTION_URL to your deployed frontend URL (e.g. Vercel)
# Can be comma-separated: PRODUCTION_URL=https://app.vercel.app,https://www.myapp.com
production_url = os.getenv("PRODUCTION_URL")
if production_url:
    for origin in production_url.strip().split(","):
        origin = origin.strip()
        if origin and origin not in origins:
            origins.append(origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_openai_api_key = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=_openai_api_key) if _openai_api_key else None

# Database setup
from .db.models import (
    User, 
    Sequence as SequenceModel, 
    Lead as LeadModel, 
    EmailLog as EmailLogModel, 
    ActivityLog as ActivityLogModel, 
    Creator as CreatorModel, 
    Reply as ReplyModel, 
    EmailStep
)
from .schemas import (
    UserCreate, UserOut, Token, TokenData, 
    SequenceCreate, SequenceUpdate, Sequence as SequenceSchema,
    LeadCreate, LeadUpdate, BatchLeadUpdate,
    CreatorCreate as CreatorCreateSchema, Creator as CreatorSchema,
    EmailLogCreate, ActivityLogCreate, EmailLog as EmailLogSchema, ActivityLog as ActivityLogSchema,
    ReplyCreate, ReplySendRequest, Reply as ReplySchema,
    AnalyticsResponse, OnboardingAnalysisRequest, SuggestionResponse,
    ChatRequest, ConversationItem
)
from .db.session import get_db, engine, Base, AsyncSessionLocal
from . import schemas
from .db import models
from .core.security import (
    create_access_token, 
    get_current_active_user, 
    get_password_hash,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from .services.scheduling import calculate_scheduled_utc
from sqlalchemy.future import select
from sqlalchemy import func, distinct, delete
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends, Query, status
import httpx
from fastapi.security import OAuth2PasswordRequestForm
from typing import Annotated

LEVANTA_API_BASE = "https://app.levanta.io/api/seller/v1"

# --- Authentication Endpoints ---
from .core import security as auth
from .core.audit import record_audit_log
from .db.init_db import init_database_schema
from .routers.admin import router as admin_router
from .routers.campaigns import router as campaigns_router
from .routers.discovery import router as discovery_router
from .routers.intelligence import router as intelligence_router
from .routers.outreach import router as outreach_router
from .routers.triage import router as triage_router
from .routers.analytics import router as analytics_router
from .routers.jobs import router as jobs_router

app.include_router(admin_router)
app.include_router(campaigns_router)
app.include_router(discovery_router)
app.include_router(intelligence_router)
app.include_router(outreach_router)
app.include_router(triage_router)
app.include_router(analytics_router)
app.include_router(jobs_router)

@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(
    request: Request,
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: AsyncSession = Depends(get_db),
):
    # OAuth2PasswordRequestForm expects username and password fields (email as username).
    result = await db.execute(select(models.User).filter(models.User.email == form_data.username))
    user = result.scalars().first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        await record_audit_log(
            db,
            action="AUTH_LOGIN_FAILED",
            status="failure",
            user=user,
            user_email=form_data.username,
            resource="auth/token",
            details={"reason": "Invalid email or password"},
            request=request,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        await record_audit_log(
            db,
            action="AUTH_LOGIN_FAILED",
            status="failure",
            user=user,
            user_email=user.email,
            resource="auth/token",
            details={"reason": "Account deactivated"},
            request=request,
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Please contact your System Administrator.",
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    user_role = user.role or "campaign_manager"
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user_role}, expires_delta=access_token_expires
    )
    await record_audit_log(
        db,
        action="AUTH_LOGIN_SUCCESS",
        status="success",
        user=user,
        resource="auth/token",
        details={"role": user_role},
        request=request,
    )
    return {"access_token": access_token, "token_type": "bearer", "role": user_role}

@app.post("/register", response_model=schemas.User)
async def register(user: schemas.UserCreate, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.User).filter(models.User.email == user.email))
    db_user = result.scalars().first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = auth.get_password_hash(user.password)

    # First registered user or matching ADMIN_EMAIL automatically gets admin role;
    # otherwise honor allowed role ("admin" | "campaign_manager") for CS619 demos.
    count_res = await db.execute(select(func.count(models.User.id)))
    existing_count = count_res.scalar() or 0
    admin_email_env = (os.getenv("ADMIN_EMAIL") or "").strip().lower()
    requested_role = (user.role or "campaign_manager").strip().lower()
    if existing_count == 0 or (admin_email_env and user.email.strip().lower() == admin_email_env):
        assigned_role = "admin"
    elif requested_role in ("admin", "campaign_manager"):
        assigned_role = requested_role
    else:
        assigned_role = "campaign_manager"

    db_user = models.User(
        email=user.email,
        hashed_password=hashed_password,
        full_name=user.full_name,
        role=assigned_role,
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)

    await record_audit_log(
        db,
        action="AUTH_REGISTER",
        status="success",
        user=db_user,
        resource="auth/register",
        details={"role": assigned_role},
        request=request,
    )
    return db_user

import random
import secrets
from .services.email_sender import send_email, is_smtp_configured

@app.post("/brands", response_model=schemas.Brand)
async def create_or_update_brand(
    brand: schemas.BrandCreate,
    current_user: Annotated[models.User, Depends(auth.get_current_active_user)],
    db: AsyncSession = Depends(get_db)
):
    # Check if brand exists
    if current_user.brand:
        # Update existing
        for key, value in brand.dict(exclude_unset=True).items():
            setattr(current_user.brand, key, value)
        await db.commit()
        await db.refresh(current_user.brand)
        return current_user.brand
    else:
        # Create new
        db_brand = models.Brand(**brand.dict(), user_id=current_user.id)
        db.add(db_brand)
        await db.commit()
        await db.refresh(db_brand)
        return db_brand

@app.get("/users/me", response_model=schemas.UserOut)
async def read_users_me(current_user: Annotated[models.User, Depends(auth.get_current_active_user)]):
    return current_user

@app.post("/auth/send-otp")
async def send_otp(email: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.User).filter(models.User.email == email))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Generate 6 digit code
    code = "".join([str(random.randint(0, 9)) for _ in range(6)])
    user.verification_code = code
    user.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    db.add(user)
    await db.commit()
    
    # Send email
    subject = "Your Verification Code"
    body = f"Your verification code is: {code}\n\nThis code will expire in 10 minutes."
    try:
        await send_email(email, subject, body)
    except Exception as e:
        print(f"Failed to send OTP email: {e}")
        # In a real app we might want to return an error, but here we might just log it 
        # or rely on the frontend simulation if SMTP isn't set up.
        
    return {"message": "OTP sent successfully"}

@app.post("/auth/verify-otp")
async def verify_otp(email: str, code: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.User).filter(models.User.email == email))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if not user.verification_code or user.verification_code != code:
        raise HTTPException(status_code=400, detail="Invalid verification code")
        
    if user.verification_code_expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Verification code expired")
        
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Please contact your System Administrator.",
        )

    # Clear code after successful verification
    user.verification_code = None
    user.verification_code_expires_at = None
    db.add(user)
    await db.commit()
    
    # Generate token
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    user_role = user.role or "campaign_manager"
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user_role}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer", "role": user_role, "user": user}


@app.post("/auth/password-reset/request", response_model=schemas.PasswordResetRequestResponse)
async def request_password_reset(
    payload: schemas.PasswordResetRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Generate a 6-digit password reset code and dispatch via SMTP or Sandbox Mode (FR-01 / UC-01)."""
    normalized_email = payload.email.strip().lower()
    result = await db.execute(
        select(models.User).filter(func.lower(models.User.email) == normalized_email)
    )
    user = result.scalars().first()

    settings_res = await db.execute(select(models.WorkspaceSetting).limit(1))
    ws = settings_res.scalars().first()
    sandbox_mode = True if ws is None else bool(ws.sandbox_mode)

    if not user or not user.is_active:
        await record_audit_log(
            db,
            action="AUTH_PASSWORD_RESET_REQUESTED",
            status="failure",
            user=user,
            user_email=normalized_email,
            resource="auth/password-reset/request",
            details={"reason": "Account not found or deactivated"},
            request=request,
        )
        return schemas.PasswordResetRequestResponse(
            message="If an active account exists for that email, a 6-digit reset code has been sent.",
            sandbox_mode=sandbox_mode,
        )

    code = f"{secrets.randbelow(900000) + 100000}"
    user.verification_code = code
    user.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=15)
    db.add(user)
    await db.commit()

    delivered_live = False
    if not sandbox_mode and is_smtp_configured():
        subject = "CreatorPulse AI — Password Reset Verification Code"
        body = (
            f"Hi {user.full_name or 'there'},\n\n"
            f"Your CreatorPulse AI password reset code is: {code}\n\n"
            "This code expires in 15 minutes. If you did not request a reset, you can safely ignore this email."
        )
        try:
            await send_email(user.email, subject, body)
            delivered_live = True
        except Exception as exc:
            print(f"Password reset SMTP dispatch failed: {exc}")

    await record_audit_log(
        db,
        action="AUTH_PASSWORD_RESET_REQUESTED",
        status="success",
        user=user,
        resource="auth/password-reset/request",
        details={"delivery": "smtp" if delivered_live else "sandbox"},
        request=request,
    )

    if delivered_live:
        return schemas.PasswordResetRequestResponse(
            message="A 6-digit verification code has been sent to your email address.",
            sandbox_mode=False,
        )

    return schemas.PasswordResetRequestResponse(
        message="Sandbox Mode active — use the verification code shown below to complete your password reset.",
        sandbox_mode=True,
        sandbox_code=code,
    )


@app.post("/auth/password-reset/confirm")
async def confirm_password_reset(
    payload: schemas.PasswordResetConfirm,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Verify reset code and update user password with bcrypt hashing (FR-01 / UC-01, NFR-02)."""
    normalized_email = payload.email.strip().lower()
    result = await db.execute(
        select(models.User).filter(func.lower(models.User.email) == normalized_email)
    )
    user = result.scalars().first()

    if not user or not user.is_active:
        await record_audit_log(
            db,
            action="AUTH_PASSWORD_RESET_FAILED",
            status="failure",
            user=user,
            user_email=normalized_email,
            resource="auth/password-reset/confirm",
            details={"reason": "Account not found or deactivated"},
            request=request,
        )
        raise HTTPException(status_code=400, detail="Invalid or expired reset code")

    if not user.verification_code or user.verification_code != payload.code.strip():
        await record_audit_log(
            db,
            action="AUTH_PASSWORD_RESET_FAILED",
            status="failure",
            user=user,
            resource="auth/password-reset/confirm",
            details={"reason": "Invalid verification code"},
            request=request,
        )
        raise HTTPException(status_code=400, detail="Invalid verification code")

    expires_at = user.verification_code_expires_at
    if expires_at is not None and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if not expires_at or expires_at < datetime.now(timezone.utc):
        await record_audit_log(
            db,
            action="AUTH_PASSWORD_RESET_FAILED",
            status="failure",
            user=user,
            resource="auth/password-reset/confirm",
            details={"reason": "Verification code expired"},
            request=request,
        )
        raise HTTPException(status_code=400, detail="Verification code expired. Please request a new one.")

    user.hashed_password = auth.get_password_hash(payload.new_password)
    user.verification_code = None
    user.verification_code_expires_at = None
    db.add(user)
    await db.commit()

    await record_audit_log(
        db,
        action="AUTH_PASSWORD_RESET_SUCCESS",
        status="success",
        user=user,
        resource="auth/password-reset/confirm",
        details={"method": "email_code"},
        request=request,
    )
    return {"message": "Password updated successfully. You can now sign in with your new credentials."}
# --------------------------------

@app.get("/levanta/creators")
async def get_levanta_creators(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    limit: int = Query(25, ge=1, le=100),
    cursor: str | None = Query(None, max_length=512),
    brand_ids: str | None = Query(None),
):
    """
    Proxy to Levanta API: list creators (active partnerships).
    Requires LEVANTA_AI_API_KEY in env.
    """
    api_key = os.getenv("LEVANTA_AI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Levanta is not configured. Set LEVANTA_AI_API_KEY in the environment.",
        )
    params: dict = {"limit": limit}
    if cursor:
        params["cursor"] = cursor
    if brand_ids:
        params["brand_ids"] = brand_ids
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            r = await client.get(
                f"{LEVANTA_API_BASE}/creators/active",
                headers={"Authorization": f"Bearer {api_key}"},
                params=params,
            )
            r.raise_for_status()
            data = r.json()
            # Pass through all fields from Levanta so frontend can show correct data
            creators = data.get("creators", [])
            normalized = []
            for c in creators:
                item = dict(c) if isinstance(c, dict) else {}
                item.setdefault("id", "")
                item.setdefault("name", "")
                item.setdefault("email", "")
                item.setdefault("bio", "")
                item.setdefault("partneredBrandIds", [])
                item["platform"] = "levanta"
                normalized.append(item)
            
            # Transformation to requested format
            for item in normalized:
                # 1. Standardize IDs and Names
                item["creator_id"] = item.get("id")
                item["creator_name"] = item.get("name")
                item["status"] = item.get("status", "active") # Default to active if missing
                item["joined_at"] = item.get("created_at") or datetime.now(timezone.utc).isoformat()

                # 2. Build Social Profiles List
                # 2. Build Social Profiles List
                social_profiles = []
                added_urls = set()
                
                # Helper to add profile
                def add_profile(plt, url_str):
                    if not url_str or url_str in added_urls:
                        return
                    
                    handle_str = url_str
                    if "://" in url_str:
                        try:
                            path_parts = url_str.rstrip("/").split("/")
                            handle_str = path_parts[-1]
                            # Add @ for styles that usually have it
                            if plt in ["instagram", "tiktok", "twitter"] and not handle_str.startswith("@"):
                                handle_str = f"@{handle_str}"
                        except:
                            pass
                    
                    social_profiles.append({
                        "platform": plt,
                        "handle": handle_str,
                        "url": url_str
                    })
                    added_urls.add(url_str)

                # 1. Explicit keys from Levanta
                explicit_platforms = ["instagram", "youtube", "tiktok", "twitter", "linkedin"]
                for plt in explicit_platforms:
                    if item.get(plt):
                        add_profile(plt, item.get(plt))
                
                # 2. Generic social_url or website
                # If these contain a platform keyword, map them to that platform, otherwise 'website'
                generics = [item.get("social_url"), item.get("website")]
                for gen_url in generics:
                    if not gen_url:
                        continue
                    
                    # Detect platform
                    detected_platform = "website"
                    for plt in explicit_platforms:
                        if plt in gen_url.lower():
                            detected_platform = plt
                            break
                    
                    add_profile(detected_platform, gen_url)

                item["social_profiles"] = social_profiles

            return {"creators": normalized, "cursor": data.get("cursor")}
        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code,
                detail=e.response.text or "Levanta API error",
            )
        except httpx.RequestError as e:
            raise HTTPException(status_code=502, detail=f"Levanta request failed: {str(e)}")

@app.on_event("startup")
async def startup():
    await init_database_schema(engine)
    
    # Start the background loops
    print("STARTUP: Initiating background tasks...")
    asyncio.create_task(process_scheduled_emails())
    
    from .services.email_listener import process_email_replies
    print("STARTUP: Starting Email Reply Listener...")
    asyncio.create_task(process_email_replies())

@app.get("/")
async def root():
    return {"message": "CreatorPulse AI Agent Backend is Operational"}

@app.get("/sequences", response_model=List[SequenceSchema])
async def get_sequences(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # Fetch sequences
    stmt = select(SequenceModel).where(SequenceModel.user_id == current_user.id).order_by(SequenceModel.created_at.desc())
    res = await db.execute(stmt)
    sequences = res.scalars().all()
    
    # Calculate counts dynamically and return as objects that don't trigger lazy-loads
    results = []
    for seq in sequences:
        # Count Leads
        lead_stmt = select(func.count(LeadModel.id)).where(LeadModel.sequence_id == seq.id)
        lead_res = await db.execute(lead_stmt)
        l_count = lead_res.scalar() or 0
        
        # Count total reply emails
        reply_stmt = select(func.count(ReplyModel.id)).join(LeadModel, ReplyModel.lead_id == LeadModel.id).where(LeadModel.sequence_id == seq.id)
        reply_res = await db.execute(reply_stmt)
        r_count = reply_res.scalar() or 0
        
        # Calculate rates
        r_rate = (r_count / l_count) * 100 if l_count > 0 else 0.0
        
        # Construct response dict to bypass ORM-related serialization issues
        # and ensure no lazy-loading is triggered by Pydantic
        res_item = {
            "id": seq.id,
            "name": seq.name,
            "status": seq.status,
            "leads_count": l_count,
            "replied_count": r_count,
            "open_rate": seq.open_rate or 0.0,
            "reply_rate": r_rate,
            "last_active": seq.last_active,
            "steps": seq.steps or [],
            "is_ai_generated": seq.is_ai_generated or False,
            "timezone": seq.timezone or "UTC",
            "send_start_time": seq.send_start_time or "09:00:00",
            "send_end_time": seq.send_end_time or "17:00:00",
            "send_days": seq.send_days or [0, 1, 2, 3, 4],
            "use_contacts_time_zone": seq.use_contacts_time_zone if seq.use_contacts_time_zone is not None else True,
            "skip_holidays": seq.skip_holidays if seq.skip_holidays is not None else True,
            "user_id": seq.user_id,
            "created_at": seq.created_at
        }
        results.append(res_item)
            
    return results

@app.post("/sequences", response_model=SequenceSchema)
async def create_sequence(
    sequence: SequenceCreate, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    seq_data = sequence.dict()
    if "user_id" in seq_data:
        del seq_data["user_id"]
    
    # Clean steps: Remove legacy schedule_config data fields to prevent duplication
    steps = seq_data.get("steps", [])
    if steps:
        cleaned_steps = []
        for s in steps:
            if isinstance(s, dict) and s.get("type") == "schedule_config":
                # STRIP schedule data from the step, keeping it empty marker
                s["data"] = {} 
            cleaned_steps.append(s)
        seq_data["steps"] = cleaned_steps

    # Validate generic times
    if seq_data.get("send_start_time") and seq_data.get("send_end_time"):
        if seq_data["send_start_time"] >= seq_data["send_end_time"]:
             raise HTTPException(status_code=400, detail="Start time must be before end time")

    db_sequence = SequenceModel(**seq_data, user_id=current_user.id)
    db.add(db_sequence)
    await db.flush()
    
    testing_emails = os.getenv("TESTING_CREATOR_EMAILS", "").strip()
    if testing_emails:
        added = 0
        for email in testing_emails.split(","):
            email = email.strip()
            if not email or "@" not in email:
                continue
            lead = LeadModel(
                sequence_id=db_sequence.id,
                name="Testing Creator",
                email=email,
                platform="levanta",
                stage="Cold",
                last_activity="Just added",
            )
            # Create first EmailStep for this lead if it's an automated sequence? 
            # Usually we wait for 'Active' status. create_sequence makes it Draft by default.
            db.add(lead)
            added += 1
        if added:
            db_sequence.leads_count = (db_sequence.leads_count or 0) + added
    
    # Log creation
    log_entry = ActivityLogModel(
        sequence_id=db_sequence.id,
        action="created the sequence.",
        user_id=current_user.id
    )
    db.add(log_entry)
    
    await db.commit()
    await db.refresh(db_sequence)
    return db_sequence

@app.put("/sequences/{sequence_id}", response_model=SequenceSchema)
async def update_sequence(
    sequence_id: int, 
    sequence: SequenceUpdate, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(SequenceModel)
        .filter(SequenceModel.id == sequence_id, SequenceModel.user_id == current_user.id)
    )
    db_sequence = result.scalars().first()
    if not db_sequence:
        raise HTTPException(status_code=404, detail="Sequence not found")
    
    old_status = db_sequence.status
    update_data = sequence.dict(exclude_unset=True)
    
    # Validate times if both are being updated or one is updated relative to DB
    new_start = update_data.get("send_start_time", db_sequence.send_start_time)
    new_end = update_data.get("send_end_time", db_sequence.send_end_time)
    if new_start and new_end and new_start >= new_end:
        raise HTTPException(status_code=400, detail="Start time must be before end time")

    # Clean steps: Remove legacy schedule_config data to enforce centralization
    if "steps" in update_data:
        cleaned_steps = []
        for s in update_data["steps"]:
            if isinstance(s, dict) and s.get("type") == "schedule_config":
                s["data"] = {}
            cleaned_steps.append(s)
        update_data["steps"] = cleaned_steps

    for key, value in update_data.items():
        setattr(db_sequence, key, value)
    
    # Check for status changes to log
    status_changed_to_active = False
    if "status" in update_data and update_data["status"] != old_status:
        action = ""
        if update_data["status"] == "Active":
            action = "turned on the sequence."
            status_changed_to_active = True
        elif update_data["status"] == "Paused":
            action = "turned off the sequence."
        elif update_data["status"] == "Draft":
            action = "moved the sequence back to draft."
        
        if action:
            log_entry = ActivityLogModel(
                sequence_id=db_sequence.id,
                action=action,
                user_id=current_user.id
            )
            db.add(log_entry)
            
    # Check for step changes to log
    if "steps" in update_data:
        log_entry = ActivityLogModel(
            sequence_id=db_sequence.id,
            action="updated the sequence steps.",
            user_id=current_user.id
        )
        db.add(log_entry)

    for key, value in update_data.items():
        setattr(db_sequence, key, value)
    
    await db.commit()
    await db.refresh(db_sequence)
    
    # Recalculate next_step_at for waiting leads if steps or status changed
    if status_changed_to_active or "steps" in update_data:
        async with AsyncSessionLocal() as session:
            res = await session.execute(
                select(LeadModel).where(
                    LeadModel.sequence_id == sequence_id,
                    LeadModel.next_step_at != None,
                    LeadModel.stage != "Replied"
                )
            )
            waiting_leads = res.scalars().all()
            if waiting_leads:
                steps = db_sequence.steps or []
                for lead in waiting_leads:
                    next_idx = lead.current_step_index + 1
                    if next_idx < len(steps):
                        step = steps[next_idx]
                        if isinstance(step, dict) and step.get("type") == "automatic_email":
                            delay_sec = _step_delay_seconds(step)
                            lead.next_step_at = datetime.now(timezone.utc) + timedelta(seconds=delay_sec)
                            session.add(lead)
                await session.commit()

    # Trigger automation AFTER commit if the status was changed to Active
    if status_changed_to_active:
        asyncio.create_task(_start_automation_for_sequence(db_sequence.id))
    
    return db_sequence

@app.delete("/sequences/{sequence_id}")
async def delete_sequence(
    sequence_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(SequenceModel)
        .filter(SequenceModel.id == sequence_id, SequenceModel.user_id == current_user.id)
    )
    db_sequence = result.scalars().first()
    if not db_sequence:
        raise HTTPException(status_code=404, detail="Sequence not found")
    
    # Manually delete associated/orphan records since we don't have cascade configured in models
    
    # 1. Get List of Lead IDs to delete their replies
    lead_res = await db.execute(select(LeadModel.id).where(LeadModel.sequence_id == sequence_id))
    lead_ids = lead_res.scalars().all()
    
    if lead_ids:
        # Delete Replies for these leads
        await db.execute(delete(ReplyModel).where(ReplyModel.lead_id.in_(lead_ids)))
        
    # 2. Delete Leads
    await db.execute(delete(LeadModel).where(LeadModel.sequence_id == sequence_id))
    
    # 3. Delete Email Steps (Scheduled emails)
    await db.execute(delete(EmailStep).where(EmailStep.sequence_id == sequence_id))
    
    # 4. Delete Email Logs
    await db.execute(delete(EmailLogModel).where(EmailLogModel.sequence_id == sequence_id))
    
    # 5. Delete Activity Logs
    await db.execute(delete(ActivityLogModel).where(ActivityLogModel.sequence_id == sequence_id))

    # Finally delete the sequence
    await db.delete(db_sequence)
    await db.commit()
    return {"message": "Sequence and all associated data deleted successfully"}

@app.delete("/leads/{lead_id}")
async def delete_lead(
    lead_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(LeadModel)
        .filter(LeadModel.id == lead_id, LeadModel.user_id == current_user.id)
    )
    db_lead = result.scalars().first()
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    sequence_id = db_lead.sequence_id
    
    # Decrement lead count in sequence
    res_seq = await db.execute(select(SequenceModel).filter(SequenceModel.id == sequence_id))
    db_sequence = res_seq.scalars().first()
    if db_sequence and db_sequence.leads_count > 0:
        db_sequence.leads_count -= 1
        
    await db.delete(db_lead)
    await db.commit()
    return {"message": "Lead deleted successfully"}

@app.delete("/creators/{creator_id}")
async def delete_creator(
    creator_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(CreatorModel)
        .filter(CreatorModel.id == creator_id, CreatorModel.user_id == current_user.id)
    )
    db_creator = result.scalars().first()
    if not db_creator:
        raise HTTPException(status_code=404, detail="Creator not found")
    
    await db.delete(db_creator)
    await db.commit()
    return {"message": "Creator deleted successfully"}
    



# --- Sequence & Scheduling Helpers ---
# REFACTOR NOTE: Centralization of scheduling fields (timezone, send_start_time, send_end_time, send_days)
# at the root level of the Sequence model is REQUIRED to:
# 1. Maintain a single source of truth and prevent inconsistency between step-data and sequence-metadata.
# 2. Simplify database queries and background worker logic.
# 3. Enable robust validation of timezone strings (IANA) and timing windows (start < end) before persistence.

def _step_delay_seconds(step: dict) -> int:
    """Extract delay in seconds from an automatic_email step data."""
    data = step.get("data", {})
    delay = data.get("delay", 1)
    unit = data.get("delayUnit", "days")
    if unit == "hours":
        return delay * 3600
    return delay * 86400

def _render_sequence_email(subject: str, body: str, first_name: str, your_name: str, your_brand: str, contact_info: str) -> Tuple[str, str]:
    """Render email templates with user/lead placeholders using multiple layers of robust replacement."""
    import re
    subject = subject or ""
    body = body or ""
    
    # 0. Prep values
    first_name = str(first_name or "")
    your_name = str(your_name or "")
    your_brand = str(your_brand or "")
    contact_info = str(contact_info or "")

    # 1. Literal standard replacements (Fastest and safest for exact matches)
    replacements = {
        "{{first_name}}": first_name,
        "{{firstName}}": first_name, # Support camelCase (frontend default)
        "{{recipient}}": first_name,
        "[First Name]": first_name,
        "{{your_name}}": your_name,
        "{{sender}}": your_name,
        "[Your Name]": your_name,
        "{{your_brand}}": your_brand,
        "[Your Brand]": your_brand,
        "{{contact_info}}": contact_info,
        "[Contact Information]": contact_info
    }
    
    for k, v in replacements.items():
        subject = subject.replace(k, v)
        body = body.replace(k, v)
    
    # 2. Case-insensitive and whitespace-flexible regex replacements
    # This catches {{ First Name }}, {{FIRST_NAME}}, {{ firstName }}, etc.
    patterns = [
        (r"\{\{\s*(first_name|firstName|recipient)\s*\}\}", first_name),
        (r"\[\s*First Name\s*\]", first_name),
        (r"\{\{\s*(your_name|sender)\s*\}\}", your_name),
        (r"\[\s*Your Name\s*\]", your_name),
        (r"\{\{\s*your_brand\s*\}\}", your_brand),
        (r"\[\s*Your Brand\s*\]", your_brand),
        (r"\{\{\s*contact_info\s*\}\}", contact_info),
        (r"\[\s*Contact Information\s*\]", contact_info),
    ]
    
    for pattern, value in patterns:
        subject = re.sub(pattern, value, subject, flags=re.IGNORECASE)
        body = re.sub(pattern, value, body, flags=re.IGNORECASE)
    
    # 3. Handle HTML-encoded braces (common in web editors)
    # &#123; = { , &#125; = }
    encoded_replacements = {
        "&#123;&#123;first_name&#125;&#125;": first_name,
        "&#123;&#123;firstName&#125;&#125;": first_name,
    }
    for k, v in encoded_replacements.items():
        body = body.replace(k, v)

    # 4. Handle HTML tags inside braces (e.g. {{<span>first_name</span>}})
    # This is capable of cleaning up very messy WYSIWYG editor output
    def replace_with_tags(match):
        full_match = match.group(0) # e.g. {{<span>first_name</span>}}
        # Strip all tags from the content inside braces
        inner = re.sub(r"</?[^>]+>", "", full_match) # {{first_name}}
        # Clean up braces and whitespace
        inner = inner.replace("{{", "").replace("}}", "").replace("&nbsp;", " ").strip().lower()
        
        # Match normalized keywords
        if inner in ["first_name", "firstname", "recipient", "first name"]:
            return first_name
        if inner in ["your_name", "sender", "your name"]:
            return your_name
        if inner in ["your_brand", "brand", "your brand"]:
            return your_brand
        
        return full_match # No replacement if unknown

    # Regex for {{ ... }} allowing tags inside
    # Use DOTALL to match across newlines if necessary
    body = re.sub(r"\{\{.*?\}\}", replace_with_tags, body, flags=re.DOTALL)

    return subject, body

def _first_email_step_with_index(steps: List[Any] | None) -> Tuple[dict | None, int]:
    """Find the first 'automatic_email' step and its index in the sequence."""
    if not steps:
        return None, -1
    for i, s in enumerate(steps):
        if isinstance(s, dict) and s.get("type") == "automatic_email":
            return s, i
    return None, -1


async def _start_automation_for_sequence(sequence_id: int):
    """Find all 'Cold' leads in this sequence and trigger their first email schedule."""
    async with AsyncSessionLocal() as session:
        # Get sequence
        res_seq = await session.execute(select(SequenceModel).where(SequenceModel.id == sequence_id))
        db_sequence = res_seq.scalars().first()
        if not db_sequence or db_sequence.status != "Active":
            return

        # Get all Cold leads for this sequence
        res_leads = await session.execute(
            select(LeadModel).where(
                LeadModel.sequence_id == sequence_id,
                LeadModel.stage == "Cold"
            )
        )
        cold_leads = res_leads.scalars().all()
        
        if not cold_leads:
            return

        steps = db_sequence.steps or []
        first_step, first_step_idx = _first_email_step_with_index(steps)
        if not first_step:
            return

        # 1. Root-level scheduling fields are the ONLY source of truth
        # Centralized fields on Sequence model: timezone, send_start_time, send_end_time, send_days
        from .services.scheduling import calculate_scheduled_utc, get_effective_timezone
        
        # Centralized Source of Truth
        allowed_days = db_sequence.send_days # List of integers 0-6
        now_utc = datetime.now(timezone.utc)
        seq_start = db_sequence.send_start_time or "09:00:00"
        seq_end = db_sequence.send_end_time or "17:00:00"

        for lead in cold_leads:
            try:
                # 1. Determine Effective Timezone
                effective_tz = get_effective_timezone(lead, db_sequence)
                
                # 2. Calculate Valid Start Time
                valid_time = calculate_scheduled_utc(
                    now_utc, 
                    effective_tz, 
                    seq_start, 
                    seq_end, 
                    allowed_days
                )

                lead.stage = "Queued"
                lead.current_step_index = -1 
                session.add(lead)

                # Create EmailStep
                email_step = EmailStep(
                    sequence_id=sequence_id,
                    lead_id=lead.id,
                    step_index=first_step_idx,
                    scheduled_utc=valid_time, # Use calculated valid time
                    status="pending"
                )
                session.add(email_step)
            except Exception as e:
                print(f"Error queueing lead {lead.id}: {e}")

        await session.commit()


async def process_scheduled_emails():
    """
    Background worker to process pending EmailSteps.
    Runs every minute.
    """
    from .services.email_sender import send_email, is_smtp_configured
    from .services.scheduling import calculate_scheduled_utc, get_effective_timezone

    while True:
        try:
            async with AsyncSessionLocal() as session:
                now_utc = datetime.now(timezone.utc)
                
                # Fetch pending steps that are due (scheduled_utc <= now_utc)
                # We limit batch size to avoid long processing blocks
                res = await session.execute(
                    select(EmailStep)
                    .where(EmailStep.status == "pending", EmailStep.scheduled_utc <= now_utc)
                    .limit(50)
                )
                pending_steps = res.scalars().all()

                for step in pending_steps:
                    try:
                        # Fetch related data
                        lead = await session.get(LeadModel, step.lead_id)
                        seq = await session.get(SequenceModel, step.sequence_id)
                        
                        # Validate existence and status
                        if not lead or not seq:
                            print(f"Skipping step {step.id}: Lead or Sequence not found.")
                            step.status = "failed"
                            session.add(step)
                            continue
                        
                        if seq.status != "Active":
                            # If sequence is paused/archived, we don't send.
                            # We leave it as 'pending' so it picks up when Active again.
                            # Or we could strictly follow "If outside... move to next valid".
                            # But pausing usually implies stopping.
                            continue 

                        # 1. Determine Effective Timezone
                        effective_tz = get_effective_timezone(lead, seq)
                        
                        # 2. Get Window Constraints from Centralized Source of Truth
                        # Centralizing these fields prevents inconsistency between step-data and root-metadata.
                        start_str = seq.send_start_time or "09:00:00"
                        end_str = seq.send_end_time or "17:00:00"
                        allowed_days = seq.send_days # List of ints [0, 1, 2, 3, 4, 5, 6]

                        # 3. Double-check Validation: Re-calculate valid time
                        # The worker creates a "fresh" calculation based on NOW to see if we can send NOW.
                        # Wait, step.scheduled_utc was the "intended" time. 
                        # Requirement: "Before sending, reconvert to effective_timezone. Double-check local time still inside window."
                        
                        # We use the CURRENT time (now_utc) to check if we are *currently* inside the window.
                        # However, calculate_scheduled_utc logic handles "if outside -> move to next".
                        # So if we pass now_utc to it, it will tell us the next valid slot.
                        # If that slot is effectively "NOW" (or very close), then we are inside.
                        # If it returns a future time, then we are outside (e.g. it's 6 PM local).
                        
                        valid_send_time = calculate_scheduled_utc(
                            now_utc,
                            effective_tz,
                            start_str,
                            end_str,
                            allowed_days
                        )
                        
                        # If valid_send_time is significantly in the future (> 1 min buffer),
                        # it means we are currently OUTSIDE the window (e.g. it's night time for user).
                        # So we must reschedule.
                        if valid_send_time > now_utc + timedelta(minutes=1):
                            print(f"Rescheduling step {step.id} for lead {lead.id} to {valid_send_time} (Local time outside window)")
                            step.scheduled_utc = valid_send_time
                            session.add(step)
                            continue
                            
                        # 4. Send Email
                        seq_steps = seq.steps or []
                        if step.step_index >= len(seq_steps):
                            print(f"Step index {step.step_index} out of bounds for sequence {seq.id}")
                            step.status = "failed"
                            session.add(step)
                            continue
                            
                        step_data = seq_steps[step.step_index]
                        if not isinstance(step_data, dict):
                            step.status = "failed" 
                            session.add(step)
                            continue
                            
                        # Render and Send
                        if is_smtp_configured():
                            # Fetch user with brand to get their data
                            from sqlalchemy.orm import selectinload
                            user_stmt = select(User).where(User.id == seq.user_id).options(selectinload(User.brand))
                            user_res = await session.execute(user_stmt)
                            user = user_res.scalars().first()
                            
                            your_name = (user.full_name if user else (os.getenv("SENDER_NAME") or "CreatorPulse Team")).strip()
                            your_brand = (user.brand.name if user and user.brand else (os.getenv("SENDER_BRAND") or "Our Brand")).strip()
                            contact_info = (user.email if user else (os.getenv("SENDER_CONTACT") or "")).strip() 
                            first_name = (lead.name or "there").strip().split()[0] if lead.name else "there"
                            
                            subject, body = _render_sequence_email(
                                step_data.get("subject", ""),
                                step_data.get("body", ""),
                                first_name, your_name, your_brand, contact_info
                            )
                            
                            # Real Send
                            try:
                                msg_id = await send_email(lead.email, subject, body)
                            except Exception as send_err:
                                print(f"SMTP Error: {send_err}")
                                msg_id = None
                        else:
                            # Simulator
                            msg_id = f"sim-{datetime.now().timestamp()}"
                            
                        if msg_id:
                            # Success
                            step.status = "sent"
                            lead.stage = "Contacted"
                            lead.last_activity = f"Email step {step.step_index + 1} sent"
                            lead.current_step_index = step.step_index
                            # Clear legacy field if used
                            lead.next_step_at = None 
                            
                            session.add(step)
                            session.add(lead)
                            
                            # Log Activity
                            log = EmailLogModel(
                                sequence_id=seq.id,
                                recipient_email=lead.email,
                                recipient_name=lead.name,
                                subject=step_data.get("subject", ""),
                                body=step_data.get("body", "sent via automation"),
                                message_id=msg_id,
                                status="Sent",
                                user_id=seq.user_id
                            )
                            session.add(log)
                            
                            # 5. Schedule NEXT step
                            for next_idx in range(step.step_index + 1, len(seq_steps)):
                                next_s = seq_steps[next_idx]
                                if isinstance(next_s, dict) and next_s.get("type") == "automatic_email":
                                    delay_sec = _step_delay_seconds(next_s)
                                    if delay_sec >= 0:
                                        # Base scheduled time = Now + Delay
                                        base_next_utc = datetime.now(timezone.utc) + timedelta(seconds=delay_sec)
                                        
                                        # Calculate valid time for NEXT step
                                        # We do this now to store a valid scheduled_utc in DB
                                        next_scheduled_utc = calculate_scheduled_utc(
                                            base_next_utc,
                                            effective_tz,
                                            start_str,
                                            end_str,
                                            allowed_days
                                        )
                                        
                                        new_step = EmailStep(
                                            sequence_id=seq.id,
                                            lead_id=lead.id,
                                            step_index=next_idx,
                                            scheduled_utc=next_scheduled_utc,
                                            status="pending"
                                        )
                                        session.add(new_step)
                                        # Only schedule the *immediate* next automatic email
                                        break 
                        else:
                            # Failed (SMTP error or other)
                            step.status = "failed"
                            session.add(step)

                    except Exception as inner_e:
                        print(f"Error processing step {step.id}: {inner_e}")
                        step.status = "failed"
                        session.add(step)
                        
                await session.commit()

        except Exception as e:
            print(f"Error in scheduled email worker: {e}")
            
        await asyncio.sleep(60) # Run every minute as required


@app.post("/outreach/start")
async def start_outreach(
    request: OutreachRequest, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """
    When sequence_id is set: send the sequence's first email step (template) to the influencer.
    Otherwise: run the AI outreach agent and send its first draft.
    """
    import os
    to_email = (request.influencer.email or "").strip()
    if not to_email:
        return {
            "status": "completed",
            "agent_response": "",
            "email_drafts": [],
            "email_draft": {"subject": "", "body": ""},
            "email_sent": False,
            "email_skip_reason": "no_recipient",
            "items": []
        }

    email_sent = False
    email_skip_reason = None
    email_drafts = []
    agent_response = ""

    # When sequence_id is provided: use the sequence template (first email step) and schedule follow-ups, not the AI agent
    if request.sequence_id is not None:
        try:
            result = await db.execute(
                select(SequenceModel)
                .filter(SequenceModel.id == request.sequence_id, SequenceModel.user_id == current_user.id)
            )
            db_sequence = result.scalars().first()
            if not db_sequence:
                raise HTTPException(status_code=403, detail="Not authorized to use this sequence")
            
            steps = db_sequence.steps or []

            # 1. Fetch Lead (needed for timezone check)
            lead_res = await db.execute(select(LeadModel).where(LeadModel.sequence_id == request.sequence_id, LeadModel.email == to_email))
            db_lead = lead_res.scalars().first()
            
            # 2. Determine Effective Timezone
            from .services.scheduling import calculate_scheduled_utc, get_effective_timezone
            effective_tz = get_effective_timezone(db_lead, db_sequence)
            
            # 3. Timezone Window Check
            now_utc = datetime.now(timezone.utc)
            start_time = db_sequence.send_start_time or "09:00:00"
            end_time = db_sequence.send_end_time or "17:00:00"
            
            # Use centralized allowed days from sequence model
            allowed_days = db_sequence.send_days  # Now a list of ints [0, 1, 2...]
            
            valid_utc = calculate_scheduled_utc(now_utc, effective_tz, start_time, end_time, allowed_days)
            
            # If valid time is in future (> 30s buffer), queue as pending step
            if valid_utc > now_utc + timedelta(seconds=30):
                if db_lead:
                     db_lead.stage = "Queued"
                     # Create EmailStep for first step
                     first_step, first_step_idx = _first_email_step_with_index(steps)
                     if first_step:
                         email_step = EmailStep(
                            sequence_id=db_sequence.id,
                            lead_id=db_lead.id,
                            step_index=first_step_idx,
                            scheduled_utc=valid_utc, # Schedule for the valid time found
                            status="pending"
                         )
                         db.add(email_step)
                         db.add(db_lead)
                         await db.commit()

                return {
                    "status": "queued",
                    "agent_response": f"Outreach scheduled for next business window ({effective_tz}).",
                    "email_drafts": [],
                    "email_sent": False,
                    "email_skip_reason": "outside_business_hours",
                    "items": []
                }
            
            if db_sequence.status != "Active":
                 # If paused, we can't really send now effectively unless forced. 
                 # Assuming manual trigger overrides status? Or respects it?
                 # Existing code returned "sequence_paused". Let's stick to that.
                return {
                    "status": "completed",
                    "agent_response": "",
                    "email_drafts": [],
                    "email_sent": False,
                    "email_skip_reason": "sequence_paused",
                    "items": []
                }

            steps = db_sequence.steps or []
            first_step, first_step_idx = _first_email_step_with_index(steps)
            if not first_step or not (first_step.get("subject") or first_step.get("body")):
                email_skip_reason = "no_draft"
            else:
                first_name = (request.influencer.name or "there").strip().split()[0] if (request.influencer.name or "").strip() else "there"
                your_name = (request.your_name or current_user.full_name or os.getenv("SENDER_NAME") or "CreatorPulse Team").strip()
                your_brand = (request.your_brand or (current_user.brand.name if current_user.brand else None) or os.getenv("SENDER_BRAND") or "Our Brand").strip()
                contact_info = (request.contact_information or current_user.email or os.getenv("SENDER_CONTACT") or "").strip()
                subject, body = _render_sequence_email(
                    first_step.get("subject") or "Partnership opportunity",
                    first_step.get("body") or "",
                    first_name, your_name, your_brand, contact_info
                )
                if not body:
                    email_skip_reason = "empty_draft"
                else:
                    from .services.email_sender import send_email, is_smtp_configured
                    if not is_smtp_configured():
                        email_skip_reason = "smtp_not_configured"
                    else:
                        try:
                            msg_id = await send_email(to_email, subject, body)
                            if not msg_id:
                                email_skip_reason = "smtp_not_configured"
                                email_sent = False
                            else:
                                email_sent = True
                                log_entry = EmailLogModel(
                                    sequence_id=request.sequence_id,
                                    recipient_email=to_email,
                                    recipient_name=request.influencer.name,
                                    subject=subject,
                                    body=body,
                                    message_id=msg_id,
                                    status="Sent",
                                    user_id=current_user.id
                                )
                                db.add(log_entry)
                                activity_entry = ActivityLogModel(
                                    sequence_id=request.sequence_id,
                                    action=f"sent an outreach email to {request.influencer.name}.",
                                    user_id=current_user.id
                                )
                                db.add(activity_entry)
                                
                                email_drafts = [{"subject": subject, "body": body}]
                                
                                # Find Lead to update state
                                lead_res = await db.execute(select(LeadModel).where(LeadModel.sequence_id == request.sequence_id, LeadModel.email == request.influencer.email))
                                db_lead = lead_res.scalars().first()
                                if db_lead:
                                    db_lead.current_step_index = first_step_idx
                                    db_lead.stage = "Contacted"
                                    # Create EmailStep for the NEXT step
                                    for next_idx in range(first_step_idx + 1, len(steps)):
                                        s = steps[next_idx]
                                        if not isinstance(s, dict) or s.get("type") != "automatic_email":
                                            continue
                                        
                                        step_delay = _step_delay_seconds(s)
                                        if step_delay < 0:
                                            continue
                                        
                                        next_scheduled = datetime.now(timezone.utc) + timedelta(seconds=step_delay)
                                        # We don't need to validate window here, worker will do it
                                        new_step = EmailStep(
                                            sequence_id=db_sequence.id,
                                            lead_id=db_lead.id,
                                            step_index=next_idx,
                                            scheduled_utc=next_scheduled,
                                            status="pending"
                                        )
                                        db.add(new_step)
                                        break # Schedule only one ahead
                                    
                                    db.add(db_lead)
                                
                                await db.commit()
                        except Exception as send_err:
                            raise HTTPException(status_code=502, detail=f"SMTP send failed: {send_err!s}")
            return {
                "status": "completed",
                "agent_response": agent_response,
                "email_drafts": email_drafts,
                "email_draft": email_drafts[0] if email_drafts else {"subject": "", "body": ""},
                "email_sent": email_sent,
                "email_skip_reason": email_skip_reason,
                "items": []
            }
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    # No sequence_id: run AI agent and send its first draft
    try:
        context = f"""
        Influencer Name: {request.influencer.name}
        Email: {request.influencer.email}
        Platform: {request.influencer.platform}
        Category: {request.influencer.category}
        Product Line: {request.product_line}
        Sender Name: {current_user.full_name}
        Notes: {request.additional_notes or 'None'}
        """
        from agents import Runner
        result = await Runner.run(
            starting_agent=outreach_agent,
            input=f"Please start the outreach for this influencer: {context}"
        )
        agent_response = result.final_output or ""

        for item in result.new_items:
            if hasattr(item, "raw_item") and hasattr(item.raw_item, "name") and item.raw_item.name == "send_email":
                import json
                try:
                    args = json.loads(item.raw_item.arguments)
                    email_drafts.append({
                        "subject": args.get("subject", ""),
                        "body": args.get("body", "")
                    })
                except Exception:
                    continue

        if not email_drafts:
            email_skip_reason = "no_draft"
        else:
            from .services.email_sender import send_email, is_smtp_configured
            first = email_drafts[0]
            subject = (first.get("subject") or "Partnership opportunity").strip() or "Partnership opportunity"
            body = (first.get("body") or "").strip()

            # --- Placeholder Replacement ---
            first_name = (request.influencer.name or "there").strip().split()[0]
            your_name = (request.your_name or current_user.full_name or os.getenv("SENDER_NAME") or "CreatorPulse Team").strip()
            your_brand = (request.your_brand or (current_user.brand.name if current_user.brand else None) or os.getenv("SENDER_BRAND") or "Our Brand").strip()
            contact_info = (request.contact_information or current_user.email or os.getenv("SENDER_CONTACT") or "").strip()
            
            subject, body = _render_sequence_email(
                subject, body, first_name, your_name, your_brand, contact_info
            )
            # -------------------------------
            if not body and agent_response:
                body = agent_response.strip()
                # Render placeholders in agent_response as well
                subject, body = _render_sequence_email(
                    subject, body, first_name, your_name, your_brand, contact_info
                )
            if not body:
                email_skip_reason = "empty_draft"
            elif not is_smtp_configured():
                email_skip_reason = "smtp_not_configured"
            else:
                try:
                    msg_id = await send_email(to_email, subject, body)
                    if not msg_id:
                        email_skip_reason = "smtp_not_configured"
                        email_sent = False
                    else:
                        email_sent = True
                        # Log to DB
                        log_entry = EmailLogModel(
                            sequence_id=request.sequence_id or 0,
                            recipient_email=to_email,
                            recipient_name=request.influencer.name,
                            subject=subject,
                            body=body,
                            message_id=msg_id,
                            status="Sent",
                            user_id=current_user.id
                        )
                        db.add(log_entry)
                        activity_entry = ActivityLogModel(
                            sequence_id=request.sequence_id or 0,
                            action=f"sent an automated outreach email to {request.influencer.name}.",
                            user_id=current_user.id
                        )
                        db.add(activity_entry)
                        await db.commit()
                except Exception as send_err:
                    raise HTTPException(status_code=502, detail=f"Email draft generated but SMTP send failed: {send_err!s}")

        return {
            "status": "completed",
            "agent_response": agent_response,
            "email_drafts": email_drafts,
            "email_draft": email_drafts[0] if email_drafts else {"subject": "", "body": ""},
            "email_sent": email_sent,
            "email_skip_reason": email_skip_reason,
            "items": [item.to_dict() if hasattr(item, "to_dict") else str(item) for item in result.new_items]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-email")
async def generate_email(
    request: EmailPromptRequest,
    current_user: Annotated[models.User, Depends(auth.get_current_user)]
):
    """
    Generate a single email based on a user prompt.
    """
    try:
        from agents import Runner
        from .ai.agents import email_generator_agent
        
        # Run the agent
        result = await Runner.run(
            starting_agent=email_generator_agent,
            input=f"User Prompt: {request.prompt}\nContext: {request.context or 'None'}"
        )

        # Extract email draft
        email_draft = {"subject": "", "body": ""}
        for item in result.new_items:
            if hasattr(item, "raw_item") and hasattr(item.raw_item, "name") and item.raw_item.name == "send_email":
                import json
                try:
                    args = json.loads(item.raw_item.arguments)
                    email_draft["subject"] = args.get("subject", "")
                    email_draft["body"] = args.get("body", "")
                    break
                except:
                    continue
        
        if not email_draft["body"]:
             # If tool wasn't called, use the final output as body
             email_draft["body"] = result.final_output

        return {
            "status": "completed",
            "email_draft": email_draft
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat_with_agent(
    request: ChatRequest,
    current_user: Annotated[models.User, Depends(auth.get_current_user)]
):
    """
    Chat with the System Data Agent to get real-time info about the application.
    """
    try:
        from agents import Runner
        
        # Run the agent
        print(f"DEBUG: /chat endpoint called. User ID: {current_user.id}")
        agent = get_system_agent(current_user.id)
        result = await Runner.run(
            starting_agent=agent,
            input=f"User Message: {request.message}\nContext: {request.context or 'None'}"
        )
        
        return {
            "status": "completed",
            "response": result.final_output
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/leads", response_model=schemas.Lead)
async def create_lead(
    lead_in: schemas.LeadCreate, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # Verify sequence ownership
    res_seq = await db.execute(select(models.Sequence).where(models.Sequence.id == lead_in.sequence_id, models.Sequence.user_id == current_user.id))
    sequence = res_seq.scalar_one_or_none()
    if not sequence:
        raise HTTPException(status_code=403, detail="Not authorized to add leads to this sequence")

    # Create the lead
    lead_data = lead_in.dict()
    if "user_id" in lead_data:
        del lead_data["user_id"]
    lead = models.Lead(**lead_data, user_id=current_user.id)
    db.add(lead)
    
    # Update sequence leads count
    sequence.leads_count += 1
    # Log activity
    log_entry = ActivityLogModel(
        sequence_id=lead_in.sequence_id,
        action=f"added a new lead: {lead.name}.",
        user_id=current_user.id
    )
    db.add(log_entry)
        
    await db.commit()
    await db.refresh(lead)

    # Trigger automation AFTER commit if the sequence is active
    if sequence and sequence.status == "Active":
        asyncio.create_task(_start_automation_for_sequence(sequence.id))

    return lead

@app.get("/sequences/{sequence_id}/leads", response_model=List[schemas.Lead])
async def get_sequence_leads(
    sequence_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # Verify sequence ownership
    seq_res = await db.execute(select(models.Sequence).where(models.Sequence.id == sequence_id, models.Sequence.user_id == current_user.id))
    if not seq_res.scalars().first():
        raise HTTPException(status_code=403, detail="Not authorized to access this sequence")
        
    result = await db.execute(select(models.Lead).where(models.Lead.sequence_id == sequence_id))
    return result.scalars().all()

@app.put("/leads/{lead_id}", response_model=schemas.Lead)
async def update_lead(
    lead_id: int, 
    lead_update: schemas.LeadUpdate, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(models.Lead).where(models.Lead.id == lead_id, models.Lead.user_id == current_user.id))
    db_lead = result.scalars().first()
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    update_data = lead_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_lead, key, value)
    
    await db.commit()
    await db.refresh(db_lead)
    return db_lead

@app.post("/leads/batch-update")
async def batch_update_leads(
    update_in: schemas.BatchLeadUpdate, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    from sqlalchemy import update as sqlalchemy_update
    
    stmt = (
        sqlalchemy_update(models.Lead)
        .where(models.Lead.id.in_(update_in.lead_ids), models.Lead.user_id == current_user.id)
        .values(stage=update_in.stage)
    )
    await db.execute(stmt)
    await db.commit()
    return {"message": f"Successfully updated {len(update_in.lead_ids)} leads"}

@app.get("/sequences/{sequence_id}/emails", response_model=List[schemas.ConversationItem])
async def get_sequence_emails(
    sequence_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # Verify sequence ownership
    res_seq = await db.execute(select(models.Sequence).where(models.Sequence.id == sequence_id, models.Sequence.user_id == current_user.id))
    sequence = res_seq.scalars().first()
    if not sequence:
        raise HTTPException(status_code=403, detail="Not authorized to access this sequence")

    # 1. Fetch Outbound Email Logs
    res_logs = await db.execute(
        select(EmailLogModel)
        .where(EmailLogModel.sequence_id == sequence_id)
    )
    email_logs = res_logs.scalars().all()

    # 2. Fetch Inbound Replies
    # First get all lead IDs for this sequence
    res_leads = await db.execute(
        select(LeadModel.id, LeadModel.name)
        .where(LeadModel.sequence_id == sequence_id)
    )
    leads_info = {lead_id: name for lead_id, name in res_leads.all()}
    lead_ids = list(leads_info.keys())

    replies = []
    if lead_ids:
        res_replies = await db.execute(
            select(ReplyModel)
            .where(ReplyModel.lead_id.in_(lead_ids))
        )
        replies = res_replies.scalars().all()

    # 3. Merge and Normalize into ConversationItems
    items = []
    
    # Add Outbound
    for log in email_logs:
        items.append(schemas.ConversationItem(
            id=f"out_{log.id}",
            lead_id=None, # Or find it if needed
            sender_email=current_user.email,
            recipient_email=log.recipient_email,
            subject=log.subject,
            body=log.body,
            timestamp=log.created_at,
            direction="outbound",
            is_read=True
        ))
        
    # Add Inbound
    for reply in replies:
        items.append(schemas.ConversationItem(
            id=f"in_{reply.id}",
            lead_id=reply.lead_id,
            sender_email=reply.sender_email,
            recipient_email=current_user.email,
            subject=reply.subject,
            body=reply.body,
            timestamp=reply.received_at,
            direction="inbound",
            is_read=reply.is_read
        ))

    # 4. Sort by timestamp descending
    items.sort(key=lambda x: x.timestamp, reverse=True)
    return items

@app.get("/sequences/{sequence_id}/activities", response_model=List[ActivityLogSchema])
async def get_sequence_activities(
    sequence_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # Verify sequence ownership
    res_seq = await db.execute(select(models.Sequence).where(models.Sequence.id == sequence_id, models.Sequence.user_id == current_user.id))
    if not res_seq.scalars().first():
        raise HTTPException(status_code=403, detail="Not authorized to access this sequence")

    result = await db.execute(select(ActivityLogModel).where(ActivityLogModel.sequence_id == sequence_id).order_by(ActivityLogModel.created_at.desc()))
    return result.scalars().all()

@app.get("/creators", response_model=List[CreatorSchema])
async def get_creators(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(CreatorModel)
        .filter(CreatorModel.user_id == current_user.id)
        .order_by(CreatorModel.created_at.desc())
    )
    return result.scalars().all()
# --- Reply/Inbox Endpoints ---

@app.post("/replies", response_model=ReplySchema)
async def create_reply(reply: ReplyCreate, db: AsyncSession = Depends(get_db)):
    """
    Simulate receiving a reply (or webhook endpoint).
    Finds the lead by email, updates status to 'Replied', stops sequence, logs reply.
    """
    # 1. Find the lead by email, prioritizing those with recent email logs
    # This matches the stricter logic in the email listener
    log_stmt = select(EmailLogModel).where(
        EmailLogModel.recipient_email.ilike(reply.sender_email)
    ).order_by(EmailLogModel.created_at.desc())
    log_res = await db.execute(log_stmt)
    recent_log = log_res.scalars().first()
    
    lead = None
    if recent_log:
        lead_stmt = select(LeadModel).where(
            LeadModel.sequence_id == recent_log.sequence_id,
            LeadModel.email.ilike(reply.sender_email)
        )
        lead_res = await db.execute(lead_stmt)
        lead = lead_res.scalars().first()
        
    if not lead:
        # Fallback to loose match if no log found (for manual creators perhaps)
        stmt = select(LeadModel).where(LeadModel.email.ilike(reply.sender_email)).order_by(LeadModel.id.desc())
        result = await db.execute(stmt)
        lead = result.scalars().first()
    
    lead_id = None
    if lead:
        lead_id = lead.id
        
        # Update Lead Status
        if lead.stage != "Replied":
            lead.stage = "Replied"
            lead.last_activity = "Replied just now"
            db.add(lead)
            
            # Update Sequence Stats if lead is in a sequence
            if lead.sequence_id:
                stmt_seq = select(SequenceModel).where(SequenceModel.id == lead.sequence_id)
                res_seq = await db.execute(stmt_seq)
                sequence = res_seq.scalars().first()
                if sequence:
                    # Increment replied count
                    sequence.replied_count = (sequence.replied_count or 0) + 1
                    # Recalculate rate? Or do it lazily.
                    if sequence.leads_count > 0:
                        sequence.reply_rate = (sequence.replied_count / sequence.leads_count) * 100
                    db.add(sequence)

            # Log Activity
            log = ActivityLogModel(
                sequence_id=lead.sequence_id or 0,
                user="System", # or the lead name
                action=f"Reply received from {lead.name}",
                user_id=lead.user_id if lead else 0
            )
            db.add(log)

    # 2. Create Reply Record
    db_reply = ReplyModel(
        lead_id=lead_id,
        sender_email=reply.sender_email,
        subject=reply.subject,
        body=reply.body,
        is_read=False,
        user_id=lead.user_id if lead else None
    )
    db.add(db_reply)
    await db.commit()
    await db.refresh(db_reply)
    
    return db_reply

@app.get("/replies", response_model=List[schemas.ConversationItem])
async def get_replies(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # 1. Fetch leads map (email -> id) to link outgoing emails
    lead_stmt = select(LeadModel.email, LeadModel.id).where(LeadModel.user_id == current_user.id)
    lead_res = await db.execute(lead_stmt)
    email_to_lead_id = {email.lower(): lid for email, lid in lead_res.all()}

    # 2. Fetch Incoming Replies
    reply_stmt = select(ReplyModel).where(ReplyModel.user_id == current_user.id)
    reply_res = await db.execute(reply_stmt)
    replies = reply_res.scalars().all()

    # 3. Fetch Outgoing Emails
    email_stmt = select(EmailLogModel).where(EmailLogModel.user_id == current_user.id)
    email_res = await db.execute(email_stmt)
    emails = email_res.scalars().all()

    items = []

    # Map Replies (Inbound from Creator)
    for r in replies:
        sender = r.sender_email
        if not r.lead_id and sender:
             # Try to link if missing (should be there though)
             r.lead_id = email_to_lead_id.get(sender.lower())
        
        items.append(schemas.ConversationItem(
            id=f"reply_{r.id}",
            lead_id=r.lead_id, 
            sender_email=r.sender_email,
            recipient_email=current_user.email or "you@example.com",
            subject=r.subject,
            body=r.body,
            timestamp=r.received_at, # Using received_at
            direction="inbound", 
            is_read=r.is_read
        ))

    # Map Emails (Outbound from User)
    for e in emails:
        # Match by recipient email
        lid = None
        if e.recipient_email:
            lid = email_to_lead_id.get(e.recipient_email.lower())
            
        # Only include if linked to a lead or we want all?
        # Let's include all, frontend can filter.
        # But for inbox which is lead-centric, having lead_id helps.
        
        items.append(schemas.ConversationItem(
            id=f"email_{e.id}",
            lead_id=lid, 
            sender_email=current_user.email or "you@example.com",
            recipient_email=e.recipient_email,
            subject=e.subject,
            body=e.body,
            timestamp=e.created_at, # Using created_at
            direction="outbound", 
            is_read=True
        ))
    
    # Sort descending (newest first)
    items.sort(key=lambda x: x.timestamp or datetime.min, reverse=True)

    return items

@app.get("/leads/{lead_id}/suggestion", response_model=schemas.SuggestionResponse)
async def get_reply_suggestion(
    lead_id: int,
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # 1. Fetch lead
    lead_stmt = select(LeadModel).where(LeadModel.id == lead_id, LeadModel.user_id == current_user.id)
    lead_res = await db.execute(lead_stmt)
    lead = lead_res.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    # 2. Fetch history (Outgoing logs + Incoming replies)
    # Outgoing
    out_stmt = select(EmailLogModel).where(
        EmailLogModel.recipient_email.ilike(lead.email), 
        EmailLogModel.user_id == current_user.id
    ).order_by(EmailLogModel.created_at.asc())
    out_res = await db.execute(out_stmt)
    out_emails = out_res.scalars().all()
    
    # Incoming
    in_stmt = select(ReplyModel).where(
        ReplyModel.lead_id == lead.id, 
        ReplyModel.user_id == current_user.id
    ).order_by(ReplyModel.received_at.asc())
    in_res = await db.execute(in_stmt)
    in_replies = in_res.scalars().all()
    
    # Construct conversation context
    history_context = ""
    for email in out_emails:
        history_context += f"Me (Outreach): {email.body}\n"
    for reply in in_replies:
        history_context += f"{lead.name} (Reply): {reply.body}\n"
        
    if not history_context:
        return {"suggestion": "Start by reaching out to this lead!", "confidence": 100}

    # 3. Call OpenAI
    # 3. Call AI Agent (Reply Agent)
    try:
        from agents import Runner
        from .ai.agents import reply_agent
        
        prompt = f"""
        Partner Name: {lead.name}
        Sender Name: {current_user.full_name}
        Conversation history:
        {history_context}
        
        Please suggest the next response.
        """
        
        result = await Runner.run(
            starting_agent=reply_agent,
            input=prompt
        )
        
        # Extract suggestion from tool call
        suggestion = "I suggest following up to coordinate the next steps."
        confidence = 50
        
        for item in result.new_items:
            if hasattr(item, "raw_item") and hasattr(item.raw_item, "name") and item.raw_item.name == "report_suggestion":
                import json
                try:
                    args = json.loads(item.raw_item.arguments)
                    suggestion = args.get("suggestion", suggestion)
                    confidence = args.get("confidence", confidence)
                    break
                except:
                    continue
                    
        return {"suggestion": suggestion, "confidence": confidence}


    except Exception as e:
        print(f"Error generating suggestion: {e}")
        return {"suggestion": "I suggest following up to coordinate the next steps.", "confidence": 50}

@app.post("/creators", response_model=CreatorSchema)
async def create_creator(
    creator: CreatorCreateSchema, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    data = getattr(creator, "model_dump", creator.dict)()
    db_creator = CreatorModel(**data, user_id=current_user.id)
    db.add(db_creator)
    await db.commit()
    await db.refresh(db_creator)
    return db_creator

@app.post("/creators/batch", response_model=List[CreatorSchema])
async def batch_create_creators(
    creators: List[CreatorCreateSchema],
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """
    Bulk create creators from a list (e.g. from a CSV import).
    """
    db_creators = []
    for creator in creators:
        data = getattr(creator, "model_dump", creator.dict)()
        db_creator = CreatorModel(**data, user_id=current_user.id)
        db.add(db_creator)
        db_creators.append(db_creator)
    
    await db.commit()
    for c in db_creators:
        await db.refresh(c)
    return db_creators

@app.get("/leads", response_model=List[schemas.Lead])
async def get_leads(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """
    Get all leads across all sequences, including sequence name.
    """
    # 1. Fetch sequence leads
    stmt = (
        select(models.Lead, models.Sequence.name)
        .outerjoin(models.Sequence, models.Lead.sequence_id == models.Sequence.id)
        .where(models.Lead.user_id == current_user.id)
        .order_by(models.Lead.created_at.desc())
    )
    result = await db.execute(stmt)
    rows = result.all()
    
    leads_out = []
    for row in rows:
        lead_obj = row[0]
        seq_name = row[1]
        lead_obj.sequence_name = seq_name
        lead_obj.type = "lead"
        leads_out.append(lead_obj)

    # 2. Fetch creators (manual leads)
    stmt_creators = (
        select(models.Creator)
        .where(models.Creator.user_id == current_user.id)
        .order_by(models.Creator.created_at.desc())
    )
    result_creators = await db.execute(stmt_creators)
    creators = result_creators.scalars().all()

    for c in creators:
        # Map Creator model to Lead schema
        # We need to construct a Lead-compatible object or dict.
        # Since we return ORM objects usually, constructing a dict that matches schema is safer if mixing.
        # However, for Pydantic validation, we can just use a dict.
        lead_dict = {
            "id": c.id,
            "sequence_id": 0, # Manual creators don't belong to a sequence yet
            "sequence_name": "Manual",
            "name": c.name,
            "email": c.email,
            "platform": c.platform or "direct",
            "stage": c.stage,
            "last_activity": "Just added",
            "avatar": None,
            "created_at": c.created_at,
            "type": "creator",
            "score": c.score,
            "avg_likes": c.avg_likes,
            "brand_safe": c.brand_safe,
            "response_time": c.response_time,
            "engagement": c.engagement
        }
        leads_out.append(lead_dict)

    # Sort combined list by created_at desc
    leads_out.sort(key=lambda x: x.created_at if hasattr(x, "created_at") else x["created_at"], reverse=True)

    return leads_out

@app.get("/analytics", response_model=schemas.AnalyticsResponse)
async def get_analytics(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    time_range: str = Query("30d"),
    db: AsyncSession = Depends(get_db)
):
    """
    Get real-time analytics data.
    """
    from datetime import datetime, timedelta, timezone
    from sqlalchemy import func
    
    try:
        # Determine days to look back
        days_back = 30
        if time_range == "7d":
            days_back = 7
        elif time_range == "90d":
            days_back = 90
            
        today = datetime.now(timezone.utc)
        start_date = today - timedelta(days=days_back)
        
        # 1. KPI Metrics
        # Fetch all leads for basic counts
        result_leads = await db.execute(select(models.Lead).filter(models.Lead.user_id == current_user.id))
        all_leads = result_leads.scalars().all()
        total_creators = len(all_leads)
        
        contacted_count = sum(1 for l in all_leads if (l.stage or "") not in ["Cold", "New", ""] and l.last_activity != "Just added")

        # Fetch all replies for accurate count and attribution
        all_replies_result = await db.execute(select(models.Reply.lead_id).filter(models.Reply.user_id == current_user.id))
        all_reply_lead_ids = all_replies_result.scalars().all()
        total_replies = len(all_reply_lead_ids)
        
        avg_reply_rate = (total_replies / total_creators * 100) if total_creators > 0 else 0.0
        
        # Interest & Deals
        stage_counts = {"Cold": 0, "Contacted": 0, "Replied": 0, "Interested": 0, "Meeting": 0, "Deal": 0}
        for lead in all_leads:
            s = lead.stage or "Cold"
            if s in stage_counts:
                stage_counts[s] += 1
        
        interested_count = stage_counts.get("Replied", 0) + stage_counts.get("Interested", 0) + stage_counts.get("Meeting", 0) + stage_counts.get("Deal", 0)
        interested_rate = (interested_count / total_creators * 100) if total_creators else 0.0
        
        # Email Stats (Sequence-based)
        result_seq = await db.execute(select(models.Sequence).filter(models.Sequence.user_id == current_user.id))
        sequences = result_seq.scalars().all()
        total_leads_in_sequences = sum(s.leads_count or 0 for s in sequences)
        weighted_open_sum = sum((s.leads_count or 0) * (s.open_rate or 0.0) for s in sequences)
        avg_open_rate = (weighted_open_sum / total_leads_in_sequences) if total_leads_in_sequences > 0 else 0.0

        # Bounce Rate Calculations
        total_sent_logs = await db.execute(select(func.count(models.EmailLog.id)).where(models.EmailLog.user_id == current_user.id))
        total_sent_count = total_sent_logs.scalar() or 0
        
        total_bounced_logs = await db.execute(select(func.count(models.EmailLog.id)).where(models.EmailLog.user_id == current_user.id, models.EmailLog.status == "Bounced"))
        total_bounced_count = total_bounced_logs.scalar() or 0
        
        real_bounce_rate = (total_bounced_count / total_sent_count * 100) if total_sent_count > 0 else 0.0
        
        kpi = schemas.KpiMetrics(
            open_rate=float(round(avg_open_rate, 1)),
            reply_rate=float(round(avg_reply_rate, 1)),
            click_rate=0.0,
            bounce_rate=float(round(real_bounce_rate, 1)),
            interested_percent=float(round(interested_rate, 1)),
            live_deals=int(stage_counts.get("Deal", 0)),
            creator_outreach=int(contacted_count),
            positive_replies=int(interested_count),
            collabs=int(stage_counts.get("Deal", 0)),
            brand_health=0,
            ai_capacity=0,
            total_campaigns=len(sequences)
        )

        # 2. Daily Stats (Chart)
        daily_stats = {}
        chart_days = min(days_back, 30)
        chart_start = today - timedelta(days=chart_days - 1)
        
        for i in range(chart_days):
            day = (chart_start + timedelta(days=i)).strftime("%b %d")
            daily_stats[day] = {"sent": 0, "reply": 0, "positive": 0}

        # Populate Activity (Using Sent emails as proxy for activity volume if needed, or just opens if tracked)
        # Using Sent for now to show graph activity
        result_logs = await db.execute(
            select(models.EmailLog)
            .where(
                models.EmailLog.created_at >= chart_start,
                models.EmailLog.user_id == current_user.id
            )
        )
        logs = result_logs.scalars().all()
        for log in logs:
            if log.created_at:
                day_str = log.created_at.strftime("%b %d")
                if day_str in daily_stats:
                    daily_stats[day_str]["sent"] += 1

        # Populate Replies
        result_replies = await db.execute(
            select(models.Reply)
            .where(
                models.Reply.received_at >= chart_start,
                models.Reply.user_id == current_user.id
            )
        )
        replies_list = result_replies.scalars().all()
        for r in replies_list:
            if r.received_at:
                day_str = r.received_at.strftime("%b %d")
                if day_str in daily_stats:
                    daily_stats[day_str]["reply"] += 1

        # Populate positive/interested from ActivityLog 
        # (Assuming 'interested' or 'deal' in action text implies positive movement)
        result_positive_activity = await db.execute(
            select(models.ActivityLog)
            .where(
                models.ActivityLog.created_at >= chart_start,
                models.ActivityLog.user_id == current_user.id
            )
        )
        pos_activities = result_positive_activity.scalars().all()
        for act in pos_activities:
            if act.created_at:
                action_lower = (act.action or "").lower()
                if "interested" in action_lower or "deal" in action_lower or "meeting" in action_lower:
                    day_str = act.created_at.strftime("%b %d")
                    if day_str in daily_stats:
                        daily_stats[day_str]["positive"] += 1
        
        outreach_data = []
        for day, stats_dict in daily_stats.items():
            outreach_data.append(schemas.DailyOutreach(
                name=day,
                sent=int(stats_dict["sent"]),
                reply=int(stats_dict["reply"]),
                positive=int(stats_dict["positive"])
            ))

        # 3. Funnel Data
        funnel_data = [
            schemas.FunnelStage(name="Creators", value=total_creators, percent=100),
            schemas.FunnelStage(name="Contacted", value=int(total_sent_count), percent=int(contacted_count/total_creators*100) if total_creators else 0),
            schemas.FunnelStage(name="Opened", value=int(weighted_open_sum), percent=int(avg_open_rate)),
            schemas.FunnelStage(name="Replied", value=total_replies, percent=int(avg_reply_rate)),
            schemas.FunnelStage(name="Vetted", value=interested_count, percent=int(interested_rate)),
            schemas.FunnelStage(name="Collabs", value=stage_counts.get("Deal", 0), percent=int(stage_counts.get("Deal", 0)/total_creators*100) if total_creators else 0),
        ]

        # Pre-calculate reply counts per lead for sequence attribution
        reply_counts = {}
        for lid in all_reply_lead_ids:
            if lid:
                reply_counts[lid] = reply_counts.get(lid, 0) + 1

        campaign_metrics = []
        top_sequences = sorted(sequences, key=lambda s: s.last_active or datetime.min.replace(tzinfo=timezone.utc), reverse=True)[:5]

        for seq in top_sequences:
            # Calculate meetings/deals dynamically for this sequence
            # (Leads in this sequence that are in 'Meeting' or 'Deal' stage)
            seq_deals_count = sum(1 for l in all_leads if l.sequence_id == seq.id and (l.stage in ["Meeting", "Deal"]))
            
            # Calculate replies dynamically for this sequence
            seq_replies_count = sum(reply_counts.get(l.id, 0) for l in all_leads if l.sequence_id == seq.id)
            
            campaign_metrics.append(schemas.CampaignPerformance(
                name=str(seq.name or "Untitled"),
                leads=int(seq.leads_count or 0),
                replies=seq_replies_count,
                meetings=seq_deals_count,
                health=int(seq.open_rate or 0.0),
                trend="+0%"
            ))

        thirty_days_ago = today - timedelta(days=30)
        result_all_logs = await db.execute(
            select(models.EmailLog)
            .join(models.Sequence, models.EmailLog.sequence_id == models.Sequence.id)
            .where(
                models.EmailLog.created_at >= thirty_days_ago,
                models.Sequence.user_id == current_user.id
            )
        )
        all_logs = result_all_logs.scalars().all()
        
        sent_count = sum(1 for log in all_logs if (log.status or "") in ["Sent", "Delivered", "Opened", "Replied"])
        bounced_count = sum(1 for log in all_logs if (log.status or "") == "Bounced")
        failed_count = sum(1 for log in all_logs if (log.status or "") == "Failed")
        
        if not all_logs:
            deliverability_data = [
                schemas.DeliverabilityMetric(name="Healthy", value=100, color="hsl(var(--secondary))"),
                schemas.DeliverabilityMetric(name="At Risk", value=0, color="#f59e0b"),
                schemas.DeliverabilityMetric(name="Failed", value=0, color="#ef4444")
            ]
        else:
            deliverability_data = [
                schemas.DeliverabilityMetric(name="Healthy", value=int(sent_count), color="hsl(var(--secondary))"),
                schemas.DeliverabilityMetric(name="At Risk", value=0, color="#f59e0b"),
                schemas.DeliverabilityMetric(name="Failed", value=int(bounced_count + failed_count), color="#ef4444")
            ]

        # 6. Recent Activity
        result_activities = await db.execute(
            select(models.ActivityLog)
            .join(models.Sequence, models.ActivityLog.sequence_id == models.Sequence.id)
            .filter(models.Sequence.user_id == current_user.id)
            .order_by(models.ActivityLog.created_at.desc())
            .limit(10)
        )
        db_activities = result_activities.scalars().all()
        
        recent_activities_out = []
        for act in db_activities:
            icon_name = "Rocket"
            color = "bg-primary/10 text-primary"
            act_type = "Outreach"
            
            action_text = str(act.action or "Activity")
            lower_action = action_text.lower()
            if any(k in lower_action for k in ["data", "sync", "syncing"]):
                icon_name = "Globe"
                color = "bg-accent/10 text-accent"
                act_type = "Data"
            elif any(k in lower_action for k in ["system", "engine", "autopilot"]):
                icon_name = "BrainCircuit"
                color = "bg-secondary/10 text-secondary"
                act_type = "System"
            elif any(k in lower_action for k in ["success", "booked", "collab", "deal"]):
                icon_name = "Calendar"
                color = "bg-emerald-500/10 text-emerald-500"
                act_type = "Success"
            elif any(k in lower_action for k in ["audit", "security", "guard"]):
                icon_name = "Lock"
                color = "bg-muted text-muted-foreground"
                act_type = "Security"

            act_created = act.created_at or today
            if act_created.tzinfo is None:
                act_created = act_created.replace(tzinfo=timezone.utc)
            diff = today - act_created
            sec = diff.total_seconds()
            if sec < 60:
                time_str = "Just now"
            elif sec < 3600:
                time_str = f"{int(sec // 60)}m ago"
            elif sec < 86400:
                time_str = f"{int(sec // 3600)}h ago"
            else:
                time_str = f"{int(sec // 86400)}d ago"

            recent_activities_out.append(schemas.RecentActivity(
                id=int(act.id),
                action=action_text,
                time=time_str,
                type=act_type,
                icon_name=icon_name,
                color=color
            ))

        # 7. Attention Items
        result_attention = await db.execute(
            select(models.Lead)
            .filter(
                models.Lead.stage.in_(["Replied", "Interested"]),
                models.Lead.user_id == current_user.id
            )
            .order_by(models.Lead.created_at.desc())
            .limit(5)
        )
        db_attention_leads = result_attention.scalars().all()
        
        attention_items_out = []
        for lead in db_attention_leads:
            title = "New Reply" if (lead.stage or "") == "Replied" else "Interest Detected"
            type_val = "ambiguous" if (lead.stage or "") == "Replied" else "positive"
            icon_name = "MessageSquare" if (lead.stage or "") == "Replied" else "Sparkles"
            action = "Review" if (lead.stage or "") == "Replied" else "Approve"
            
            lead_created = lead.created_at or today
            if lead_created.tzinfo is None:
                lead_created = lead_created.replace(tzinfo=timezone.utc)
            diff = today - lead_created
            sec = diff.total_seconds()
            if sec < 3600:
                time_str = f"{int(max(1, sec // 60))}m ago"
            elif sec < 86400:
                time_str = f"{int(sec // 3600)}h ago"
            else:
                time_str = f"{int(sec // 86400)}d ago"

            attention_items_out.append(schemas.AttentionItem(
                id=int(lead.id),
                title=title,
                lead=str(lead.name or "Unknown"),
                company=str(lead.platform.capitalize() if lead.platform else "Direct"),
                time=time_str,
                type=type_val,
                icon_name=icon_name,
                action=action
            ))
            
        return schemas.AnalyticsResponse(
            kpi=kpi,
            outreach_data=outreach_data,
            funnel_data=funnel_data,
            campaign_performance=campaign_metrics,
            deliverability_data=deliverability_data,
            recent_activities=recent_activities_out,
            attention_items=attention_items_out
        )
    except Exception as e:
        # Emergency logging effort
        with open("backend_debug_err.log", "a") as f:
            import traceback, sys
            f.write(f"\n--- ERROR {datetime.now()} ---\n")
            f.write(f"Type: {type(e).__name__}\n")
            f.write(f"Arg: {str(e)}\n")
            traceback.print_exc(file=f)
        raise HTTPException(status_code=500, detail=f"Internal Analytics Error: {str(e)}")

@app.post("/onboarding/analyze")
async def analyze_company(
    request: OnboardingAnalysisRequest,
    current_user: Annotated[models.User, Depends(auth.get_current_user)]
):
    """
    Analyze a company website or name to extract business intelligence.
    """
    try:
        # Utilize the onboarding agent
        data = await extract_business_intelligence(request.urls)
        return {"status": "success", "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/leads/{lead_id}/reply")
async def send_lead_reply(
    lead_id: int,
    reply_data: schemas.ReplySendRequest,
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    # 1. Fetch lead
    result = await db.execute(select(models.Lead).where(models.Lead.id == lead_id, models.Lead.user_id == current_user.id))
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    if not lead.email:
         raise HTTPException(status_code=400, detail="Lead has no email address")

    # 2. Render and Send Email
    from .services.email_sender import send_email
    try:
        subject = reply_data.subject or "Re: Partnership Opportunity"
        body = reply_data.body
        
        # We render the email to replace any placeholders like [First Name] or {{recipient}}
        first_name = (lead.name or "there").strip().split()[0]
        your_name = (current_user.full_name or os.getenv("SENDER_NAME") or "CreatorPulse Team").strip()
        your_brand = ((current_user.brand.name if current_user.brand else None) or os.getenv("SENDER_BRAND") or "Our Brand").strip()
        contact_info = (current_user.email or os.getenv("SENDER_CONTACT") or "").strip()
        
        subject, body = _render_sequence_email(
            subject, body, first_name, your_name, your_brand, contact_info
        )
        
        msg_id = await send_email(lead.email, subject, body)
        if not msg_id:
            raise HTTPException(status_code=500, detail="Failed to send email via SMTP provider")
        email_sent = True
    except Exception as e:
        print(f"Error sending reply: {e}")
        raise HTTPException(status_code=500, detail=f"Error sending email: {str(e)}")

    # 3. Log Email
    log_entry = models.EmailLog(
        sequence_id=lead.sequence_id or 0,
        recipient_email=lead.email,
        recipient_name=lead.name,
        subject=subject,
        body=body,
        message_id=msg_id,
        status="Sent",
        user_id=current_user.id
    )
    db.add(log_entry)

    # 4. Log Activity
    activity_entry = models.ActivityLog(
        sequence_id=lead.sequence_id or 0,
        user="You",
        action=f"sent a manual reply to {lead.name}",
        user_id=current_user.id
    )
    db.add(activity_entry)
    
    # 5. Update Lead Status
    if reply_data.status:
        lead.stage = reply_data.status
    
    lead.last_activity = "Manual reply sent"
    db.add(lead)
    
    await db.commit()
    
    return {"message": "Reply sent successfully", "status": "sent"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
