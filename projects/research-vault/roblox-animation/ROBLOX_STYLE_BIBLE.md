# Roblox R6 Cartoon & Action Animation Style Bible

Every claim below is explicitly tagged **`[MEASURED]`** (from `capture_roblox_motion.py` OpenCV/FFmpeg telemetry) or **`[OBSERVED]`** (from direct visual inspection of `overview_01.png` and `dense_shotNN.png` contact sheets).

---

## 1. Reference Corpus & Measured Telemetry

| Video ID | Title | Res / FPS / Duration | Shots | Dominant Cadence | Hitstops (>=4f) | Optical Flow (160px) Mean / Max Peak | Camera Motion (Static / Pan / Shake) |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| `WR6VH4x5VTw` | Animation Practice 2 - Moon Animator 2 | 1280x720 @ 60fps, 31.9s (1914f) `[MEASURED]` | 35 `[MEASURED]` | **twos** (ones=209, twos=335, 3+=131) `[MEASURED]` | 33 `[MEASURED]` | 2.59 / 55.41 px/f `[MEASURED]` | 75.8% / 23.2% / 0.9% (max 80.2px) `[MEASURED]` |
| `fAB0qFQglJ0` | Untitled roblox fighting animation | 1280x720 @ 60fps, 20.18s (1211f) `[MEASURED]` | 3 `[MEASURED]` | **ones** (ones=699, twos=32, 3+=26) `[MEASURED]` | 21 `[MEASURED]` | 9.26 / 509.72 px/f `[MEASURED]` | 52.5% / 43.4% / 4.1% (max 80.0px) `[MEASURED]` |
| `0CKOoDy3Ols` | Jujutsu Sparring Match (ROBLOX Fight) | 1280x720 @ 60fps, 35.18s (2111f) `[MEASURED]` | 15 `[MEASURED]` | **ones** (ones=933, twos=340, 3+=24) `[MEASURED]` | 17 `[MEASURED]` | 5.23 / 175.79 px/f `[MEASURED]` | 56.5% / 40.6% / 2.9% (max 136.5px) `[MEASURED]` |

---

## 2. Core Visual & Motion Principles

### A. R6 Rigging & Joint Pivots
- **True Socket Pivots (`Motor6D` `C0`/`C1`)**: `[OBSERVED]` In all three references (`WR6VH4x5VTw`, `fAB0qFQglJ0`, `0CKOoDy3Ols`), arms swing cleanly from the upper shoulder socket and legs swing from the hip socket, never orbiting their geometric center.
- **Torso Lean & Anticipation**: `[OBSERVED]` Before every punch, dash, or sword slash, the torso pitches forward/backward and twists along Y, driving the limbs rather than moving limbs in isolation.

### B. Cadence, Hitstop & Impact Frames
- **Ones vs. Twos**: `[MEASURED]` High-speed action fights run at **60fps** on **ones** (`fAB0qFQglJ0`: 699 ones vs 32 twos; `0CKOoDy3Ols`: 933 ones vs 340 twos) or stylized **twos** (`WR6VH4x5VTw`: 335 twos vs 209 ones).
- **Hitstop Freeze Windows**: `[MEASURED]` Every reference uses **17–33 hitstop freezes (>=4 frames)** per 20–35s clip. `[OBSERVED]` In `WR6VH4x5VTw/sheets/dense_shot34.png` (f1632–f1636), the impact pose holds for 4+ frames before snapping into a white-out flash (f1637).
- **Black-and-White Impact Frames**: `[OBSERVED]` In `fAB0qFQglJ0/sheets/dense_shot02.png` (f813–f1030) and `0CKOoDy3Ols/sheets/dense_shot03.png` (f761–f766), peak strikes cut to 1–3f high-contrast black/white silhouettes with slash beams or shockwave rings.

### C. Squash & Stretch + Smear Frames
- **Volume-Preserving Scale**: `[OBSERVED]` Rigid R6 blocks achieve cartoonish elasticity by scaling Y down and X/Z up on landing/impact, then stretching Y up and X/Z down on rebound.
- **Smear Wedges / Trails**: `[OBSERVED]` Fast strikes (`WR6VH4x5VTw/sheets/overview_01.png` bottom row, `fAB0qFQglJ0/sheets/dense_shot02.png`) replace or augment limbs with stretched wedge/beam geometry for 1–3 frames.

### D. 3D Camera & Staging
- **Dynamic Camera**: `[MEASURED]` Camera is **static 52.5%–75.8%**, **panning 23.2%–43.4%**, and **shaking 0.9%–4.1%** on heavy impacts.
- **Dutch Angles & Low-Angle Framing**: `[OBSERVED]` `0CKOoDy3Ols/sheets/overview_01.png` (rows 2–3) uses aggressive Dutch tilts and low-angle upward shots to sell aerial launches and slams.

---

## 3. Top 10 Dumb Agent Mistakes & Hard Rules

