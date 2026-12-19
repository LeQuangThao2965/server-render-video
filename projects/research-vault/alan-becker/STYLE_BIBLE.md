# Alan Becker Reverse-Engineering Style Bible (Measured + Observed)

> **Copyright Rule**: All downloaded media is for local study only (`_local_media/`). Never copy Alan Becker's characters or IP. Learn the **techniques, proportions, timing, camera language, and layering**.

## 1. Per-Video Findings Table

| Video | ID | Shots | Avg / Median Shot | Dup/Hold Ratio | Dominant Hold Runs | Observed Style & Focus |
| :--- | :--- | ---: | :--- | ---: | :--- | :--- |
| **Ricochet** (40s) | `iBzLtNUspY0` | 5 | 7.89s / 4.46s | 0.763 | `1`: 132, `2`: 41, `6+`: 30 | **Measured** long static/pan shots with held poses (`0.763` dup ratio) & crisp 1s bursts on arrow impacts. **Observed** flat-colored stickmen (hollow-head vs solid-head), round caps, clean 2D side-view Minecraft terrain. |
| **Animation vs. Sonic** (3m sample) | `Kyhr9mNSQUk` | 40 | 6.00s / 3.02s | 0.185 | `1`: 4259, `2`: 387 | **Measured** fast-cut, high-motion (`0.185` dup ratio, mostly animating on 1s/2s) with rotating/scrolling backgrounds. **Observed** hollow-head orange stickman interacting with Sonic Special Stage rotating geometry & rings. |
| **The Dark Age (AvA 14)** (3m sample) | `QCZjNqtnGmM` | 32 | 5.63s / 4.09s | 0.591 | `1`: 1373, `2`: 240, `6+`: 79 | **Measured** cinematic 4–5.6s shots mixing held dramatic poses (`0.591` dup ratio) with fast action. **Observed** multi-layer parallax (sky, distant hills, mid silhouettes, foreground fire/smoke), strong color grading (orange/red/green). |

---

## 2. Becker-Like Production Rules (Concrete Numbers)

1. **Character Proportions & Line Weight (Observed)**:
   - **Head-to-body ratio**: ~`1 : 5.5` to `1 : 6.5` (head radius ~`7–8%` of total character height).
   - **Line thickness**: `3.5%–4.5%` of character height (e.g., for a `320px` tall fighter on `1080×1920`, `lineWidth = 12–14px`).
   - **Joints & Caps**: Always `strokeLinecap="round"` and `strokeLinejoin="round"`. Two-segment arms (`upperArm + forearm`) and two-segment legs (`thigh + shin`) with clean knee/elbow bends.
   - **Identity**: Flat, high-saturation solid color per fighter (no muddy gradients on the body), zero facial clutter (pure silhouette + posture).

2. **Animation Timing (Measured + Observed)**:
   - **Animating on Twos (`onTwos`)**: Use `2`-frame steps for normal movement/idle (measured `2`-frame hold runs are the #1 multi-frame bucket across all 3 videos: `41`, `387`, `240`).
   - **Animating on Ones**: Switch to `1`-frame steps during fast dashes, impacts, and camera rotations.
   - **4-Phase Strike**: Anticipation coil (`4–6f`) → Fast strike (`2–4f`, optional smear) → Impact/Hitstop hold (`2–3f`) → Recoil/Recovery (`6–10f`).

3. **Camera Language (Measured + Observed)**:
   - **Shot Length**: Median `3.0s–4.5s` (`90–135f @ 30fps`) for action; hold longer (`6–8s`) only when characters are clearly staging a gag or spatial puzzle.
   - **Sightline Rule**: **Zero** foreground pillars, heavy smoke, or giant flares blocking the fighters' silhouettes.
   - **Camera Shake**: Deterministic, short-decay impact shake (`8–18px` amplitude at `1080p`, decaying over `6–10f`).

4. **Backgrounds & Assets (Observed)**:
   - **Flat-Color Parallax Layers**: 3–4 clean depth layers (1: sky/mood gradient, 2: far silhouettes, 3: mid props/architecture, 4: solid ground plane).
   - **VFX**: Crisp geometric/flat-shaded sparks, speed lines, and impact flashes—never noisy photoreal textures.
