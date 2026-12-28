---
name: transitions-and-slideshow-fx
description: "Complete verified catalog of transitions and slideshow effects for Remotion (@remotion/transitions, zero-dependency CSS/SVG including dot fade in/out halftone), FFmpeg 9.0.2 (all 58 xfade transitions + custom expr), and Blender 5.1 VSE."
---

# Transitions & Slideshow FX Encyclopedia

All API, package, and filter names below were verified against official docs (`remotion.dev/docs/transitions`, `ffmpeg 9.0.2 -h filter=xfade`, and local Blender 5.1.1).

---

## 1. Remotion Official `@remotion/transitions` (All 21 Built-In Presentations)

> Note: Check `remotion-studio/package.json` before importing. Currently `@remotion/transitions` is NOT installed — add it matching the exact Remotion version (`4.0.551`) if you want built-in `<TransitionSeries>`.

Core primitives:
- `<TransitionSeries>`
- `<TransitionSeries.Sequence>`
- `<TransitionSeries.Transition presentation={...} timing={...} />`
- `<TransitionSeries.Overlay>` (plays over a cut without shortening timeline)
- `linearTiming({ durationInFrames, easing })`
- `springTiming({ config, durationInFrames, durationRestThreshold })`

### Core CSS / SVG Presentations (8)
| Name | Import / Notes | Effect |
| --- | --- | --- |
| `fade()` | `@remotion/transitions/fade` | Crossfade opacity |
| `slide({ direction })` | `@remotion/transitions/slide` (4 directions) | Slide in and push out previous scene |
| `wipe({ direction })` | `@remotion/transitions/wipe` (8 directions incl. diagonals) | Slide over previous scene |
| `flip({ direction, perspective })` | `@remotion/transitions/flip` | 3D card rotate of previous scene |
| `clockWipe({ width, height })` | `@remotion/transitions/clock-wipe` | Circular clockwise sweep reveal |
| `iris({ width, height })` | `@remotion/transitions/iris` | Expanding/contracting circular mask from center |
| `cube({ direction, perspective })` | `@remotion/transitions/cube` | 3D perspective cube rotation |
| `none()` | `@remotion/transitions/none` | Hard cut (no visual effect) |

### Shader / HTML-in-Canvas Presentations (13)
`blurSlide()` · `bookFlip()` · `crosswarp()` · `crossZoom()` · `dissolve()` · `dreamyZoom()` · `filmBurn()` · `linearBlur()` · `pushCut()` · `ripple()` · `swap()` · `zoomBlur()` · `zoomInOut()`

### Custom Presentation Factory
Return `TransitionPresentation<Props>` (`{ component, props }`) typed with `TransitionPresentationComponentProps<Props>`:
- `children`, `presentationDirection` (`"entering"` | `"exiting"`), `presentationProgress` (`0..1`), `presentationDurationInFrames`, `passedProps`.

---

## 2. Zero-Dependency CSS / SVG Transitions (Work Immediately in Remotion 4.0.551)

Use `useCurrentFrame()`, `interpolate()`, `spring()`, and `Easing` — zero extra installs needed:

1. **Fade In / Fade Out / Crossfade / Dip to Black / Dip to White**:
   - Animate `opacity` from `0 -> 1` (in) or `1 -> 0` (out) with smooth easing (`Easing.inOut(Easing.cubic)`).
   - Dip to Black/White: fade outgoing scene to `#000`/`#fff` background, hold 2–4f, fade incoming scene in.
2. **Slide In / Slide Out / Slide Up / Slide Down / Left / Right / Push / Cover / Reveal**:
   - `transform: translate3d(x, y, 0)` with `spring()` or `Easing.out(Easing.cubic)`.
   - **Push**: both outgoing and incoming move together.
   - **Cover**: incoming slides over stationary outgoing.
   - **Reveal**: outgoing slides away exposing stationary incoming.
