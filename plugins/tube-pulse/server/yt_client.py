"""Zero-API-key YouTube & Google Trends HTTP client and parsers."""

from __future__ import annotations

import html
import json
import re
import xml.etree.ElementTree as ET
from typing import Any
from urllib.parse import quote_plus

import httpx

DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

INNERTUBE_ANDROID_CONTEXT = {
    "client": {
        "clientName": "ANDROID",
        "clientVersion": "20.10.38",
        "hl": "en",
        "gl": "US",
    }
}


def parse_human_views(text: str | None) -> int:
    """Convert human-readable YouTube view strings (e.g. '1.2M views', '45K') to int."""
    if not text:
        return 0
    cleaned = text.strip().upper().replace(",", "")
    match = re.search(r"(\d+(?:\.\d+)?)\s*([KMB])?", cleaned)
    if not match:
        return 0
    num = float(match.group(1))
    suffix = match.group(2)
    mult = {"K": 1_000, "M": 1_000_000, "B": 1_000_000_000}.get(suffix or "", 1)
    return int(round(num * mult))


def extract_json_var(html_text: str, var_name: str) -> dict[str, Any]:
    """Extract a `var <var_name> = {...};` JSON object from YouTube HTML."""
    pattern = re.compile(rf"(?:var\s+|window\[['\"]){re.escape(var_name)}(?:['\"]\])?\s*=\s*\{{")
    match = pattern.search(html_text)
    if not match:
        return {}
    start_idx = match.end() - 1
    decoder = json.JSONDecoder()
    try:
        obj, _ = decoder.raw_decode(html_text, start_idx)
        return obj if isinstance(obj, dict) else {}
    except json.JSONDecodeError:
        return {}


def _walk_dicts(node: Any):
    """Yield every dict in a nested JSON structure."""
    if isinstance(node, dict):
        yield node
        for v in node.values():
            yield from _walk_dicts(v)
    elif isinstance(node, list):
        for item in node:
            yield from _walk_dicts(item)


def _extract_text(field: Any) -> str:
    """Extract plain text from YouTube simpleText or runs structures."""
    if isinstance(field, str):
        return field
    if isinstance(field, dict):
        if "simpleText" in field:
            return str(field["simpleText"])
        if "content" in field:
            return str(field["content"])
        if "runs" in field and isinstance(field["runs"], list):
            return "".join(str(r.get("text", "")) for r in field["runs"] if isinstance(r, dict))
    return ""


def parse_search_results(yt_initial_data: dict[str, Any], limit: int = 20) -> list[dict[str, Any]]:
    """Parse `shortsLockupViewModel` and `videoRenderer` items from `ytInitialData`."""
    results: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    for d in _walk_dicts(yt_initial_data):
        if len(results) >= limit:
            break

        if "shortsLockupViewModel" in d:
            s = d["shortsLockupViewModel"]
            if not isinstance(s, dict):
                continue
            on_tap = s.get("onTap", {})
            nav = on_tap.get("innertubeCommand", {}).get("reelWatchEndpoint", {})
            vid = nav.get("videoId") or ""
            if not vid:
                entity_id = str(s.get("entityId", ""))
                m = re.search(r"shorts-shelf-item-([a-zA-Z0-9_-]{11})", entity_id)
                if m:
                    vid = m.group(1)
            if not vid or vid in seen_ids:
                continue
            seen_ids.add(vid)
            title = _extract_text(s.get("overlayMetadata", {}).get("primaryText")) or _extract_text(
                s.get("accessibilityText")
            )
            views_text = _extract_text(s.get("overlayMetadata", {}).get("secondaryText"))
            results.append(
                {
                    "videoId": vid,
                    "title": title,
                    "url": f"https://www.youtube.com/shorts/{vid}",
                    "viewsText": views_text,
                    "viewsNumeric": parse_human_views(views_text),
                    "isShort": True,
                    "channel": "",
                    "publishedText": "",
                }
            )

        elif "videoRenderer" in d:
            v = d["videoRenderer"]
            if not isinstance(v, dict):
                continue
            vid = str(v.get("videoId", ""))
            if not vid or vid in seen_ids:
                continue
            seen_ids.add(vid)
            title = _extract_text(v.get("title"))
            views_text = _extract_text(v.get("viewCountText")) or _extract_text(v.get("shortViewCountText"))
            channel = _extract_text(v.get("ownerText")) or _extract_text(v.get("longBylineText"))
            published = _extract_text(v.get("publishedTimeText"))
            results.append(
                {
                    "videoId": vid,
                    "title": title,
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "viewsText": views_text,
                    "viewsNumeric": parse_human_views(views_text),
                    "isShort": False,
                    "channel": channel,
                    "publishedText": published,
                }
            )

    return results


