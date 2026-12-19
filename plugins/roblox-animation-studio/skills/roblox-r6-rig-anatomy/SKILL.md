---
name: roblox-r6-rig-anatomy
description: Exact Roblox R6 stud dimensions, hierarchical shoulder/hip/neck pivot sockets, volume-preserving squash-and-stretch, groundR6Pose, and +Z face texture mapping in remotion-studio/src/lib/roblox/.
---

# Roblox R6 Rig Anatomy & True-Pivot Math

## Exact R6 Stud Constants (`r6Math.ts`)
- **Torso**: `2 × 2 × 1` studs
- **Head**: `1.2 × 1.2 × 1.2` studs
- **Limbs (Arms & Legs)**: `1 × 2 × 1` studs
- **Anatomical Pivot Sockets** (NEVER center-pivot):
  - **Shoulders**: `[±1.5, +0.9, 0]` with arm mesh offset `[0, -0.9, 0]`
  - **Hips**: `[±0.5, -1.0, 0]` with leg mesh offset `[0, -1.0, 0]`
  - **Neck**: `[0, +1.0, 0]` with head mesh offset `[0, +0.6, 0]`

## Core API (`remotion-studio/src/lib/roblox/`)
- `types.ts`: `R6Pose` (`rootPos`, `rootRot`, `torsoRot`, `headRot`, `armLRot`/`armRRot`/`legLRot`/`legRRot` in degrees, optional `armLSmear`/`armRSmear`/`legLSmear`/`legRSmear` capped `<= 0.75` studs, `squashY?`, `face?: R6FaceId`, `airborne?`), `R6FaceId` (`'idle' | 'smirk' | 'determined' | 'shocked' | 'impact' | 'dizzy'`), `R6Palette`, `R6Keyframe`, `MotionTrackTemplate`.
- `volumePreservingScale(squashY)`: Computes `[sx, sy, sz]` so volume stays constant during squash/stretch.
- `computeR6WorldBounds(pose)` & `groundR6Pose(pose, groundY)`: Keeps `minFootY` within `±0.08` studs of `groundY` when grounded.
- `R6FaceTexture.ts`: Procedural SVG-to-dataURL/Canvas textures for all 6 `R6FaceId` expressions mapped **ONLY** to the `+Z` front of the head.
- `RobloxR6Character.tsx`: Hierarchical Three.js `<group>` rig with glossy plastic shading, optional smear-ghost copy, optional prop, and `+Z` face.
