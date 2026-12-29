---
name: shorts-pipeline
description: Master 7-stage end-to-end YouTube Shorts production workflow from deep trend research through 30fps Remotion Studio preview and 100% cloud server-side rendering. Use when producing a new Short from scratch or coordinating the full episode lifecycle.
---

# Shorts Pipeline (7-Stage End-to-End Workflow)

Follow this 7-stage pipeline for every episode in `projects/<slug>/`. Never skip the user approval gate between Stage 6 and Stage 7.

For action episodes, the repository's `docs/ACTION_REVIEW.md` governs every stage, including revisions. First read `shorts-memory/INDEX.md` and run `python review.py context <slug> <scope>`. Keep one scope per pass. Hand the active lessons and actual reference frame paths to the next role. If the workspace CLI and cached skill differ, use the workspace CLI.

## Route by series, not by installed skill

For Theo-YT One Detail use `projects/_channel/one-detail/README.md` and `python -X utf8 projects/_channel/one-detail/packet.py E01` (substitute episode ID). One full-height causal demonstration, not a four-outcome layout. Keep quad rules for explicitly selected quad episodes. For mechanical contact, prefer a shared Three.js object-space rig, then project into the chosen renderer. Keep illustrated sections for hidden mechanisms. Board the approach, seated pose and release before implementation. Audit angular and lateral offsets independently, check insertion depth before spin, and test a tilted shaft whose tip still hits the centre. Compare projected faces and shaft on a phone-sized muted preview; matching a point alone is not alignment. Distinguish a vector projection from a full WebGL/PBR scene.

1. Before creating episode files run shorts_project_init once on an empty slug (it scaffolds the entry used by prepare). Never overwrite existing work. Register composition and scope, run context, then source checks and blueprints. No scene editing before PREPARED. After preparation register the actual component in registry.ts; a comment is not registration.
2. Dec works solo by default. Do not start Colab or a worker unless specifically requested. No paid generation. Score the situation before the production technique. A pilot movement score is not validation of a premise.
3. For One Detail the following editorial order overrides the audio-first ordering below. Read `projects/_channel/one-detail/hook-lab.md`. Pitch three original situations with different payoffs. Test a silent cold open, then a complete silent story with visible choices and consequences. Stop for viewer feedback on the story. No text overlays, captions, voice, music, ticking or SFX during those tests. Only after explicit story acceptance may audio and caption work begin. No repetitive tick. Re-prepare revised scopes, repeat technical QA and require separate user approval for cloud render. No local video encode.
4. After publication measure comparable windows with `projects/_channel/one-detail/metrics.csv`. Distinguish views, engaged views and qualified views. Record one evidence-backed change for the next episode.

**Visual comedy branch:** For a new fictional gag use `python -X utf8 projects/_channel/one-detail/packet.py --comedy "premise"` instead of an old E-number. Read `shorts-memory/storytelling/boxing-cat-direction.md` and `projects/_channel/one-detail/meme-lab.md`. Compare timestamped references, write what viewers expect before the turn, and test three endings. Keep expressive action continuous as in BoxingCat, not random jitter. Never assume a successful style test means approval to publish.

**One Detail review contract:** Follow `docs/ACTION_REVIEW.md` (One Detail). `plan.story` must start on a visible character action, include a reaction in the first ten seconds, then a changed prediction and payoff. `qa.actorTracks` must cover the scope before camera motion. Do not count breathing, camera, effects, labels or an unrelated background loop as acting. Never rewrite an old review to make it pass. Treat phonk, remix, lo-fi or meme dialogue as optional post-approval experiments, not a retention guarantee.

**Cross-post review:** Follow `projects/_channel/one-detail/comedy.md`. Keep the visual joke independent of slang. After silent story approval only, test one original meme accent. Review the spoken line, lyrics, on-screen text, thumbnail, metadata and music rights for both YouTube and TikTok. No automatic claim of eligibility.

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

## Token Hygiene & Lauren Gate
- Route verbose CLI (`git`, `npm`, `tsc`, `pytest`) through `rtk_run`, filter >30-line logs in Python outside context, and run `python -B scripts/lauren_gate.py` before finishing.
- When calling `delegate_task`, embed the 5-rule Subagent Contract from `AGENTS.md` (use `rtk_run`, filter >30-line logs, write scripts/tests instead of adding prose to `AGENTS.md`, do not commit, prove completion with real output).
