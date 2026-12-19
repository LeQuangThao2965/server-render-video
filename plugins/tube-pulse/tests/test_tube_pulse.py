"""Unit tests for Tube Pulse zero-API-key YouTube research plugin."""

from __future__ import annotations

import os
import sys
import unittest

import httpx

_PLUGIN_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _PLUGIN_ROOT not in sys.path:
    sys.path.insert(0, _PLUGIN_ROOT)

from server.analyzers import compute_channel_audit, compute_channel_outliers, score_title_and_hook
from server.yt_client import (
    fetch_autocomplete,
    parse_caption_xml,
    parse_channel_rss,
    parse_google_trends_rss,
    parse_human_views,
    parse_search_results,
)


class TestTubePulseOffline(unittest.TestCase):
    def test_parse_human_views(self) -> None:
        self.assertEqual(parse_human_views("1.2M views"), 1_200_000)
        self.assertEqual(parse_human_views("45K views"), 45_000)
        self.assertEqual(parse_human_views("890 views"), 890)
        self.assertEqual(parse_human_views("1,234 views"), 1_234)
        self.assertEqual(parse_human_views("No views"), 0)
        self.assertEqual(parse_human_views(""), 0)

    def test_parse_search_results_shorts_and_video(self) -> None:
        sample_data = {
            "contents": {
                "twoColumnSearchResultsRenderer": {
                    "primaryContents": {
                        "sectionListRenderer": {
                            "contents": [
                                {
                                    "shortsLockupViewModel": {
                                        "onTap": {
                                            "innertubeCommand": {
                                                "reelWatchEndpoint": {"videoId": "abc12345678"}
                                            }
                                        },
                                        "overlayMetadata": {
                                            "primaryText": {"content": "Viral Short Hook"},
                                            "secondaryText": {"content": "2.5M views"},
                                        },
                                    }
                                },
                                {
                                    "videoRenderer": {
                                        "videoId": "xyz98765432",
                                        "title": {"runs": [{"text": "Full Breakdown"}]},
                                        "viewCountText": {"simpleText": "120K views"},
                                        "ownerText": {"runs": [{"text": "CreatorLab"}]},
                                        "publishedTimeText": {"simpleText": "3 days ago"},
                                    }
                                },
                            ]
                        }
                    }
                }
            }
        }
        items = parse_search_results(sample_data, limit=10)
        self.assertEqual(len(items), 2)
        self.assertTrue(items[0]["isShort"])
        self.assertEqual(items[0]["viewsNumeric"], 2_500_000)
        self.assertFalse(items[1]["isShort"])
        self.assertEqual(items[1]["viewsNumeric"], 120_000)
        self.assertEqual(items[1]["channel"], "CreatorLab")

    def test_parse_caption_xml_and_hook(self) -> None:
        xml_sample = (
            '<?xml version="1.0" encoding="utf-8" ?>'
            "<timedtext><body>"
            '<p t="500" d="1500">Stop scrolling right now!</p>'
            '<p t="2500" d="2000">Here is the 3-second secret.</p>'
            '<p t="6200" d="2000">Now let us break down the rest.</p>'
            "</body></timedtext>"
        )
        parsed = parse_caption_xml(xml_sample)
        self.assertEqual(len(parsed["segments"]), 3)
        self.assertEqual(
            parsed["hookTranscriptFirst5s"],
            "Stop scrolling right now! Here is the 3-second secret.",
        )
        self.assertIn("Now let us break down the rest.", parsed["transcriptText"])

    def test_channel_rss_and_outliers(self) -> None:
        rss_xml = """<?xml version="1.0" encoding="UTF-8"?>
        <feed xmlns:yt="http://www.youtube.com/xml/schemas/2015"
              xmlns:media="http://search.yahoo.com/mrss/"
              xmlns="http://www.w3.org/2005/Atom">
          <entry>
            <yt:videoId>vid1</yt:videoId>
            <title>Normal Video 1</title>
            <published>2026-01-01T00:00:00+00:00</published>
            <media:group><media:community><media:statistics views="1000"/></media:community></media:group>
          </entry>
          <entry>
            <yt:videoId>vid2</yt:videoId>
            <title>Normal Video 2</title>
            <published>2026-01-02T00:00:00+00:00</published>
            <media:group><media:community><media:statistics views="1200"/></media:community></media:group>
          </entry>
          <entry>
            <yt:videoId>vid3</yt:videoId>
            <title>Breakout Outlier</title>
            <published>2026-01-03T00:00:00+00:00</published>
            <media:group><media:community><media:statistics views="6000"/></media:community></media:group>
          </entry>
        </feed>"""
        entries = parse_channel_rss(rss_xml)
        self.assertEqual(len(entries), 3)
        analysis = compute_channel_outliers(entries, outlier_threshold=2.0)
        self.assertEqual(analysis["medianViews"], 1200)
        top = analysis["videos"][0]
        self.assertEqual(top["videoId"], "vid3")
        self.assertEqual(top["outlierRatio"], 5.0)
        self.assertTrue(top["isOutlier"])

    def test_parse_google_trends_rss(self) -> None:
        trends_xml = """<?xml version="1.0" encoding="UTF-8"?>
        <rss version="2.0" xmlns:ht="https://trends.google.com/trending/rss">
          <channel>
            <item>
              <title>AI Video Editing</title>
              <ht:approx_traffic>50,000+</ht:approx_traffic>
              <pubDate>Tue, 15 Dec 2026 12:00:00 +0000</pubDate>
              <link>https://trends.google.com/trending/rss</link>
              <ht:news_item>
                <ht:news_item_title>Creators adopt new AI workflows</ht:news_item_title>
              </ht:news_item>
            </item>
          </channel>
        </rss>"""
        items = parse_google_trends_rss(trends_xml)
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["title"], "AI Video Editing")
        self.assertEqual(items[0]["approxTraffic"], "50,000+")
        self.assertEqual(items[0]["newsHeadlines"], ["Creators adopt new AI workflows"])

    def test_score_title_and_hook(self) -> None:
        res = score_title_and_hook(
            title="7 Hidden YouTube Mistakes Killing Your Shorts Views",
            hook_text="Stop posting Shorts until you fix this one mistake!",
        )
        self.assertGreaterEqual(res["titleScore"], 80)
        self.assertGreaterEqual(res["hookScore"], 80)
        self.assertGreaterEqual(res["overallScore"], 80)

    def test_channel_audit_repeat_hit_recipe(self) -> None:
        entries = [
            {
                "videoId": f"v{i}",
                "title": f"Short {i}",
                "url": f"https://www.youtube.com/watch?v=v{i}",
                "published": f"2026-11-{i+1:02d}T00:00:00+00:00",
                "viewsNumeric": 5000 if i == 5 else 1000,
            }
            for i in range(12)
        ]
        res = compute_channel_audit(entries, now_iso="2026-12-16T00:00:00+00:00")
        self.assertEqual(res["verdict"], "repeat_hit_recipe")
        self.assertEqual(res["summary"]["hitCount"], 1)

    def test_channel_audit_pivot_idea(self) -> None:
        entries = [
            {
                "videoId": f"f{i}",
                "title": f"Flat {i}",
                "url": f"https://www.youtube.com/watch?v=f{i}",
                "published": f"2026-11-{i+1:02d}T00:00:00+00:00",
                "viewsNumeric": 800,
            }
            for i in range(22)
        ]
        res = compute_channel_audit(entries, now_iso="2026-12-16T00:00:00+00:00")
        self.assertEqual(res["verdict"], "pivot_idea")
        self.assertEqual(res["summary"]["belowWallRatio"], 1.0)

    def test_channel_audit_too_early_and_too_new(self) -> None:
        entries = [
            {
                "videoId": f"e{i}",
                "title": f"Early {i}",
                "url": f"https://www.youtube.com/watch?v=e{i}",
                "published": f"2026-11-{i+1:02d}T00:00:00+00:00",
                "viewsNumeric": 1000,
            }
            for i in range(6)
        ]
        entries.append(
            {
                "videoId": "new1",
                "title": "Brand New",
                "url": "https://www.youtube.com/watch?v=new1",
                "published": "2026-12-14T00:00:00+00:00",
                "viewsNumeric": 999999,
            }
        )
        res = compute_channel_audit(entries, now_iso="2026-12-16T00:00:00+00:00")
        self.assertEqual(res["verdict"], "too_early")
        self.assertEqual(res["normalViews"], 1000)
        self.assertEqual(len(res["tooNew"]), 1)


class TestTubePulseLiveGraceful(unittest.TestCase):
    def test_live_autocomplete_graceful(self) -> None:
        try:
            suggestions = fetch_autocomplete("youtube shorts", expand_az=False)
            self.assertIsInstance(suggestions, list)
        except httpx.HTTPError as exc:
            self.skipTest(f"Network unavailable or rate-limited: {exc}")


if __name__ == "__main__":
    unittest.main()
