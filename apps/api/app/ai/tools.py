import logging

logger = logging.getLogger(__name__)

from sqlalchemy import select, func
from ..db.session import AsyncSessionLocal
from ..db.models import Lead, Sequence, Creator, EmailLog, ActivityLog


async def send_email(recipient: str, subject: str, body: str):
    """
    Sends an email to the specified recipient.
    This is currently a MOCK function for testing.
    """
    print(f"\n--- [MOCK EMAIL SENT] ---")
    print(f"TO: {recipient}")
    print(f"SUBJECT: {subject}")
    print(f"BODY:\n{body}")
    print(f"-------------------------\n")
    return {"status": "success", "recipient": recipient}

async def get_influencer_info(query: str, user_id: int):
    """
    Search for detailed information about an influencer by name or email.
    Searches both the Creators (manually added) and Leads (campaign targets) tables.
    """
    async with AsyncSessionLocal() as session:
        # Search in Creators
        creator_query = select(Creator).where(
            (Creator.user_id == user_id) &
            ((Creator.name.ilike(f"%{query}%")) | (Creator.email.ilike(f"%{query}%")))
        )
        # Search in Leads
        lead_query = select(Lead).where(
            (Lead.user_id == user_id) &
            ((Lead.name.ilike(f"%{query}%")) | (Lead.email.ilike(f"%{query}%")))
        )
        
        creators_res = await session.execute(creator_query)
        leads_res = await session.execute(lead_query)
        
        creators = creators_res.scalars().all()
        leads = leads_res.scalars().all()
        
        results = []
        for c in creators:
            results.append({
                "type": "Manual Creator",
                "name": c.name,
                "email": c.email,
                "platform": c.platform,
                "stage": c.stage,
                "score": c.score,
                "engagement": c.engagement,
                "notes": c.notes,
                "social_url": c.social_url
            })
            
        for l in leads:
            results.append({
                "type": "Campaign Lead",
                "id": l.id,
                "name": l.name,
                "email": l.email,
                "platform": l.platform,
                "stage": l.stage,
                "score": l.score,
                "engagement": l.engagement,
                "last_activity": l.last_activity
            })
            
        if not results:
            return f"No influencer found matching '{query}'."
            
        return results

async def get_all_creators(user_id: int, limit: int = 20):
    """
    Returns a list of manually added creators.
    """
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Creator).where(Creator.user_id == user_id).order_by(Creator.created_at.desc()).limit(limit))
        creators = result.scalars().all()
        return [{
            "name": c.name, 
            "email": c.email, 
            "platform": c.platform, 
            "stage": c.stage,
            "engagement": c.engagement
        } for c in creators]

async def get_all_leads(user_id: int, limit: int = 20):
    """
    Returns a list of leads currently in outreach campaigns.
    """
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Lead).where(Lead.user_id == user_id).order_by(Lead.created_at.desc()).limit(limit))
        leads = result.scalars().all()
        return [{
            "name": l.name, 
            "email": l.email, 
            "platform": l.platform, 
            "stage": l.stage,
            "score": l.score
        } for l in leads]

async def get_recent_leads(user_id: int, limit: int = 5):
    """
    Retrieves the most recent leads added to the system.
    """
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Lead).where(Lead.user_id == user_id).order_by(Lead.created_at.desc()).limit(limit))
        leads = result.scalars().all()
        return [{"name": l.name, "email": l.email, "platform": l.platform, "stage": l.stage} for l in leads]

async def get_campaign_status(user_id: int, name: str = None):
    """
    Retrieves status and metrics for campaigns (sequences).
    If name is provided, searches for that specific campaign.
    Otherwise returns all campaigns.
    """
    async with AsyncSessionLocal() as session:
        query = select(Sequence).where(Sequence.user_id == user_id)
        if name:
            query = query.where(Sequence.name.ilike(f"%{name}%"))
        
        # Filter out 'Archived' status just in case legacy data exists
        query = query.where(Sequence.status != "Archived")
        
        result = await session.execute(query)
        sequences = result.scalars().all()
        
        # Calculate breakdown
        status_counts = {"Active": 0, "Paused": 0, "Draft": 0, "Completed": 0}
        names = []
        for s in sequences:
            # Normalize status
            st = s.status if s.status in status_counts else "Draft"
            status_counts[st] += 1
            names.append(f"{s.name} ({s.status})")

        # Debug logging to file so we can verify ground truth
        try:
            with open("debug_campaigns.log", "w") as f:
                f.write(f"User ID: {user_id}\n")
                f.write(f"Total Sequences: {len(sequences)}\n")
                f.write(f"Breakdown: {status_counts}\n")
                f.write("Campaigns:\n")
                for n in names:
                    f.write(f"- {n}\n")
        except Exception as e:
            print(f"Failed to write debug log: {e}")

        if not sequences:
            return "No campaigns found."

        # Return a pre-formatted summary to force the LLM to be accurate
        summary = (
            f"Found {len(sequences)} campaigns total.\n"
            f"Breakdown: {status_counts['Active']} Active, {status_counts['Paused']} Paused, "
            f"{status_counts['Draft']} Drafts, {status_counts['Completed']} Completed.\n"
            f"Campaign Names: {', '.join(names[:10])}"
        )
        if len(names) > 10:
            summary += f" and {len(names) - 10} more."
            
        return summary

async def get_activity_log(user_id: int, limit: int = 10):
    """
    Retrieves the latest system activities (emails sent, leads added, etc).
    """
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(ActivityLog).where(ActivityLog.user_id == user_id).order_by(ActivityLog.created_at.desc()).limit(limit))
        logs = result.scalars().all()
        return [f"{log.created_at.strftime('%Y-%m-%d %H:%M')}: {log.user or 'System'} {log.action}" for log in logs]

async def get_creators_count_by_platform(user_id: int):
    """
    Returns a breakdown of creators/leads by platform.
    """
    async with AsyncSessionLocal() as session:
        # Group leads by platform
        result = await session.execute(
            select(Lead.platform, func.count(Lead.id))
            .where(Lead.user_id == user_id)
            .group_by(Lead.platform)
        )
        return {row[0]: row[1] for row in result.all()}

def report_suggestion(suggestion: str, confidence: int):
    """
    Report the generated reply suggestion and confidence score.
    :param suggestion: The suggested reply text to send to the influencer.
    :param confidence: A score from 0-100 indicating how confident you are in this suggestion.
    """
    return {"suggestion": suggestion, "confidence": confidence}
