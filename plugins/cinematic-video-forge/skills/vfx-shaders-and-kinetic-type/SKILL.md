---
name: vfx-shaders-and-kinetic-type
description: "Verified encyclopedia of VFX, shaders, post-processing passes, 18 camera moves, and 18 kinetic typography/HUD effects across @remotion/effects, SVG/CSS, Three.js/R3F, and FFmpeg 9.0.2."
---

# VFX, Shaders, Camera Language & Kinetic Typography

---

## 1. Official `@remotion/effects` Catalog (WebGL2/WebGPU)

> **Migration warning**: `@remotion/light-leaks` (`<LightLeak>`) is **DEPRECATED** (removed in Remotion 5.0). Use `lightLeak({ seed, hueShift, progress })` from `@remotion/effects/light-leak` instead.

- **Reveal**: `evolve()`, `tear()`, `filmBurn()`, `radialWipe()`, `irisWipe()`, `venetianBlinds()`, `lightLeak()`
- **Stylize & Texture**: `halftone({ shape: 'circle'|'square'|'line', dotSize, dotSpacing, rotation, colorMode, dotColor })`, `noise()`, `whiteNoise()`, `pixelate({ blockSize })`, `scanlines()`, `vignette({ amount, radius, feather, roundness, color, center })`
- **Blur & Shadow**: `blur()`, `lensBlur()`, `linearProgressiveBlur()`, `radialProgressiveBlur()`, `regionBlur()`, `zoomBlur()`, `dropShadow()`, `longShadows()`, `glow()`, `outline()`, `lightTrail()`
- **Color (19)**: `brightness()`, `contrast()`, `colorCorrection()`, `colorKey()`, `curves()`, `duotone()`, `exposure()`, `grayscale()`, `hue()`, `invert()`, `levels()`, `lut()`, `saturation()`, `shadowsHighlights()`, `tint()`, `whiteBalance()`, `vibrance()`, `linearGradient()`, `thermalVision()`
- **Distort & Transform**: `barrelDistortion()`, `chromaticAberration()`, `mirror()`, `scale()`, `tile()`, `uvTranslate()`, `xyTranslate()`

### Supporting Remotion Packages
- `@remotion/shapes`: `Rect`/`makeRect`, `Circle`/`makeCircle`, `Triangle`/`makeTriangle`, `Star`/`makeStar`, `Polygon`/`makePolygon`, `Pie`/`makePie`, `Ellipse`/`makeEllipse`, `Heart`/`makeHeart`
- `@remotion/paths`: `evolvePath()`, `interpolatePath()`, `interpolatePaths()`, `getLength()`, `getPointAtLength()`, `cutPath()`, `reversePath()`
- `@remotion/noise`: `noise2D()`, `noise3D()`, `noise4D()` (seeded deterministic Simplex noise `[-1, 1]`)
- `@remotion/animation-utils`: `makeTransform()`, `interpolateStyles()`, `translate()`, `rotate()`, `scale()`, `skew()`
- `@remotion/layout-utils` (browser): `fitText()`, `measureText()`
- `@remotion/captions`: `createTikTokStyleCaptions()`
- Asset renderers: `@remotion/lottie`, `@remotion/rive`, `@remotion/skia`, `@remotion/gif`, `@remotion/google-fonts`
- Legacy note: `@remotion/motion-blur` (`<CameraMotionBlur>`, `<Trail>`) is superseded by HTML-in-canvas motion blur in newer Remotion releases.

---

## 2. Zero-Dependency SVG Filter & CSS VFX Recipes

