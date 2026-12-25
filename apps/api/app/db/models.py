from sqlalchemy import Column, Integer, String, JSON, DateTime, Float, Boolean, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(String, default="campaign_manager", nullable=False, index=True)  # "admin" | "campaign_manager"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    verification_code = Column(String, nullable=True)
    verification_code_expires_at = Column(DateTime(timezone=True), nullable=True)

    brand = relationship("Brand", back_populates="user", uselist=False)
    sequences = relationship("Sequence", back_populates="user")
    creators = relationship("Creator", back_populates="user")
    leads = relationship("Lead", back_populates="user")
    email_logs = relationship("EmailLog", back_populates="user")
    activity_logs = relationship("ActivityLog", back_populates="user_rel")
    replies = relationship("Reply", back_populates="user")
    campaigns = relationship("Campaign", back_populates="user")

class Brand(Base):
    __tablename__ = "brands"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    website = Column(String)
    industry = Column(String, nullable=True)
    location = Column(String, nullable=True)
    summary = Column(String, nullable=True)
    products = Column(JSON, nullable=True)
    services = Column(JSON, nullable=True)
    budget = Column(String, nullable=True)
    tier = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="brand")

class Sequence(Base):
    __tablename__ = "sequences"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    status = Column(String, default="Draft") # Draft, Active, Paused
    leads_count = Column(Integer, default=0)
    replied_count = Column(Integer, default=0)
    open_rate = Column(Float, default=0.0)
    reply_rate = Column(Float, default=0.0)
    last_active = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    steps = Column(JSON, default=list) # List of steps in the sequence
    is_ai_generated = Column(Boolean, default=False)
    timezone = Column(String, default="UTC")
    send_start_time = Column(String, default="09:00:00") # "HH:MM:SS" local time
    send_end_time = Column(String, default="17:00:00") # "HH:MM:SS" local time
    send_days = Column(JSON, default=[0, 1, 2, 3, 4]) # List of integers 0-6 (Mon-Sun)
    use_contacts_time_zone = Column(Boolean, default=True)
    skip_holidays = Column(Boolean, default=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="sequences")

class Creator(Base):
    """Multi-platform indexed creator directory (FR-03, FR-05, FR-06, FR-07, NFR-01)."""
    __tablename__ = "creators"

    id = Column(Integer, primary_key=True, index=True)
    handle = Column(String, nullable=True, index=True)
    name = Column(String, index=True)
    email = Column(String, nullable=True, index=True)
    role = Column(String, nullable=True)
    platform = Column(String, default="youtube", index=True)  # youtube | instagram | tiktok | direct
    platform_name = Column(String, nullable=True)
    niche = Column(String, nullable=True, index=True)
    followers = Column(Integer, default=0, index=True)
    engagement_rate = Column(Float, default=0.0, index=True)
    country = Column(String, nullable=True, index=True)
    bio = Column(Text, nullable=True)
    recent_videos = Column(JSON, default=list)
    brand_fit_score = Column(Integer, nullable=True, index=True)
    authenticity_rating = Column(String, nullable=True)
    source = Column(String, default="csv", nullable=False, index=True)  # csv | youtube_api | web_parser | manual
    unsubscribed = Column(Boolean, default=False, nullable=False)
    stage = Column(String, default="Cold")
    location = Column(String, nullable=True)
    timezone = Column(String, nullable=True)
    notes = Column(String, nullable=True)
    social_url = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    score = Column(Integer, default=50)
    avg_likes = Column(Integer, default=0)
    brand_safe = Column(Boolean, default=True)
    response_time = Column(String, nullable=True)
    engagement = Column(String, default="Med")
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="creators")

