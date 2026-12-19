---
title: Production Log
category: experiences
source_type: local_production_run
source_ref: projects/crimson-scarf-duel/brief.json
confidence: experiment_result
observed_at: 2026-12-15T19:08:21Z
tags: [crimson-scarf-duel, stickman, rigging, phonk]
---

# Production Log

## Crimson Scarf Duel (`crimson-scarf-duel`) — First Production Run

- **Rigging**: Built hierarchical 2D FK SVG rig (`StylizedStickmanRig.tsx`) with tapered obsidian anatomy, 6-segment trailing crimson scarf, glowing visor-eyes, ghost dash trails, and `showRigJoints` debug overlay.
- **Audio & Captions**: Generated 136 BPM Dark Phonk track + 4 SFX (`-14 LUFS`), `edge_tts` voiceover + 30fps `captions.json`, and `beat_grid.json` via `shorts_analyze_audio`.
- **Verification**: `shorts_validate_episode` returned `PASS`; `tsc --noEmit` passed; `remotion compositions` listed `CrimsonScarfDuel` at `30 fps`, `1080x1920`, `540 frames (18.00 sec)`.

## Update (2026-12-15T19:28:41Z)
- source_type: local_production_run
- source_ref: projects/crimson-scarf-duel/out/qa_contact_sheet_v2.png
- confidence: experiment_result

### v2 Sakuga + 2-Bone IK + Reality Split Wormhole Overhaul
- **IK & Organic Anatomy**: Replaced straight-edged segments with curved Bezier silhouettes, continuous ribbon scarf, and analytical 2-bone IK legs (`solveTwoBoneIK`) + `addCombatLife` breathing/guard bounce.
- **Reality Split VFX**: Added `RealitySplitVfx.tsx` with dual diagonal `clipPath` stage shearing, counter-rotating cosmic wormhole accretion rings, SVG `feTurbulence` spacetime warp, dimensional lightning, and 8 synced `-14 LUFS` SFX cues.

## Update (2026-12-15T19:42:13Z)
- source_type: local_production_run
- source_ref: remotion-studio/src/episodes/CrimsonScarfDuel/WorldSpaceSlashTrail.tsx
- confidence: verified_data

### v3 World-Space Fast-Decay Slash Trail Fix
- **Bug**: Static `smearOpacity` crescents parented to the sword bone stayed glued to the blade and lingered for seconds across keyframe gaps.
- **Permanent Fix**: Removed sword-parented crescents; added `getBladeWorldSegment()` + `WorldSpaceSlashTrail.tsx` sampling 5 historical frames (`0.167s @ 30fps`) gated by tip velocity (`tipDist > 22px`). Trails now stay in world space where the blade swung and fade out completely in `0.1–0.2s`.

## Update (2026-12-15T19:53:46Z)
- source_type: local_production_run
- source_ref: user-critique:v3-action-and-3d-upgrade
- confidence: verified_data

### v4 Failure Post-Mortem & 3D Upgrade Rules
- **Mistake 1 (Asymmetric Fight)**: One character swung while the opponent stood still. **Rule**: Every attack MUST have a synchronized opponent block, parry, clash, dodge, or counter at the exact same frame window.
- **Mistake 2 (Missing Sword-Clash Sparks)**: Sword collisions lacked particle sparks. **Rule**: Compute exact blade-collision coordinates and emit 50–80 physics-simulated gravity-arcing sparks + blazing cross-flare + floor-bounce ricochets directly from the blade intersection.
- **Mistake 3 (Flat 2D When 3D Exists)**: Use `@remotion/three` + Three.js for cinematic action Shorts (orbiting camera, real depth, blade point-lights, 3D spark physics, 3D wormhole singularity).


## Update (2026-12-15T20:01:53Z)
- source_type: local_production_run
- source_ref: user-critique:v4-camera-motion-and-qa-overhaul
- confidence: verified_data

### v5 Root-Cause Lessons (Camera, Motion Curves & Dense QA)
1. **3D Camera (`@react-three/fiber`)**: Always drive `@react-three/fiber` active camera via `useThree().camera` (never a dead `<perspectiveCamera>` JSX tag).
2. **Fluid Motion Curves**: Never use `easeOutExpo` across `>12f` gaps (causes 1fps stop-motion freeze); every sword attack requires explicit 4-phase Wind-Up -> Strike -> Lock -> Follow-Through + velocity-driven sprint stride.
3. **Dense Motion QA**: Never verify animation fluidity with only 6 distant stills; require automated per-frame motion telemetry + two dense 12-frame motion strips (24 frames total) around actual dash/clash transitions.

