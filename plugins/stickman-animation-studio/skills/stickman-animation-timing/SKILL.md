---
name: stickman-animation-timing
description: Animate stickmen on twos (or ones for fast impacts), use holds, and build 4-phase strikes with samplePose() in remotion-studio/src/lib/stickman/pose.ts.
---

# Stickman Animation Timing

- **On Twos vs Ones**: Use `samplePose(keys, frame, { onTwos: true })` for normal movement/idle (`STYLE_BIBLE` measured `2`-frame holds as the #1 multi-frame bucket), and switch to `onTwos: false` (ones) during dashes and impacts.
- **4-Phase Strike**: Anticipation coil (`4–6f`, `easeInBack`) → Fast strike (`2–4f`, `easeOutBack` + smear) → Hitstop hold (`2–3f`) → Recovery (`6–10f`).
- **Holds**: Use `hold(frame, pose)` to freeze dramatic poses cleanly.
- **Foot-Plant IK**: Use `solveTwoBoneAngles()` to keep planted feet locked to `groundY` without sliding during weight shifts.
