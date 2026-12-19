# Vengeance Four Paths — Seamless Rewind-Loop Design Doc (`VengeanceFourPathsEp01`)

- **Format**: Act 1 Full-Screen Cinema (`0s–5.5s`) -> 4-Way Reality Fracture (`5.5s–30s`) -> 4-to-1 Rewind-Loop Merge (`30s–36s`)
- **Resolution & FPS**: `1080×1920` (9:16), `30fps`, `1080 frames` (`36s`)
- **Monetization Safety**: Stylized dark-anime silhouette horror (shadows, light shafts, mirror reflections, reality cracks) — **zero realistic blood/gore**.

---

## 1. The Eerie Power: "THE ECLIPSE SHADOW-CLOCK"
A detached, looming devil-shadow with elongated arms and unblinking hollow eyes, crowned by a cracked occult floating clock-halo.
- **Visual Hook**: Built around **light vs. shadow** — whenever a streetlight flickers or an eclipse hits, his shadow bends the *wrong way* toward the guilty.

---

## 2. Three-Act Structure & Seamless Loop Contract

### Act 1: Full-Screen Cinema -> Fracture (`0s–5.5s`, `f0–165`)
- **`f0–89` (Loop Anchor)**: Cold steel-blue rainy alley (`mood: 'cold-rain'`). Father kneels beside his daughter's fallen red ribbon on wet reflective asphalt. Subtle golden clock ticks already glint in his ground shadow for rewatchers.
- **`f90–139` (The Awakening)**: Streetlight dies -> `'eclipse-crimson'` rim light ignites his towering **Shadow Witness** + **Cracked Clock-Halo**.
- **`f140–165` (4-Way Reality Fracture)**: 4 jagged luminous fault lines shatter the full-screen canvas into 4 simultaneous panels.

### Act 2: 4 Simultaneously Lit Realities (`5.5s–30s`, `f165–900`)
| Panel | Path | Story Action | Lighting Mood | Outcome Stamp |
|---|---|---|---|---|
| **1** | **WRATH (Madness)** | Unleashes the Shadow Witness to hunt and erase the culprits in unstoppable silhouette fury. | `eclipse-crimson` (pitch-black eclipse, harsh crimson backlight, ash) | `BECAME THE MONSTER ☠` |
| **2** | **JUDGMENT (Hero/Light)** | Drags culprits into blinding public light, exposing every hidden act until they collapse in terror & remorse. | `interrogation-spotlight` (cold precinct blue + blinding white overhead cone) | `EXPOSED IN FEAR ⚖` |
| **3** | **THE HAUNTING (Karma)** | Never touches them — curses every mirror and doorway with his daughter's floating red ribbon & silent shadow until guilt breaks them. | `horror-teal` (flickering dead-streetlight teal + creeping ground fog) | `HAUNTED FOREVER 👁` |
| **4** | **ASCENSION (Grind -> Meta-Rewind!)** | Refuses petty revenge; grinds through endless dark nights until his cracked Shadow-Clock grows massive enough to grab the 4-panel walls. | `ascension-gold` (dim training alley building into blazing golden-violet god-rays) | `BROKE THE TIMELINE ↺` |

### Act 3: 4-to-1 Rewind-Loop Merge Climax (`30s–36s`, `f900–1080`)
- Path 4's giant Golden-Violet Shadow-Clock shatters the 4-panel borders with glowing shards, physically pulls all 4 panels back into ONE full-screen frame with chromatic `◄◄ REWINDING TIMELINE` time-warp streaks and upward-flying reverse rain (`rainDirection = -1`), and snaps **pixel-identical to Frame 0** at `f1079` for a seamless infinite Shorts loop.

---

## 3. Audio & SFX Plan (100% Free Stack)
- CC0 dark ambient rain + heartbeat sub-drop at awakening (`f90`)
- Glass-shatter split SFX (`f140`)
- Ticking clock percussion during 4-panel arc (`f165–900`)
- Tape-rewind whoosh + reverse chime at merge (`f900–1080`)
- Optional sparse 3-line neural VO via `edge_tts` normalized to `-14 LUFS`, or pure sound-off visual captions.

---

## 4. Technical Engine Contract (`remotion-studio/src/lib/gauntlet/`)
- `CinematicLighting2D.tsx`: `CinematicLightingBackdrop` + `CinematicAtmosphereOverlay` (`cold-rain`, `eclipse-crimson`, `interrogation-spotlight`, `horror-teal`, `ascension-gold`).
- `SakugaStickman2D.tsx`: `rimLight`, `groundShadow`, `shadowWitness` (`clockHalo`, `armsReach`, `eyeColor`), `ribbonTrail`.
- `RealityFractureOverlay.tsx` + `QuadGauntletStage.tsx`: `act1FullScreen`, `splitStartFrame`, `splitDuration`, `mergeStartFrame`, `mergeDuration`, `totalDurationSeconds`.