def parse_player_response(player_data: dict[str, Any]) -> dict[str, Any]:
    """Extract videoDetails (including hidden keywords) and microformat from ytInitialPlayerResponse."""
    vd = player_data.get("videoDetails", {}) or {}
    mf = (player_data.get("microformat", {}) or {}).get("playerMicroformatRenderer", {}) or {}
    return {
        "videoId": vd.get("videoId", ""),
        "title": vd.get("title", ""),
        "author": vd.get("author", ""),
        "channelId": vd.get("channelId", ""),
        "lengthSeconds": int(vd.get("lengthSeconds", 0) or 0),
        "viewCount": int(vd.get("viewCount", 0) or 0),
        "keywords": vd.get("keywords", []) or [],
        "shortDescription": vd.get("shortDescription", ""),
        "isLiveContent": bool(vd.get("isLiveContent", False)),
        "publishDate": mf.get("publishDate", ""),
        "uploadDate": mf.get("uploadDate", ""),
        "category": mf.get("category", ""),
    }


def parse_caption_xml(xml_text: str) -> dict[str, Any]:
    """Parse InnerTube timedtext XML (`<p t="ms" d="ms">` or `<text start="s">`) into transcript & 5s hook."""
    if not xml_text or not xml_text.strip():
        return {"segments": [], "transcriptText": "", "hookTranscriptFirst5s": ""}

    root = ET.fromstring(xml_text)
    segments: list[dict[str, Any]] = []

    for elem in root.iter():
        tag = elem.tag.split("}")[-1]
        if tag == "p":
            t_ms = int(elem.attrib.get("t", 0) or 0)
            d_ms = int(elem.attrib.get("d", 0) or 0)
            raw_text = "".join(elem.itertext())
            text = html.unescape(re.sub(r"\s+", " ", raw_text)).strip()
            if text:
                segments.append(
                    {
                        "startSec": round(t_ms / 1000.0, 3),
                        "durationSec": round(d_ms / 1000.0, 3),
                        "text": text,
                    }
                )
        elif tag == "text":
            start_s = float(elem.attrib.get("start", 0) or 0)
            dur_s = float(elem.attrib.get("dur", 0) or 0)
            raw_text = "".join(elem.itertext())
            text = html.unescape(re.sub(r"\s+", " ", raw_text)).strip()
            if text:
                segments.append(
                    {
                        "startSec": round(start_s, 3),
                        "durationSec": round(dur_s, 3),
                        "text": text,
                    }
                )

    transcript_text = " ".join(s["text"] for s in segments)
    hook_text = " ".join(s["text"] for s in segments if s["startSec"] < 5.0)
    return {
        "segments": segments,
        "transcriptText": transcript_text,
        "hookTranscriptFirst5s": hook_text,
    }


def fetch_innertube_transcript(
    video_id: str, lang: str = "en", client: httpx.Client | None = None
) -> dict[str, Any]:
    """Fetch free YouTube transcript via InnerTube ANDROID player endpoint."""
    owns_client = client is None
    if owns_client:
        client = httpx.Client(headers=DEFAULT_HEADERS, timeout=15.0, follow_redirects=True)
    try:
        resp = client.post(
            "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
            json={"context": INNERTUBE_ANDROID_CONTEXT, "videoId": video_id},
        )
        resp.raise_for_status()
        data = resp.json()
        tracks = (
            data.get("captions", {})
            .get("playerCaptionsTracklistRenderer", {})
            .get("captionTracks", [])
        )
        if not tracks:
            return {"segments": [], "transcriptText": "", "hookTranscriptFirst5s": "", "language": None}

        chosen = next((t for t in tracks if t.get("languageCode", "").startswith(lang)), tracks[0])
        base_url = chosen.get("baseUrl", "")
        if not base_url:
            return {"segments": [], "transcriptText": "", "hookTranscriptFirst5s": "", "language": None}

        cap_resp = client.get(base_url)
        cap_resp.raise_for_status()
        parsed = parse_caption_xml(cap_resp.text)
        parsed["language"] = chosen.get("languageCode")
        return parsed
    finally:
        if owns_client:
            client.close()


def fetch_search_page(query: str, shorts_only: bool = False, limit: int = 20) -> list[dict[str, Any]]:
    """Search YouTube without an API key by parsing `ytInitialData`."""
    q = f"{query} #shorts" if shorts_only else query
    url = f"https://www.youtube.com/results?search_query={quote_plus(q)}"
    with httpx.Client(headers=DEFAULT_HEADERS, timeout=15.0, follow_redirects=True) as client:
        resp = client.get(url)
        resp.raise_for_status()
        data = extract_json_var(resp.text, "ytInitialData")
        items = parse_search_results(data, limit=limit * 2 if shorts_only else limit)
        if shorts_only:
            items = [i for i in items if i["isShort"]]
        return items[:limit]


def fetch_video_details(video_id: str) -> dict[str, Any]:
    """Fetch `ytInitialPlayerResponse` from a YouTube watch page."""
    url = f"https://www.youtube.com/watch?v={quote_plus(video_id)}"
    with httpx.Client(headers=DEFAULT_HEADERS, timeout=15.0, follow_redirects=True) as client:
        resp = client.get(url)
        resp.raise_for_status()
        player_data = extract_json_var(resp.text, "ytInitialPlayerResponse")
        return parse_player_response(player_data)


