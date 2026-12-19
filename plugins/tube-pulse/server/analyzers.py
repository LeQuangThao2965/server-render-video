"""Offline & deterministic YouTube creator analytics (outliers, title/hook scoring)."""

from __future__ import annotations

from datetime import datetime, timezone
import re
import statistics
from typing import Any

POWER_WORDS = {
    "secret",
    "proven",
    "mistake",
    "mistakes",
    "never",
    "stop",
    "truth",
    "hidden",
    "free",
    "fastest",
    "best",
    "worst",
    "why",
    "how",
    "exposed",
    "actually",
    "warning",
    "insane",
    "tested",
}


def compute_channel_outliers(
    entries: list[dict[str, Any]], outlier_threshold: float = 2.0
) -> dict[str, Any]:
    """Compute medianViews, outlierRatio, and isOutlier (>= threshold) for channel RSS entries."""
    if not entries:
        return {"medianViews": 0, "outlierThreshold": outlier_threshold, "videos": []}

    views_list = [int(e.get("viewsNumeric", 0) or 0) for e in entries]
    median_views = statistics.median(views_list)
    denom = median_views if median_views > 0 else 1

    enriched: list[dict[str, Any]] = []
    for e in entries:
        v = int(e.get("viewsNumeric", 0) or 0)
        ratio = round(v / denom, 2) if median_views > 0 else 0.0
        enriched.append(
            {
                **e,
                "outlierRatio": ratio,
                "isOutlier": ratio >= outlier_threshold,
            }
        )

    enriched.sort(key=lambda x: x["outlierRatio"], reverse=True)
    return {
        "medianViews": int(median_views),
        "outlierThreshold": outlier_threshold,
        "videos": enriched,
    }


def score_title_and_hook(title: str, hook_text: str = "") -> dict[str, Any]:
    """Score a YouTube title (0-100) and optional 5-second spoken hook (0-100)."""
    title_clean = title.strip()
    length = len(title_clean)
    words = re.findall(r"[a-zA-Z0-9']+", title_clean.lower())

    title_score = 40
    notes: list[str] = []

    if 35 <= length <= 65:
        title_score += 20
        notes.append("Optimal title length (35-65 chars).")
    elif 20 <= length < 35 or 65 < length <= 80:
        title_score += 10
        notes.append("Acceptable title length; 35-65 chars is ideal.")
    else:
        notes.append("Title length is outside the 20-80 char sweet spot.")

    if re.search(r"\d+", title_clean):
        title_score += 12
        notes.append("Contains specific number/metric.")

    power_hits = [w for w in words if w in POWER_WORDS]
    if power_hits:
        title_score += min(18, len(power_hits) * 9)
        notes.append(f"Power/curiosity words: {', '.join(dict.fromkeys(power_hits))}.")

    if "?" in title_clean or ":" in title_clean or "(" in title_clean:
        title_score += 10
        notes.append("Uses punctuation/framing for curiosity or clarity.")

    title_score = min(100, title_score)

    hook_score = None
    if hook_text.strip():
        hook_words = hook_text.strip().split()
        hook_score = 45
        if 8 <= len(hook_words) <= 22:
            hook_score += 25
            notes.append("5s hook pacing is tight (8-22 words).")
        elif len(hook_words) > 22:
            hook_score += 10
            notes.append("5s hook is slightly dense (>22 words).")
        else:
            notes.append("5s hook is very short (<8 words).")

        if re.search(r"\b(you|your|stop|never|here's|why|this|watch)\b", hook_text.lower()):
            hook_score += 20
            notes.append("Hook directly addresses viewer or opens a curiosity loop.")

        if "?" in hook_text or "!" in hook_text:
            hook_score += 10

        hook_score = min(100, hook_score)

    overall = title_score if hook_score is None else round((title_score + hook_score) / 2)
    return {
        "titleScore": title_score,
        "hookScore": hook_score,
        "overallScore": overall,
        "titleLength": length,
        "notes": notes,
    }


def _parse_iso_dt(value: str) -> datetime | None:
    raw = (value or "").strip()
    if not raw:
        return None
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except ValueError:
        return None