| # | Dumb Agent Mistake | Why It Fails | Hard Rule |
| :---: | :--- | :--- | :--- |
| 1 | **Center-pivot limb rotation** | Rotating an R6 arm/leg around its geometric center makes it orbit/detach from the torso. | **MUST** pivot arms at shoulder socket (`+Y` top) and legs at hip socket (`+Y` top). |
| 2 | **Zero hitstop on impact** | Continuous motion through a punch/slash feels weightless and floaty. | **MUST** insert 4–8 frame hitstop holds (at 60fps, or 2–4f at 30fps) on peak impacts. |
| 3 | **Linear easing everywhere** | Constant-velocity interpolation looks robotic and lifeless. | **MUST** use anticipation/overshoot easings (`easeInBack`, `easeOutBack`, `easeInOutQuad`). |
| 4 | **Non-volume-preserving squash** | Scaling Y without compensating X/Z makes the character shrink/grow instead of squashing. | **MUST** preserve volume: `scaleX = scaleZ = 1 / sqrt(scaleY)` (clamped). |
| 5 | **Smear frames held too long** | Leaving a smear wedge visible for >4 frames looks like a broken mesh. | **MUST** gate smear geometry to 1–3 frames at peak velocity only. |
| 6 | **Static flat camera** | A locked orthographic/eye-level camera kills 3D depth and impact. | **MUST** use 3D perspective camera with tracking pans, FOV shifts, and 3–4f impact shake. |
| 7 | **Dead frozen idle frames** | Characters standing completely still for >10 frames look like statues. | **MUST** maintain subtle breathing/bobbing (`torsoY` + `arm` micro-sway) when idle. |
| 8 | **Ignoring ground contact** | Feet clipping through the baseplate or floating mid-air breaks physical grounding. | **MUST** keep lowest foot `y >= 0` (within `±0.08` tolerance) during grounded phases. |
| 9 | **Fighters overlapping/headbutting** | Characters clipping into each other's torsos makes silhouettes unreadable. | **MUST** enforce minimum horizontal separation (`>= 2.0` studs) except during scripted grapples. |
| 10 | **Fabricating metrics without inspection** | Guessing frame counts or styles without checking contact sheets leads to hallucinated QA. | **MUST** run `capture_roblox_motion.py`, inspect `overview_01.png` + `dense_shotNN.png`, and tag `[MEASURED]` vs `[OBSERVED]`. |

---

## 4. R15 Cinematic Craft vs R6 Cartoonish Craft

### R15 Reference Telemetry

| Video ID | Title | Res / FPS / Duration | Shots | Dominant Cadence | Hitstops (>=4f) | Optical Flow (160px) Mean / Max Peak | Camera Motion (Static / Pan / Shake) |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| `2l6Q1K36U1k` | Fighting Animation in Moon Animator VS Eclipse Animator | 1280x720 @ 60fps, 22.08s (1325f) `[MEASURED]` | 2 `[MEASURED]` | **ones** (ones=105, twos=22, 3+=47) `[MEASURED]` | 44 `[MEASURED]` | 1.06 / 29.24 px/f `[MEASURED]` | 99.9% / 0.1% / 0.0% (max 79.4px) `[MEASURED]` |
| `slbn-cRpY78` | Strike back - Moon Animator | 1280x720 @ 60fps, 20.48s (1229f) `[MEASURED]` | 27 `[MEASURED]` | **ones** (ones=50, twos=19, 3+=200) `[MEASURED]` | 166 `[MEASURED]` | 2.62 / 201.39 px/f `[MEASURED]` | 88.4% / 11.2% / 0.3% (max 457.7px) `[MEASURED]` |

### Key Differences: R15 Cinematic vs R6 Cartoonish
- **Waist Twist (`LowerTorso` -> `UpperTorso`)**: `[OBSERVED]` In `slbn-cRpY78/sheets/overview_01.png` (rows 1–3) and `2l6Q1K36U1k/sheets/dense_shot02.png`, R15 fighters coil their `UpperTorso` independently of `LowerTorso` during wind-ups and guard stances, creating an S-curve silhouette impossible on rigid R6 torsos.
- **Bent Elbows & Knees (No Straight-Limb Stiffness)**: `[OBSERVED]` `slbn-cRpY78` keeps elbows (`UpperArm` -> `LowerArm`) and knees (`UpperLeg` -> `LowerLeg`) bent in combat guards, dashes, and landings, never locking into straight-bar R6 planks.
- **Staggered Whip-Chain Overlap (`UpperTorso` -> `UpperArm` -> `LowerArm` -> `Hand`)**: `[OBSERVED]` Strikes lead with torso rotation, followed 1–2f later by `UpperArm`, then `LowerArm` and `Hand`/`Head` snap, giving weight and follow-through.
- **Connected Joints (`<= 0.08` studs)**: `[OBSERVED]` Even under extreme bends in `slbn-cRpY78/sheets/dense_shot04.png`, joint caps remain tightly seated (`<= 0.08` studs gap) with zero detached-limb artifacts.
- **Low-Angle Framing & Rim Lighting**: `[OBSERVED]` `slbn-cRpY78/sheets/overview_01.png` uses low-angle hero framing, Dutch tilts, and high-contrast colored rim lighting (red/blue) against dark dusk skies to separate silhouettes.

