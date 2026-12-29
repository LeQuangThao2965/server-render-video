---
name: roblox-environment-reference-design
description: "Mandatory reference-first 3D environment workflow: search real Roblox arenas, inspect thumbnails via read_file, extract environment_spec.json (palette, props, lighting, colliders), and build RobloxRefArena3D from that spec."
---

# Roblox Environment Reference Design

**NEVER imagine backgrounds from thin air.**

## Mandatory Workflow
1. **Search real references**: Use free `tube-pulse` (`tube_search_shorts` / `tube_video_inspect`) or `search_web` for real Roblox Battlegrounds / Anime Rooftop / Shrine Courtyard / Neon Street arenas.
2. **Download & inspect**: Save 3–4 reference thumbnails (`hqdefault.jpg`) into `projects/research-vault/roblox-animation/environments/refs/` and visually inspect them via `read_file`.
3. **Extract `environment_spec.json` + `ENVIRONMENT_REF.md`**: Record ONLY observed facts:
   - Sky gradient hex colors & moon/rim light colors
   - Ground material/tile/stud details
   - 3–5 concrete architectural props (e.g., rear parapet `z <= -6`, stepped pillars, glowing lanterns/neon signs, corner crates)
   - Explicit 3D `colliders[]` (floor plane `y=0`, rear parapet AABB, side pillar/crate AABBs)
4. **Build from spec**: Wire `environment_spec.json` directly into `RobloxRefArena3D.tsx` (exporting `STAGE_COLLIDERS` 1:1) and `blender_r15_rig.py`.
