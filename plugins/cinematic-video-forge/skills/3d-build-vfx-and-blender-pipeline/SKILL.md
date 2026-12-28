---
name: 3d-build-vfx-and-blender-pipeline
description: "Hybrid Headless Blender 5.1 + Pure-2D Remotion + FFmpeg pipeline for 5+ min 3D engineering films: engine decision matrix, verified Blender 5.1.1 API rules, Animagraffs/Jared Owen build VFX recipes, and Remotion Studio / GitHub Actions cloud render workflow."
---

# 3D Build VFX & Hybrid Headless Blender 5.1 Pipeline

---

## 1. Engine Decision Matrix (5+ Minute Procedural 3D Films)

| Dimension | Live-GUI Blender MCP (`ahujasid/mcp-for-blender`) | Headless Blender 5.1 CLI / Stateless MCP (`blender -b --python`) | Remotion + Three.js (`@remotion/three`) |
| --- | --- | --- | --- |
| **Cloud CI / Render** | **Poor.** Relies on GUI context + `bpy.app.timers`, single client, unauthenticated port `9876`. | **Native.** Script = reproducible source of truth; works headless in GitHub Actions CI (`radk-blender` pattern). | **Fast local preview/capture** in Remotion Studio; cloud CI uses chunked `--gl=swiftshader` (`remotion-cloud-render-long.yml`). |
| **Hard-Surface 3D & Collision QA** | Full Blender tools, but GUI edits drift across sessions. | Native Bevel/Boolean/Solidify/Geometry Nodes/IK + exact polygon `BVHTree` collision audit (`blender-studio/collision_audit.py`). | Hand-coded primitives in TS/JS; no native CAD bevel/Boolean/BVH (forces bespoke depth-diff scripts). |
| **2D HUD / Subtitles / Slideshow** | Weak | Weak (no native `.srt` import in VSE; basic `TextStrip` only). | **Best-in-class** (React/CSS/SVG, Vietnamese fonts, callouts, kinetic captions). |

**Why DaVinci Resolve Free cannot replace the automated pipeline**: External Python scripting (`DaVinciResolveScript`) and headless CLI rendering are restricted to **DaVinci Resolve Studio ($295)**. Use Resolve Free only for optional manual color grading.

### Recommended Hybrid 3-Stage Architecture (3–5x Faster Turnaround)
1. **Stage 1 — Headless Blender 5.1 Shots & Kitbash Assets**: Model mechanical parts/bevels/booleans/materials with Python `bpy`, gate with `BVHTree` collision audit + fast local 6-frame QA strips. Render heavy 3D chapters to **1080p MP4/PNG plates** (beauty + optional matching wireframe pass).
2. **Stage 2 — Cloud Render Only When Finalized**: Use Remotion Studio for fast frame capture, stills, and 1× playback review while iterating. Only trigger chunked GitHub Actions cloud render (`.github/workflows/remotion-cloud-render-long.yml` or `blender-cloud-render.yml`, `300–600f`, `max-parallel: 4`) after the video is approved.
3. **Stage 3 — Pure-2D Remotion + FFmpeg Assembly**: Load pre-rendered Blender MP4 plates into Remotion `<Video>`/`<OffthreadVideo>` with **zero live WebGL** — add Decimo host, callout leader lines, wireframe comparison wipe, transitions, chapter rail, kinetic captions, and sanitized audio.

---

## 2. Verified Blender 5.1.1 Python API Rules & Traps

