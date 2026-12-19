---
name: roblox-3d-solid-geometry
description: Exact Three.js (+Y up, +Z forward) vs Blender (+Z up, -Y forward) coordinate-frame rules, synchronous CanvasTexture faces, and solid-geometry sword-clash math.
---

# Roblox 3D Solid Geometry & Coordinate Frames

1. **Three.js vs Blender Coordinate Frames**:
   - **Three.js / Remotion**: `+Y` up, `+Z` forward. Rotating a downward arm (`-Y`) forward (`+Z`) requires **negative X rotation** (`-deg`). When `upperArmRRot[0] + lowerArmRRot[0] + handRRot[0] = 0°`, a `+Z` blade points straight forward.
   - **Blender (`blender_r15_rig.py`)**: `+Z` up, `-Y` forward. Use world-aligned Pivot Empties (`+X` right, `-Y` forward, `+Z` up) so Euler signs never flip or pretzel.
2. **Synchronous `THREE.CanvasTexture` Faces**: Never use async `TextureLoader` for procedural faces in Remotion (renders blank on frame 0); draw synchronously with `CanvasTexture` and place the face plane strictly below the headband (`y = -0.05`).
3. **True Sword-Clash Solid Geometry (`verify_roblox_r15.mjs`)**:
   - **Pre-clash *Chūdan* aim (`f0..f12`)**: `dot(bladeDir, toOpponent) > 0.40` (never vertical ceiling glowsticks).
   - **X-cross clash (`f48..f50`)**: `bladeToBladeDist <= 0.18` studs, `bladeCrossAngle` in `[30°, 140°]`, steel intersection `tA, tB` in `[0.15, 0.90]`, and `handToHandDist >= 1.10` studs (never fist-punching).
4. **Installed Community 3D Skills (`.agents/skills/`)**: Reference `3d-spatial`, `roblox-animation`, `rigging`, and `environment-artist`.