class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    sequence_id = Column(Integer, index=True)
    name = Column(String)
    email = Column(String)
    platform = Column(String)
    stage = Column(String, default="Cold")
    last_activity = Column(String, default="Just added")
    avatar = Column(String, nullable=True)
    next_step_at = Column(DateTime(timezone=True), nullable=True) # When the next step email is scheduled for
    current_step_index = Column(Integer, default=0) # Index of the last completed step (0-based)
    score = Column(Integer, default=50)
    avg_likes = Column(Integer, default=0)
    brand_safe = Column(Boolean, default=True)
    response_time = Column(String, nullable=True)
    engagement = Column(String, default="Med")
    timezone = Column(String, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="leads")

class EmailLog(Base):
    __tablename__ = "email_logs"

    id = Column(Integer, primary_key=True, index=True)
    sequence_id = Column(Integer, index=True)
    recipient_email = Column(String)
    recipient_name = Column(String)
    subject = Column(String)
    body = Column(String)
    message_id = Column(String, nullable=True, index=True)
    status = Column(String, default="Sent") # Sent, Delivered, Opened, Bounced
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="email_logs")

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    sequence_id = Column(Integer, index=True)
    user = Column(String, default="You")
    action = Column(String)
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user_rel = relationship("User", back_populates="activity_logs")

class Reply(Base):
    __tablename__ = "replies"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, index=True)
    sender_email = Column(String, index=True)
    subject = Column(String, nullable=True)
    body = Column(String)
    received_at = Column(DateTime(timezone=True), server_default=func.now())
    is_read = Column(Boolean, default=False)
    message_id = Column(String, nullable=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))

    user = relationship("User", back_populates="replies")

class EmailStep(Base):
    __tablename__ = "email_steps"

    id = Column(Integer, primary_key=True, index=True)
    sequence_id = Column(Integer, index=True)
    lead_id = Column(Integer, index=True)
    step_index = Column(Integer)
    scheduled_utc = Column(DateTime(timezone=True), index=True)
    status = Column(String, default="pending") # pending, sent, failed, skipped
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class WorkspaceSetting(Base):
    """Encrypted external API connectors & workspace configuration (FR-02, NFR-02)."""
    __tablename__ = "workspace_settings"

    id = Column(Integer, primary_key=True, index=True)
    updated_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    # Encrypted secrets (Fernet ciphertext)
    youtube_api_key_enc = Column(Text, nullable=True)
    openai_api_key_enc = Column(Text, nullable=True)
    resend_api_key_enc = Column(Text, nullable=True)
    smtp_password_enc = Column(Text, nullable=True)
    # Non-secret connection config
    smtp_host = Column(String, nullable=True)
    smtp_port = Column(Integer, default=587, nullable=True)
    smtp_user = Column(String, nullable=True)
    sender_name = Column(String, default="CreatorPulse AI", nullable=True)
    sender_email = Column(String, nullable=True)
    # Sandbox Test Mode (UC-02 Alternative Path / NFR-03)
    sandbox_mode = Column(Boolean, default=True, nullable=False)
    # Connection status badges ("Active" | "Disconnected" | "Sandbox")
    youtube_status = Column(String, default="Disconnected", nullable=False)
    openai_status = Column(String, default="Disconnected", nullable=False)
    email_status = Column(String, default="Sandbox", nullable=False)
    last_tested_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class AuditLog(Base):
    """Immutable audit trail for auth, API config, CSV imports, and outreach dispatch (NFR-07)."""
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    user_email = Column(String, nullable=True, index=True)
    action = Column(String, nullable=False, index=True)  # e.g. AUTH_LOGIN_SUCCESS, AUTH_LOGIN_FAILED, API_CONFIG_UPDATED, CSV_IMPORTED, EMAIL_DISPATCHED
    resource = Column(String, nullable=True)
    status = Column(String, default="success", nullable=False, index=True)  # success | failure
    details = Column(JSON, nullable=True)
    ip_address = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)


