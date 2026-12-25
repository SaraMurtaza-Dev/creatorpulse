"""AI Brand-Fit & Estimated Authenticity Scoring Engine (FR-07 / UC-07, NFR-05, NFR-06)."""

import asyncio
import json
import re
from typing import Any, Dict, List, Set

import httpx
from pydantic import ValidationError

from .. import schemas

OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions"
DEFAULT_LLM_MODEL = "gpt-4o-mini"
DEFAULT_TIMEOUT_SECONDS = 30.0
DEFAULT_MAX_RETRIES = 2  # NFR-06: 30s timeout + up to 2 exponential-backoff retries


class LLMInferenceError(Exception):
    """Raised when LLM inference fails after timeout + exponential-backoff retries (NFR-06)."""

    def __init__(self, message: str, retryable: bool = True):
        super().__init__(message)
        self.message = message
        self.retryable = retryable


def _build_brand_fit_prompt(campaign: Dict[str, Any], creator: Dict[str, Any]) -> str:
    videos = creator.get("recent_videos") or []
    video_lines = [
        f"- {v.get('title', 'Untitled')} ({int(v.get('views', 0)):,} views, {int(v.get('likes', 0)):,} likes)"
        for v in videos[:8]
        if isinstance(v, dict)
    ]
    videos_block = "\n".join(video_lines) if video_lines else "No recent video titles cached."

    return (
        "You are CreatorPulse AI's Brand-Fit & Creator Authenticity Evaluator.\n"
        "Evaluate the creator below against the Brand Campaign Brief.\n"
        "Return ONLY valid JSON with these exact keys:\n"
        "{\n"
        '  "brand_fit_score": <integer 0-100>,\n'
        '  "authenticity_rating": <"High" | "Medium" | "Low">,\n'
        '  "summary": <1-2 sentence plain-English rationale>,\n'
        '  "alignment_pros": [<2 to 4 concise strengths>],\n'
        '  "risk_flags": [<0 to 4 concise watch-outs or risks>]\n'
        "}\n\n"
        "=== CAMPAIGN BRIEF ===\n"
        f"Title: {campaign.get('title')}\n"
        f"Product Description: {campaign.get('product_description')}\n"
        f"Target Niche: {campaign.get('target_niche')}\n"
        f"Target Audience: {campaign.get('target_audience') or 'General target audience'}\n"
        f"Audience Geography: {campaign.get('audience_geography')}\n"
        f"Deliverables: {campaign.get('deliverables')}\n"
        f"Compensation: {campaign.get('compensation_terms')}\n"
        f"Outreach Tone: {campaign.get('outreach_tone')}\n\n"
        "=== CREATOR PROFILE ===\n"
        f"Name: {creator.get('name')} ({creator.get('handle') or 'no handle'})\n"
        f"Platform: {creator.get('platform')}\n"
        f"Niche: {creator.get('niche') or 'Unspecified'}\n"
        f"Subscribers / Followers: {int(creator.get('followers') or 0):,}\n"
        f"Engagement Rate: {float(creator.get('engagement_rate') or 0.0):.2f}%\n"
        f"Country: {creator.get('country') or 'Unspecified'}\n"
        f"Public Contact Email: {'Present' if creator.get('email') else 'Missing'}\n"
        f"Bio: {creator.get('bio') or 'No bio provided'}\n"
        f"Recent Videos:\n{videos_block}\n"
    )


