from pydantic import BaseModel, Field, validator
from typing import List, Optional, Any, Union, Literal
from datetime import datetime

class BrandBase(BaseModel):
    name: str
    website: str
    industry: Optional[str] = None
    location: Optional[str] = None
    summary: Optional[str] = None
    products: Optional[List[str]] = None
    services: Optional[List[str]] = None
    budget: Optional[str] = None
    tier: Optional[str] = None

class BrandCreate(BrandBase):
    pass

class Brand(BrandBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: str
    full_name: str

class UserCreate(UserBase):
    password: str
    role: Optional[str] = "campaign_manager"  # "admin" | "campaign_manager"

class User(UserBase):
    id: int
    role: str = "campaign_manager"
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserOut(User):
    brand: Optional[Brand] = None

class Token(BaseModel):
    access_token: str
    token_type: str
    role: Optional[str] = None

class TokenData(BaseModel):
    email: Union[str, None] = None
    role: Union[str, None] = None


# --- FR-01: Admin User Management & Password Reset Schemas (UC-01, NFR-02) ---
class AdminUserCreate(BaseModel):
    email: str
    full_name: str = Field(..., min_length=1, max_length=120)
    password: str = Field(..., min_length=8, max_length=128)
    role: Literal["admin", "campaign_manager"] = "campaign_manager"


class AdminUserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=120)
    role: Optional[Literal["admin", "campaign_manager"]] = None
    is_active: Optional[bool] = None


class AdminUserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str = "campaign_manager"
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class PasswordResetRequest(BaseModel):
    email: str


class PasswordResetRequestResponse(BaseModel):
    message: str
    sandbox_mode: bool = False
    sandbox_code: Optional[str] = None


class PasswordResetConfirm(BaseModel):
    email: str
    code: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=8, max_length=128)


# --- FR-03 / UC-03: Bulk Creator Dataset Import (CSV) Schemas ---
class CsvPreviewRow(BaseModel):
    row_number: int
    handle: str
    name: str
    platform: str
    niche: Optional[str] = None
    followers: int = 0
    engagement_rate: float = 0.0
    country: Optional[str] = None
    email: Optional[str] = None
    status: Literal["valid", "duplicate", "invalid"]
    error: Optional[str] = None


class CsvImportPreviewResponse(BaseModel):
    valid: bool
    filename: str
    headers: List[str] = []
    missing_columns: List[str] = []
    error: Optional[str] = None
    total_rows: int = 0
    valid_rows: int = 0
    duplicate_rows: int = 0
    invalid_rows: int = 0
    preview_rows: List[CsvPreviewRow] = []


class CsvImportConfirmResponse(BaseModel):
    filename: str
    total_rows: int
    inserted: int
    skipped_duplicates: int
    invalid_rows: int
    message: str


# --- FR-04 / UC-04: Brand Campaign & Product Brief Management Schemas ---
OutreachTone = Literal["Casual", "Professional", "Executive", "Enthusiastic"]


class CampaignPipelineSummary(BaseModel):
    assigned: int = 0
    contacted: int = 0
    replied: int = 0
    negotiating: int = 0
    onboarded: int = 0
    declined: int = 0
    total: int = 0


class CampaignCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=160)
    product_description: str = Field(..., min_length=5, max_length=4000)
    target_niche: str = Field(..., min_length=2, max_length=160)
    target_audience: Optional[str] = Field(None, max_length=300)
    audience_geography: str = Field(..., min_length=2, max_length=160)
    deliverables: str = Field(..., min_length=2, max_length=1000)
    compensation_terms: str = Field(..., min_length=2, max_length=300)
    outreach_tone: OutreachTone = "Professional"

    @validator(
        "title",
        "product_description",
        "target_niche",
        "audience_geography",
        "deliverables",
        "compensation_terms",
    )
    def must_not_be_blank(cls, v: str) -> str:
        stripped = (v or "").strip()
        if not stripped:
            raise ValueError("Field cannot be blank")
        return stripped


class CampaignUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=160)
    product_description: Optional[str] = Field(None, min_length=5, max_length=4000)
    target_niche: Optional[str] = Field(None, min_length=2, max_length=160)
    target_audience: Optional[str] = Field(None, max_length=300)
    audience_geography: Optional[str] = Field(None, min_length=2, max_length=160)
    deliverables: Optional[str] = Field(None, min_length=2, max_length=1000)
    compensation_terms: Optional[str] = Field(None, min_length=2, max_length=300)
    outreach_tone: Optional[OutreachTone] = None


class CampaignArchiveRequest(BaseModel):
    is_archived: bool = True


class CampaignOut(BaseModel):
    id: int
    user_id: int
    title: str
    product_description: str
    target_niche: str
    target_audience: Optional[str] = None
    audience_geography: str
    deliverables: str
    compensation_terms: str
    outreach_tone: str
    status: str
    is_archived: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    pipeline: CampaignPipelineSummary = Field(default_factory=CampaignPipelineSummary)

    class Config:
        from_attributes = True


# --- FR-05 / UC-05: Multi-Criteria Creator Discovery & Campaign Assignment Schemas ---
class DiscoveryCreatorOut(BaseModel):
    id: int
    handle: Optional[str] = None
    name: str
    platform: str
    platform_name: Optional[str] = None
    niche: Optional[str] = None
    followers: int = 0
    engagement_rate: float = 0.0
    country: Optional[str] = None
    email: Optional[str] = None
    bio: Optional[str] = None
    social_url: Optional[str] = None
    brand_fit_score: Optional[int] = None
    authenticity_rating: Optional[str] = None
    source: str = "csv"
    assigned_stage: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DiscoveryFacets(BaseModel):
    platforms: List[str] = ["youtube", "instagram", "tiktok"]
    niches: List[str] = []
    countries: List[str] = []


class DiscoverySearchResponse(BaseModel):
    total: int
    query_ms: float
    limit: int
    offset: int
    items: List[DiscoveryCreatorOut]
    facets: DiscoveryFacets


class AssignCreatorsRequest(BaseModel):
    creator_ids: List[int] = Field(..., min_length=1)


class AssignCreatorsResponse(BaseModel):
    campaign_id: int
    assigned_count: int
    already_assigned_count: int
    total_in_campaign: int
    message: str


# --- Admin Integrations & Settings Schemas (FR-02, NFR-02) ---
class WorkspaceSettingsUpdate(BaseModel):
    youtube_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None
    resend_api_key: Optional[str] = None
    smtp_host: Optional[str] = None
    smtp_port: Optional[int] = 587
    smtp_user: Optional[str] = None
    smtp_password: Optional[str] = None
    sender_name: Optional[str] = None
    sender_email: Optional[str] = None
    sandbox_mode: Optional[bool] = None


class WorkspaceSettingsOut(BaseModel):
    youtube_api_key_masked: Optional[str] = None
    openai_api_key_masked: Optional[str] = None
    resend_api_key_masked: Optional[str] = None
    smtp_password_set: bool = False
    smtp_host: Optional[str] = None
    smtp_port: Optional[int] = 587
    smtp_user: Optional[str] = None
    sender_name: Optional[str] = "CreatorPulse AI"
    sender_email: Optional[str] = None
    sandbox_mode: bool = True
    youtube_status: str = "Disconnected"
    openai_status: str = "Disconnected"
    email_status: str = "Sandbox"
    last_tested_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ConnectorTestDetail(BaseModel):
    status: str  # "Active" | "Disconnected" | "Sandbox"
    message: str


class ConnectionTestResponse(BaseModel):
    youtube: ConnectorTestDetail
    openai: ConnectorTestDetail
    email: ConnectorTestDetail
    settings: WorkspaceSettingsOut


# --- Immutable Audit Log Schemas (NFR-07) ---
class AuditLogOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    user_email: Optional[str] = None
    action: str
    resource: Optional[str] = None
    status: str
    details: Optional[Any] = None
    ip_address: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class Influencer(BaseModel):
    name: str
    email: str
    platform: str
    social_url: Optional[str] = None
    category: str
    followers: Optional[int] = None

