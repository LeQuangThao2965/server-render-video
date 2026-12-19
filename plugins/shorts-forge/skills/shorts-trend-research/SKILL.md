---
name: shorts-trend-research
description: Deep real-world YouTube Shorts trend research runbook using tube-pulse and built-in search_web with a 15-30 to 5 to 1 scoring funnel and verified provenance memory logging. Use when researching viral topics, hooks, or competitor Shorts before writing a beat sheet.
---

# Shorts Trend Research

Run a disciplined, evidence-backed research funnel before writing any story.

## 1. Gather Raw Candidates (15-30) — 100% Free
1. Pull real-world signals across:
   - `tube-pulse` (niche/region YouTube Shorts trends, outlier videos, and channel/topic momentum)
   - `search_web` (seed keywords + "shorts", emerging memes, news, Reddit/TikTok discussions, Google Trends)
2. Collect **15-30** raw candidates.

## 2. Funnel & Score (15-30 -> 5 -> 1)
Score each candidate (1-10) on:
- **Scroll-Stop Hook (0-2s):** Visual/curiosity gap strength.
- **Retention Loop:** Payoff clarity + rewatchability.
- **Production Fit:** Achievable with sprite sheets, parallax, and 30fps Remotion VFX.
- **Monetization / Niche Demand:** Search/trend velocity + comment intent.

Narrow to the **top 5**, compare trade-offs, and select **1 winner**. Save the full funnel and scores to `projects/<slug>/candidates.json`.

## 3. Log Verified Provenance
Write verified facts, source URLs, competitor video IDs, and winning hook patterns via `shorts_memory_write` so future episodes reuse proven insights without re-querying.