async def call_openai_brand_fit(
    campaign: Dict[str, Any],
    creator: Dict[str, Any],
    api_key: str,
    timeout_s: float = DEFAULT_TIMEOUT_SECONDS,
    max_retries: int = DEFAULT_MAX_RETRIES,
    backoff_base_s: float = 1.0,
) -> schemas.BrandFitLLMOutput:
    """
    Call OpenAI Chat Completions in JSON mode with strict NFR-05 Pydantic validation
    and NFR-06 30s timeout + up to 2 exponential-backoff retries on transient errors.
    """
    prompt = _build_brand_fit_prompt(campaign, creator)
    payload = {
        "model": DEFAULT_LLM_MODEL,
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
        "messages": [
            {
                "role": "system",
                "content": "You output strictly valid JSON conforming to the requested schema. No markdown fences.",
            },
            {"role": "user", "content": prompt},
        ],
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    last_error = "Unknown LLM error"
    total_attempts = max_retries + 1

    for attempt in range(total_attempts):
        try:
            async with httpx.AsyncClient(timeout=timeout_s) as client:
                resp = await client.post(OPENAI_CHAT_URL, json=payload, headers=headers)

            if resp.status_code == 200:
                body = resp.json()
                content = body["choices"][0]["message"]["content"]
                parsed_json = json.loads(content)
                # NFR-05: Strict schema validation before persistence
                return schemas.BrandFitLLMOutput(**parsed_json)

            if resp.status_code in (429, 500, 502, 503, 504):
                last_error = f"OpenAI transient HTTP {resp.status_code}"
                if attempt < max_retries:
                    await asyncio.sleep(backoff_base_s * (2**attempt))
                    continue
                raise LLMInferenceError(
                    f"LLM service unavailable after {total_attempts} attempts ({last_error}). Please retry.",
                    retryable=True,
                )

            # Non-retryable client error (e.g. 401 invalid key)
            raise LLMInferenceError(
                f"OpenAI rejected request (HTTP {resp.status_code}). Check your OpenAI API key in Settings.",
                retryable=False,
            )

        except (httpx.TimeoutException, httpx.NetworkError) as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            if attempt < max_retries:
                await asyncio.sleep(backoff_base_s * (2**attempt))
                continue
            raise LLMInferenceError(
                f"LLM inference timed out after {total_attempts} attempts (30s limit). Please retry.",
                retryable=True,
            )
        except (json.JSONDecodeError, KeyError, ValidationError) as exc:
            last_error = f"Malformed LLM JSON output: {exc}"
            if attempt < max_retries:
                await asyncio.sleep(backoff_base_s * (2**attempt))
                continue
            raise LLMInferenceError(
                f"LLM returned malformed output that failed schema validation (NFR-05): {exc}",
                retryable=True,
            )

    raise LLMInferenceError(last_error, retryable=True)


def _tokenize(text: str) -> Set[str]:
    stop = {"the", "and", "for", "with", "that", "this", "from", "your", "have", "about", "into", "their"}
    tokens = set(re.findall(r"[a-z0-9]{3,}", (text or "").lower()))
    return tokens - stop


def compute_heuristic_brand_fit(
    campaign: Dict[str, Any], creator: Dict[str, Any]
) -> schemas.BrandFitLLMOutput:
    """
    Deterministic rubric fallback (NFR-03) when no OpenAI API key is configured.
    Produces strict BrandFitLLMOutput schema using real creator & campaign fields.
    """
    camp_text = " ".join(
        str(campaign.get(k) or "")
        for k in ("title", "product_description", "target_niche", "target_audience", "deliverables")
    )
    video_titles = " ".join(
        v.get("title", "") for v in (creator.get("recent_videos") or []) if isinstance(v, dict)
    )
    creator_text = " ".join(
        [
            str(creator.get("name") or ""),
            str(creator.get("niche") or ""),
            str(creator.get("bio") or ""),
            video_titles,
        ]
    )

    camp_tokens = _tokenize(camp_text)
    creator_tokens = _tokenize(creator_text)
    overlap = camp_tokens & creator_tokens
    niche_tokens = _tokenize(str(campaign.get("target_niche") or ""))
    niche_match = bool(niche_tokens & creator_tokens)

    followers = int(creator.get("followers") or 0)
    er = float(creator.get("engagement_rate") or 0.0)
    country = (creator.get("country") or "").strip().lower()
    camp_geo = (campaign.get("audience_geography") or "").strip().lower()
    has_email = bool(creator.get("email"))
    has_videos = bool(creator.get("recent_videos"))

    score = 45
    pros: List[str] = []
    risks: List[str] = []

    if niche_match:
        score += 22
        pros.append(f"Direct niche alignment with '{campaign.get('target_niche')}'.")
    elif overlap:
        boost = min(len(overlap) * 4, 16)
        score += boost
        pros.append(f"Content shares topic keywords ({', '.join(sorted(list(overlap))[:3])}) with campaign brief.")
    else:
        score -= 8
        risks.append("Limited keyword overlap between creator content and campaign brief.")

    if followers >= 10_000:
        score += 12
        pros.append(f"Established audience reach ({followers:,} followers/subscribers).")
    elif followers >= 1_000:
        score += 6
        pros.append(f"Growing nano-creator audience ({followers:,} followers).")
    else:
        score -= 10
        risks.append(f"Very small audience size ({followers:,} followers) may limit campaign reach.")

    # Authenticity & engagement evaluation
    if followers < 100 and er > 20.0:
        authenticity = "Low"
        risks.append("Unusually high engagement rate relative to very low follower count.")
    elif 2.5 <= er <= 15.0 and followers >= 1_000:
        authenticity = "High"
        score += 12
        pros.append(f"Healthy organic engagement rate ({er:.1f}%).")
    elif er >= 1.5:
        authenticity = "Medium"
        score += 5
        pros.append(f"Steady baseline engagement ({er:.1f}%).")
    else:
        authenticity = "Low"
        score -= 6
        risks.append(f"Low engagement rate ({er:.1f}%) suggests weaker audience interaction.")

    if country and (country in camp_geo or "global" in camp_geo):
        score += 8
        pros.append(f"Creator geography ({creator.get('country')}) matches target region.")
    elif not country:
        risks.append("Creator country is not publicly listed.")

    if not has_email:
        risks.append("No public contact email on file — will be flagged/excluded at outreach dispatch (FR-09).")
    if has_videos:
        pros.append(f"{len(creator.get('recent_videos') or [])} recent videos analyzed for content context.")

    clamped = max(10, min(98, int(round(score))))
    if not pros:
        pros.append("Active multi-platform creator profile indexed in CreatorPulse AI.")

    summary = (
        f"Scored {clamped}% fit for '{campaign.get('title')}' with {authenticity} estimated authenticity "
        f"based on {followers:,} followers and {er:.1f}% engagement."
    )

    return schemas.BrandFitLLMOutput(
        brand_fit_score=clamped,
        authenticity_rating=authenticity,
        summary=summary,
        alignment_pros=pros[:4],
        risk_flags=risks[:4],
    )
