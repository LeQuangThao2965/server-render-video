---
name: cinematic-lighting-2d
description: 5-layer 2D anime lighting & color control (CinematicLighting2D), directional rimLight, Shadow Witness + Clock-Halo rig, RealityFractureOverlay (Act 1 fracture & 4-to-1 Rewind-Loop Merge), and YouTube-safe stylized horror.
---

# 2D Cinematic Lighting & Rewind-Loop VFX (`cinematic-lighting-2d`)

## 1. 5-Layer Lighting & Color Control (`CinematicLighting2D.tsx`)
Always use `CinematicLightingBackdrop` + `CinematicAtmosphereOverlay` with a unique `idPrefix` per panel (`p1`, `p2`, `p3`, `p4`, `act1`) so SVG `<defs>` IDs never collide:
- **`cold-rain`**: Steel-blue rainy alley, cyan rim light, wet asphalt specular pool.
- **`eclipse-crimson`**: Pitch-black eclipse orb, harsh crimson backlight, drifting ash.
- **`interrogation-spotlight`**: Cold dark precinct blue pierced by blinding white overhead spotlight cone.
- **`horror-teal`**: Flickering dead-streetlight teal (`flicker={true}`) + creeping ground fog.
- **`ascension-gold`**: Violet-to-gold sunrise god-rays + rising gold motes.

## 2. Eerie Rig & Rim-Light Extensions (`SakugaStickman2D.tsx`)
- `rimLight={{ color, side }}`: Razor-sharp directional rim edge on the lit side.
- `groundShadow={{ y, radiusX }}`: Grounded elliptical contact shadow.
- `shadowWitness={{ intensity, color, eyeColor, clockHalo, haloScale, armsReach }}`: Looming detached devil-shadow + elongated clawed arms + cracked occult clock-halo.
- `ribbonTrail`: Trailing crimson ribbon on wrist.

## 3. Act 1 Full-Screen -> 4-Way Fracture -> 4-to-1 Rewind-Loop Merge
Pass `act1FullScreen`, `splitStartFrame`, `splitDuration`, `mergeStartFrame`, `mergeDuration`, and `totalDurationSeconds` to `QuadGauntletStage`.
- Use `evalAct1Scene(frame, totalFrames)` so `frame === 0` and `frame === totalFrames - 1` produce **exact pixel-identical** pose, mood, and `rainDirection` for an infinite Shorts loop.
- **YouTube Monetization Safe**: Keep horror 100% stylized (silhouettes, shadows, light cones, mirror reflections, reality cracks) — zero realistic blood/gore.
