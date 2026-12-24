"""Bulk Creator CSV Dataset Parsing, Schema Validation & Deduplication Service (FR-03 / UC-03)."""

import csv
import io
import re
from typing import Any, Dict, List, Optional, Set, Tuple

MANDATORY_COLUMNS: Tuple[str, ...] = ("handle", "name", "platform")
ALLOWED_PLATFORMS: Set[str] = {"youtube", "instagram", "tiktok"}
PREVIEW_LIMIT = 10

# Flexible header aliases so slightly different CSV exports still map cleanly
HEADER_ALIASES: Dict[str, str] = {
    "handle": "handle",
    "social_handle": "handle",
    "username": "handle",
    "channel_handle": "handle",
    "name": "name",
    "creator_name": "name",
    "full_name": "name",
    "channel_name": "name",
    "platform": "platform",
    "network": "platform",
    "niche": "niche",
    "category": "niche",
    "topic": "niche",
    "role": "niche",
    "followers": "followers",
    "subscribers": "followers",
    "follower_count": "followers",
    "subscriber_count": "followers",
    "engagement_rate": "engagement_rate",
    "engagement": "engagement_rate",
    "er": "engagement_rate",
    "country": "country",
    "location": "country",
    "geography": "country",
    "email": "email",
    "contact_email": "email",
    "business_email": "email",
    "bio": "bio",
    "description": "bio",
    "notes": "bio",
    "social_url": "social_url",
    "profile_url": "social_url",
    "url": "social_url",
    "channel_url": "social_url",
}

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

SAMPLE_CSV_TEMPLATE = """handle,name,platform,niche,followers,engagement_rate,country,email,bio,social_url
@techwithamina,Amina Noor,YouTube,Tech & SaaS,145000,6.4,United States,amina@techwithamina.com,Deep-dive SaaS reviews and AI productivity workflows.,https://youtube.com/@techwithamina
@glowbyzara,Zara Malik,Instagram,Clean Skincare,88000,5.2,United Kingdom,zara@glowbyzara.co.uk,Dermatologist-backed skincare routines and ingredient breakdowns.,https://instagram.com/glowbyzara
@fitwithomar,Omar Siddiqui,TikTok,Fitness & Wellness,210000,7.8,Canada,omar@fitwithomar.ca,Short-form home workouts and high-protein meal prep.,https://tiktok.com/@fitwithomar
@devbytes_liam,Liam Chen,YouTube,Software Engineering,320000,4.9,Australia,liam@devbytes.io,Full-stack tutorials and cloud architecture benchmarks.,https://youtube.com/@devbytes_liam
@minimalist_maya,Maya Lin,Instagram,Home & Lifestyle,64000,4.5,United States,,Sustainable apartment design and slow living tips.,https://instagram.com/minimalist_maya
"""


def normalize_header(raw: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "_", (raw or "").strip().lower()).strip("_")
    return HEADER_ALIASES.get(cleaned, cleaned)


def normalize_handle(handle: str) -> str:
    return (handle or "").strip().lstrip("@").lower()


def _parse_int(value: str) -> Optional[int]:
    raw = (value or "").strip().replace(",", "")
    if not raw:
        return 0
    multiplier = 1
    lower = raw.lower()
    if lower.endswith("k"):
        multiplier = 1_000
        raw = raw[:-1]
    elif lower.endswith("m"):
        multiplier = 1_000_000
        raw = raw[:-1]
    try:
        parsed = int(round(float(raw) * multiplier))
        return parsed if parsed >= 0 else None
    except ValueError:
        return None


def _parse_float(value: str) -> Optional[float]:
    raw = (value or "").strip().rstrip("%").replace(",", "")
    if not raw:
        return 0.0
    try:
        parsed = float(raw)
        return round(parsed, 2) if 0.0 <= parsed <= 100.0 else None
    except ValueError:
        return None


def _engagement_tier(rate: float) -> str:
    if rate >= 5.0:
        return "High"
    if rate >= 2.0:
        return "Med"
    return "Low"


