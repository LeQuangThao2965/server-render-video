---
name: shorts-cinematic-vfx
description: Cinematic Remotion VFX patterns including dual-clipPath reality splits, swirling wormhole vortexes, SVG feTurbulence spacetime warps, volumetric slash crescents, and puddle ripples. Use when building high-impact action VFX.
---

# Shorts Cinematic VFX

1. **Reality Split (`clipPath` Shearing):** Duplicate or split the stage into two diagonal `clipPath` halves that shear apart along a jagged luminous fissure, revealing a cosmic dimension behind.
2. **Swirling Wormhole Vortex:** Layer a deep event-horizon `radialGradient`, counter-rotating accretion rings, SVG `feTurbulence` + `feDisplacementMap` warp ripples, and dimensional lightning arcs.
3. **Atmospheric Grounding:** Pair impacts with B&W sakuga flash frames, expanding shockwave rings, puddle ripples, and directional spark bursts.
4. **World-Space Fast-Decay Slash Trails (`0.1–0.2s` max):** NEVER attach static slash crescents as children of the sword bone. Always compute world-space swept blade ribbons from `4–6` historical frames (`0.13–0.20s @ 30fps`) gated by real tip velocity so trails stay in world space and vanish cleanly right after the swing.
5. **Exact Blade-Collision Particle Sparks:** Every sword clash MUST emit 50–80 physics-simulated gravity-arcing sparks + blazing cross-flare + floor-bounce ricochets directly from the exact blade intersection coordinates.
6. **3D Camera & Motion Discipline (`@react-three/fiber`):** Always drive the active `@react-three/fiber` camera via `useThree().camera` (never a dead `<perspectiveCamera>` JSX tag), and never use `easeOutExpo` across `>12f` gaps.
