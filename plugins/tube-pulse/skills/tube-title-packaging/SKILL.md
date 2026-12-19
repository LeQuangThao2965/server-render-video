---
name: tube-title-packaging
description: Score and optimize YouTube video titles and 5-second spoken hooks using Tube Pulse's offline packaging scorer and competitor hook benchmarks.
---

# Tube Title & Packaging

Use this skill when the user wants to craft, critique, or A/B-test YouTube titles and 5-second Shorts/long-form hooks.

## Workflow
1. **Benchmark**:
   - Optionally call `tube_search_shorts(query)` or `tube_video_inspect(video_id)` to see winning titles and `hookTranscriptFirst5s` in the niche.
2. **Score**:
   - Call `tube_score_title_hook(title, hook_text)` to get `titleScore`, `hookScore`, `overallScore`, and actionable notes.
3. **Iterate**:
   - Propose 3–5 concrete title + 5-second hook variants targeting 35–65 characters, specific numbers/outcomes, and an immediate curiosity loop.
