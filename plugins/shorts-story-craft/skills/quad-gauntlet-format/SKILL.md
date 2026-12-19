---
name: quad-gauntlet-format
description: 4-panel simultaneous rewatch format for YouTube Shorts (Varkyn 4.15M/1.65M benchmarks), QuadGauntletStage (grid-2x2/rows-4), SakugaStickman2D + actingPoses, 4-archetype contrast, and verify_quad_gauntlet.mjs QA gate.
---

# Quad-Panel Gauntlet Format (`quad-gauntlet-format`)

## Why It Works (Benchmarks)
- **Simultaneous Rewatch Engine**: 4 distinct characters react to the same superpower/scenario at the exact same time, driving 2–4x rewatches so viewers can watch every panel.
- **Verified YouTube Benchmarks**: Varkyn (`4,153,221` & `1,650,062` views), Kenetic__Motion (`17,894`), Yes on Monday (`8,030`), Schema (`2,905`), What-If (`1,405`).

## 4-Archetype Contrast
- **HERO** (`#ef4444`): Disciplined, protective, tactical execution.
- **GREED** (`#f59e0b`): Distracted by loot/shortcuts, punished by hubris.
- **LAZY** (`#38bdf8`): Minimal effort / accidental survival twist.
- **MADNESS** (`#a855f7`): Unhinged escalation that breaks reality.

## Remotion Engine (`remotion-studio/src/lib/gauntlet/`)
- `QuadGauntletStage.tsx`: `1080×1920` YouTube Shorts Safe-Zone shell supporting `'grid-2x2'` (4 clipped panels `452×592` inside `x=28..948`, `y=305..1505`, `16px` gap) and `'rows-4'` (`920×288`), plus optional `act1FullScreen`, `splitStartFrame`, `mergeStartFrame` for Act 1 Full-Screen -> 4-Way Fracture -> 4-to-1 Rewind-Loop Merge.
- `SakugaStickman2D.tsx`: Uses `forwardJoints(pose, style)` from `../stickman/rigMath` — vivid solid `accentColor` silhouettes with crisp `#050814` comic outlines, optional `rimLight`, `groundShadow`, `shadowWitness` (devil-shadow + clock-halo), `ribbonTrail`, `scarf`, and `madnessAura`.
- `actingPoses.ts`: Grounded (`plantFeet`, `groundY = 650` in `600×760` viewBox) poses (`POSE_ALERT`, `POSE_HERO_BRACE`, `POSE_HERO_LEAP`, `POSE_GREED_GRAB`, `POSE_GREED_TRIP`, `POSE_LAZY_SIT`, `POSE_LAZY_NAP`, `POSE_MAD_VIBRATE`, `POSE_MAD_PUNCH_SKY`, `runCyclePose`, `addLivingBreath`).

## Mandatory QA Gate
```powershell
cd remotion-studio; npm run typecheck
node remotion-studio/scripts/verify_quad_gauntlet.mjs
```
Checks all frames × 4 panels: `0` NaN, `0` teleport jumps, grounded feet `±2.5px` of `650`, `0` dead-freeze windows `>= 24f` on active awake panels, anti-phasing on solid props, exact loop closure (`f0 === fEnd` when looping), and safe-zone geometry (`panelsMaxX <= 955`, `panelsMinY >= 290`, `footerMaxY <= 1595`).
