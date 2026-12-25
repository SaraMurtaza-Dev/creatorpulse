"""AI Personalized 3-Step Cold Email Copywriting Engine (FR-08 / UC-08, NFR-05, NFR-06, NFR-08)."""

import asyncio
import json
from typing import Any, Dict, List, Optional, Tuple

import httpx
from pydantic import ValidationError

from .. import schemas
from .brand_fit import DEFAULT_LLM_MODEL, DEFAULT_MAX_RETRIES, DEFAULT_TIMEOUT_SECONDS, LLMInferenceError, OPENAI_CHAT_URL

STEP_METADATA: Dict[int, Tuple[str, int]] = {
    1: ("Initial Pitch", 0),
    2: ("Value Follow-Up", 3),
    3: ("Final Bump", 7),
}


def ensure_unsubscribe_footer(body: str, unsubscribe_url: str) -> str:
    """Guarantee every outreach email includes a mandatory 1-click unsubscribe footer (NFR-08)."""
    cleaned = (body or "").rstrip()
    if unsubscribe_url in cleaned:
        return cleaned
    return f"{cleaned}\n\n---\nNot interested in partnership emails? Opt out in one click: {unsubscribe_url}"


def _extract_personalization_context(creator: Dict[str, Any]) -> Tuple[str, str]:
    """
    Use recent video titles when present; otherwise fall back to channel bio & niche (UC-08 Exception).
    Returns (personalization_source, reference_snippet).
    """
    videos = [v for v in (creator.get("recent_videos") or []) if isinstance(v, dict) and v.get("title")]
    if videos:
        top_titles = [v["title"].strip() for v in videos[:3] if v.get("title")]
        return "recent_videos", top_titles[0]

    niche = (creator.get("niche") or "content creation").strip()
    bio = (creator.get("bio") or "").strip()
    if bio:
        short_bio = bio[:140].rstrip(".")
        return "bio_niche_fallback", f"your work in {niche} ({short_bio})"
    return "bio_niche_fallback", f"your {niche} channel"


def _build_3step_prompt(
    campaign: Dict[str, Any],
    creator: Dict[str, Any],
    tone: str,
    unsubscribe_url: str,
) -> Tuple[str, str]:
    source, _ = _extract_personalization_context(creator)
    videos = [v for v in (creator.get("recent_videos") or []) if isinstance(v, dict) and v.get("title")]
    if videos:
        content_block = "Recent Videos:\n" + "\n".join(
            f"- {v['title']} ({int(v.get('views', 0)):,} views)" for v in videos[:5]
        )
    else:
        content_block = (
            f"No recent videos cached — personalize using bio & niche:\n"
            f"Niche: {creator.get('niche') or 'Creator'}\n"
            f"Bio: {creator.get('bio') or 'No bio listed'}"
        )

    prompt = (
        "You are CreatorPulse AI's Influencer Outreach Copywriter.\n"
        f"Write a personalized 3-step cold email sequence in a '{tone}' tone.\n"
        "Steps:\n"
        "  1 = Initial Pitch (Day 0): Warm, concise intro referencing their specific recent video (or bio/niche if no videos), introducing the product, deliverables, and compensation.\n"
        "  2 = Value Follow-Up (Day 3): Friendly follow-up highlighting audience value and creative freedom.\n"
        "  3 = Final Bump (Day 7): Short, polite closing check-in leaving the door open.\n\n"
        f"Every step body MUST end with the exact unsubscribe footer line: Not interested in partnership emails? Opt out in one click: {unsubscribe_url}\n\n"
        "Return ONLY valid JSON matching:\n"
        '{"steps": [{"step_number": 1, "subject": "...", "body": "..."}, {"step_number": 2, "subject": "...", "body": "..."}, {"step_number": 3, "subject": "...", "body": "..."}]}\n\n'
        "=== CAMPAIGN BRIEF ===\n"
        f"Campaign Title: {campaign.get('title')}\n"
        f"Product: {campaign.get('product_description')}\n"
        f"Target Niche: {campaign.get('target_niche')}\n"
        f"Deliverables: {campaign.get('deliverables')}\n"
        f"Compensation Offer: {campaign.get('compensation_terms')}\n\n"
        "=== CREATOR ===\n"
        f"Name: {creator.get('name')} ({creator.get('handle') or ''})\n"
        f"Platform: {creator.get('platform')}\n"
        f"{content_block}\n"
    )
    return prompt, source


