---
name: roblox-anti-fail-qa
description: Mandatory automated 120-frame spatial/IK verification (verify_roblox_rig.mjs), TypeScript typecheck, and 4-frame Remotion still inspection (zero local full render).
---

# Roblox Anti-Fail QA Gate

## 1. Automated Verification (Mandatory)
Run after any change to `remotion-studio/src/lib/roblox/` or Roblox episodes:
```powershell
cd remotion-studio; npm run typecheck
node remotion-studio/scripts/verify_roblox_r15.mjs
node remotion-studio/scripts/verify_roblox_rig.mjs
```
- `verify_roblox_r15.mjs` checks all 120 R15 frames for: zero `NaN`, zero backwards knee/elbow hyperextension, **zero phasing** (0 body-part interpenetrations, 0 stage/floor penetrations), **real clash contact** (`f48..50` strike-to-guard `<= 0.45` studs), **zero dead windows** (`< 18` consecutive frames with total 3D joint travel `< 0.15` studs), `minFootY` within `±0.08` studs of `groundY` when grounded, separation `>= 2.2` studs, `|deltaDeg| <= 125°/f`, and facing each other.
- `verify_roblox_rig.mjs` checks all 120 R6 frames for: zero `NaN`, smear `<= 0.75` studs, `|deltaDeg| <= 125°/f`, `minFootY` within `±0.08`, separation `>= 2.0` studs, and facing each other.

## 2. Visual 4-Frame + Dense 12-Frame Strip Inspection (Mandatory)
NEVER run `npx remotion render` locally. Render single-frame stills + stitch **two dense 12-frame consecutive motion strips** (`r15_strip_dash.png` f24..f35 and `r15_strip_clash.png` f44..f55, 4×3 grid) alongside `r15_f00.png` and `r15_f48.png`:
```powershell
cd remotion-studio
npx remotion still RobloxR15CinematicDemo out/r15_f00.png --frame=0
npx remotion still RobloxR15CinematicDemo out/r15_f28.png --frame=28
npx remotion still RobloxR15CinematicDemo out/r15_f48.png --frame=48
npx remotion still RobloxR15CinematicDemo out/r15_f85.png --frame=85
```
Inspect all 4 PNGs with `read_file` to verify:
- Shoulder/hip pivots (no detached helicopter limbs)
- Faces on `+Z` front
- Feet flush on ground
- Expressive squash/smear and clear YouTube Shorts safe-zone sightlines
