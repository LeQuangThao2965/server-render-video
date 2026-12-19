---
title: Roblox Animation Studio v1.2.0: 3D Physics, Living Motion & Reference Environments
category: experiences
source_type: local_production_run
source_ref: swarm-v12-physics-motion-ref-env
confidence: verified_data
observed_at: 2026-12-16T17:50:40Z
tags: []
---

# Roblox Animation Studio v1.2.0: 3D Physics, Living Motion & Reference Environments

Upgraded roblox-animation-studio to v1.2.0 with: (1) Mandatory reference-first environment design (environment_spec.json -> RobloxRefArena3D.tsx) across all AGENTS.md files; (2) 3D 15x15 collision/anti-phase engine (r15Collision.ts, clashDist=0.381<=0.45) and continuous living motion (addR15LivingMotion, 0 dead windows >=18f); (3) Blender 5.1 Rigid Body World + BVHTree collision audit. Verified 120/120f PASS.