class OutreachRequest(BaseModel):
    influencer: Influencer
    product_line: str
    sequence_id: Optional[int] = None
    additional_notes: Optional[str] = None
    # Optional sender placeholders (used when sending sequence template email)
    your_name: Optional[str] = None
    your_brand: Optional[str] = None
    contact_information: Optional[str] = None

class EmailPromptRequest(BaseModel):
    prompt: str
    context: Optional[str] = None

class SequenceBase(BaseModel):
    name: str
    status: Optional[str] = "Draft"
    steps: Optional[List[Any]] = []
    is_ai_generated: Optional[bool] = False
    timezone: Optional[str] = "UTC"
    send_start_time: Optional[str] = "09:00:00"
    send_end_time: Optional[str] = "17:00:00"
    send_days: Optional[List[int]] = [0, 1, 2, 3, 4]
    use_contacts_time_zone: Optional[bool] = True
    skip_holidays: Optional[bool] = True

    @validator("send_end_time")
    def validate_times(cls, v, values):
        start = values.get("send_start_time")
        if start and v:
            if start > v:
                raise ValueError("Start time must be before end time")
        return v

    @validator("timezone", pre=True)
    def validate_timezone(cls, v):
        if not v:
            return "UTC"
        
        # Map legacy/human-readable names
        mapping = {
            "Mountain Time": "America/Denver",
            "Eastern Time": "America/New_York",
            "Central Time": "America/Chicago",
            "Pacific Time": "America/Los_Angeles",
            "India Standard Time": "Asia/Kolkata",
            "Mumbai": "Asia/Kolkata",
            "Pakistan": "Asia/Karachi",
            "Dubai": "Asia/Dubai",
            "London": "Europe/London",
            "Paris/Berlin": "Europe/Paris",
            "Tokyo": "Asia/Tokyo",
            "Sydney": "Australia/Sydney",
        }
        
        if v in mapping:
            return mapping[v]
            
        try:
            from zoneinfo import ZoneInfo
            ZoneInfo(v)
            return v
        except Exception:
            # Fallback to UTC to prevent crash on invalid/legacy data
            return "UTC"

class SequenceCreate(SequenceBase):
    pass

class SequenceUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    steps: Optional[List[Any]] = None
    is_ai_generated: Optional[bool] = None
    leads_count: Optional[int] = None
    replied_count: Optional[int] = None
    open_rate: Optional[float] = None
    reply_rate: Optional[float] = None
    last_active: Optional[datetime] = None
    send_start_time: Optional[str] = None
    send_end_time: Optional[str] = None
    send_days: Optional[List[int]] = None
    use_contacts_time_zone: Optional[bool] = None
    skip_holidays: Optional[bool] = None

class Sequence(SequenceBase):
    id: int
    leads_count: int
    replied_count: int
    open_rate: float
    reply_rate: float
    last_active: Optional[datetime]
    is_ai_generated: bool
    user_id: Optional[int] = None
    created_at: datetime
    send_start_time: str
    send_end_time: str
    send_days: List[int]
    use_contacts_time_zone: bool
    skip_holidays: bool

    class Config:
        from_attributes = True

class LeadBase(BaseModel):
    name: str
    email: str
    platform: str
    stage: Optional[str] = "Cold"
    last_activity: Optional[str] = "Just added"
    avatar: Optional[str] = None
    score: int = 50
    avg_likes: Optional[int] = 0
    brand_safe: Optional[bool] = True
    response_time: Optional[str] = None
    engagement: Optional[str] = "Med"
    timezone: Optional[str] = None

class LeadCreate(LeadBase):
    sequence_id: int
    user_id: Optional[int] = None

class Lead(LeadBase):
    id: int
    sequence_id: int
    sequence_name: Optional[str] = None
    type: str = "lead"
    user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    platform: Optional[str] = None
    stage: Optional[str] = None
    last_activity: Optional[str] = None
    avatar: Optional[str] = None
    score: Optional[int] = None
    next_step_at: Optional[datetime] = None
    current_step_index: Optional[int] = None
    timezone: Optional[str] = None

