# Monetize YouTube Channel — Project System Instructions (`AGENTS.md`)

This repository is a **100% free, zero-API-key YouTube Shorts production studio** built around two local plugins (`shorts-forge` and `tube-pulse`), a truth-only experience memory (`shorts-memory/`), a 30fps `1080×1920` Remotion Studio (`remotion-studio/`), and 100% cloud server-side rendering (`.github/workflows/remotion-cloud-render.yml`).

---

## 1. Non-Negotiable Guardrails

1. **100% Free Stack (Zero Paid Third Parties)**:
   - Never require or invoke paid APIs or MCPs (NO VidIQ, NO Firecrawl, NO paid TTS/render credits).
   - Use `tube-pulse` + web search for research, `edge_tts` (`shorts_generate_voiceover`) for neural VO + 30fps captions, FFmpeg `-14 LUFS` loudnorm, CC0/original audio, and free GitHub Actions SSR.
2. **Truth-Only Persistent Memory (`shorts-memory/`)**:
   - Read `shorts-memory/INDEX.md` first before starting work.
   - Before any **action episode** work, read [ACTION_REVIEW.md](docs/ACTION_REVIEW.md) and run `python review.py context <slug> <scope>` from this root. Pass the returned lessons and scope to every delegated role. Use this workspace command even if the installed plugin predates it.
   - Work on one requested scope. In Vengeance, keep four horizontal rows, no outside title/footer, no clock audio. Subsequent feedback left camera distance, upright acting and the third opening caption unresolved. Do not move to another path without the user's direction.
   - Never fabricate metrics, retention numbers, or fake experiences. Every write to `shorts-memory/` MUST use `shorts_memory_write` (or include `source_type`, `source_ref`, `confidence`, `observed_at`).
3. **Zero Local Full Render (Potato Laptop Protection)**:
   - NEVER run `npx remotion render` or `npm run render:local` locally.
   - Allowed locally: `npm run studio` (`remotion studio`), `remotion still` (single-frame QA PNGs), `remotion compositions`, `npm run typecheck`.
   - Offload all full MP4 renders to `.github/workflows/remotion-cloud-render.yml` or `remotion-studio/ssr/`.
4. **Blueprint-Before-Code**:
   - Generate/inspect visual blueprints (`projects/<slug>/blueprints/`) before coding scenes. Blueprints are design references, never raw slideshows.
   - Run `python review.py prepare <slug> <scope>` before changing an action scene. Until PREPARED, only research, plan and draw boards. No source, no motion claim. A missing file, blocked result or stale receipt cannot be waived by an agent. Do not backdate a preflight.
   - After edits, run `python review.py check <slug> <scope>`. Keep technical results, frame inspection, normal-speed playback and user approval separate. Record new mistakes with evidence via `python review.py learn <finding.json>` before the next attempt. Re-read context and retest after changes. Never generate a user approval on the user's behalf.
5. **Strict Action-Animation & Spatial Rules** (learned from `shorts-memory/experiences/production-log.md`):
   - **Never** leave characters frozen (`0` dead 10-frame windows); use continuous easings (`easeInOutSine`, `easeInOutQuad`, `easeInBack`, `easeOutQuad`) — never `easeOutExpo` over `>12f` gaps.
   - **Never** let fighters headbutt (`bodySeparation >= 220px`) or point blades backward (`(tipX - hiltX) * facing > 0`).
   - **Never** regrow a broken blade (`bladeLength` must step-interpolate).
   - **SVG `+Y`-Down IK**: Knees bend forward (`+X`) with `bendDir = -1`; elbows bend downward (`+Y`) with `bendDir = +1` (with `handX >= shoulderX + 6`). Rotate shoulder sockets by `torsoLean` and anchor the sword hilt at `rArm.end`.
   - **Sparks & Slash Trails**: Spawn sparks at the exact `segmentDistanceAndPoint` blade intersection; keep world-space slash trails to `<= 5 frames` (`0.167s @ 30fps`), velocity-gated, never sword-parented.
   - **Camera and acting**. Show space and direction before an impact. Measure projected actor size within its own strip. Justify every close-up by the new information it reveals. Camera shake, breathing and VFX cannot satisfy an acting beat. Foot contact alone cannot verify a stand.

