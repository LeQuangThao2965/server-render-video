# Cinematic Video Forge (`cinematic-video-forge`)

Verified, 100% free-first production plugin for **5+ minute 3D engineering / explainer videos** and high-craft **Remotion / Blender 5.1 / FFmpeg 9.0.2** post-production.

## Included Skills (5)

| Skill | Purpose |
| --- | --- |
| `transitions-and-slideshow-fx` | Complete verified catalog of all 21 Remotion `@remotion/transitions` presentations, zero-dependency CSS/SVG recipes (incl. dot fade in/out halftone), all 58 FFmpeg 9.0.2 `xfade` transitions, Blender 5.1 VSE transitions, and slideshow/editorial choreography. |
| `vfx-shaders-and-kinetic-type` | Full verified catalog of `@remotion/effects` (~80 effects), supporting Remotion packages, SVG/CSS shader recipes, Three.js/R3F postprocessing passes, FFmpeg 9.0.2 visual filters, 18 named camera moves, and 18 kinetic typography / HUD effects. |
| `3d-build-vfx-and-blender-pipeline` | Engine decision matrix (Headless Blender 5.1 vs Live-GUI Blender MCP vs Remotion+Three.js vs DaVinci Resolve), verified Blender 5.1.1 Python API rules (incl. VSE modifier crash warning), Animagraffs/Jared Owen 3D-build VFX recipes, and Remotion Studio / GitHub Actions cloud render workflow. |
| `pro-sfx-design-and-audio-mix` | Root-cause analysis of AI SFX static/radio-crack (`tiếng xẹt`), verified CC0/free commercial-safe SFX libraries (and BBC RemArc license trap), YouTube `-14 LUFS` / `-1.5 dBTP` mixing ladder, FFmpeg DSP sanitization chain, and automated QA gate. |
| `autonomous-multi-ref-pipeline` | Proactive Phase-0 4-perspective `research_pack.json` gate (STORM-inspired), automatic open-API fallback ladder when sites block `curl`, and rapid 1–2 day long-form iteration loop. |

## Scripts

- `scripts/audio_qa_sanitizer.py` — Automated FFmpeg + Python audio auditor & sanitizer (rejects clipping, HF static dominance, edge clicks, DC offset, and laptop-inaudible sub-only beds; normalizes `<3s` SFX via constant gain + `alimiter(level=false)` and `>=3s` clips via two-pass `loudnorm`).

## Local Upstream Reference Catalogs

Query pinned upstream style/shot/pixel catalogs on demand:

```powershell
node remotion-studio/build-lab/catalog.cjs style <term>
node remotion-studio/build-lab/catalog.cjs shot transition
node remotion-studio/build-lab/catalog.cjs pixel transitions
```

## Install into Hermes Agent (Desktop App)

This plugin is registered in `scripts/hermes_studio.py`. Run from repo root:

```powershell
Set-Location -LiteralPath 'D:\Notebook\ProjectYoutube\monatize-youtube-channel'
$python = 'C:\Python314\python.exe'
& $python -B .\scripts\hermes_studio.py plan
& $python -B .\scripts\hermes_studio.py install
```

See `docs/HERMES_CINEMATIC_PROMPT.md` for a ready-to-paste prompt for Hermes Agent.
