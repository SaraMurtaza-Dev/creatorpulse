from datetime import datetime, timedelta, time
from zoneinfo import ZoneInfo
from typing import Optional, List, Tuple, Any
import logging

def normalize_timezone(tz_str: Optional[str]) -> str:
    """
    Standardizes timezone strings, mapping legacy names to IANA and falling back to UTC.
    """
    if not tz_str:
        return "UTC"
        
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
    
    clean_tz = mapping.get(tz_str, tz_str)
    
    try:
        ZoneInfo(clean_tz)
        return clean_tz
    except Exception:
        return "UTC"

def get_effective_timezone(lead: Any, sequence: Any) -> ZoneInfo:
    """
    Returns the effective ZoneInfo for a lead based on sequence settings.
    Implements safe fallback logic:
    1. If sequence.use_contacts_time_zone is True AND lead has a timezone, use lead.timezone.
    2. Otherwise, use sequence.timezone.
    3. Fallback to UTC if any of the above are invalid or missing.
    """
    # 1. Determine preference
    use_lead_tz = getattr(sequence, "use_contacts_time_zone", False)
    
    # 2. Try preferred source
    target_tz_str = None
    if use_lead_tz and lead:
        target_tz_str = getattr(lead, "timezone", None)
    
    # 3. Fallback to sequence tz if lead tz is missing/ignored
    if not target_tz_str:
        target_tz_str = getattr(sequence, "timezone", "UTC")
        
    # 4. Normalize and return as ZoneInfo
    final_tz_str = normalize_timezone(target_tz_str)
    return ZoneInfo(final_tz_str)

def parse_time_str(t_str: str) -> time:
    """Parses 'HH:MM' or 'HH:MM:SS' string into a time object."""
    if not t_str:
        return time(9, 0) # Default 9 AM
    try:
        # Handle simple HH:MM
        if len(t_str) == 5:
            return datetime.strptime(t_str, "%H:%M").time()
        # Handle HH:MM:SS
        elif len(t_str) == 8:
            return datetime.strptime(t_str, "%H:%M:%S").time()
    except ValueError:
        pass
    return time(9, 0) # Fallback

def calculate_scheduled_utc(
    base_utc: datetime,
    timezone_obj: ZoneInfo,
    start_time_str: str,
    end_time_str: str,
    allowed_days: Optional[List[int]] = None # List of 0-6 integers (Mon-Sun)
) -> datetime:
    """
    Calculates the valid scheduled UTC time based on timezone and window constraints.
    Refactored to use centralized integers for allowed_days.
    """
    
    # Ensure base_utc is aware
    if base_utc.tzinfo is None:
        base_utc = base_utc.replace(tzinfo=ZoneInfo("UTC"))
    
    # 1. Convert to target effective timezone
    local_dt = base_utc.astimezone(timezone_obj)
    local_date = local_dt.date()
    local_time = local_dt.time()
    
    start_time = parse_time_str(start_time_str)
    end_time = parse_time_str(end_time_str)

    # Validate range sanity
    if start_time >= end_time:
        return base_utc
    
    def is_day_allowed(d_date: datetime.date) -> bool:
        if allowed_days is None: # None implies all days allowed 
             return True
        # Weekday: Mon=0...Sun=6
        return d_date.weekday() in allowed_days

    # 2. Check if current local time is within allowed window
    
    # Case A: Current day is allowed AND we are before end_time
    if is_day_allowed(local_date):
        if start_time <= local_time <= end_time:
            # Inside window, valid!
            return base_utc
        
        if local_time < start_time:
             # Before window start -> move to start_time same day
            try:
                # Construct candidate. Handle DST fold/gap by letting astimezone resolve from local
                # Naive construction first
                candidate_naive = datetime.combine(local_date, start_time)
                # Replace with timezone info. Fold=0 by default (first occurrence)
                candidate_aware = candidate_naive.replace(tzinfo=timezone_obj)
                return candidate_aware.astimezone(ZoneInfo("UTC"))
            except Exception:
                pass 

    # Case B: Outside window (after end_time or invalid day) -> Find NEXT valid slot
    # Iterate next 14 days to find the first valid slot
    for day_offset in range(0, 15):
        target_date = local_date + timedelta(days=day_offset)
        
        if not is_day_allowed(target_date):
            continue
            
        # Construct candidate at start_time
        try:
            candidate_naive = datetime.combine(target_date, start_time)
            candidate_aware = candidate_naive.replace(tzinfo=timezone_obj)
            
            # If checking today (offset 0), we must ensure we are not scheduling in the past
            if day_offset == 0:
                if candidate_aware <= local_dt:
                    continue 
            
            return candidate_aware.astimezone(ZoneInfo("UTC"))

        except Exception:
             continue

    # Fallback if no valid slot found
    return base_utc
