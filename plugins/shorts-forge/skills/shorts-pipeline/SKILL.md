---
name: shorts-pipeline
description: Master 7-stage end-to-end YouTube Shorts production workflow from deep trend research through 30fps Remotion Studio preview and 100% cloud server-side rendering. Use when producing a new Short from scratch or coordinating the full episode lifecycle.
---

# Shorts Pipeline (7-Stage End-to-End Workflow)

Follow this 7-stage pipeline for every episode in `projects/<slug>/`. Never skip the user approval gate between Stage 6 and Stage 7.

For action episodes, the repository's `docs/ACTION_REVIEW.md` governs every stage, including revisions. First read `shorts-memory/INDEX.md` and run `python review.py context <slug> <scope>`. Keep one scope per pass. Hand the active lessons and actual reference frame paths to the next role. If the workspace CLI and cached skill differ, use the workspace CLI.

## Model Routing
- **Stage 1 (Research) & Stage 3-5 (Blueprints, Audio, Coding):** Fast/standard coding & tool-use model.
- **Stage 2 (Story & Beat Sheet):** **Smartest available reasoning model** (never delegate creative direction, hook psychology, or pacing to a weak model).

## Stages

### Stage 1: Deep Research & Funnel
- Load `shorts-trend-research`.
- Query `tube-pulse` and built-in `search_web` (plus `google_trends` / `youtube_public` as needed).
- Funnel 15-30 raw ideas -> top 5 -> 1 winner in `projects/<slug>/candidates.json`.
- Record verified provenance in `shorts_memory_write`.
- Keep topic popularity separate from motion evidence. Inspect decoded samples from `python review.py sample`. Record what changes between them, unknowns and original design decisions separately.

### Stage 2: Smartest-Model Story & Beat Sheet
- **Format Card Gate (before scripting)**: Declare which channel series format (`projects/_channel/format-card.md`) this episode belongs to and its 1-second hook.
- Lock the core premise, 0-2s scroll-stop hook, emotional arc, and loopable ending.
- Output `projects/<slug>/beat_sheet.json` with exact frame/second timestamps, camera moves, dialogue/captions, and SFX cues at **30fps**.

### Stage 3: Visual Blueprints & Sprite Sheets
- Load `shorts-visual-blueprint`.
- Generate or ingest character sprite sheets, expression sheets, parallax backgrounds, and 4-panel storyboard keyframes in `projects/<slug>/blueprints/`.
- Verify every generated image with `read_file` before slicing with `shorts_slice_spritesheet`.
- For action, map each shot to an observed frame pair and a drawn panel, including a distant view. Run `python review.py prepare <slug> <scope>` and stop before scene code unless PREPARED. Generated images cannot count as source footage.

### Stage 4: Audio, Music & Beat Grid
- Load `shorts-music-sfx`.
- Follow the episode brief. Silent action cuts stay silent. Skip VO and music when deferred. Require a concrete reason for any narration over visible action.
- Source CC0/royalty-free music (Phonk/Montagem, Lo-Fi, Synthwave) and generate free neural voiceover + 30fps word-boundary `captions.json` via `shorts_generate_voiceover` (`edge_tts` + `ffmpeg` `-14 LUFS` normalization).
- Normalize music stems to `-14 LUFS` via FFmpeg and run `shorts_analyze_audio` to produce `projects/<slug>/beat_grid.json`.

### Stage 5: 30fps Remotion Coding
- Load `shorts-remotion-craft`, `shorts-sakuga-animation`, and `shorts-cinematic-vfx` (delegate to `shorts-motion-director` and `shorts-vfx-architect` when building complex character rigs or action VFX).
- Build/update the Remotion composition (`1080x1920`, `30fps`) using 2-bone IK, zero-dead-frame choreography, `SceneCamera`, `VfxLayer`, `KineticCaptions` (inside YouTube Shorts Safe Zone), `AudioTrackManager` sidechain ducking, and Zod Studio Inspector props.

### Stage 6: 6-Frame Contact Sheet QA & Remotion Studio Preview (APPROVAL GATE)
- **Frame-0 Sound-Off Gate (before cloud render)**: Run `npx remotion still <Comp> out/frame0.png --frame=0` and inspect it with `read_file`. Frame 0 must be readable with zero audio, show the craziest or most curious moment, and keep text inside the safe zone.
- Capture 6 key frames via `remotion still`, stitch into a single 3×2 contact sheet, and inspect with `read_file` / `shorts-visual-critic` before launching Remotion Studio.
- Launch Remotion Studio locally at low preview scale (`--scale=0.5` or `0.33` for potato-laptop safety).
- For action, inspect dense frame strips, actual actor telemetry and 1× playback. Run `python review.py check <slug> <scope>`. REVIEW_REQUIRED is a handoff. Do not report a creative pass from a successful command. Log failed attempts now with `python review.py learn <finding.json>`, including the source and a future test. Reload context after a new lesson.
- **STOP and ask the user to review and approve** the preview. Do NOT proceed to Stage 7 without explicit user approval.

### Stage 7: 100% Cloud Server-Side Render & Experience Logging
- Load `shorts-cloud-render`.
- Run `python review.py release <composition>`. Require READY for each production. Approval must cite an actual user decision on that revision. Never upload local study clips.
- Run `shorts_validate_episode` pre-flight check, then `shorts_dispatch_ssr` (GitHub Actions FREE, Remotion Lambda, Cloud Run, or Remote Docker/VPS).
- After render completes, log lessons learned, winning hooks, and pacing metrics via `shorts_memory_write`.
