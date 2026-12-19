---
name: tube-research-engine
description: Run zero-API-key YouTube niche research, competitor outlier detection, hidden tag extraction, and Google Trends discovery using Tube Pulse MCP tools.
---

# Tube Research Engine

Use this skill when the user wants to research YouTube niches, find viral Shorts/videos, inspect competitor channels for outliers, or discover rising topics without paid tools.

## Workflow
1. **Niche & Keyword Discovery**:
   - Call `tube_keyword_research(query, expand_az=True)` to map long-tail YouTube autocomplete demand.
   - Call `tube_google_trends(geo="US")` to spot breaking topics.
2. **Competitor Outlier Analysis**:
   - Call `tube_channel_outliers(channel="@handle_or_UC_id")` to find videos performing `>= 2.0x` the channel's `medianViews`.
3. **Deep Video & Hook Inspection**:
   - Call `tube_video_inspect(video_id)` on top outliers to extract hidden `keywords` tags and `hookTranscriptFirst5s`.
4. **Report**:
   - Present only observed metrics, outlier ratios, tags, and hooks. Highlight repeatable patterns.


## Channel Audit (`tube_channel_audit`)
Run `tube_channel_audit(channel, hit_multiplier=3.0, min_age_days=7)` to diagnose the 1K-view wall, compute `normalViews` (median), flag `3x` hits, measure post-hit streaks, and get a verdict (`too_early`, `pivot_idea`, `keep_testing_fix_first_second`, or `repeat_hit_recipe`). Note: RSS only returns the ~15 latest uploads.
