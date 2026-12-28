# Monetize YouTube Channel — System Guardrails (`AGENTS.md`)

100% free-first YouTube Shorts & 16:9 3D studio (`remotion-studio/` + cloud CI render). Use [FEATURE_MAP.md](FEATURE_MAP.md) to jump straight to files; Codex setup & legacy notes live in [docs/CODEX_AND_HISTORY.md](docs/CODEX_AND_HISTORY.md).

## 1. Non-Negotiable Guardrails
1. **100% Free Stack:** Use `tube-pulse` + web search, `edge_tts` / `VieNeu-TTS` (`--engine vieneu` free local 48 kHz), FFmpeg `-14 LUFS`, CC0/NASA/Sonniss audio, and GitHub Actions SSR. Never require paid third-party MCPs (NO VidIQ/Firecrawl/paid render credits).
2. **Truth-Only Memory (`shorts-memory/`):** Read `shorts-memory/INDEX.md` first. Never fabricate metrics. Write learnings via `shorts_memory_write` with provenance.
3. **Zero Local Full Render (Potato Laptop Protection):** NEVER run `npx remotion render` or `npm run render:local` locally. Allowed: `npm run studio`, `remotion still`, `remotion compositions`, `npm run typecheck`. Full MP4s go to `.github/workflows/remotion-cloud-render*.yml`.
4. **Blueprint & Reference Gate:** Never imagine backgrounds from thin air — inspect real references and write `environment_spec.json` first. For **action episodes**, read [docs/ACTION_REVIEW.md](docs/ACTION_REVIEW.md) and run `python review.py context/prepare/check`. Never self-author `approval.json`.
5. **Strict Action-Animation & IK Rules:** Zero frozen 10f windows; continuous easings; `bodySeparation >= 220px`; blades point forward; never regrow broken blades; SVG `+Y`-down IK (`knees bendDir=-1`, `elbows bendDir=+1`); sparks at exact blade intersection, trails `<= 5f`.
6. **Hermes Shorts Entry Point:** Load `stylized-3d-shorts` + `references/rhythm.md` automatically. For new ideas, draft full script + 3 A/B/C prototypes before choosing. In Vengeance, keep 4 horizontal rows, no outside title/footer, no clock audio.
7. **Token Hygiene & Subagent Contract:** Prefer `rtk_run` for verbose CLI, filter >30-line logs in Python outside context, keep replies terse, and start a fresh chat around 40–50% context. Enforce `scripts/lauren_gate.py` (`AGENTS.md <= 4,500` chars). Every `delegate_task`/subagent brief MUST include: `(1) use rtk_run; (2) filter >30-line logs in Python; (3) never add prose fix-rules to AGENTS.md — write a script/test instead; (4) do not commit; (5) prove completion with real command output & terse summary.`

## 2. MANTA-09 Continuity
- Read `MEMORY.md` and `projects/manta-09/PLAN.md` (load `build-lab-3d`). Preserve standalone Studio comps and the 13-row `MantaFilm` timeline (supersonic departure first, then Keel through preflight/lap). FirstHaul is separate. Owner handles exports.
- Steady mechanical cadence (`13:8`), no travel ramps. Keep camera, world, and audio on raw frames.
- For +Z departure: finish low stern chase before lens punch, 12f lag, recover smoothly before climb; keep TwinDrives throttle and distance-driven terrain/streaks.
- Run `check-flyout.cjs`, `check-tempo.cjs`, `check-brace.cjs` under `remotion-studio/build-lab/`, and use Studio with `projects/manta-09/tools/film-qa.py` / `speed-qa.py`.

## 3. Shared AI-Tools Handoff
- **16:9 Post-Production:** `D:\AI-Tools\plugins\remotion-video-craft` (`video-story-narration`, `video-editorial-pacing`, `video-framing-color`, `video-audio-sfx-mix`). Keep `rea-video` untouched.
- **Commercial 3D Export:** Extract `.glb`/`.fbx` to `D:\AI-Tools\3D-Assets-Generator` (`qa.py`, `make_listing.py`, `package_release.py`).
- **Audio QA:** Always run `plugins/cinematic-video-forge/scripts/audio_qa_sanitizer.py --audit` before mixing.