def fetch_autocomplete(
    query: str, expand_az: bool = False, client: httpx.Client | None = None
) -> list[str]:
    """Fetch YouTube Autocomplete suggestions, optionally expanding with a-z suffixes."""
    queries = [query]
    if expand_az:
        queries.extend(f"{query} {chr(c)}" for c in range(ord("a"), ord("z") + 1))

    owns_client = client is None
    if owns_client:
        client = httpx.Client(headers=DEFAULT_HEADERS, timeout=10.0, follow_redirects=True)

    seen: set[str] = set()
    suggestions: list[str] = []
    try:
        for q in queries:
            resp = client.get(
                f"https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q={quote_plus(q)}"
            )
            resp.raise_for_status()
            payload = resp.json()
            if isinstance(payload, list) and len(payload) > 1 and isinstance(payload[1], list):
                for item in payload[1]:
                    s = str(item).strip()
                    if s and s not in seen:
                        seen.add(s)
                        suggestions.append(s)
        return suggestions
    finally:
        if owns_client:
            client.close()


def resolve_channel_id(channel_ref: str, client: httpx.Client | None = None) -> str:
    """Resolve a UC... channel ID, @handle, or channel URL to a UC... channel ID."""
    ref = channel_ref.strip()
    if re.fullmatch(r"UC[a-zA-Z0-9_-]{22}", ref):
        return ref

    url = ref if ref.startswith("http") else f"https://www.youtube.com/{ref.lstrip('/')}"
    owns_client = client is None
    if owns_client:
        client = httpx.Client(headers=DEFAULT_HEADERS, timeout=15.0, follow_redirects=True)
    try:
        resp = client.get(url)
        resp.raise_for_status()
        m = re.search(r'"(?:externalId|channelId)"\s*:\s*"(UC[a-zA-Z0-9_-]{22})"', resp.text)
        if not m:
            raise ValueError(f"Could not resolve channel ID for: {channel_ref}")
        return m.group(1)
    finally:
        if owns_client:
            client.close()


def parse_channel_rss(xml_text: str) -> list[dict[str, Any]]:
    """Parse YouTube channel Atom RSS (`feeds/videos.xml`) into video entries."""
    ns = {
        "atom": "http://www.w3.org/2005/Atom",
        "yt": "http://www.youtube.com/xml/schemas/2015",
        "media": "http://search.yahoo.com/mrss/",
    }
    root = ET.fromstring(xml_text)
    entries: list[dict[str, Any]] = []
    for entry in root.findall("atom:entry", ns):
        vid_el = entry.find("yt:videoId", ns)
        title_el = entry.find("atom:title", ns)
        pub_el = entry.find("atom:published", ns)
        stats_el = entry.find("media:group/media:community/media:statistics", ns)
        views = int(stats_el.attrib.get("views", 0)) if stats_el is not None else 0
        vid = vid_el.text.strip() if vid_el is not None and vid_el.text else ""
        entries.append(
            {
                "videoId": vid,
                "title": title_el.text.strip() if title_el is not None and title_el.text else "",
                "url": f"https://www.youtube.com/watch?v={vid}" if vid else "",
                "published": pub_el.text.strip() if pub_el is not None and pub_el.text else "",
                "viewsNumeric": views,
            }
        )
    return entries


def fetch_channel_rss(channel_ref: str) -> tuple[str, list[dict[str, Any]]]:
    """Resolve channel reference and fetch its public RSS feed."""
    with httpx.Client(headers=DEFAULT_HEADERS, timeout=15.0, follow_redirects=True) as client:
        cid = resolve_channel_id(channel_ref, client=client)
        resp = client.get(f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}")
        resp.raise_for_status()
        return cid, parse_channel_rss(resp.text)


def parse_google_trends_rss(xml_text: str) -> list[dict[str, Any]]:
    """Parse Google Trends RSS (`trends.google.com/trending/rss`) into trend items."""
    ns = {"ht": "https://trends.google.com/trending/rss"}
    root = ET.fromstring(xml_text)
    items: list[dict[str, Any]] = []
    for item in root.findall("./channel/item"):
        title = (item.findtext("title") or "").strip()
        traffic = (item.findtext("ht:approx_traffic", namespaces=ns) or "").strip()
        pub_date = (item.findtext("pubDate") or "").strip()
        link = (item.findtext("link") or "").strip()
        news_titles = [
            (n.findtext("ht:news_item_title", namespaces=ns) or "").strip()
            for n in item.findall("ht:news_item", ns)
        ]
        items.append(
            {
                "title": title,
                "approxTraffic": traffic,
                "pubDate": pub_date,
                "link": link,
                "newsHeadlines": [t for t in news_titles if t],
            }
        )
    return items


def fetch_google_trends(geo: str = "US") -> list[dict[str, Any]]:
    """Fetch live Google Trends RSS for a country code (e.g. 'US', 'GB', 'IN')."""
    with httpx.Client(headers=DEFAULT_HEADERS, timeout=15.0, follow_redirects=True) as client:
        resp = client.get(f"https://trends.google.com/trending/rss?geo={quote_plus(geo.upper())}")
        resp.raise_for_status()
        return parse_google_trends_rss(resp.text)