Work immediately inside Remotion 4.0.551 without installing packages:
- **Heat Haze / Liquid Warp / Glitch Bands**: `<feTurbulence>` + `<feDisplacementMap>` driven by animated `seed`/`baseFrequency`.
- **RGB Chromatic Split**: `<feColorMatrix>` channel isolation + `<feOffset>` + `<feBlend mode="screen">`.
- **Gooey / Metaball**: `<feGaussianBlur stdDeviation="8">` + alpha threshold `<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />`.
- **Dynamic Outline / Stroke Growth**: `<feMorphology operator="dilate|erode" />`.
- **Frosted Glass HUD**: `backdrop-filter: blur(12px)` + subtle `1px solid rgba(255,255,255,0.14)`.
- **Blend Modes**: `mix-blend-mode`: `screen`, `color-dodge`, `overlay`, `multiply`, `difference`.

---

## 3. Three.js (`three@0.169.0`) & `@react-three/postprocessing`

### Installed `three/examples/jsm/postprocessing/` Passes (29)
`EffectComposer`, `RenderPass`, `OutputPass`, `ShaderPass`, `MaskPass`, `UnrealBloomPass`, `BloomPass`, `SSAOPass`, `GTAOPass`, `SAOPass`, `SSRPass`, `BokehPass`, `OutlinePass`, `AfterimagePass`, `FilmPass`, `GlitchPass`, `HalftonePass`, `DotScreenPass`, `LUTPass`, `RenderPixelatedPass`, `RenderTransitionPass`, `SMAAPass`, `SSAARenderPass`, `TAARenderPass`, `ClearPass`, `CubeTexturePass`, `SavePass`, `TexturePass`, `Pass`.

### Key Installed `three/examples/jsm/shaders/`
`RGBShiftShader`, `VignetteShader`, `GodRaysShader`, `HorizontalTiltShiftShader`, `VerticalTiltShiftShader`, `SobelOperatorShader`, `FreiChenShader`, `DigitalGlitch`, `DotScreenShader`, `HalftoneShader`, `FilmShader`, `AfterimageShader`, `VelocityShader`, `VolumeShader`, `BleachBypassShader`, `TechnicolorShader`, `ACESFilmicToneMappingShader`, `FXAAShader`, `SMAAShader`, `SSAOShader`, `GTAOShader`, `SSRShader`, `BokehShader`, `BokehShader2`, `SubsurfaceScatteringShader`, `ToonShader`.

### `@react-three/postprocessing` Components (when installed)
`Bloom`, `SelectiveBloom`, `SSAO`, `N8AO`, `DepthOfField`, `TiltShift`, `TiltShift2`, `Autofocus`, `ChromaticAberration`, `LensDistortion`, `LensFlare`, `GodRays`, `ShockWave`, `Vignette`, `Noise`, `Glitch`, `Scanline`, `DotScreen`, `Halftone`, `Pixelation`, `ASCII`, `Kuwahara`, `Linocut`, `Outline`, `LUT`, `ToneMapping`, `BrightnessContrast`, `HueSaturation`, `ColorAverage`, `ColorDepth`, `Sepia`, `Sharpness`, `Grid`, `Depth`, `Ramp`, `Texture`, `Water`, `SMAA`, `FXAA`.

---

## 4. FFmpeg 9.0.2 Verified Visual Filters

- **Camera / Motion / Time**: `zoompan`, `scroll`, `rotate`, `perspective`, `shear`, `crop`, `scale`, `pad`, `setpts`, `minterpolate`, `reverse`, `tpad`, `fps`, `deshake`, `vidstabtransform`, `v360`
- **Glitch / Optical / Distortion**: `rgbashift`, `chromashift`, `lenscorrection`, `lensfun`, `displace`, `pixelize`, `geq`, `vignette`, `noise`, `amplify`
- **Blur / Trails / Denoise**: `gblur`, `boxblur`, `avgblur`, `dblur`, `bilateral`, `smartblur`, `sab`, `yaepblur`, `unsharp`, `cas`, `tmix`, `tblend`, `lagfun`, `atadenoise`, `hqdn3d`, `nlmeans`, `deflicker`, `gradfun`
- **Color Grading / Stylize**: `eq`, `curves`, `colorbalance`, `colorlevels`, `colorcorrect`, `colorchannelmixer`, `hue`, `vibrance`, `exposure`, `lut3d`, `lutrgb`, `monochrome`, `chromahold`, `pseudocolor`, `negate`, `edgedetect`, `sobel`, `convolution`, `erosion`, `dilation`
- **Compositing / Masking / Titles**: `fade`, `overlay`, `blend`, `alphamerge`, `maskedmerge`, `chromakey`, `colorkey`, `lumakey`, `hstack`, `vstack`, `xstack`, `drawtext`, `drawbox`, `drawgrid`, `subtitles`, `ass`, `frei0r`

