---
name: autonomous-multi-ref-pipeline
description: "Anti-passive Phase-0 4-perspective multi-reference research gate (STORM-inspired) with automatic open-API fallbacks and a rapid 1-2 day long-form iteration workflow."
---

# Autonomous Multi-Reference Pipeline (Phase-0 Gate)

Never wait passively for the user to send extra blueprints or point out missing visual/audio references. Complete a broad, verified reference pack **before** writing scene or 3D code.

*(Grounded in Stanford STORM multi-perspective retrieval `arXiv:2402.14207` and Anthropic effective-agent deterministic workflow patterns.)*

---

## 1. Mandatory Phase-0 `research_pack.json` (4 Perspectives)

Before modeling any hero asset or locking a storyboard, fill all **4 mandatory buckets** under `projects/<slug>/memory/refs/` with verified URLs, local contact sheets/frames, and concise notes:

| Bucket | Role Perspective | Minimum Required Evidence |
| --- | --- | --- |
| **1. Engineering / Structure** | Mechanical Engineer | `>= 2` real photo/CAD/NASA/Wikimedia sources (proportions, human-scale silhouette, joint pivots, fasteners, clearances). |
| **2. Cinematography / Motion** | Cinematographer | `>= 2` real video breakdowns (`tube-pulse` outlier/transcript + `watch`/`rea-video` or NASA B-roll) measuring shot lengths, camera moves, transitions, and cutaway timing. |
| **3. Lookdev / Lighting / Style** | Lookdev Artist | `>= 2` real material/palette/HDRI sources + picks from `remotion-studio/build-lab/catalog.cjs` -> written into `environment_spec.json`. |
| **4. Acoustic / SFX Spec** | Sound Designer | Complete per-chapter SFX cue table + verified free/CC0 assets (Sonniss, Kenney, NASA, Freesound CC0) **before** animation locks — zero silent-film debt. |

---

## 2. Automatic Multi-Source Fallback Ladder

When a target URL blocks `curl`/fetch (Cloudflare, JS wall, ArtStation, ESA), **NEVER stop and write `BLOCKED`**. Immediately pivot down the open-API fallback ladder:

1. **NASA Images & Audio API** (Public Domain, no key):
   - `https://images-api.nasa.gov/search?q=<topic>&media_type=image`
   - `https://images-api.nasa.gov/search?q=<topic>&media_type=audio`
2. **Wikimedia Commons API** (open diagrams, engineering photos, blueprints)
3. **Poly Haven API** (CC0 HDRIs, PBR textures, lighting references)
4. **Freesound API v2** (strictly `filter=license:"Creative Commons 0"`)
5. **YouTube via `tube-pulse` MCP** (`tube_channel_outliers`, `tube_video_inspect` transcripts) — e.g. `@Animagraffs`, `@JaredOwen`, `@Polyfjord`
6. **Local Pinned Catalogs** (`node remotion-studio/build-lab/catalog.cjs style|shot|pixel <term>` — 99 styles, 124 shots, 266 FX)

---

## 3. Rapid 1–2 Day Long-Form Iteration Loop

Replace multi-day monolithic rework with tight vertical slices:
1. **Phase 0 (1–2h)**: Build & inspect `research_pack.json` + `environment_spec.json` + chapter SFX table.
2. **Hero Slice First (1 chapter, ~30s)**: Build ONE representative 3D chapter **end-to-end** (Blender headless geometry + `BVHTree` collision pass + 6-frame QA strip + Remotion 2D HUD/transitions + sanitized SFX + VO). Get user approval on style, pacing, and audio loudness **before** scaling to chapters 2–N.
3. **Reuse Modular Libraries**: Reuse Blender kitbash modules (fasteners, bevel stacks, cutaway drivers) and Remotion transition/callout/subtitle components instead of rewriting bespoke code per scene.
4. **Single-Pass Automated Gates**: Run `BVHTree` collision audit, `audio_qa_sanitizer.py --audit`, and Remotion `qa_stills.py` batch strips — never write 40+ ad-hoc pixel-diff scripts.
