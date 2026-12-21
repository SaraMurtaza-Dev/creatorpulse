import imaplib
import email
from email.header import decode_header
import os
import asyncio
import logging
from datetime import datetime, timezone
from sqlalchemy import select, update
from ..db.session import AsyncSessionLocal
from ..db.models import Lead, Reply, ActivityLog, Sequence, EmailLog

logger = logging.getLogger(__name__)

def _is_imap_configured() -> bool:
    host = os.getenv("IMAP_HOST", "imap.gmail.com").strip()
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").strip()
    return bool(host and user and password)

def _fetch_new_emails_sync():
    """Synchronous IMAP fetch. Connects, looks for UNSEEN from leads, saves to list."""
    host = os.getenv("IMAP_HOST", "imap.gmail.com").strip()
    port = int(os.getenv("IMAP_PORT", "993"))
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").strip()
    
    if not host or not user or not password:
        return []

    new_replies = []
    try:
        # Connect to IMAP
        mail = imaplib.IMAP4_SSL(host, port)
        mail.login(user, password)
        mail.select("inbox")

        # Search for messages from the last day to be safe, or just recent IDs
        # Instead of UNSEEN, let's get the last 20 messages
        status, messages = mail.search(None, 'ALL')
        if status != 'OK':
            return []

        ids = messages[0].split()
        # Increase search depth to 50 messages to ensure we don't miss replies in a busy inbox
        last_50_ids = ids[-50:]
        
        for num in reversed(last_50_ids):
            status, data = mail.fetch(num, '(RFC822)')
            if status != 'OK':
                continue
                
            for response_part in data:
                if isinstance(response_part, tuple):
                    msg = email.message_from_bytes(response_part[1])
                    
                    # Decipher subject
                    subject_header = msg.get("Subject")
                    if subject_header:
                        decoded = decode_header(subject_header)[0]
                        subject, encoding = decoded
                        if isinstance(subject, bytes):
                            subject = subject.decode(encoding if encoding else "utf-8")
                    else:
                        subject = "(No Subject)"
                    
                    # Decipher sender
                    from_ = msg.get("From")
                    sender_email = email.utils.parseaddr(from_)[1].lower()
                    
                    # SKIP if sender is the user themselves (to avoid sent items appearing as replies)
                    if user and sender_email == user.lower():
                        continue
                    
                    # Get body
                    body = ""
                    if msg.is_multipart():
                        for part in msg.walk():
                            if part.get_content_type() == "text/plain":
                                try:
                                    body = part.get_payload(decode=True).decode()
                                    break
                                except:
                                    continue
                    else:
                        try:
                            body = msg.get_payload(decode=True).decode()
                        except:
                            pass
                    
                    # Get date
                    date_header = msg.get("Date")
                    received_at = datetime.now(timezone.utc)
                    if date_header:
                        try:
                            received_at = email.utils.parsedate_to_datetime(date_header)
                        except:
                            pass
                            
                    new_replies.append({
                        "sender": sender_email,
                        "subject": subject,
                        "body": body,
                        "message_id": msg.get("Message-ID"),
                        "in_reply_to": msg.get("In-Reply-To"),
                        "references": msg.get("References"),
                        "received_at": received_at
                    })
                    
        mail.logout()
    except Exception as e:
        logger.error(f"IMAP Sync Error: {e}")
        
    return new_replies

