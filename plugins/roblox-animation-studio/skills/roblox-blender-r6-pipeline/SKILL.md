---
name: roblox-blender-r6-pipeline
description: Headless Blender 5.1 R6 armature rig builder and EEVEE still renderer (blender_r6_rig.py) with JSON pose-sequence templates.
---

# Roblox Blender 5.1 R6 Pipeline

## Included Templates (`plugins/roblox-animation-studio/templates/`)
- `cartoon_run_cycle.json`
- `cartoon_punch_4phase.json`
- `slapstick_recoil.json`

## Headless Blender 5.1 CLI (`blender_r6_rig.py`)
```powershell
"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" --background --python plugins/roblox-animation-studio/scripts/blender_r6_rig.py -- `
  --preset plugins/roblox-animation-studio/templates/cartoon_punch_4phase.json `
  --out-still projects/research-vault/roblox-animation/qa/blender_r6_preview.png `
  --frame 12
```
- Optional: `--motion-track <motion_track.json>` from `capture_roblox_motion.py`.
- Procedurally builds an R6 blocky character with true `shoulder`/`hip`/`neck` armature pivots (NEVER part centers), bevel modifier, Principled BSDF colors, `+Z` front face markers, baseplate floor, 3-point lighting, and framed camera.
- Applies `BEZIER` overshoot and `CONSTANT` hitstop keyframes with volume-preserving squash-stretch.
- Renders single-frame preview stills using Blender 5.1 EEVEE (`BLENDER_EEVEE`; falls back to `BLENDER_EEVEE_NEXT` only on 4.x).
