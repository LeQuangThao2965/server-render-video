---
title: Roblox v1.3.0 Solid Geometry Fix
category: experiences
source_type: local_production_run
source_ref: remotion-studio/scripts/verify_roblox_r15.mjs; plugins/roblox-animation-studio/scripts/blender_r15_rig.py
confidence: experiment_result
observed_at: 2026-12-16T18:13:23Z
tags: [solid-geometry, r15, blender, sword-clash]
---

# Roblox v1.3.0 Solid Geometry Fix

# Roblox v1.3.0 Solid Geometry & Visual QA Fix

- **Faces**: Replaced async `TextureLoader` with synchronous `THREE.CanvasTexture` in `R6FaceTexture.ts` and removed protruding `<JointCap>` spheres in `RobloxR15Character.tsx`.
- **Sword Clash**: Fixed `KatanaMesh` (`+Z` blade), `getR15WeaponSegment`, *Chūdan-no-kamae* pre-clash aim (`dot > 0.40`), and X-cross clash (`bladeToBladeDist = 0.157 <= 0.18`, `tA/tB ∈ [0.15, 0.90]`, `handToHandDist >= 1.10`).
- **Blender 5.1**: Rebuilt `blender_r15_rig.py` with world-aligned Pivot Empties, removed brown crates, added Torii gate + lanterns, and passed `BVH_COLLISION_AUDIT: PASS (0 stage, 0 self-collisions)`.
