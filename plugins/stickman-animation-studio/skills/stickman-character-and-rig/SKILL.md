---
name: stickman-character-and-rig
description: Build clean stickman proportions, line weights, and FK joint chains using remotion-studio/src/lib/stickman/StickFigure.tsx.
---

# Stickman Character & Rig

- **Proportions (`STYLE_BIBLE.md`)**: Head-to-body `1:5.5–1:6.5` (`headRadius` ~`7–8%` of height); `lineWidth` `3.5%–4.5%` of height (`12–14px` for a `320px` fighter).
- **FK Chain**: `hip -> torso -> head`, `shoulders -> upperArm -> forearm`, `hips -> thigh -> shin` with `strokeLinecap="round"` and `strokeLinejoin="round"`.
- **Usage**: Import `StickFigure` from `remotion-studio/src/lib/stickman`, pass `pose`, `style` (distinct solid color or `hollowHead: true`), and optional `smear` during fast strikes.

## Rig Structure (Learned from Mumu Mundo `q0ktvSV-an4`, Structure Only)
- **Per-part separation & joint vertices**: 2-part spine (`hip -> mid -> shoulder` via `chest`), 3-segment limbs (`handLength`, `footLength` with `wristL/R`, `ankleL/R`), single polyline per limb with round caps/joins so bends never gap.
- **Ground-line origin**: Use `plantFeet(pose, style, groundY)` to snap the lowest foot/ankle onto `groundY`.
- **Symmetric mirror**: Use `facing={-1}` on `<StickFigure>` or `mirrorPose(pose)` for opposite-facing fighters.
- **IK & Joint Math**: `forwardJoints(pose, style)` and `solveTwoBoneAngles(rootX, rootY, targetX, targetY, len1, len2, bendDir)` in `rigMath.ts`.
- **Optional Blender Grease Pencil + Rigify route**: `00:42` drawing, `03:15` mirror, `04:06` sample strokes, `05:44` per-part layers, `06:44` ground origin, `08:31` armature, `11:54` Rigify types, `14:20` symmetrize, `16:23` weights, `20:51` fix stroke distortions.