def parse_and_validate_csv(
    raw_bytes: bytes,
    existing_keys: Optional[Set[Tuple[str, str]]] = None,
    filename: str = "upload.csv",
) -> Dict[str, Any]:
    """
    Parse UTF-8 CSV bytes, validate mandatory schema, deduplicate (platform, handle),
    and return first-10-row preview + validated records ready for batch DB insertion.
    """
    existing = set(existing_keys or set())
    try:
        text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError:
        return {
            "valid": False,
            "filename": filename,
            "headers": [],
            "missing_columns": list(MANDATORY_COLUMNS),
            "error": "File is not valid UTF-8 encoded text. Please save your CSV as UTF-8.",
            "total_rows": 0,
            "valid_rows": 0,
            "duplicate_rows": 0,
            "invalid_rows": 0,
            "preview_rows": [],
            "valid_records": [],
        }

    if not text.strip():
        return {
            "valid": False,
            "filename": filename,
            "headers": [],
            "missing_columns": list(MANDATORY_COLUMNS),
            "error": "CSV file is empty. Please include a header row and at least one creator record.",
            "total_rows": 0,
            "valid_rows": 0,
            "duplicate_rows": 0,
            "invalid_rows": 0,
            "preview_rows": [],
            "valid_records": [],
        }

    try:
        reader = csv.DictReader(io.StringIO(text))
        raw_headers = reader.fieldnames or []
    except csv.Error as exc:
        return {
            "valid": False,
            "filename": filename,
            "headers": [],
            "missing_columns": list(MANDATORY_COLUMNS),
            "error": f"Malformed CSV format: {exc}",
            "total_rows": 0,
            "valid_rows": 0,
            "duplicate_rows": 0,
            "invalid_rows": 0,
            "preview_rows": [],
            "valid_records": [],
        }

    normalized_headers = [normalize_header(h) for h in raw_headers if h is not None]
    header_set = set(normalized_headers)
    missing = [col for col in MANDATORY_COLUMNS if col not in header_set]

    if missing:
        return {
            "valid": False,
            "filename": filename,
            "headers": raw_headers,
            "missing_columns": missing,
            "error": f"Missing mandatory column(s): {', '.join(missing)}. Required columns: handle, name, platform.",
            "total_rows": 0,
            "valid_rows": 0,
            "duplicate_rows": 0,
            "invalid_rows": 0,
            "preview_rows": [],
            "valid_records": [],
        }

    seen_in_file: Set[Tuple[str, str]] = set()
    preview_rows: List[Dict[str, Any]] = []
    valid_records: List[Dict[str, Any]] = []
    total_rows = 0
    valid_rows = 0
    duplicate_rows = 0
    invalid_rows = 0

    for row_idx, raw_row in enumerate(reader, start=2):  # Row 1 is header
        # Skip completely blank lines
        if not any((v or "").strip() for v in raw_row.values() if isinstance(v, str)):
            continue
        total_rows += 1

        mapped: Dict[str, str] = {}
        for k, v in raw_row.items():
            if k is None:
                continue
            canon = normalize_header(k)
            val = (v or "").strip() if isinstance(v, str) else ""
            if canon not in mapped or (not mapped[canon] and val):
                mapped[canon] = val

        raw_handle = mapped.get("handle", "")
        norm_handle = normalize_handle(raw_handle)
        name = mapped.get("name", "")
        platform = mapped.get("platform", "").strip().lower()
        niche = mapped.get("niche", "") or None
        country = mapped.get("country", "") or None
        email = mapped.get("email", "").strip().lower() or None
        if email in ("none", "n/a", "na", "-"):
            email = None
        bio = mapped.get("bio", "") or None
        social_url = mapped.get("social_url", "") or None

        followers_parsed = _parse_int(mapped.get("followers", ""))
        engagement_parsed = _parse_float(mapped.get("engagement_rate", ""))

        errors: List[str] = []
        if not norm_handle:
            errors.append("Missing handle")
        if not name:
            errors.append("Missing name")
        if platform not in ALLOWED_PLATFORMS:
            errors.append(f"Unsupported platform '{mapped.get('platform', '')}' (use YouTube, Instagram, or TikTok)")
        if followers_parsed is None:
            errors.append(f"Invalid followers '{mapped.get('followers', '')}'")
        if engagement_parsed is None:
            errors.append(f"Invalid engagement_rate '{mapped.get('engagement_rate', '')}'")
        if email and not EMAIL_RE.match(email):
            errors.append(f"Invalid email '{email}'")

        key = (platform, norm_handle)
        if errors:
            row_status = "invalid"
            error_msg = "; ".join(errors)
            invalid_rows += 1
        elif key in existing or key in seen_in_file:
            row_status = "duplicate"
            error_msg = (
                "Already exists in Creator Directory"
                if key in existing
                else "Duplicate handle within uploaded CSV"
            )
            duplicate_rows += 1
        else:
            row_status = "valid"
            error_msg = None
            valid_rows += 1
            seen_in_file.add(key)
            display_handle = f"@{norm_handle}"
            platform_label = {"youtube": "YouTube", "instagram": "Instagram", "tiktok": "TikTok"}[platform]
            valid_records.append(
                {
                    "handle": display_handle,
                    "name": name,
                    "platform": platform,
                    "platform_name": platform_label,
                    "niche": niche,
                    "role": niche,
                    "followers": followers_parsed or 0,
                    "engagement_rate": engagement_parsed or 0.0,
                    "engagement": _engagement_tier(engagement_parsed or 0.0),
                    "country": country,
                    "location": country,
                    "email": email,
                    "bio": bio,
                    "notes": bio,
                    "social_url": social_url,
                    "source": "csv",
                    "stage": "Cold",
                }
            )

        if len(preview_rows) < PREVIEW_LIMIT:
            preview_rows.append(
                {
                    "row_number": row_idx,
                    "handle": f"@{norm_handle}" if norm_handle else raw_handle,
                    "name": name,
                    "platform": platform or mapped.get("platform", ""),
                    "niche": niche,
                    "followers": followers_parsed if followers_parsed is not None else 0,
                    "engagement_rate": engagement_parsed if engagement_parsed is not None else 0.0,
                    "country": country,
                    "email": email,
                    "status": row_status,
                    "error": error_msg,
                }
            )

    if total_rows == 0:
        return {
            "valid": False,
            "filename": filename,
            "headers": raw_headers,
            "missing_columns": [],
            "error": "CSV contains headers but no creator rows.",
            "total_rows": 0,
            "valid_rows": 0,
            "duplicate_rows": 0,
            "invalid_rows": 0,
            "preview_rows": [],
            "valid_records": [],
        }

    return {
        "valid": True,
        "filename": filename,
        "headers": raw_headers,
        "missing_columns": [],
        "error": None,
        "total_rows": total_rows,
        "valid_rows": valid_rows,
        "duplicate_rows": duplicate_rows,
        "invalid_rows": invalid_rows,
        "preview_rows": preview_rows,
        "valid_records": valid_records,
    }
