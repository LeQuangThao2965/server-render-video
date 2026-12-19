"""Tube Pulse FastMCP server exposing 9 zero-API-key YouTube research tools."""

from __future__ import annotations

import os
import sys
from typing import Any

# Ensure `server` package is importable when invoked as `python server/mcp_server.py`
_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _ROOT not in sys.path:
    sys.path.insert(0, _ROOT)

from mcp.server.fastmcp import FastMCP

from server.analyzers import compute_channel_audit, compute_channel_outliers, score_title_and_hook
from server.yt_client import (
    fetch_autocomplete,
    fetch_channel_rss,
    fetch_google_trends,
    fetch_innertube_transcript,
    fetch_search_page,
    fetch_video_details,
)

mcp = FastMCP("tube-pulse-mcp")


@mcp.tool()
def tube_search_shorts(query: str, shorts_only: bool = True, limit: int = 15) -> dict[str, Any]:
    """Search YouTube Shorts or long-form videos without an API key via ytInitialData."""
    items = fetch_search_page(query=query, shorts_only=shorts_only, limit=limit)
    return {"query": query, "shortsOnly": shorts_only, "count": len(items), "results": items}


@mcp.tool()
def tube_video_inspect(
    video_id: str, include_transcript: bool = True, lang: str = "en"
) -> dict[str, Any]:
    """Inspect a YouTube video's metadata, hidden keywords tags, and free 5s hook transcript."""
    details = fetch_video_details(video_id)
    if include_transcript:
        transcript = fetch_innertube_transcript(video_id, lang=lang)
        details["transcriptLanguage"] = transcript.get("language")
        details["hookTranscriptFirst5s"] = transcript.get("hookTranscriptFirst5s", "")
        details["transcriptText"] = transcript.get("transcriptText", "")
    return details


@mcp.tool()
def tube_keyword_research(query: str, expand_az: bool = False) -> dict[str, Any]:
    """Fetch free YouTube Autocomplete keyword suggestions, optionally expanded A-Z."""
    suggestions = fetch_autocomplete(query=query, expand_az=expand_az)
    return {
        "query": query,
        "expandAZ": expand_az,
        "count": len(suggestions),
        "suggestions": suggestions,
    }


@mcp.tool()
def tube_channel_outliers(channel: str, outlier_threshold: float = 2.0) -> dict[str, Any]:
    """Detect competitor outlier videos (>= outlier_threshold * medianViews) from channel RSS."""
    channel_id, entries = fetch_channel_rss(channel)
    analysis = compute_channel_outliers(entries, outlier_threshold=outlier_threshold)
    return {"channelId": channel_id, **analysis}


@mcp.tool()
def tube_channel_audit(
    channel: str, hit_multiplier: float = 3.0, min_age_days: int = 7
) -> dict[str, Any]:
    """Audit a channel's recent uploads for the 1K-view wall, 3x hits, streaks, and pivot timing."""
    channel_id, entries = fetch_channel_rss(channel)
    audit = compute_channel_audit(entries, hit_multiplier=hit_multiplier, min_age_days=min_age_days)
    return {"channelId": channel_id, **audit}


@mcp.tool()
def tube_google_trends(geo: str = "US", limit: int = 20) -> dict[str, Any]:
    """Fetch live Google Trends RSS topics for a country code (e.g. US, GB, IN)."""
    trends = fetch_google_trends(geo=geo)
    return {"geo": geo.upper(), "count": len(trends[:limit]), "trends": trends[:limit]}


@mcp.tool()
def tube_score_title_hook(title: str, hook_text: str = "") -> dict[str, Any]:
    """Score a YouTube title and optional 5-second spoken hook (0-100) offline."""
    return score_title_and_hook(title=title, hook_text=hook_text)


@mcp.tool()
def tube_niche_audit(niche_query: str, geo: str = "US", limit: int = 10) -> dict[str, Any]:
    """Run a combined niche audit: Shorts search, autocomplete keywords, and Google Trends."""
    shorts = fetch_search_page(query=niche_query, shorts_only=True, limit=limit)
    keywords = fetch_autocomplete(query=niche_query, expand_az=False)
    trends = fetch_google_trends(geo=geo)[:10]
    return {
        "niche": niche_query,
        "topShorts": shorts,
        "autocompleteKeywords": keywords,
        "googleTrends": trends,
    }


@mcp.tool()
def tube_sound_trend_radar(niche_query: str = "viral shorts", geo: str = "US") -> dict[str, Any]:
    """Surface rising Shorts & audio/topic trends by combining Shorts search and Google Trends."""
    shorts = fetch_search_page(query=f"{niche_query} trending sound", shorts_only=True, limit=10)
    trends = fetch_google_trends(geo=geo)[:10]
    return {
        "niche": niche_query,
        "geo": geo.upper(),
        "trendingShorts": shorts,
        "risingTopics": trends,
    }


if __name__ == "__main__":
    mcp.run()
