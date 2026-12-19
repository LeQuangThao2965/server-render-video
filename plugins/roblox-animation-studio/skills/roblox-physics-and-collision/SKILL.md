---
name: roblox-physics-and-collision
description: 3D R15 collision & anti-phase engine (r15Collision.ts), continuous living motion (addR15LivingMotion), and native Blender 5.1 Rigid Body World + BVHTree collision auditing (blender_r15_rig.py).
---

# Roblox Physics, Collision & Living Motion

## Remotion 3D Collision (`remotion-studio/src/lib/roblox/r15Collision.ts`)
- `computeR15WorldParts(pose)`: 15 world-space capsules/OBBs + optional weapon segment.
- `segmentSegmentClosest3D(a0, a1, b0, b1)`: Exact 3D closest-point & midpoint for spark/clash VFX.
- `checkFighterCollisions3D(poseA, poseB, stageColliders)`: 15×15 body-part interpenetration, stage/floor (`y >= 0`) checks, and exact clash `contactPoint`.
- `resolveFighterAntiPhase(poseA, poseB, stageColliders)`: Resolves any interpenetration before rendering.

## Zero Dead-Window Living Motion (`r15Math.ts`)
- `addR15LivingMotion(pose, frame, phaseOffset)`: Continuous breathing, guard float, and weight shift so fighters never freeze for `>= 18` consecutive frames (except intentional 3f hitstop).

## Blender 5.1 Native Physics (`blender_r15_rig.py`)
- Rigid Body World (`substeps_per_frame = 30`, `solver_iterations = 30`).
- Kinematic Box Colliders on all 15 R15 limb meshes, Passive Colliders on floor & rear parapet, 3 Active Dynamic crates near strike zone, `FLOOR` bone constraints on feet/pelvis, and `audit_bvh_collisions` (`mathutils.bvhtree.BVHTree`).
