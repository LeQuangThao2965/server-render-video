---
name: roblox-3d-camera-and-staging
description: 3D reference-based arena staging (RobloxRefArena3D from environment_spec.json, RobloxStage3D) and active per-frame camera choreography (RobloxCamera3D) with FOV punch, Dutch roll, and deterministic impact shake.
---

# Roblox 3D Camera & Staging

## `RobloxRefArena3D.tsx` (Primary) & `RobloxStage3D.tsx`
- `RobloxRefArena3D.tsx` builds the 3D arena directly from `environment_spec.json` (tiled/stud floor, rear parapet `z <= -6`, stepped pillars, neon lanterns, corner crates, rim lighting, and exported `STAGE_COLLIDERS` 1:1).
- `RobloxStage3D.tsx` provides a clean cartoon Roblox baseplate with studs, sky, and background blocks strictly at `z < -4` for classic R6 episodes.

## `RobloxCamera3D.tsx`
- Drives `useThree().camera` every frame (never static).
- Supports dolly/orbit framing, **FOV punch** (`+6°` to `+10°` on impact), **Dutch roll** on dynamic dashes, and **deterministic `random()` impact shake** during hitstop windows.
- Always frame `1080×1920` (9:16) with fighters separated by `>= 2.0` studs (`>= 2.2` for R15) and facing each other, keeping heads and impact bursts inside YouTube Shorts safe zones.