---

## 2. Repository Map

- `plugins/shorts-forge/` — Core Shorts production plugin:
  - `skills/` (`shorts-pipeline`, `shorts-trend-research`, `shorts-music-sfx`, `shorts-visual-blueprint`, `shorts-remotion-craft`, `shorts-sakuga-animation`, `shorts-cinematic-vfx`, `shorts-cloud-render`)
  - `agents/` (`shorts-trend-scout`, `shorts-story-director`, `shorts-blueprint-artist`, `shorts-motion-director`, `shorts-vfx-architect`, `shorts-remotion-coder`, `shorts-audio-producer`, `shorts-visual-critic`, `shorts-qa-critic`)
  - `server/mcp_server.py` (`shorts-forge-mcp`, including `shorts_action_review`)
  - `hooks/potato_laptop_guard.py`
- `plugins/tube-pulse/` — Free VidIQ replacement:
  - `skills/` (`tube-research-engine`, `tube-title-packaging`)
  - `agents/` (`tube-analyst`)
  - `server/mcp_server.py` (`tube-pulse-mcp`: 8 free YouTube/Trends/Outlier stdio MCP tools)
- `shorts-memory/` — Persistent truth-only Markdown memory (`INDEX.md`, `trends/`, `music-taste/`, `storytelling/`, `experiences/production-log.md`).
- `projects/<slug>/` — Episode artifacts (`brief.json`, `candidates.json`, `storyboard.json`, `audio-cue-sheet.json`, `beat_grid.json`, `blueprints/`, `audio/`, `out/`).
- `remotion-studio/` — `1080×1920 @ 30fps` Remotion Studio project:
  - `src/episodes/CrimsonScarfDuel/sakuga25d/` — Current episode (**v5.1 Broken Blade Twist**, rated **5/10** by user: spatial math passes 540/540 frames, needs smoother motion fluidity, richer anime cel-shading/anatomy, and stronger camera/impact juice).
  - `scripts/verify_25d_duel.mjs` — Automated 540-frame spatial & IK verification gate.

---

## 3. Installing & Wiring These Plugins in Codex

For **Hermes Agent** use [docs/HERMES.md](docs/HERMES.md) and `python scripts/hermes_studio.py plan` instead. The local installer exports portable Agent Plugins v1 and runs a read-only MCP smoke test after activation. Do not copy Codex configuration into Hermes or add duplicate MCP entries.

To use `shorts-forge` and `tube-pulse` inside **Codex** (`~/.codex/`):
1. **Register Both Python Stdio MCP Servers** in `~/.codex/config.toml` (under `[mcp_servers]`):
   - `shorts-forge-mcp`: `command = "python"`, `args = ["d:/Notebook/ProjectYoutube/monatize-youtube-channel/plugins/shorts-forge/server/mcp_server.py"]`
   - `tube-pulse-mcp`: `command = "python"`, `args = ["d:/Notebook/ProjectYoutube/monatize-youtube-channel/plugins/tube-pulse/server/mcp_server.py"]`
2. **Install/Link Skills** into `~/.codex/skills/` (or `.agents/skills/`):
   - Copy or symlink all skill folders from `plugins/shorts-forge/skills/*` and `plugins/tube-pulse/skills/*`.
3. **Register Subagents**:
   - Adapt/copy `plugins/shorts-forge/agents/*.md` and `plugins/tube-pulse/agents/*.md` into `~/.codex/agents/` if using Codex subagents.
4. **Verify**:
   - Confirm `python -m unittest discover -s plugins/shorts-forge/tests -v` and `python -m unittest discover -s plugins/tube-pulse/tests -v` pass.
   - Confirm `node remotion-studio/scripts/verify_25d_duel.mjs` and `cd remotion-studio && npm run typecheck` pass.

## 4. Mandatory Environment Reference Rule
- **NEVER imagine backgrounds from thin air**: You MUST search real references, save & inspect them via `read_file`, extract `environment_spec.json` (palette, props, lighting, colliders), and build scenes directly from that spec.