Empirically verified on local `Blender 5.1.1`:
- **VSE Strips**: `scene.sequence_editor.sequences` was **REMOVED in 5.0**. Always use **`scene.sequence_editor.strips`** (and `strips_all`).
- **`strips.new_effect()`**: Uses `length=` (NOT `frame_end=`) and `input1=`/`input2=` (NOT `seq1=`/`seq2=`).
- **Compositor**: `scene.node_tree` was **REMOVED**. Always use datablock **`scene.compositing_node_group`** (`CompositorNodeTree`, supports ACES 1.3/2.0 & HDR).
- **Render Engine**: `BLENDER_EEVEE_NEXT` consolidated back to **`BLENDER_EEVEE`**.
- **Bloom & SSR (4.2+)**: Legacy EEVEE Bloom & SSR checkboxes removed — use **Compositor `Glare`** (`Fog Glow`/`Bloom`) for glow and Render Properties `Raytracing` + `Fast GI Approximation` for SSR/AO.
- **HARD CRASH TRAP (Blender 5.1.1 Headless)**: Calling `strip.modifiers.new(...)` in `--background --factory-startup` VSE crashed local Blender 5.1.1 with **`EXCEPTION_ACCESS_VIOLATION`**. Do scene-level grading/glare in `scene.compositing_node_group` instead.
- **FFmpeg Export**: Use `media_type='VIDEO'`, `file_format='FFMPEG'`, containers (`MPEG4`, `MKV`, `WEBM`), audio (`AAC`, `FLAC`, `OPUS`, `PCM`, `MP3`).

---

## 3. Animagraffs / Jared Owen Grade 3D-Build VFX Recipes

1. **Modifier Stack for Crisp Machined Look** *(Animagraffs workflow)*: Keep base geometry ultra-simple; stack **`Mirror` (top) -> `Solidify` -> `Bevel` (weight=1) -> `Subdivision Surface`** so sharp mechanical edges catch clean specular highlights without dense messy meshes.
2. **Collection Alpha Cutaway / X-Ray Fade**: Drive material alpha across an entire Blender collection from one animated custom property so exterior hull shells fade smoothly to expose internal engines/reactors.
3. **Animated Boolean Cross-Section Cutaway**:
   - Blender: `Boolean` (`Difference`, `Exact` solver) with animated cutter box.
   - Three.js: `renderer.localClippingEnabled = true` + animated `THREE.Plane` in `clippingPlanes`.
4. **Dual-Pass Wireframe-to-Shaded Wipe**: Render beauty pass + matching wireframe/crease pass from the exact same camera, then sweep a crisp vertical divider mask in Remotion/FFmpeg.
5. **Blueprint Hologram & Fresnel Rim Pulse**: `Layer Weight` (`Fresnel`/`Facing`) + `Color Ramp` + `Emission` (Blender) or `pow(1.0 - abs(dot(N, V)), p)` + animated world-Y scan band (GLSL).
6. **Exploded View & Geometry Nodes Proximity Reveal**:
   - Blender Geometry Nodes: `Geometry Proximity` + `Map Range` -> `Set Position`/`Delete Geometry`/`Instance on Points` for wave-by-wave part materialization; `Trim Curve` + `Curve to Mesh` for animated cables/pipes/lasers; `Build` modifier for face-by-face growth.
   - Three.js (`build-lab/timeline.cjs`): 13 motion profiles + `spawn: true` (fabricate parts on demand instead of scattering floating debris).
7. **Exact Polygon Collision Gate**: Always run `mathutils.bvhtree.BVHTree` collision checks (`blender-studio/collision_audit.py`) before spending cloud GPU render time.
8. **Compositor Polish**: `Glare` (`Fog Glow`/`Streaks`), `Sun Beams` (godrays), `Defocus` (Z-depth DoF), `Vector Blur` (motion blur), `Color Balance` (`Lift`/`Gamma`/`Gain`).

---

## 4. Cloud Render Notes (Final Export Only)

- **Remotion Studio (Primary Preview & Capture)**: Use `remotion studio` and `remotion still` / `qa_stills.py` for fast iteration, contact sheets, and visual QA.
- **GitHub Actions Chunked Render (`.github/workflows/remotion-cloud-render-long.yml` & `blender-cloud-render.yml`)**: Split long films into `300–600f` matrix chunks (`max-parallel: 4`) with resume artifacts so jobs never hit the 6-hour timeout. Dispatch only after the video is finalized and approved.
