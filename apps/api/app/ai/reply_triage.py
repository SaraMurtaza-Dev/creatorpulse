"""Autonomous NLP Reply Triage & CRM Pipeline Transition Engine (FR-10 / UC-10, NFR-05, NFR-06)."""

import re
from typing import Any, Dict, Optional, Tuple

from pydantic import ValidationError

from .. import schemas
from .brand_fit import LLMInferenceError
from .copywriter import _call_openai_json

LOW_CONFIDENCE_THRESHOLD = 0.70


def compute_next_crm_stage(
    current_stage: str,
    intent: str,
    needs_manual_review: bool,
) -> str:
    """
    Apply exact SRS FR-10 / UC-10 automatic CRM pipeline stage transitions:
      - Low confidence (Needs Manual Review) -> unchanged
      - Out-of-Office -> unchanged
      - Interested -> Replied (from Assigned/Contacted)
      - Rate Negotiation / Sample Request -> Negotiating (from Assigned/Contacted/Replied)
      - Declined -> unchanged (manager confirms final Onboarded or Declined outcome)
    """
    if needs_manual_review:
        return current_stage
    if intent == "Out-of-Office":
        return current_stage
    if intent == "Interested":
        if current_stage in ("Assigned", "Contacted"):
            return "Replied"
        return current_stage
    if intent in ("Rate Negotiation", "Sample Request"):
        if current_stage in ("Assigned", "Contacted", "Replied"):
            return "Negotiating"
        return current_stage
    # Declined: let manager confirm final Onboarded or Declined outcome
    return current_stage


def _rule_based_classify(
    campaign: Dict[str, Any], creator: Dict[str, Any], reply_text: str
) -> schemas.ReplyTriageLLMOutput:
    """Deterministic NLP fallback (NFR-03) accurately covering all 5 intents + low-confidence ambiguity."""
    text = (reply_text or "").strip()
    lower = text.lower()
    first_name = (creator.get("name") or "there").split()[0]
    camp_title = campaign.get("title") or "the campaign"
    comp = campaign.get("compensation_terms") or "our sponsorship package"
    deliverables = campaign.get("deliverables") or "the campaign deliverables"

    # 1. Out-of-Office
    if re.search(r"\b(out of office|ooo|away from|on vacation|auto[- ]?reply|returning on|limited access to email)\b", lower):
        return schemas.ReplyTriageLLMOutput(
            sentiment="Neutral",
            intent="Out-of-Office",
            confidence=0.95,
            suggested_reply=(
                f"Hi {first_name},\n\n"
                f"No rush at all — enjoy your time away! I'll check back in once you're back regarding {camp_title}.\n\n"
                "Best,\nCreatorPulse Partnerships"
            ),
        )

    # 2. Declined
    if re.search(r"\b(not interested|no thanks|pass on this|decline|unsubscribe|remove me|don'?t do sponsored|not a fit|booked solid)\b", lower):
        return schemas.ReplyTriageLLMOutput(
            sentiment="Negative",
            intent="Declined",
            confidence=0.91,
            suggested_reply=(
                f"Hi {first_name},\n\n"
                f"Thanks so much for letting us know! Totally understand, and we appreciate your time. "
                "Wishing you all the best with your upcoming content!\n\n"
                "Best,\nCreatorPulse Partnerships"
            ),
        )

    # 3. Rate Negotiation
    if re.search(r"\b(rate|rates|rate card|budget|fee|pricing|price|quote|compensation|\$\d+|usd|flat fee|charge)\b", lower):
        return schemas.ReplyTriageLLMOutput(
            sentiment="Positive" if any(w in lower for w in ("love", "interested", "excited", "sounds great")) else "Neutral",
            intent="Rate Negotiation",
            confidence=0.89,
            suggested_reply=(
                f"Hi {first_name},\n\n"
                f"Thanks for sharing your rates! For {camp_title} ({deliverables}), our current offer is {comp}. "
                "Let us know if that works for your calendar or if you'd like to propose a bundle option.\n\n"
                "Best,\nCreatorPulse Partnerships"
            ),
        )

    # 4. Sample Request
    if re.search(r"\b(sample|shipping|address|try the product|test it|send me a|product kit|gifted|deliver to)\b", lower):
        return schemas.ReplyTriageLLMOutput(
            sentiment="Positive",
            intent="Sample Request",
            confidence=0.92,
            suggested_reply=(
                f"Hi {first_name},\n\n"
                f"We'd love to ship a complimentary kit right away! Reply with your preferred shipping address "
                f"and phone number, and we'll send tracking for {camp_title} within 24 hours.\n\n"
                "Best,\nCreatorPulse Partnerships"
            ),
        )

    # 5. Interested
    if re.search(r"\b(interested|love to|count me in|sounds great|let'?s collaborate|let'?s chat|tell me more|send the brief|open to working|excited)\b", lower):
        return schemas.ReplyTriageLLMOutput(
            sentiment="Positive",
            intent="Interested",
            confidence=0.90,
            suggested_reply=(
                f"Hi {first_name},\n\n"
                f"Thrilled to hear you're interested in {camp_title}! I've attached our quick brief for {deliverables} "
                f"({comp}). Let me know your preferred timeline and we can lock everything in.\n\n"
                "Best,\nCreatorPulse Partnerships"
            ),
        )

    # 6. Ambiguous / Low-Confidence -> triggers "Needs Manual Review" (UC-10 Exception)
    return schemas.ReplyTriageLLMOutput(
        sentiment="Neutral",
        intent="Interested",
        confidence=0.48,
        suggested_reply=(
            f"Hi {first_name},\n\n"
            f"Thanks for getting back to us! Happy to share any extra details about {camp_title} ({deliverables}) "
            "whenever it's convenient for you.\n\n"
            "Best,\nCreatorPulse Partnerships"
        ),
    )


