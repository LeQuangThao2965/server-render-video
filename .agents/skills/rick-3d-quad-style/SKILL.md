---
name: rick-3d-quad-style
description: v3.1 Cloud-First Blender 5.1 Agentic 3D Studio pipeline for Rick's Clips style (2-Bone IK Armature, dedicated Face PoseBones, UV brick shaders, 5-gate BVHTree collision audit, zero local full renders, free GitHub Actions & Colab T4 GPU cloud rendering). Synthesized from 30 Rick's Clips Shorts + 7 tutorials.
---

# Rick-Style 3D Format v3.1 — Cloud-First Blender 5.1 Pipeline

Upgraded from v3.0 to enforce **dedicated Face PoseBones**, **UV brick mapping**, **alternating IK walk stepping**, a **5-gate every-frame BVHTree audit**, and **100% free Cloud / Server-Side full MP4 rendering** (zero local full animation renders).

---

## 1. Architecture (`blender-studio/`)
1. **`shaders_toon.py`** — Blender 5.1 `BLENDER_EEVEE` shader library:
   - `make_toon_material`: `ShaderNodeBsdfDiffuse -> ShaderNodeShaderToRGB -> CONSTANT ColorRamp -> Emission`.
   - `make_textured_toon_material`: Uses `UV` coordinates by default for `BRICK` (prevents vertical streaking on cube sides) and `Object` coordinates for seamless 3D `NOISE`.
   - `add_inverted_hull_outline`: `SOLIDIFY` (`offset=1.0`, `use_flip_normals=True`, backface-culled ink material).
2. **`rig_rick.py`** — True **2-Bone IK Armature** (`IK_Hand.L/R`, `Pole_Elbow.L/R`, `IK_Foot.L/R`, `Pole_Knee.L/R`):
   - Rigid vertex-group + `ARMATURE` modifier binding (NEVER `parent_type="BONE"`).
   - Dedicated **Face PoseBones** (`Brow.L`, `Brow.R`, `Mouth` parented to `Head`): animate expressions strictly via `key_expression(arm, expr, frame)` — NEVER apply object-level `rotation_euler`/`scale` to armature-bound meshes.
   - `animate_walk_cycle_ik()` drives alternating `IK_Foot.L/R` steps with grounded stance, Pelvis bob, and opposite arm swing.
   - `drive_two_hand_grip()` locks hands to exact orb surface (`grip_x = prop_radius`) with subtle `Spine` counterbalance and head-clearance clamping.
   - `key_ik_world_pos()` calls `scene.frame_set(frame)` before reading `arm.matrix_world`.
3. **`collision_audit.py`** — Mandatory 5-gate every-frame audit:
   - `arm_head_overlaps == 0`
   - `obstacle_overlaps == 0`
   - `foot_penetrations == 0` (`min_z >= -0.04`)
   - `face_detachments == 0` (every face feature within `[0.24m, 0.42m]` of `Head` center)
   - `grip_failures == 0` (`max_grip_error_m <= 0.04m`)
4. **Cloud / Server-Side Render (100% Free, Zero Local Full Renders)**:
   - **GitHub Actions**: `.github/workflows/blender-cloud-render.yml` (free Ubuntu runner, caches Blender 5.1.1, runs `--cloud-render` at `1080×1920`, muxes MP4 via `ffmpeg`, uploads artifact).
   - **Google Colab Free T4 GPU**: `blender-studio/colab_render_gpu.ipynb` (4-cell notebook, no git push required).
   - **Local Machine**: ONLY `--audit-only` (~2s) and `--frames-only 18,36,66,112,152,168` (`540×960` 6-frame QA strip, ~4s).

## 2. Hard Rules
- **Never** run full local MP4 renders (`--cloud-render` belongs on GitHub Actions / Colab / Cloud).
- **Never** animate object-level transforms on Armature-bound meshes (always use PoseBones).
- **Never** use `Object` coordinates for `BRICK` textures on 3D cubes (always `UV`).
- **Action-First Mode:** Validate pure 3D limb motion, grip, lighting, outlines, and SFX first (0 VO, 0 flickering subtitles).
- **Strip QA Before Claiming Pass:** Always inspect consecutive/keyframe QA strips via `read_file` alongside `qa_audit.json`.
