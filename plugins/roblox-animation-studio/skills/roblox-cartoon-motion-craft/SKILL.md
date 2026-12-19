---
name: roblox-cartoon-motion-craft
description: 4-phase cartoon motion craft (anticipation, overshoot/smear, hitstop, follow-through/overlap) using sampleR6Pose in remotion-studio/src/lib/roblox/r6Math.ts.
---

# Roblox Cartoon Motion Craft

## The 4-Phase Action Arc
Never animate limbs linearly. Every major strike, jump, or recoil MUST use:
1. **Anticipation**: Squash (`squashY < 1.0`) and wind-up away from the target.
2. **Overshoot / Action**: Fast `cubicIn`/`backOut` extension with optional smear (`<= 0.75` studs).
3. **Hitstop**: `2–4` frame `hold` at peak contact, paired with impact ring VFX, FOV punch, camera shake, and `shocked`/`impact` face swap.
4. **Follow-Through & Overlap**: Springy bounce-back with **2-frame secondary lag** on `headRot` and the off-arm (`overlapLagFrames: 2`).

## `sampleR15Pose` (Primary) & `sampleR6Pose` (`r15Math.ts` / `r6Math.ts`)
```ts
// R15 Cinematic: staggered whip-chain overlap (UpperArm 1f, LowerArm 2f, Hand/Head 2-3f)
sampleR15Pose(keys, frame, {
  onTwos: false,
  whipChainLag: true,
})

// R6 Cartoonish: 2-frame secondary lag on headRot & off-arm
sampleR6Pose(keys, frame, {
  onTwos: false,
  overlapLagFrames: 2,
})
```
- Supports `cubicIn`, `cubicOut`, `cubicInOut`, `backIn`, `backOut`, and `hold` easings with shortest-arc angle interpolation.
- Respects `|deltaDeg| <= 125°/frame` (except explicit snap frames) so limbs never teleport or windmill.
