"""Live Creator Enrichment via YouTube Data API v3 & SSRF-Safe Web/Linktree Parser (FR-06 / UC-06, NFR-03)."""

import asyncio
import ipaddress
import os
import re
from typing import Any, Dict, List, Optional
from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup

YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3"

EMAIL_PATTERN = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
IGNORED_EMAIL_PREFIXES = ("noreply", "no-reply", "donotreply", "mailer-daemon", "privacy", "abuse")
IGNORED_EMAIL_DOMAINS = ("example.com", "example.org", "sentry.io", "wixpress.com", "schema.org")
IMAGE_EXTENSIONS = (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp")

SOCIAL_PATTERNS = [
    ("youtube", re.compile(r"https?://(?:www\.)?(?:youtube\.com/(?:@[\w.-]+|channel/UC[\w-]+|c/[\w.-]+)|youtu\.be/[\w-]+)", re.I)),
    ("instagram", re.compile(r"https?://(?:www\.)?instagram\.com/[\w.]+/?", re.I)),
    ("tiktok", re.compile(r"https?://(?:www\.)?tiktok\.com/@[\w.]+/?", re.I)),
]


class YouTubeEnrichmentError(Exception):
    """Structured error for graceful NFR-03 fault-tolerant fallback."""

    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code  # quota_exceeded | invalid_key | not_found | network_error
        self.message = message


class WebParserError(Exception):
    """Structured error for web/Linktree URL enrichment."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def extract_public_email(text: Optional[str]) -> Optional[str]:
    """Extract the first realistic publicly listed business/contact email from channel bio or HTML text."""
    if not text:
        return None
    for match in EMAIL_PATTERN.findall(text):
        candidate = match.strip().lower()
        if any(candidate.endswith(ext) for ext in IMAGE_EXTENSIONS):
            continue
        local, _, domain = candidate.partition("@")
        if any(local.startswith(prefix) for prefix in IGNORED_EMAIL_PREFIXES):
            continue
        if any(domain == d or domain.endswith("." + d) for d in IGNORED_EMAIL_DOMAINS):
            continue
        return candidate
    return None


def parse_youtube_query(query: str) -> Dict[str, str]:
    """
    Classify a YouTube lookup string as 'handle', 'channel_id', or 'keyword'.
    Examples:
      '@mkbhd' -> {'mode': 'handle', 'value': 'mkbhd'}
      'https://youtube.com/@mkbhd' -> {'mode': 'handle', 'value': 'mkbhd'}
      'https://youtube.com/channel/UCBJycsmduvYEL83R_U4JriQ' -> {'mode': 'channel_id', 'value': 'UC...'}
      'clean skincare reviews' -> {'mode': 'keyword', 'value': 'clean skincare reviews'}
    """
    q = (query or "").strip()
    if not q:
        return {"mode": "keyword", "value": ""}

    # URL forms
    if "youtube.com" in q.lower() or "youtu.be" in q.lower():
        parsed = urlparse(q if q.startswith(("http://", "https://")) else f"https://{q}")
        path = (parsed.path or "").strip("/")
        if path.startswith("@"):
            handle = path.split("/")[0].lstrip("@")
            if handle:
                return {"mode": "handle", "value": handle}
        m_chan = re.search(r"channel/(UC[\w-]+)", path)
        if m_chan:
            return {"mode": "channel_id", "value": m_chan.group(1)}
        m_custom = re.search(r"(?:c|user)/([\w.-]+)", path)
        if m_custom:
            return {"mode": "handle", "value": m_custom.group(1)}

    if q.startswith("@") and " " not in q:
        return {"mode": "handle", "value": q.lstrip("@")}

    if re.fullmatch(r"UC[\w-]{20,}", q):
        return {"mode": "channel_id", "value": q}

    return {"mode": "keyword", "value": q}


def _handle_youtube_http_error(resp: httpx.Response) -> None:
    if resp.status_code == 200:
        return
    try:
        err_body = resp.json()
        err_msg = err_body.get("error", {}).get("message", f"HTTP {resp.status_code}")
        reasons = [e.get("reason", "") for e in err_body.get("error", {}).get("errors", [])]
    except Exception:
        err_msg = f"YouTube Data API returned HTTP {resp.status_code}"
        reasons = []

    if resp.status_code == 403 and any("quota" in r.lower() or "rate" in r.lower() for r in reasons):
        raise YouTubeEnrichmentError("quota_exceeded", f"YouTube Data API v3 quota exceeded: {err_msg}")
    if resp.status_code in (400, 401, 403):
        raise YouTubeEnrichmentError("invalid_key", f"YouTube Data API v3 rejected request: {err_msg}")
    raise YouTubeEnrichmentError("network_error", err_msg)


async def _fetch_recent_videos(
    client: httpx.AsyncClient,
    uploads_playlist_id: str,
    api_key: str,
    max_videos: int = 8,
) -> List[Dict[str, Any]]:
    """Fetch 5–10 recent video titles and view/like metrics for a YouTube channel."""
    if not uploads_playlist_id:
        return []
    pl_resp = await client.get(
        f"{YOUTUBE_API_BASE}/playlistItems",
        params={
            "part": "snippet,contentDetails",
            "playlistId": uploads_playlist_id,
            "maxResults": max_videos,
            "key": api_key,
        },
    )
    if pl_resp.status_code != 200:
        return []
    pl_items = pl_resp.json().get("items", [])
    video_ids = [
        item.get("contentDetails", {}).get("videoId")
        for item in pl_items
        if item.get("contentDetails", {}).get("videoId")
    ]
    if not video_ids:
        return []

    vid_resp = await client.get(
        f"{YOUTUBE_API_BASE}/videos",
        params={
            "part": "snippet,statistics",
            "id": ",".join(video_ids),
            "key": api_key,
        },
    )
    if vid_resp.status_code != 200:
        return []

    videos: List[Dict[str, Any]] = []
    for v in vid_resp.json().get("items", []):
        vid_id = v.get("id", "")
        snippet = v.get("snippet", {})
        stats = v.get("statistics", {})
        videos.append(
            {
                "video_id": vid_id,
                "title": snippet.get("title", "Untitled Video"),
                "views": int(stats.get("viewCount", 0) or 0),
                "likes": int(stats.get("likeCount", 0) or 0),
                "published_at": snippet.get("publishedAt"),
                "url": f"https://www.youtube.com/watch?v={vid_id}" if vid_id else None,
            }
        )
    return videos


def _estimate_youtube_engagement(subscribers: int, videos: List[Dict[str, Any]]) -> float:
    if not videos:
        return 0.0
    total_views = sum(v.get("views", 0) for v in videos)
    total_likes = sum(v.get("likes", 0) for v in videos)
    if total_views > 0 and total_likes > 0:
        rate = (total_likes / total_views) * 100.0
        return round(min(max(rate, 0.1), 35.0), 2)
    if subscribers > 0 and total_views > 0:
        avg_views = total_views / len(videos)
        rate = (avg_views / subscribers) * 10.0
        return round(min(max(rate, 0.1), 25.0), 2)
    return 0.0


def _extract_niche_from_channel(ch: Dict[str, Any], fallback_keyword: Optional[str] = None) -> Optional[str]:
    """Extract a clean Niche label from YouTube topicDetails.topicCategories (Wikipedia URLs) or fallback keyword."""
    categories = ch.get("topicDetails", {}).get("topicCategories") or []
    for url in categories:
        if not isinstance(url, str):
            continue
        slug = url.rstrip("/").split("/")[-1]
        # Strip parenthetical disambiguations like _(sociology) and replace underscores
        slug = re.sub(r"_\([^)]*\)$", "", slug).replace("_", " ").strip()
        if slug:
            return slug.title()
    if fallback_keyword and fallback_keyword.strip():
        return fallback_keyword.strip().title()
    return None


async def fetch_youtube_channels(
    query: str,
    api_key: str,
    max_results: int = 5,
    videos_per_channel: int = 8,
) -> List[Dict[str, Any]]:
    """
    Query YouTube Data API v3 for a handle, channel ID, or topic keyword and return unified
    creator intelligence payloads including 5–10 recent video titles & view metrics (FR-06 / UC-06).
    """
    parsed = parse_youtube_query(query)
    mode = parsed["mode"]
    value = parsed["value"]
    if not value:
        raise YouTubeEnrichmentError("not_found", "Please enter a YouTube @handle, channel URL, or keyword.")

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            channel_items: List[Dict[str, Any]] = []

            if mode == "handle":
                resp = await client.get(
                    f"{YOUTUBE_API_BASE}/channels",
                    params={
                        "part": "snippet,statistics,contentDetails,topicDetails",
                        "forHandle": value,
                        "key": api_key,
                    },
                )
                _handle_youtube_http_error(resp)
                channel_items = resp.json().get("items", [])

                # Fallback to keyword search if forHandle returned nothing
                if not channel_items:
                    mode = "keyword"

            elif mode == "channel_id":
                resp = await client.get(
                    f"{YOUTUBE_API_BASE}/channels",
                    params={
                        "part": "snippet,statistics,contentDetails,topicDetails",
                        "id": value,
                        "key": api_key,
                    },
                )
                _handle_youtube_http_error(resp)
                channel_items = resp.json().get("items", [])

            if mode == "keyword":
                search_resp = await client.get(
                    f"{YOUTUBE_API_BASE}/search",
                    params={
                        "part": "snippet",
                        "type": "channel",
                        "q": value,
                        "maxResults": max_results,
                        "key": api_key,
                    },
                )
                _handle_youtube_http_error(search_resp)
                channel_ids = [
                    item.get("snippet", {}).get("channelId") or item.get("id", {}).get("channelId")
                    for item in search_resp.json().get("items", [])
                ]
                channel_ids = [cid for cid in channel_ids if cid]
                if channel_ids:
                    ch_resp = await client.get(
                        f"{YOUTUBE_API_BASE}/channels",
                        params={
                            "part": "snippet,statistics,contentDetails,topicDetails",
                            "id": ",".join(channel_ids),
                            "key": api_key,
                        },
                    )
                    _handle_youtube_http_error(ch_resp)
                    channel_items = ch_resp.json().get("items", [])

            if not channel_items:
                raise YouTubeEnrichmentError("not_found", f"No YouTube channels found for '{query}'.")

            sem = asyncio.Semaphore(10)

            async def _build_channel_payload(ch: Dict[str, Any]) -> Dict[str, Any]:
                ch_id = ch.get("id", "")
                snippet = ch.get("snippet", {})
                stats = ch.get("statistics", {})
                uploads_id = (
                    ch.get("contentDetails", {})
                    .get("relatedPlaylists", {})
                    .get("uploads", "")
                )

                custom_url = (snippet.get("customUrl") or "").strip()
                if custom_url:
                    handle = custom_url if custom_url.startswith("@") else f"@{custom_url}"
                else:
                    handle = f"@{ch_id}"

                title = snippet.get("title") or handle
                description = snippet.get("description") or ""
                country = snippet.get("country") or None
                subscribers = int(stats.get("subscriberCount", 0) or 0)
                total_views = int(stats.get("viewCount", 0) or 0)
                public_email = extract_public_email(description)

                async with sem:
                    recent_videos = await _fetch_recent_videos(
                        client, uploads_id, api_key, max_videos=videos_per_channel
                    )
                engagement_rate = _estimate_youtube_engagement(subscribers, recent_videos)
                niche = _extract_niche_from_channel(
                    ch, fallback_keyword=value if mode == "keyword" else None
                )

                return {
                    "handle": handle.lower(),
                    "name": title,
                    "platform": "youtube",
                    "platform_name": "YouTube",
                    "niche": niche,
                    "followers": subscribers,
                    "total_views": total_views,
                    "engagement_rate": engagement_rate,
                    "country": country,
                    "email": public_email,
                    "bio": description[:2000] if description else None,
                    "social_url": f"https://www.youtube.com/{handle}" if custom_url else f"https://www.youtube.com/channel/{ch_id}",
                    "recent_videos": recent_videos,
                    "source": "youtube_api",
                }

            enriched = list(
                await asyncio.gather(*[_build_channel_payload(ch) for ch in channel_items[:max_results]])
            )
            return enriched
    except YouTubeEnrichmentError:
        raise
    except httpx.HTTPError as exc:
        raise YouTubeEnrichmentError("network_error", f"Unable to reach YouTube Data API v3: {exc}")


def _validate_public_url(url: str) -> str:
    """Validate URL scheme and block loopback/private/link-local hosts (SSRF protection)."""
    raw = (url or "").strip()
    if not raw:
        raise WebParserError("Please enter a public profile or Linktree URL.")
    if not raw.startswith(("http://", "https://")):
        raw = f"https://{raw}"

    parsed = urlparse(raw)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise WebParserError("Invalid URL. Please provide a valid http:// or https:// address.")

    host = parsed.hostname.lower()
    if host in ("localhost", "0.0.0.0") or host.endswith(".local") or host.endswith(".internal"):
        raise WebParserError("Private or localhost URLs are not allowed for security reasons.")

    try:
        ip = ipaddress.ip_address(host)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            raise WebParserError("Private IP addresses are not allowed for security reasons.")
    except ValueError:
        # Hostname (not a literal IP) — allowed if not localhost/.local
        pass

    return raw


def parse_profile_html(html: str, url: str) -> Dict[str, Any]:
    """Pure HTML parser helper for public social / Linktree pages (testable without network)."""
    soup = BeautifulSoup(html or "", "html.parser")
    parsed_url = urlparse(url)
    host = (parsed_url.hostname or "").lower()
    path_seg = parsed_url.path.strip("/").split("/")[0] if parsed_url.path.strip("/") else ""

    og_title = soup.find("meta", property="og:title")
    title_tag = soup.title.string.strip() if soup.title and soup.title.string else ""
    name = (og_title.get("content", "").strip() if og_title and og_title.get("content") else "") or title_tag
    # Clean common Linktree suffixes
    name = re.sub(r"\s*\|\s*(Linktree|Beacons|Instagram|TikTok|YouTube).*$", "", name, flags=re.I).strip()

    og_desc = soup.find("meta", property="og:description")
    meta_desc = soup.find("meta", attrs={"name": "description"})
    bio = (
        (og_desc.get("content", "").strip() if og_desc and og_desc.get("content") else "")
        or (meta_desc.get("content", "").strip() if meta_desc and meta_desc.get("content") else "")
    )

    page_text = soup.get_text(" ", strip=True)
    email = extract_public_email(bio) or extract_public_email(page_text)

    # Collect social links
    hrefs = [a.get("href", "") for a in soup.find_all("a", href=True)]
    combined = "\n".join(hrefs) + "\n" + page_text
    extracted_links: List[str] = []
    detected_platform = "instagram" if "instagram.com" in host else ("tiktok" if "tiktok.com" in host else "youtube")

    for plat, pat in SOCIAL_PATTERNS:
        for link in pat.findall(combined):
            if link not in extracted_links:
                extracted_links.append(link)
                if "linktr.ee" in host or "beacons.ai" in host:
                    detected_platform = plat

    clean_slug = re.sub(r"[^a-zA-Z0-9._-]", "", path_seg.lstrip("@")).lower()
    handle = f"@{clean_slug}" if clean_slug else f"@{host.split('.')[0]}"

    return {
        "handle": handle,
        "name": name or handle.lstrip("@").title(),
        "platform": detected_platform,
        "platform_name": {"youtube": "YouTube", "instagram": "Instagram", "tiktok": "TikTok"}.get(detected_platform, "YouTube"),
        "bio": (bio or page_text[:400])[:2000] if (bio or page_text) else None,
        "email": email,
        "social_url": url,
        "extracted_links": extracted_links[:10],
        "source": "web_parser",
    }


async def parse_web_profile_url(url: str) -> Dict[str, Any]:
    """Fetch and parse a public social / Linktree / website URL for creator bio metadata (UC-06 Alternative Path)."""
    safe_url = _validate_public_url(url)
    headers = {
        "User-Agent": "Mozilla/5.0 (compatible; CreatorPulseAI/1.0; +https://creatorpulse.ai)",
        "Accept": "text/html,application/xhtml+xml",
    }
    try:
        async with httpx.AsyncClient(timeout=12.0, follow_redirects=True, headers=headers) as client:
            resp = await client.get(safe_url)
            if resp.status_code >= 400:
                raise WebParserError(f"Profile URL returned HTTP {resp.status_code}.", status_code=400)
            return parse_profile_html(resp.text, str(resp.url))
    except WebParserError:
        raise
    except httpx.HTTPError as exc:
        raise WebParserError(f"Unable to fetch profile URL: {exc}", status_code=502)
