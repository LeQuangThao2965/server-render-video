# Tube Pulse

100% free, zero-API-key YouTube research & creator intelligence plugin replacing paid VidIQ.

## Features
- **Shorts & Long-Form Search (`tube_search_shorts`)**: Parses YouTube `ytInitialData` (`shortsLockupViewModel` & `videoRenderer`) with normalized numeric view counts.
- **Video Inspector (`tube_video_inspect`)**: Extracts `ytInitialPlayerResponse` metadata, hidden `keywords` tags, and free InnerTube ANDROID transcripts (`transcriptText` + `hookTranscriptFirst5s`).
- **Keyword Research (`tube_keyword_research`)**: Queries YouTube Autocomplete (`suggestqueries.google.com`) with optional A–Z modifier expansion.
- **Competitor Outliers (`tube_channel_outliers`)**: Fetches YouTube RSS feeds (`feeds/videos.xml`), resolves `@handle` to `UC...` channel IDs, and computes `medianViews`, `outlierRatio`, and `isOutlier` (`>= 2.0`).
- **Google Trends (`tube_google_trends`)**: Parses live Google Trends RSS (`trends.google.com/trending/rss?geo=<geo>`).
- **Title & Hook Scorer (`tube_score_title_hook`)**: Offline deterministic scoring for title length, curiosity/specificity signals, power words, and 5-second hook strength.
- **Niche Audit (`tube_niche_audit`)**: Combines search, autocomplete, and outlier signals for a niche.
- **Sound & Trend Radar (`tube_sound_trend_radar`)**: Surfaces rising Shorts/audio trends and Google Trends topics.

## Setup
Requires Python 3.14+ with `mcp` (`FastMCP`) and `httpx` (already included in the plugin environment, zero extra pip installs).


### `tube_channel_audit`
Audits a channel's recent RSS uploads (~15 latest) for the 1,000-view wall, `3x` hits vs. channel median, post-hit streaks, and pivot timing.
