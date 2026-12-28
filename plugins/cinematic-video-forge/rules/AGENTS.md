# Cinematic Video Forge — Always-On Guardrails

1. **Mandatory Audio QA Before Mixing**:
   - Never ship un-audited AI or procedural SFX/VO. Always run `python -B plugins/cinematic-video-forge/scripts/audio_qa_sanitizer.py --audit <dir> --role <sfx|vo|bed|bgm>`.
   - Reject any clip with `True Peak > -1.0 dBTP`, `Flat_factor > 0`, `|DC_offset| > 0.01`, or HF static dominance (`HF_to_Body > +3.0 dB` or `>4kHz > 55%` & `<250Hz < 5%`) on non-steam/non-wind cues.
   - Use **two-pass `loudnorm`** only for clips `>= 3.0s`. For `< 3.0s` SFX, use constant linear gain + `alimiter=limit=0.8414:attack=5:release=50:level=false:latency=true`.

2. **Anti-Passive Multi-Reference Gate (Phase 0)**:
   - Never build an entire 3D video from a single user-supplied blueprint. Complete a 4-bucket `research_pack.json` (Engineering/Structure, Cinematography/Motion, Lookdev/Lighting, Acoustic/SFX) before locking scene code.
   - If a URL blocks `curl`/fetch, auto-pivot to open APIs (NASA Images/Audio, Wikimedia Commons, Poly Haven, Freesound CC0, `tube-pulse`) instead of stalling.

3. **Blender 5.1.1 API Hygiene**:
   - Use `scene.sequence_editor.strips` (`.sequences` removed in 5.0), `scene.compositing_node_group` (`scene.node_tree` removed), and `BLENDER_EEVEE` (`BLENDER_EEVEE_NEXT` consolidated).
   - **Never** call `strip.modifiers.new()` in headless Blender 5.1.1 VSE (`EXCEPTION_ACCESS_VIOLATION` crash verified locally). Use scene-level `compositing_node_group` instead.

4. **Zero Local Full Renders (Potato Laptop Protection)**:
   - Never run `npx remotion render` or `npm run render:local` locally. Use stills, QA strips, `remotion studio`, and cloud GPU/CI renders.

5. **License Safety**:
   - **HARD BLOCK BBC Sound Effects (RemArc license)** for monetized YouTube. Prefer Sonniss GDC, Kenney CC0, NASA Public Domain Audio, and Freesound strictly filtered by `license:"Creative Commons 0"`.
