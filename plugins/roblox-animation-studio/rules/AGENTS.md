# Roblox Animation Studio — Ironclad Anti-Fail Rules

1. **NEVER center-pivot limbs**:
   - Every R6 limb MUST rotate around its anatomical joint socket (`shoulder`, `hip`, `neck`) using hierarchical `<group>`s or Blender armature bones—NEVER around the geometric center of the box.
   - Center-pivoted limbs detach from the torso and windmill like broken propellers.

2. **NEVER animate linearly without 4-phase cartoon motion**:
   - Every major action MUST follow the 4-phase arc: **Anticipation** (squash/wind-up) -> **Overshoot / Action** (stretch + optional smear <= 0.75 studs) -> **Hitstop** (2-4f hold + FOV punch/shake + impact VFX) -> **Follow-through & Overlap** (2-frame secondary lag on `headRot` and off-arm, springy settle).
   - Never use `linear` interpolation for character limbs.

3. **ALWAYS ground poses, obey anatomical limits, and pass automated + visual QA**:
   - Use **R15 Cinematic** (`RobloxR15Character`, `groundR15Pose`, `sampleR15Pose`) as the primary default for cinematic Shorts; retain R6 (`groundR6Pose`, `verify_roblox_rig.mjs`) for classic slapstick/retro.
   - Obey anatomical joint limits: knees NEVER bend forward, elbows NEVER hyperextend backward, and joints stay connected (zero floating gaps).
   - Always run `node remotion-studio/scripts/verify_roblox_r15.mjs` (and `verify_roblox_rig.mjs` for R6) plus `cd remotion-studio && npm run typecheck` after any rig or episode edit.
   - Always inspect at least 4 single-frame stills (`remotion still`) covering hook, anticipation, impact/hitstop, and settle.

4. **NEVER run local full Remotion renders**:
   - Never run `npx remotion render` or `npm run render:local` locally (potato laptop protection).
   - Use `remotion still` for QA PNGs and `.github/workflows/remotion-cloud-render.yml` for full MP4s.

5. **Study `_local_media/`, learn craft, NEVER copy IP**:
   - Download and analyze real YouTube Roblox animations into `_local_media/` (gitignored) to measure timing, hitstops, camera cuts, and optical-flow arcs.
   - Create original R6 characters, palettes, and stories—never copy copyrighted characters, logos, or exact frame-for-frame choreography.

6. **NEVER imagine backgrounds from thin air**:
   - You MUST search real references (via `tube-pulse` / `search_web`), download and inspect them via `read_file`, extract `environment_spec.json` (palette, props, lighting, colliders), and build 3D/2D stages directly from that spec.