class BatchLeadUpdate(BaseModel):
    lead_ids: List[int]
    stage: Optional[str] = None

class CreatorBase(BaseModel):
    name: str
    email: str
    role: Optional[str] = None
    platform: Optional[str] = "direct"
    platform_name: Optional[str] = None
    stage: Optional[str] = "Cold"
    location: Optional[str] = None
    timezone: Optional[str] = None
    notes: Optional[str] = None
    social_url: Optional[str] = None
    phone: Optional[str] = None
    score: int = 50
    avg_likes: Optional[int] = 0
    brand_safe: Optional[bool] = True
    response_time: Optional[str] = None
    engagement: Optional[str] = "Med"

class CreatorCreate(CreatorBase):
    pass

class Creator(CreatorBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class EmailLogBase(BaseModel):
    sequence_id: int
    recipient_email: str
    recipient_name: str
    subject: str
    body: str
    message_id: Optional[str] = None
    status: Optional[str] = "Sent"

class EmailLogCreate(EmailLogBase):
    pass

class EmailLog(EmailLogBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ActivityLogBase(BaseModel):
    sequence_id: int
    user: str = "You"
    action: str

class ActivityLogCreate(ActivityLogBase):
    pass

class ActivityLog(ActivityLogBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Reply Schemas
class ReplyBase(BaseModel):
    sender_email: str
    subject: Optional[str] = None
    body: str

class ReplyCreate(ReplyBase):
    pass

class Reply(ReplyBase):
    id: int
    lead_id: Optional[int]
    user_id: Optional[int] = None
    received_at: datetime
    is_read: bool

    class Config:
        from_attributes = True

class ConversationItem(BaseModel):
    id: str
    lead_id: Optional[int] = None
    sender_email: str
    recipient_email: str
    subject: Optional[str] = None
    body: str
    timestamp: datetime
    direction: str # "inbound" or "outbound"
    is_read: bool = True

# Analytics Response Schema
class DailyOutreach(BaseModel):
    name: str  # e.g., "Mon"
    sent: int
    reply: int
    positive: int

class FunnelStage(BaseModel):
    name: str
    value: int
    percent: int

class KpiMetrics(BaseModel):
    open_rate: float
    reply_rate: float
    click_rate: float
    bounce_rate: float
    interested_percent: float
    live_deals: int
    creator_outreach: int
    positive_replies: int
    collabs: int
    brand_health: int
    ai_capacity: int
    total_campaigns: int

class CampaignPerformance(BaseModel):
    name: str
    leads: int
    replies: int
    meetings: int
    health: int
    trend: str

class DeliverabilityMetric(BaseModel):
    name: str
    value: int
    color: str

class RecentActivity(BaseModel):
    id: int
    action: str
    time: str
    type: str  # Outreach, System, Success, Data, Security
    icon_name: str  # Rocket, BrainCircuit, Calendar, Globe, Lock
    color: str

class AttentionItem(BaseModel):
    id: int
    title: str
    lead: str
    company: str
    time: str
    type: str  # positive, ambiguous, risk
    icon_name: str
    action: str

class AnalyticsResponse(BaseModel):
    kpi: KpiMetrics
    outreach_data: List[DailyOutreach]
    funnel_data: List[FunnelStage]
    campaign_performance: List[CampaignPerformance]
    deliverability_data: List[DeliverabilityMetric]
    recent_activities: List[RecentActivity]
    attention_items: List[AttentionItem]

class ChatRequest(BaseModel):
    message: str
    context: Optional[str] = None

class OnboardingAnalysisRequest(BaseModel):
    urls: List[str]
    analyze_depth: Optional[str] = "standard"

class SuggestionResponse(BaseModel):
    suggestion: str
    confidence: int

class ReplySendRequest(BaseModel):
    subject: Optional[str] = "Re: Partnership Opportunity"
    body: str
    status: Optional[str] = "Contacted"
