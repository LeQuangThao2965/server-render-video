# Roblox Animation Studio (`roblox-animation-studio` v1.2.0)

A **100% free, zero-API-key** Roblox **R15 Cinematic** (15-part articulated, primary default) and **R6 Cartoon** (slapstick/retro) 3D animation studio for YouTube Shorts (`1080×1920`, `30fps`), combining real YouTube motion-capture reference analysis, true-pivot Three.js/Remotion rigs, headless Blender 5.1 EEVEE previewing, and automated 120-frame spatial QA.

## Components

- **Rules**: `rules/AGENTS.md` — Ironclad Anti-Fail Rules (R15-first cinematic craft, anatomical knee/elbow limits, true pivots, 4-phase motion, `groundR15Pose`/`groundR6Pose` + `verify_roblox_r15.mjs`/`verify_roblox_rig.mjs`, zero local full render, `_local_media/` craft study without IP copying).
- **Skills (`skills/`)**:
  - `roblox-r15-cinematic-rig`: Primary 15-part articulated Blocky R15 rig (`r15Types.ts`, `r15Math.ts`, `RobloxR15Character.tsx`) with waist twist, anatomical knee/elbow limits, staggered whip-chain overlap, `verify_roblox_r15.mjs`, and `blender_r15_rig.py`.
  - `roblox-mocap-reference`: `scripts/capture_roblox_motion.py` (`yt-dlp` + OpenCV Farneback optical flow + `phaseCorrelate` camera tracking + contact sheets).
  - `roblox-r6-rig-anatomy`: Exact R6 stud constants, `volumePreservingScale`, `groundR6Pose`, `+Z` `R6FaceTexture`, and `RobloxR6Character`.
  - `roblox-cartoon-motion-craft`: 4-phase anticipation/overshoot/hitstop/overlap via `sampleR6Pose`.
  - `roblox-3d-camera-and-staging`: `RobloxStage3D` (`z < -4` background, 3-point lighting, impact bursts) and `RobloxCamera3D` (FOV punch, Dutch roll, deterministic shake).
  - `roblox-blender-r6-pipeline`: `scripts/blender_r6_rig.py` + `templates/` (`cartoon_run_cycle.json`, `cartoon_punch_4phase.json`, `slapstick_recoil.json`).
  - `roblox-environment-reference-design`: Mandatory reference-first 3D environment workflow (`environment_spec.json` -> `RobloxRefArena3D`).
  - `roblox-physics-and-collision`: `r15Collision.ts` (15×15 anti-phase & clash contact), `addR15LivingMotion`, and Blender 5.1 Rigid Body + `BVHTree` collision audit.
  - `roblox-anti-fail-qa`: `npm run typecheck`, `verify_roblox_r15.mjs` (zero phasing + `<18f` dead-window gates), and dense 12-frame strip QA.

## Quick Verification
```powershell
cd remotion-studio; npm run typecheck
node remotion-studio/scripts/verify_roblox_rig.mjs
```