async def classify_creator_reply(
    campaign: Dict[str, Any],
    creator: Dict[str, Any],
    reply_text: str,
    api_key: Optional[str] = None,
) -> Tuple[schemas.ReplyTriageLLMOutput, bool, str]:
    """
    Classify incoming creator email reply by Sentiment + Intent + Confidence and generate a Smart Reply draft.
    Returns (validated_output, needs_manual_review, classification_mode).
    """
    if api_key:
        prompt = (
            "You are CreatorPulse AI's Autonomous Reply Triage Classifier.\n"
            "Classify the incoming creator reply below and draft a warm, concise response.\n"
            "Return ONLY valid JSON with these exact keys:\n"
            "{\n"
            '  "sentiment": <"Positive" | "Neutral" | "Negative">,\n'
            '  "intent": <"Interested" | "Rate Negotiation" | "Sample Request" | "Declined" | "Out-of-Office">,\n'
            '  "confidence": <float 0.0 to 1.0 — use <0.70 if the reply is vague or ambiguous>,\n'
            '  "suggested_reply": <ready-to-edit reply email body>\n'
            "}\n\n"
            f"Campaign: {campaign.get('title')} | Deliverables: {campaign.get('deliverables')} | Offer: {campaign.get('compensation_terms')}\n"
            f"Creator: {creator.get('name')} ({creator.get('handle') or ''})\n"
            f"Incoming Reply:\n{reply_text}\n"
        )
        raw = await _call_openai_json(prompt, api_key=api_key)
        try:
            validated = schemas.ReplyTriageLLMOutput(**raw)
        except ValidationError as exc:
            raise LLMInferenceError(f"Reply triage output failed strict schema validation (NFR-05): {exc}", retryable=True)
        needs_review = validated.confidence < LOW_CONFIDENCE_THRESHOLD
        return validated, needs_review, "llm"

    result = _rule_based_classify(campaign, creator, reply_text)
    needs_review = result.confidence < LOW_CONFIDENCE_THRESHOLD
    return result, needs_review, "rule_fallback"
