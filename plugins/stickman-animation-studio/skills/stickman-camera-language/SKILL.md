---
name: stickman-camera-language
description: Pace stickman shots (3.0s-4.5s median) and apply deterministic impact shake with cameraShake.ts.
---

# Stickman Camera Language

- **Shot Length**: Target `3.0s–4.5s` (`90–135f @ 30fps`) median for action; hold longer (`6–8s`) only for spatial gags or staging.
- **Camera Shake**: Use `cameraShake(frame, impactFrame, amplitude, decayFrames)` from `remotion-studio/src/lib/stickman/cameraShake.ts` (`8–18px` amplitude at `1080p`, `6–10f` decay).
- **Pan vs Cut**: Pan smoothly to follow sprints; use crisp cuts on major direction reversals or impacts.
