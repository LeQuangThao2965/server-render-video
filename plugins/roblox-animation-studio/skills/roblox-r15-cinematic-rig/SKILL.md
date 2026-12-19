---
name: roblox-r15-cinematic-rig
description: Primary 15-part articulated Blocky R15 rig (r15Types.ts, r15Math.ts, RobloxR15Character.tsx) with waist twist, anatomical knee/elbow limits, staggered whip-chain overlap, verify_roblox_r15.mjs, and blender_r15_rig.py.
---

# Roblox R15 Cinematic Rig (Primary Default)

Use **R15 Cinematic** as the primary default for cinematic YouTube Shorts (retaining R6 for classic slapstick/retro).

## Exact R15 Stud Constants (`r15Math.ts`)
- **LowerTorso**: `1.95 × 0.45 × 1.0`
- **UpperTorso**: `2.0 × 1.55 × 1.0` at waist `[0, +0.225, 0]`
- **Head**: `1.2 × 1.2 × 1.2` at neck
- **UpperArm**: `1.0 × 1.0 × 1.0` at shoulder `[±1.5, +0.65, 0]`
- **LowerArm**: `0.96 × 0.85 × 0.96` at elbow
- **Hand**: `0.92 × 0.32 × 0.92` at wrist
- **UpperLeg**: `0.98 × 1.05 × 0.98` at hip `[±0.5, -0.225, 0]`
- **LowerLeg**: `0.94 × 0.9 × 0.94` at knee
- **Foot**: `0.96 × 0.25 × 1.05` at ankle

## Core API (`remotion-studio/src/lib/roblox/`)
- `r15Types.ts`: `R15Pose` (`rootPos`, `rootRot`, `waistRot`, `headRot`, `upperArmL/RRot`, `lowerArmL/RRot`, `handL/RRot`, `upperLegL/RRot`, `lowerLegL/RRot`, `footL/RRot`, `squashY?`, `face?: R6FaceId`, `airborne?`), `R15Palette`, `R15Keyframe`.
- `r15Math.ts`: `computeR15WorldBounds(pose)`, `groundR15Pose(pose, groundY)`, `sampleR15Pose(keys, frame, opts?: { onTwos?: boolean; whipChainLag?: boolean })`.
  - **Staggered whip-chain overlap**: `UpperArm` `1f`, `LowerArm` `2f`, `Hand`/`Head` `2–3f`.
  - **Anatomical bend clamping**: Elbows never hyperextend backward; knees never bend forward.
- `RobloxR15Character.tsx`: True 15-part hierarchical `<group>` rig with connected joints/beveled caps (zero floating gaps), glossy shading, glowing visor/headband, `+Z` face (`useR6FaceTexture`), `RightHand` prop socket, and optional swing trail.

## Verification & Blender 5.1 Preview
- `node remotion-studio/scripts/verify_roblox_r15.mjs` (120 frames: 0 NaN, 0 hyperextensions, grounded `±0.08`, separation `>= 2.2` studs, `|deltaDeg| <= 125/f`, facing each other).
- `plugins/roblox-animation-studio/scripts/blender_r15_rig.py` + `templates/r15_{cinematic_dash_strike,martial_guard_combo,parkour_landing}.json` for headless Blender 5.1 EEVEE stills.