3. **Dot Fade In / Dot Fade Out (Halftone Dot Matrix Reveal)**:
   - **Uniform CSS Mask (fastest)**:
     ```tsx
     const r = interpolate(progress, [0, 1], [0, 75]); // 75 -> 0 for dot fade out
     const style: React.CSSProperties = {
       WebkitMaskImage: `radial-gradient(circle, #000 ${r}%, transparent ${r + 2}%)`,
       maskImage: `radial-gradient(circle, #000 ${r}%, transparent ${r + 2}%)`,
       WebkitMaskSize: '24px 24px',
       maskSize: '24px 24px',
       WebkitMaskRepeat: 'repeat',
       maskRepeat: 'repeat',
     };
     ```
   - **Directional / Radial Wave SVG `<mask>`**: Render a grid of `<circle cx cy r>` where each dot radius uses `interpolate(frame - delay(x, y), [0, 12], [0, cellDiag], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`.
   - **Package / FFmpeg alternatives**: `@remotion/effects` `halftone()`, or FFmpeg `xfade=transition=custom:expr=...`.
4. **Wipes, Blinds & Shape Masks**:
   - Linear / Diagonal Wipe: `clip-path: polygon(...)`
   - Radial Iris: `clip-path: circle(${r}% at 50% 50%)`
   - Barn-Door Split: `clip-path: inset(0 ${p}% 0 ${p}%)` (horizontal) or `inset(${p}% 0)` (vertical)
   - Venetian Blinds: `mask-image: repeating-linear-gradient(90deg, #000 0% ${p}%, transparent ${p}% 100%)` with `mask-size: 80px 100%`
   - 3D Card Flip: `perspective: 1200px`, `transformStyle: 'preserve-3d'`, `backfaceVisibility: 'hidden'`, `rotateY(0 -> 180deg)`
   - Zoom-Whip Blur: scale `1 -> 1.18` + `filter: blur(${b}px)` + `opacity`

---

## 3. Complete FFmpeg 9.0.2 `xfade` Catalog (All 58 Built-In + `custom`)

Verified directly via `ffmpeg -hide_banner -h filter=xfade`:

- **Fades & Dips (7)**: `fade`, `fadeblack`, `fadewhite`, `fadegrays`, `fadefast`, `fadeslow`, `distance`
- **Linear & Diagonal Wipes (12)**: `wipeleft`, `wiperight`, `wipeup`, `wipedown`, `wipetl`, `wipetr`, `wipebl`, `wipebr`, `diagtl`, `diagtr`, `diagbl`, `diagbr`
- **Smooth Wipes (4)**: `smoothleft`, `smoothright`, `smoothup`, `smoothdown`
- **Slides / Covers / Reveals (12)**: `slideleft`, `slideright`, `slideup`, `slidedown`, `coverleft`, `coverright`, `coverup`, `coverdown`, `revealleft`, `revealright`, `revealup`, `revealdown`
- **Iris / Aperture / Split Open-Close (8)**: `circlecrop`, `rectcrop`, `circleopen`, `circleclose`, `horzopen`, `horzclose`, `vertopen`, `vertclose`
- **Slices & Wind Blinds (8)**: `hlslice`, `hrslice`, `vuslice`, `vdslice`, `hlwind`, `hrwind`, `vuwind`, `vdwind`
- **Distort / Special (7)**: `dissolve`, `pixelize`, `radial`, `hblur`, `squeezeh`, `squeezev`, `zoomin`
- **Custom Expression (1)**: `custom` (with `expr=...` for procedural dot-matrix/halftone wipes)

Example:
```bash
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
  "[0:v][1:v]xfade=transition=smoothleft:duration=0.5:offset=4.5[v];[0:a][1:a]acrossfade=d=0.5:c1=qsin:c2=qsin[a]" \
  -map "[v]" -map "[a]" out.mp4
```

Verified `acrossfade` curves: `nofade`, `tri`, `qsin`, `esin`, `hsin`, `log`, `ipar`, `qua`, `cub`, `squ`, `cbr`, `par`, `exp`, `iqsin`, `ihsin`, `dese`, `desi`, `losi`, `sinc`, `isinc`, `quat`, `quatr`, `qsin2`, `hsin2`.

---

## 4. Blender 5.1 VSE Transitions

Use `scene.sequence_editor.strips` (NOT `.sequences` — removed in Blender 5.0!):
- `strips.new_effect(name, type, channel, frame_start, length=..., input1=..., input2=...)`
- Supported effects/transitions: `CROSS`, `GAMMA_CROSS`, `WIPE` (`Single`/`Double`/`Iris`/`Clock`), `ALPHA_OVER`, `ALPHA_UNDER`, `ADD`, `SUBTRACT`, `MULTIPLY`, `GLOW`, `COLOR`, `SPEED`, `MULTICAM`, `ADJUSTMENT`, `GAUSSIAN_BLUR`, `TEXT`, `COLORMIX`.
- **CRITICAL**: Do NOT call `strip.modifiers.new()` in headless Blender 5.1.1 (`EXCEPTION_ACCESS_VIOLATION`). Apply color/glow in scene-level `compositing_node_group` instead.

---

## 5. Slideshow & Editorial Choreography

| Pattern | When to Use | Implementation |
| --- | --- | --- |
| **Ken Burns** | Still reference plates / diagrams | Slow `scale(1.0 -> 1.08)` + `translate` (Remotion) or `zoompan` (FFmpeg) |
| **Parallax Multi-Layer Push** | Depth cards & technical diagrams | Foreground/mid/back layers moving at staggered speeds |
| **Match Cut** | Same silhouette across chapters | Align screen position & scale of ship/part at cut boundary |
| **J-Cut / L-Cut** | Smooth storytelling flow | Offset `<Audio>` `startFrom` 0.3–1.0s ahead (J) or past (L) visual cut |
| **Split-Screen / Quad-Split** | Before/after or 4-way comparison | Flexbox/Grid `<AbsoluteFill>` (Remotion) or `hstack`/`vstack`/`xstack` (FFmpeg) |
| **Picture-in-Picture (PiP)** | Mascot host or detail zoom-in | Scaled corner `<Sequence>` with `borderRadius` + soft `boxShadow` |
| **Card Stack / 3D Carousel** | Feature / step recaps | Layered `translateZ`/`rotateY` cards entering with staggered `spring()` |
| **Before/After Slider** | Wireframe vs shaded beauty | Shared single camera + animated vertical `clip-path` divider |

### Local Recipe Catalog Commands
```powershell
node remotion-studio/build-lab/catalog.cjs shot transition
node remotion-studio/build-lab/catalog.cjs pixel transitions
node remotion-studio/build-lab/catalog.cjs style blueprint
```
