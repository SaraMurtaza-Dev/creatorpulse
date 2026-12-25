"""Exportable CSV & Zero-Dependency PDF 1.4 Campaign Report Generator (FR-11 / UC-10 Alternative Path)."""

import csv
import io
from datetime import datetime, timezone
from typing import Any, Dict, List


def build_campaign_csv(
    analytics: Dict[str, Any],
    triage_rows: List[Dict[str, Any]],
) -> str:
    """Build a structured UTF-8 CSV report covering KPIs, CRM Funnel, Campaign Performance, and Triage Logs."""
    buf = io.StringIO()
    writer = csv.writer(buf)

    kpi = analytics.get("kpi", {})
    writer.writerow(["CreatorPulse AI — Executive Campaign & Triage Report"])
    writer.writerow(["Generated At (UTC)", datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")])
    writer.writerow([])

    writer.writerow(["=== EXECUTIVE SUMMARY KPIs ==="])
    writer.writerow(["Metric", "Value"])
    writer.writerow(["Total Creators Indexed", kpi.get("total_creators_indexed", 0)])
    writer.writerow(["Active Campaigns", kpi.get("active_campaigns", 0)])
    writer.writerow(["Outreach Emails Sent", kpi.get("emails_sent", 0)])
    writer.writerow(["Total Assigned", kpi.get("total_assigned", 0)])
    writer.writerow(["Total Contacted", kpi.get("total_contacted", 0)])
    writer.writerow(["Total Replied", kpi.get("total_replied", 0)])
    writer.writerow(["Total Negotiating", kpi.get("total_negotiating", 0)])
    writer.writerow(["Total Onboarded", kpi.get("total_onboarded", 0)])
    writer.writerow(["Total Declined", kpi.get("total_declined", 0)])
    writer.writerow(["Reply Rate (%)", f"{kpi.get('reply_rate', 0.0):.1f}%"])
    writer.writerow(["Onboarding Rate (%)", f"{kpi.get('onboarding_rate', 0.0):.1f}%"])
    writer.writerow([])

    writer.writerow(["=== CAMPAIGN PERFORMANCE ==="])
    writer.writerow([
        "Campaign ID", "Title", "Target Niche", "Assigned", "Contacted",
        "Replied", "Negotiating", "Onboarded", "Declined", "Total Creators", "Avg Brand-Fit (%)",
    ])
    for row in analytics.get("campaign_performance", []):
        writer.writerow([
            row.get("campaign_id"),
            row.get("title"),
            row.get("target_niche"),
            row.get("assigned", 0),
            row.get("contacted", 0),
            row.get("replied", 0),
            row.get("negotiating", 0),
            row.get("onboarded", 0),
            row.get("declined", 0),
            row.get("total_creators", 0),
            row.get("avg_brand_fit") if row.get("avg_brand_fit") is not None else "N/A",
        ])
    writer.writerow([])

    writer.writerow(["=== SENTIMENT BREAKDOWN ==="])
    writer.writerow(["Sentiment", "Count", "Share (%)"])
    for item in analytics.get("sentiment_breakdown", []):
        writer.writerow([item.get("name"), item.get("value", 0), f"{item.get('percent', 0.0):.1f}%"])
    writer.writerow([])

    writer.writerow(["=== INBOX REPLY TRIAGE LOGS ==="])
    writer.writerow([
        "Reply ID", "Campaign", "Creator", "Email", "Sentiment", "Intent",
        "Confidence", "Needs Manual Review", "CRM Stage", "Received At",
    ])
    for r in triage_rows:
        writer.writerow([
            r.get("id"),
            r.get("campaign_title", ""),
            r.get("creator_name", ""),
            r.get("sender_email", ""),
            r.get("sentiment", ""),
            r.get("intent", ""),
            f"{int(round(float(r.get('confidence', 0)) * 100))}%",
            "Yes" if r.get("needs_manual_review") else "No",
            r.get("crm_stage", ""),
            r.get("created_at", ""),
        ])

    return buf.getvalue()


def _pdf_escape(text: str) -> str:
    safe = (text or "").encode("latin-1", "replace").decode("latin-1")
    return safe.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def build_executive_pdf(
    analytics: Dict[str, Any],
    triage_rows: List[Dict[str, Any]],
    campaign_label: str = "All Campaigns",
) -> bytes:
    """
    Generate a clean, standards-compliant PDF 1.4 Executive Campaign Report without external binary deps.
    """
    kpi = analytics.get("kpi", {})
    generated_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    lines: List[tuple] = [
        ("F2", 18, "CreatorPulse AI — Executive Analytics & Funnel Report"),
        ("F1", 10, f"Scope: {campaign_label}   |   Generated: {generated_str}"),
        ("F1", 10, "-" * 86),
        ("F2", 12, "1. Executive KPIs"),
        ("F1", 10, f"Total Creators Indexed: {kpi.get('total_creators_indexed', 0)}     |   Active Campaigns: {kpi.get('active_campaigns', 0)}     |   Emails Sent: {kpi.get('emails_sent', 0)}"),
        ("F1", 10, f"Reply Rate: {kpi.get('reply_rate', 0.0):.1f}%            |   Onboarding Conversion: {kpi.get('onboarding_rate', 0.0):.1f}%"),
        ("F1", 10, ""),
        ("F2", 12, "2. CRM Pipeline Funnel"),
    ]
    for item in analytics.get("funnel", []):
        lines.append(("F1", 10, f"  - {item['name']:<14}: {item['value']:>4} creator(s)   ({item.get('percent', 0.0):.1f}%)"))

    lines.append(("F1", 10, ""))
    lines.append(("F2", 12, "3. Reply Sentiment & Platform Distribution"))
    sent_str = "   |   ".join(f"{s['name']}: {s['value']} ({s.get('percent', 0.0):.1f}%)" for s in analytics.get("sentiment_breakdown", []))
    plat_str = "   |   ".join(f"{p['name']}: {p['value']}" for p in analytics.get("platform_breakdown", []))
    lines.append(("F1", 10, f"  Sentiment: {sent_str or 'No replies yet'}"))
    lines.append(("F1", 10, f"  Platforms: {plat_str or 'No creators indexed'}"))

    lines.append(("F1", 10, ""))
    lines.append(("F2", 12, "4. Campaign Performance Summary"))
    perf = analytics.get("campaign_performance", [])
    if not perf:
        lines.append(("F1", 10, "  No campaigns found."))
    else:
        for row in perf[:12]:
            fit_str = f"{row['avg_brand_fit']:.0f}%" if row.get("avg_brand_fit") is not None else "N/A"
            lines.append((
                "F1",
                9,
                f"  - {str(row['title'])[:32]:<32} | Assigned:{row['assigned']} Contacted:{row['contacted']} Replied:{row['replied']} Neg:{row['negotiating']} Onb:{row['onboarded']} | Fit:{fit_str}",
            ))

    lines.append(("F1", 10, ""))
    lines.append(("F2", 12, "5. Recent Inbox Triage Logs"))
    if not triage_rows:
        lines.append(("F1", 10, "  No triaged replies recorded yet."))
    else:
        for r in triage_rows[:12]:
            conf = int(round(float(r.get("confidence", 0)) * 100))
            lines.append((
                "F1",
                9,
                f"  - {str(r.get('creator_name', ''))[:20]:<20} | {r.get('sentiment', ''):<8} | {r.get('intent', ''):<16} ({conf}%) | Stage: {r.get('crm_stage', '')}",
            ))

    # Build PDF content stream (Letter 612 x 792 pt)
    stream_cmds = ["BT"]
    y = 750
    for font_id, size, text in lines:
        if y < 55:
            break
        stream_cmds.append(f"/{font_id} {size} Tf")
        stream_cmds.append(f"1 0 0 1 48 {y} Tm")
        stream_cmds.append(f"({_pdf_escape(text)}) Tj")
        y -= (size + 6)
    stream_cmds.append("ET")
    stream_bytes = "\n".join(stream_cmds).encode("latin-1")

    objects: List[bytes] = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
        b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
        b"6 0 obj\n<< /Length " + str(len(stream_bytes)).encode("ascii") + b" >>\nstream\n" + stream_bytes + b"\nendstream\nendobj\n",
    ]

    out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets: List[int] = [0]
    for obj in objects:
        offsets.append(len(out))
        out.extend(obj)

    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    out.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        out.extend(f"{off:010d} 00000 n \n".encode("ascii"))

    out.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii")
    )
    return bytes(out)
