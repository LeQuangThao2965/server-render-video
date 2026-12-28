# FEATURE_MAP.md — Fast Jump Index

| Feature / Area | Primary Path | Key Script / Gate |
| --- | --- | --- |
| **MantaFilm (16:9 3D)** | `remotion-studio/src/episodes/MantaFilm/` | `projects/manta-09/PLAN.md`, `tools/film-qa.py`, `tools/speed-qa.py` |
| **Manta Narration & SFX** | `remotion-studio/src/episodes/MantaFilm/narrationPlan.ts` | `remotion-studio/scripts/generate_manta_audio.py` (`--engine elevenlabs\|vieneu`) |
| **Audio Anti-Static QA** | `plugins/cinematic-video-forge/scripts/audio_qa_sanitizer.py` | `--audit <dir> --role sfx\|vo\|bed\|bgm` / `--sanitize` |
| **Build Lab 3D Engine** | `remotion-studio/build-lab/` (`timeline.cjs`, `catalog.cjs`) | `check-tempo.cjs`, `check-flyout.cjs`, `check-brace.cjs` |
| **Blender 5.1 Studio** | `blender-studio/` (`collision_audit.py`, `rig_rick.py`) | `blender -b --factory-startup --python-exit-code 1` |
| **VFX & Transitions Skills** | `plugins/cinematic-video-forge/skills/` | `transitions-and-slideshow-fx`, `vfx-shaders-and-kinetic-type` |
| **Hermes Plugin Installer** | `scripts/hermes_studio.py` | `python -B -m unittest discover -s scripts -p test_hermes_studio.py -v` |
| **Cloud Render (CI)** | `.github/workflows/remotion-cloud-render-long.yml` | `scripts/cloud_render.py` |
| **Action Episode Gate** | `docs/ACTION_REVIEW.md` | `python review.py context/prepare/check` |
| **AI-Tools Plugins** | `D:\AI-Tools\plugins\` (`vieneu-tts`, `rtk-token-killer`, `meme-sounds`, `cinematic-sfx`) | `D:\AI-Tools\scripts\hermes_ai_tools.py` |
| **Codex Setup & History** | `docs/CODEX_AND_HISTORY.md` | Legacy notes moved out of `AGENTS.md` |