def _template_step(
    step_number: int,
    campaign: Dict[str, Any],
    creator: Dict[str, Any],
    tone: str,
    unsubscribe_url: str,
) -> Tuple[schemas.GeneratedStepLLM, str]:
    source, ref_text = _extract_personalization_context(creator)
    first_name = (creator.get("name") or "there").split()[0]
    camp_title = campaign.get("title") or "our upcoming campaign"
    product = campaign.get("product_description") or "our product"
    deliverables = campaign.get("deliverables") or "a sponsored integration"
    comp = campaign.get("compensation_terms") or "competitive paid sponsorship"

    openers = {
        "Casual": f"Hey {first_name}!",
        "Professional": f"Hi {first_name},",
        "Executive": f"Dear {first_name},",
        "Enthusiastic": f"Hey {first_name} — huge fan of your channel!",
    }
    closers = {
        "Casual": "Cheers,\nCreatorPulse Partnerships",
        "Professional": "Best regards,\nCreatorPulse Partnerships Team",
        "Executive": "Sincerely,\nPartnerships Lead",
        "Enthusiastic": "Excited to hear from you!\nCreatorPulse Partnerships",
    }
    opener = openers.get(tone, openers["Professional"])
    closer = closers.get(tone, closers["Professional"])

    if source == "recent_videos":
        hook = f'I just watched your recent video "{ref_text}" and loved how authentically you connect with your audience.'
    else:
        hook = f"I've been following {ref_text} and think your audience would genuinely appreciate what we're building."

    if step_number == 1:
        subject = f"Partnership idea for {first_name} × {camp_title}"
        body = (
            f"{opener}\n\n"
            f"{hook}\n\n"
            f"We're launching {camp_title} — {product}\n\n"
            f"We'd love to collaborate on {deliverables}. Our offer is {comp}.\n\n"
            f"Would you be open to a quick reply with your availability or rate card?\n\n"
            f"{closer}"
        )
    elif step_number == 2:
        subject = f"Re: Partnership idea for {first_name} × {camp_title}"
        body = (
            f"{opener}\n\n"
            f"Wanted to bubble this up in case my first note got buried! "
            f"We give creators full creative control so the integration feels completely natural alongside content like "
            f"{'\"' + ref_text + '\"' if source == 'recent_videos' else ref_text}.\n\n"
            f"Quick recap: {deliverables} with {comp}.\n\n"
            f"Happy to send over a free sample kit or brief if you'd like to take a look.\n\n"
            f"{closer}"
        )
    else:
        subject = f"Quick final check-in — {camp_title}"
        body = (
            f"{opener}\n\n"
            f"Last quick bump from me — we're finalizing our creator roster for {camp_title} this week. "
            f"If the timing isn't right right now, no worries at all! Feel free to reply anytime if you'd like to collaborate on a future drop.\n\n"
            f"{closer}"
        )

    return (
        schemas.GeneratedStepLLM(
            step_number=step_number,
            subject=subject,
            body=ensure_unsubscribe_footer(body, unsubscribe_url),
        ),
        source,
    )


async def _call_openai_json(
    prompt: str,
    api_key: str,
    timeout_s: float = DEFAULT_TIMEOUT_SECONDS,
    max_retries: int = DEFAULT_MAX_RETRIES,
    backoff_base_s: float = 1.0,
) -> Dict[str, Any]:
    payload = {
        "model": DEFAULT_LLM_MODEL,
        "temperature": 0.5,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "Output strictly valid JSON matching the requested schema. No markdown fences."},
            {"role": "user", "content": prompt},
        ],
    }
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    total_attempts = max_retries + 1
    last_error = "Unknown LLM error"

    for attempt in range(total_attempts):
        try:
            async with httpx.AsyncClient(timeout=timeout_s) as client:
                resp = await client.post(OPENAI_CHAT_URL, json=payload, headers=headers)
            if resp.status_code == 200:
                content = resp.json()["choices"][0]["message"]["content"]
                return json.loads(content)
            if resp.status_code in (429, 500, 502, 503, 504):
                last_error = f"OpenAI transient HTTP {resp.status_code}"
                if attempt < max_retries:
                    await asyncio.sleep(backoff_base_s * (2**attempt))
                    continue
                raise LLMInferenceError(f"LLM unavailable after {total_attempts} attempts ({last_error}).", retryable=True)
            raise LLMInferenceError(f"OpenAI rejected request (HTTP {resp.status_code}).", retryable=False)
        except (httpx.TimeoutException, httpx.NetworkError) as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            if attempt < max_retries:
                await asyncio.sleep(backoff_base_s * (2**attempt))
                continue
            raise LLMInferenceError(f"LLM request timed out after {total_attempts} attempts (30s limit).", retryable=True)
        except (json.JSONDecodeError, KeyError) as exc:
            last_error = f"Malformed JSON: {exc}"
            if attempt < max_retries:
                await asyncio.sleep(backoff_base_s * (2**attempt))
                continue
            raise LLMInferenceError(f"LLM returned malformed JSON (NFR-05): {exc}", retryable=True)

    raise LLMInferenceError(last_error, retryable=True)