async def process_email_replies():
    """Background task to poll for new email replies."""
    if not _is_imap_configured():
        logger.warning("IMAP not configured (requires SMTP_USER/PASSWORD). Email listener disabled.")
        return

    logger.info("Email listener started. Polling for replies...")
    
    while True:
        timestamp = datetime.now(timezone.utc)
        print(f"EMAIL_LISTENER_HEARTBEAT: Checking for replies at {timestamp}...")
        with open("email_listener.log", "a") as f:
             f.write(f"CHECK at {timestamp}\n")
        try:
            # 1. Fetch from Gmail
            raw_replies = await asyncio.to_thread(_fetch_new_emails_sync)
            
            if raw_replies:
                async with AsyncSessionLocal() as db:
                    # Fetch all user emails to ensure we don't process emails from our own users as 'replies'
                    from ..db.models import User
                    user_stmt = select(User.email)
                    user_res = await db.execute(user_stmt)
                    internal_user_emails = {email.lower() for (email,) in user_res.all() if email}
                    
                    for r in raw_replies:
                        # SKIP if sender is one of our system users
                        if r["sender"].lower() in internal_user_emails:
                            continue
                        # 2. Match with Lead using Threading info if available
                        matched_lead = None
                        
                        # A. Try matching by Message-ID (Threading)
                        threading_ids = []
                        if r.get("in_reply_to"):
                            threading_ids.append(r["in_reply_to"].strip())
                        if r.get("references"):
                            # References can be a list of IDs separated by space
                            threading_ids.extend([tid.strip() for tid in r["references"].split() if tid.strip()])
                        
                        if threading_ids:
                            # Search for an EmailLog that matches any of these threading IDs
                            log_stmt = select(EmailLog).where(
                                EmailLog.message_id.in_(threading_ids),
                                EmailLog.recipient_email.ilike(r["sender"])
                            )
                            log_res = await db.execute(log_stmt)
                            matched_log = log_res.scalars().first()
                            
                            if matched_log:
                                # Find the specific lead for this sequence
                                lead_stmt = select(Lead).where(
                                    Lead.sequence_id == matched_log.sequence_id,
                                    Lead.email.ilike(r["sender"])
                                )
                                lead_res = await db.execute(lead_stmt)
                                matched_lead = lead_res.scalars().first()
                                if matched_lead:
                                    logger.info(f"THREAD MATCH: Reply matched sequence {matched_log.sequence_id} via threading")
                        
                        # B. Fallback: Match by email (only if we've contacted them before)
                        if not matched_lead:
                            # Instead of a loose email search, look for the most recent email log to this recipient.
                            # This helps disambiguate if multiple users/sequences have the same influencer.
                            log_stmt = select(EmailLog).where(
                                EmailLog.recipient_email.ilike(r["sender"]),
                                EmailLog.created_at <= r["received_at"]
                            ).order_by(EmailLog.created_at.desc())
                            log_res = await db.execute(log_stmt)
                            recent_log = log_res.scalars().first()
                            
                            if recent_log:
                                # Find the lead for this specific sequence
                                lead_stmt = select(Lead).where(
                                    Lead.sequence_id == recent_log.sequence_id,
                                    Lead.email.ilike(r["sender"])
                                )
                                lead_res = await db.execute(lead_stmt)
                                matched_lead = lead_res.scalars().first()
                                
                                # Verify lead is in a valid stage for receiving a reply
                                if matched_lead and matched_lead.stage in ["Cold", "New"]:
                                    # If the lead is still Cold/New, but we found a log, the stage might be out of sync.
                                    # But to be safe, if it's a very old log vs a new lead, maybe skip.
                                    if (r["received_at"] - matched_lead.created_at).total_seconds() < 0:
                                        matched_lead = None # Reply came before lead was created
                            
                            if matched_lead:
                                logger.info(f"LOG MATCH: Found lead {matched_lead.id} for {r['sender']} via recent log in sequence {matched_lead.sequence_id}")
                            else:
                                # Final fallback: if no log, we really shouldn't match it unless we want to be very aggressive.
                                # The user's issue was seeing replies they didn't expect, so let's be strict.
                                continue

                        # 3. Process the matched lead
                        # Check if we already have this reply (avoid duplicates)
                        # We now check by Message-ID globally OR by content for this lead
                        if r.get("message_id"):
                             dup_stmt = select(Reply).where(Reply.message_id == r["message_id"])
                             dup_res = await db.execute(dup_stmt)
                             if dup_res.scalars().first():
                                 continue # Global duplicate
                        else:
                             # Fallback check by body for this specific lead
                             rep_stmt = select(Reply).where(
                                 Reply.lead_id == matched_lead.id,
                                 Reply.body == r["body"]
                             )
                             rep_res = await db.execute(rep_stmt)
                             if rep_res.scalars().first():
                                 continue # Duplicate for this lead
                            
                        logger.info(f"MATCH: Found NEW reply from lead {matched_lead.email} for sequence {matched_lead.sequence_id}")
                        with open("email_listener.log", "a") as f:
                            f.write(f"MATCH: {matched_lead.email} Sequence: {matched_lead.sequence_id} at {datetime.now(timezone.utc)}\n")
                        
                        # 4. Save to Replies table
                        new_reply = Reply(
                            lead_id=matched_lead.id,
                            sender_email=r["sender"],
                            subject=r["subject"],
                            body=r["body"],
                            message_id=r.get("message_id"),
                            user_id=matched_lead.user_id,
                            received_at=r["received_at"]
                        )
                        db.add(new_reply)
                        
                        # 5. Update Lead Stage to 'Replied' and STOP sequence
                        matched_lead.stage = "Replied"
                        matched_lead.last_activity = "Replied to email"
                        matched_lead.next_step_at = None 
                        
                        # 6. Update Sequence Stats
                        if matched_lead.sequence_id:
                            stmt_seq = select(Sequence).where(Sequence.id == matched_lead.sequence_id)
                            res_seq = await db.execute(stmt_seq)
                            sequence = res_seq.scalars().first()
                            if sequence:
                                sequence.replied_count = (sequence.replied_count or 0) + 1
                                if (sequence.leads_count or 0) > 0:
                                    sequence.reply_rate = (sequence.replied_count / sequence.leads_count) * 100
                                db.add(sequence)

                        # 7. Log activity
                        log = ActivityLog(
                            sequence_id=matched_lead.sequence_id,
                            user_id=matched_lead.user_id,
                            action=f"received a reply from {matched_lead.name}."
                        )
                        db.add(log)
                            
                    await db.commit()
            
        except Exception as e:
            logger.error(f"Error in process_email_replies: {e}")
            
        await asyncio.sleep(60) # Poll every minute