class Campaign(Base):
    """Brand Campaign & Product Brief (FR-04 / UC-04)."""
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String, nullable=False, index=True)
    product_description = Column(Text, nullable=False)
    target_niche = Column(String, nullable=False, index=True)
    target_audience = Column(String, nullable=True)
    audience_geography = Column(String, nullable=False, index=True)
    deliverables = Column(Text, nullable=False)
    compensation_terms = Column(String, nullable=False)
    outreach_tone = Column(String, default="Professional", nullable=False)  # Casual | Professional | Executive | Enthusiastic
    status = Column(String, default="Active", nullable=False, index=True)  # Active | Archived
    is_archived = Column(Boolean, default=False, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="campaigns")
    assignments = relationship("CampaignCreator", back_populates="campaign", cascade="all, delete-orphan")


class CampaignCreator(Base):
    """Creator-Campaign CRM pipeline assignment & Brand-Fit scorecard (FR-04, FR-05, FR-07, FR-10)."""
    __tablename__ = "campaign_creators"
    __table_args__ = (UniqueConstraint("campaign_id", "creator_id", name="uq_campaign_creator"),)

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False, index=True)
    creator_id = Column(Integer, ForeignKey("creators.id", ondelete="CASCADE"), nullable=False, index=True)
    crm_stage = Column(String, default="Assigned", nullable=False, index=True)  # Assigned | Contacted | Replied | Negotiating | Onboarded | Declined
    brand_fit_score = Column(Integer, nullable=True)
    authenticity_rating = Column(String, nullable=True)
    alignment_pros = Column(JSON, default=list)
    risk_flags = Column(JSON, default=list)
    assigned_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    campaign = relationship("Campaign", back_populates="assignments")
    creator = relationship("Creator")


class OutreachEmail(Base):
    """Staged 3-step AI cold email outreach sequence per creator-campaign pair (FR-08, FR-09, NFR-08)."""
    __tablename__ = "outreach_emails"
    __table_args__ = (
        UniqueConstraint("campaign_id", "creator_id", "step_number", name="uq_outreach_campaign_creator_step"),
    )

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False, index=True)
    creator_id = Column(Integer, ForeignKey("creators.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    step_number = Column(Integer, nullable=False)  # 1 | 2 | 3
    step_label = Column(String, nullable=False)  # "Initial Pitch" | "Value Follow-Up" | "Final Bump"
    delay_days = Column(Integer, default=0, nullable=False)  # 0 | 3 | 7
    tone = Column(String, default="Professional", nullable=False)
    subject = Column(String, nullable=False)
    body = Column(Text, nullable=False)
    status = Column(String, default="Pending Approval", nullable=False, index=True)
    # Pending Approval | Scheduled | Sent | Replied | Paused | Delivery Failed
    personalization_source = Column(String, default="recent_videos", nullable=False)
    # recent_videos | bio_niche_fallback
    unsubscribe_token = Column(String, unique=True, nullable=False, index=True)
    delivery_mode = Column(String, default="pending", nullable=False)  # pending | sandbox | smtp
    scheduled_at = Column(DateTime(timezone=True), nullable=True)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    campaign = relationship("Campaign")
    creator = relationship("Creator")


class TriageReply(Base):
    """Autonomous NLP-triaged creator email reply & smart draft (FR-10 / UC-10)."""
    __tablename__ = "triage_replies"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False, index=True)
    creator_id = Column(Integer, ForeignKey("creators.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    sender_email = Column(String, nullable=False, index=True)
    subject = Column(String, nullable=True)
    body = Column(Text, nullable=False)
    source = Column(String, default="simulator", nullable=False)  # webhook | simulator
    sentiment = Column(String, nullable=False, index=True)  # Positive | Neutral | Negative
    intent = Column(String, nullable=False, index=True)
    # Interested | Rate Negotiation | Sample Request | Declined | Out-of-Office
    confidence = Column(Float, default=0.85, nullable=False)
    needs_manual_review = Column(Boolean, default=False, nullable=False, index=True)
    suggested_reply = Column(Text, nullable=True)
    classification_mode = Column(String, default="rule_fallback", nullable=False)  # llm | rule_fallback
    manager_response_sent = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    campaign = relationship("Campaign")
    creator = relationship("Creator")