async def generate_3step_sequence(
    campaign: Dict[str, Any],
    creator: Dict[str, Any],
    tone: str,
    unsubscribe_url: str,
    api_key: Optional[str] = None,
) -> Tuple[schemas.ThreeStepSequenceLLMOutput, str, str, Optional[str]]:
    """
    Generate personalized 3-step cold email sequence (FR-08 / UC-08).
    Returns (validated_output, personalization_source, generation_mode, warning).
    """
    prompt, source = _build_3step_prompt(campaign, creator, tone, unsubscribe_url)

    if api_key:
        raw = await _call_openai_json(prompt, api_key=api_key)
        try:
            validated = schemas.ThreeStepSequenceLLMOutput(**raw)
        except ValidationError as exc:
            raise LLMInferenceError(f"Generated sequence failed strict schema validation (NFR-05): {exc}", retryable=True)
        for s in validated.steps:
            s.body = ensure_unsubscribe_footer(s.body, unsubscribe_url)
        return validated, source, "llm", None

    steps = [_template_step(n, campaign, creator, tone, unsubscribe_url)[0] for n in (1, 2, 3)]
    return (
        schemas.ThreeStepSequenceLLMOutput(steps=steps),
        source,
        "template_fallback",
        "OpenAI API key is not configured yet (Settings → Integrations). Generated using personalized campaign templates.",
    )


async def regenerate_single_step(
    campaign: Dict[str, Any],
    creator: Dict[str, Any],
    step_number: int,
    tone: str,
    unsubscribe_url: str,
    api_key: Optional[str] = None,
) -> Tuple[schemas.GeneratedStepLLM, str, str, Optional[str]]:
    """Regenerate a single step (1, 2, or 3) in a newly selected tone (UC-08 Alternative Path)."""
    step_label, _ = STEP_METADATA[step_number]
    source, ref_text = _extract_personalization_context(creator)

    if api_key:
        prompt = (
            f"Rewrite ONLY Step {step_number} ({step_label}) of a 3-step influencer outreach sequence in a '{tone}' tone.\n"
            f"Creator: {creator.get('name')} ({creator.get('handle') or ''}), Platform: {creator.get('platform')}.\n"
            f"Personalization hook ({source}): {ref_text}\n"
            f"Campaign: {campaign.get('title')} — {campaign.get('product_description')}\n"
            f"Deliverables: {campaign.get('deliverables')} | Offer: {campaign.get('compensation_terms')}\n"
            f"End body with: Not interested in partnership emails? Opt out in one click: {unsubscribe_url}\n"
            'Return ONLY valid JSON: {"step_number": ' + str(step_number) + ', "subject": "...", "body": "..."}'
        )
        raw = await _call_openai_json(prompt, api_key=api_key)
        raw["step_number"] = step_number
        try:
            step = schemas.GeneratedStepLLM(**raw)
        except ValidationError as exc:
            raise LLMInferenceError(f"Regenerated step failed schema validation (NFR-05): {exc}", retryable=True)
        step.body = ensure_unsubscribe_footer(step.body, unsubscribe_url)
        return step, source, "llm", None

    step, source = _template_step(step_number, campaign, creator, tone, unsubscribe_url)
    return (
        step,
        source,
        "template_fallback",
        "OpenAI API key is not configured yet. Regenerated using personalized campaign template.",
    )
