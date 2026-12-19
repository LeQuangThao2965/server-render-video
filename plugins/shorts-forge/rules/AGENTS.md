# Shorts Forge — Always-On Guardrails

1. **Truth-Only Persistent Memory**
   - Never fabricate metrics, retention numbers, RPM, or trend history.
   - Persist verified learnings only via `shorts_memory_write` with explicit provenance (URL, tool output, or session artifact).

2. **Research-Then-Filter Funnel (15-30 -> 5 -> 1)**
   - Gather 15-30 raw candidates first, filter down to the top 5 with clear scoring criteria, and select 1 winning concept before scripting.

3. **Blueprint-Before-Code**
   - Finalize the hook, beat-by-beat storyboard, and visual blueprint before writing any Remotion TSX/TS code.

4. **30fps Deterministic Remotion & YouTube Shorts Safe Zones**
   - All compositions must target `1080x1920` (9:16) at `30fps` using deterministic frame math (`useCurrentFrame()`, `interpolate()`, `spring()`).
   - Keep critical text, captions, and focal subjects inside YouTube Shorts safe zones (avoid top status/search, right-side action buttons, and bottom title/channel overlay).

5. **Music Taste & Beat Sync**
   - Source CC0/royalty-free music and SFX only, and generate free neural voiceovers + 30fps word captions via `shorts_generate_voiceover` (`edge_tts` + `ffmpeg` `-14 LUFS` normalization).
   - Run `shorts_analyze_audio` to produce `beat_grid.json` and snap cuts, kinetic captions, and SFX hits to detected beats.

6. **Zero Local Full Render (Potato Laptop Protection)**
   - Never run `remotion render` or `npm run render:local` locally unless the user explicitly passes `--allow-local-render`.
   - Use `remotion studio` / `remotion still` for previewing and offload full renders to GitHub Actions SSR, Lambda, Cloud Run, or Remote Docker `ssr/`.

7. **Token & Quota Economy**
   - Keep context lean: read targeted line ranges, avoid redundant tool calls, and delegate specialized phases to the appropriate subagent.

8. **100% Free Antigravity-Native Stack**
   - Use ONLY free, Antigravity-native tools: `tube-pulse` + built-in `search_web` for trend/competitor research, `shorts_generate_voiceover` (`edge_tts`) for neural TTS + word-boundary captions, CC0/royalty-free audio, and free GitHub Actions SSR for full renders.
   - Never require or invoke paid third-party MCPs or APIs (`vidiq`, `firecrawl`, `quoteOnly`, etc.).

9. **Layered 2D Art Plates & Blueprints**
   - `image-generator` (Nano Banana) may be used ONLY for empty 2D anime environment/background plates (ZERO characters/humans) composited beneath genuine 30fps rigged/animated characters, camera movement, and VFX—never shipped as static slideshows or AI-generated character replacements.

## Action Episode Review Gate
- For any action episode, follow `docs/ACTION_REVIEW.md` and run `python review.py context <slug> <scope>` before planning.
- Sample real local clips with `python review.py sample <clip> --range <start> <end>` and inspect the contact sheet.
- Run `python review.py prepare <slug> <scope>` and confirm `PREPARED` before editing `remotion-studio/src/episodes/*`.
- After edits, run `node remotion-studio/scripts/audit_episode.mjs --scope <scope> --strict`, `python review.py strip`, and `python review.py check`.
- Never self-author `approval.json`; wait for user 1x Studio playback approval (`python review.py approve <slug> --ref ...`).

## Mandatory Environment Reference Rule
- **NEVER imagine backgrounds from thin air**: You MUST search real references, save & inspect them via `read_file`, extract `environment_spec.json` (palette, props, lighting, colliders), and build scenes directly from that spec.
