---
name: shorts-cloud-render
description: 100% server-side Remotion rendering guide covering GitHub Actions (FREE), Remotion Lambda (AWS), Google Cloud Run, and Remote Docker/VPS, plus shorts_validate_episode pre-flight and shorts_dispatch_ssr. Use when the user has approved the Studio preview and is ready to render.
---

# Shorts Cloud Render (100% SSR)

Never render final `1080x1920` MP4s on a local laptop. Always dispatch to cloud SSR after `python review.py release <composition>` returns `READY` with explicit user `approval.json`.

## 1. Pre-Flight Validation
Run `shorts_validate_episode` on `projects/<slug>/` to verify:
- `beat_sheet.json` and `beat_grid.json` exist and match `30fps`.
- All referenced sprite sheets, backgrounds, and normalized `-14 LUFS` audio files are present.
- Remotion entry point compiles cleanly.

## 2. Choose an SSR Backend
1. **GitHub Actions Cloud Render (FREE):** Best default for zero-cost renders; dispatches workflow_dispatch and uploads the MP4 artifact.
2. **Remotion Lambda (AWS):** Fastest parallel chunked rendering for high-volume channels.
3. **Google Cloud Run:** Containerized SSR for GCP-native pipelines.
4. **Remote Docker / VPS Render Server:** Self-hosted GPU/CPU worker over SSH/HTTP.

## 3. Dispatch Render
Call `shorts_dispatch_ssr` with the target `slug` and chosen backend, then monitor until the rendered MP4 artifact is returned.
