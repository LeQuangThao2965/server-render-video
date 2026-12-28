# Codex Setup & Historical Notes (Moved from `AGENTS.md` to save prompt tokens)

## Repository Map (Detailed)
- `plugins/shorts-forge/` — Core Shorts plugin (skills, agents, `shorts-forge-mcp` server, `potato_laptop_guard.py`).
- `plugins/tube-pulse/` — Free VidIQ replacement (`tube-pulse-mcp`: 9 public YouTube/Trends/Outlier tools).
- `plugins/cinematic-video-forge/` — Multi-engine transitions/VFX/camera/kinetic type encyclopedia, `audio_qa_sanitizer.py`, Blender 5.1 pipeline, Phase-0 multi-ref gate.
- `shorts-memory/` — Truth-only Markdown memory (`INDEX.md`, `trends/`, `music-taste/`, `storytelling/`, `experiences/production-log.md`).
- `projects/<slug>/` — Episode artifacts (`brief.json`, `candidates.json`, `storyboard.json`, `audio-cue-sheet.json`, `beat_grid.json`, `blueprints/`, `audio/`, `out/`).
- `remotion-studio/src/episodes/CrimsonScarfDuel/sakuga25d/` — Legacy episode (v5.1 Broken Blade Twist, 5/10 user rating: spatial math passes 540/540 frames; needs smoother motion fluidity, cel-shading/anatomy, and stronger camera/impact juice).

## Installing & Wiring Plugins in Codex
For **Hermes Agent** use [HERMES.md](HERMES.md) and `python scripts/hermes_studio.py plan` instead.
For **Codex** (`~/.codex/`):
1. Register MCP servers in `~/.codex/config.toml` under `[mcp_servers]`:
   - `shorts-forge-mcp`: `command = "python"`, `args = ["d:/Notebook/ProjectYoutube/monatize-youtube-channel/plugins/shorts-forge/server/mcp_server.py"]`
   - `tube-pulse-mcp`: `command = "python"`, `args = ["d:/Notebook/ProjectYoutube/monatize-youtube-channel/plugins/tube-pulse/server/mcp_server.py"]`
2. Link/copy skills from `plugins/shorts-forge/skills/*` and `plugins/tube-pulse/skills/*` into `~/.codex/skills/`.
3. Copy `plugins/shorts-forge/agents/*.md` and `plugins/tube-pulse/agents/*.md` into `~/.codex/agents/` if using Codex subagents.
4. Verify:
   - `python -m unittest discover -s plugins/shorts-forge/tests -v`
   - `python -m unittest discover -s plugins/tube-pulse/tests -v`
   - `node remotion-studio/scripts/verify_25d_duel.mjs` and `cd remotion-studio && npm run typecheck`