def compute_channel_audit(
    entries: list[dict[str, Any]],
    hit_multiplier: float = 3.0,
    min_age_days: int = 7,
    now_iso: str | None = None,
) -> dict[str, Any]:
    """Audit a channel's recent uploads for the 1K-view wall, 3x hits, streaks, and pivot timing."""
    now_dt = _parse_iso_dt(now_iso) if now_iso else datetime.now(timezone.utc)
    if now_dt is None:
        now_dt = datetime.now(timezone.utc)

    sorted_entries = sorted(entries, key=lambda e: e.get("published", ""))
    eligible: list[dict[str, Any]] = []
    too_new: list[dict[str, Any]] = []

    for e in sorted_entries:
        pub_dt = _parse_iso_dt(str(e.get("published", "")))
        if pub_dt is not None and (now_dt - pub_dt).total_seconds() < min_age_days * 86400:
            too_new.append(e)
        else:
            eligible.append(e)

    views_list = [int(e.get("viewsNumeric", 0) or 0) for e in eligible]
    normal_views = int(statistics.median(views_list)) if views_list else 0
    denom = normal_views if normal_views > 0 else 1

    videos: list[dict[str, Any]] = []
    hit_indices: list[int] = []
    hit_titles: list[str] = []
    flop_count = 0
    below_wall_count = 0

    for idx, e in enumerate(eligible):
        v = int(e.get("viewsNumeric", 0) or 0)
        ratio = round(v / denom, 2) if normal_views > 0 else 0.0
        if normal_views > 0 and ratio >= hit_multiplier:
            label = "hit"
            hit_indices.append(idx)
            hit_titles.append(str(e.get("title", "")))
        elif normal_views > 0 and ratio <= (1.0 / hit_multiplier):
            label = "flop"
            flop_count += 1
        else:
            label = "normal"

        below_wall = v < 1000
        if below_wall:
            below_wall_count += 1

        videos.append(
            {
                **e,
                "ratio": ratio,
                "label": label,
                "belowWall": below_wall,
            }
        )

    eligible_count = len(videos)
    hit_count = len(hit_indices)
    below_wall_ratio = round(below_wall_count / eligible_count, 3) if eligible_count else 0.0

    # Streaks: share of hits in the next <=5 videos after each hit
    after_rates: list[float] = []
    for hi in hit_indices:
        window = videos[hi + 1 : hi + 6]
        if window:
            after_rates.append(sum(1 for w in window if w["label"] == "hit") / len(window))
    after_hit_hit_rate = round(statistics.mean(after_rates), 3) if after_rates else 0.0

    longest_no_hit = 0
    cur_no_hit = 0
    for w in videos:
        if w["label"] == "hit":
            cur_no_hit = 0
        else:
            cur_no_hit += 1
            longest_no_hit = max(longest_no_hit, cur_no_hit)

    if eligible_count < 10:
        verdict = "too_early"
        advice = "Judge a format after ~10 Shorts; keep the format consistent."
    elif hit_count == 0 and eligible_count >= 20:
        verdict = "pivot_idea"
        advice = "No 3x hit in 20+ Shorts: change the core idea/format, not the posting time."
    elif hit_count == 0:
        verdict = "keep_testing_fix_first_second"
        advice = "No 3x hit yet: check frame 0 with sound off and open on the craziest moment."
    else:
        verdict = "repeat_hit_recipe"
        advice = "Make the next 5 Shorts in the same format as the hit(s) with a new twist."

    return {
        "normalViews": normal_views,
        "hitMultiplier": hit_multiplier,
        "summary": {
            "eligibleCount": eligible_count,
            "hitCount": hit_count,
            "flopCount": flop_count,
            "belowWallCount": below_wall_count,
            "belowWallRatio": below_wall_ratio,
            "afterHitHitRate": after_hit_hit_rate,
            "longestNoHitRun": longest_no_hit,
        },
        "verdict": verdict,
        "advice": advice,
        "hitTitles": hit_titles,
        "videos": videos,
        "tooNew": too_new,
        "sampleNote": "YouTube channel RSS only returns the ~15 latest uploads.",
    }