---

## 5. Camera Language (18 Named Moves)

1. **Orbit / Turntable** (hero inspection)
2. **Dolly In / Push In** (build tension / focus on detail)
3. **Dolly Out / Pull Back** (reveal scale & context)
4. **Truck Left / Right** (parallel slide past assembly)
5. **Pedestal Up / Down** (vertical elevation reveal)
6. **Crane / Jib Rise** (opening reveal from ground to silhouette)
7. **Dutch Tilt / Roll** (speed, impact, tension)
8. **Rack Focus** (shift DoF from foreground part to core)
9. **Crash Zoom Punch** (instant emphasis on lock/impact)
10. **Whip Pan / Blur Slide** (energetic chapter bridge)
11. **Dolly Zoom / Vertigo** (change FOV inversely to distance)
12. **Micro-Handheld Drift** (subtle seeded `noise2D` life)
13. **Lock-Off Inspection** (static frame for complex mechanical proof)
14. **Tracking Follow** (constant-offset stern/3-4 chase)
15. **Macro Graze Tour** (close low-angle skim across surface bevels)
16. **Overhead Top-Down Plan** (blueprint / layout clarity)
17. **Exploded Orbit** (slow orbit while parts separate along axes)
18. **Impact Shake + Lag** (damped 8–12f decay synchronized with SFX peak)

---

## 6. Kinetic Typography & HUD Encyclopedia (18 Named Effects)

1. **Word Pop** (spring scale `0.85 -> 1.0`)
2. **Mask Slide-Up** (`overflow: hidden` + `translateY(100% -> 0)`)
3. **Typewriter** (`text.slice(0, Math.floor(frame / speed))` + blinking cursor)
4. **Highlight Sweep** (behind-text `scaleX(0 -> 1)`, `transformOrigin: left`)
5. **Callout Leader Line** (SVG `<path>` + `evolvePath()` + dot anchor)
6. **Counter Roll / Odometer** (`tabular-nums` interpolated readout)
7. **Glitch Decode** (random glyph scramble resolving left-to-right)
8. **Outline-to-Fill** (CSS `-webkit-text-stroke` filling via clip mask)
9. **Blur Slide** (horizontal motion + decaying `filter: blur()`)
10. **Pill Slot Cycle** (vertical masked carousel swapping tech tags)
11. **Title Demote-to-Label** (center hero title shrinks smoothly to corner pill)
12. **Lower Third** (accent rule + Vietnamese-safe sans-serif label)
13. **Kinetic Captions** (word-level highlight inside safe zone)
14. **Telemetry HUD** (speed/angle/phase numeric readout)
15. **Progress Rail** (2–4px chapter timeline bar at bottom edge)
16. **Before/After Wipe Label** (anchored to moving comparison divider)
17. **Word Relay** (outgoing word exits up as incoming enters from below)
18. **Letterspace Materialize** (`letterSpacing` tightens with `opacity: 0 -> 1`)

Query the pinned local catalogs (99 styles, 124 shots, 266 pixelfx) anytime:
```powershell
node remotion-studio/build-lab/catalog.cjs shot typography
node remotion-studio/build-lab/catalog.cjs shot effects
node remotion-studio/build-lab/catalog.cjs style hologram-hud
```