## Update (2026-12-15T20:34:34Z)
- source_type: local_production_run
- source_ref: remotion-studio/scripts/verify_25d_duel.mjs
- confidence: verified_data

### v5 Broken Blade Twist (2.5D Sakuga + Hard Spatial Math Gate)
- **Story**: Clashing blades -> Hero's blade snaps (`f95`) -> Rival corners Hero with cyan blade a hair's breadth (`7.2px`) from neck (`f222-260`) -> Hero palm-deflects & awakens crimson odachi (`f278`) -> Reality Split + Wormhole (`f326-415`) -> Checkmate at Rival's neck (`23.2px`, `f440-495`).
- **Spatial Verification**: `verify_25d_duel.mjs` enforces `bodySeparation >= 220px`, outward-facing blades, `bladeToBladeDist <= 38px` on all 5 clashes, and exact `segmentDistanceAndPoint` spark placement.

## Update (2026-12-15T20:40:14Z)
- source_type: local_production_run
- source_ref: remotion-studio/src/episodes/CrimsonScarfDuel/sakuga25d/rig25dMath.ts
- confidence: verified_data

### v5.1 SVG +Y-Down IK & No-Regrow Fix
- **IK `bendDir` Sign in SVG `+Y`-Down**: In SVG `+Y`-down space, knees bend forward (`+X`) with `bendDir = -1`, and elbows bend downward (`+Y`) with `bendDir = +1` (provided `handX >= shoulderX + 6`). Always rotate shoulder sockets by `torsoLean` and place the sword hilt at the exact solved `rArm.end`.
- **No-Regrow Blade**: Step-interpolate `bladeLength` (`frame >= k1.frame ? p1.bladeLength : p0.bladeLength`) so a broken sword never grows back.

## Update (2026-12-15T20:49:09Z)
- source_type: user_feedback
- source_ref: user-review:crimson-scarf-duel-v5.1
- confidence: verified_data

### User Review of v5.1 (`CrimsonScarfDuel`) — 5/10
- **Score**: `5/10` (Geometry/spatial math is a PASS, but overall animation smoothness and visual craft are not yet good enough).
- **Targets for Next Iteration**: Smoother frame-to-frame motion fluidity, richer anime silhouette/cel-shading, stronger anticipation/follow-through, and tighter camera pacing.
- **Handoff**: Created root `AGENTS.md` so Codex can install both plugins and continue upgrading the project.

## Update (2026-12-15T21:22:15Z)
- source_type: local_production_run
- source_ref: projects/crimson-scarf-duel/out/qa-v6/motion.json
- confidence: experiment_result

### v6 — Crimson Scarf Duel · Foot plants, recoil and cel shading
- observed_at: 2026-12-15T21:22:15Z
- Motion. Replaced the velocity threshold with timed world-space foot plants and an airborne tuck. Hero and Rival use 67 and 60 pose keys, including two extra exposures at each of the five contacts. The scarf, rain and sparks continue through the stops.
- Measured before and after with `before/motion.json` and `motion.json` in `projects/crimson-scarf-duel/out/qa-v6/`. For each ankle, count second position differences over 20 px/frame² across f1–538. Hero went from 53 to 4 samples and Rival from 39 to 0. Both versions had zero dead ten-frame windows by the same six-point travel test. The improved metric is ankle continuity.
- Geometry. The original f278 gap measured 32.947 px. All five cues at f24/68/158/278/355 and secondary lock sparks at f76/84/92 now measure 0 px to three decimals. Minimum separation was 225 px. The break moved from f96 to the sound cue at f95 and the stub stays 68 px through f539. No trail crosses the length change.
- Art and framing. Added tapered limbs, shaded armor and masks, split scarf tails, a storm skyline, wet reflections and ink-impact exposures. Put the fracture behind the actors. The first review exposed cropped heads in recoil and the flip. Retuned the shot pivots, checked screen margins and shortened the flare that crossed a face.
- Technical QA. `node remotion-studio/scripts/verify_25d_duel.mjs`, `node remotion-studio/scripts/measure_25d_motion.mjs` and Studio `npm run typecheck` passed. All 540 frames were measured. The still review covered consecutive frames 18–29, 90–101, 272–283 and 349–360, a 24-frame overview and the full-size f243 PNG. See `review.html` in the QA directory.
- Scope. PNG review and position telemetry only. No MP4 render, full-speed end-to-end playback, audience measurement or new user rating.
