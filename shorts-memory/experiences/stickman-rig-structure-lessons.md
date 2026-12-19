---
title: Stickman Rig Structure Lessons
category: experiences
source_type: local_production_run
source_ref: youtube:q0ktvSV-an4; remotion-studio/src/lib/stickman/rigMath.ts
confidence: experiment_result
observed_at: 2026-12-16T12:03:06Z
tags: [rigging, ik, stickman]
---

# Stickman Rig Structure Lessons

# Stickman Rig Structure Lessons (q0ktvSV-an4)

- **2-Part Spine + 3-Segment Limbs**: Added `chest`, `wristL/R`, `ankleL/R`, `handLength`, `footLength` to `StickPose`/`StickStyle`, rendered as single polylines with round caps/joins.
- **Ground-Line Origin & Mirror**: Added `plantFeet()`, `mirrorPose()`, `solveTwoBoneAngles()`, and `facing={-1}` in `rigMath.ts` / `StickFigure.tsx`.
