---
name: roblox-mocap-reference
description: Download and quantitatively analyze real YouTube Roblox R6 cartoon/fight animations into _local_media/ using capture_roblox_motion.py to extract shot cuts, ones-vs-twos, hitstops, optical-flow velocity arcs, and camera motion.
---

# Roblox Mocap & Reference Analysis

## When to Use
- Before choreographing any new Roblox R6 fight, slapstick, or parkour Short.
- When calibrating hitstop duration, ones-vs-twos cadence, or camera shake against real top-performing YouTube Roblox animations.

## CLI Usage
```bash
python plugins/roblox-animation-studio/scripts/capture_roblox_motion.py \
  --url "<youtube-url>" \
  --out "projects/research-vault/roblox-animation/<videoId>" \
  [--start HH:MM:SS --end HH:MM:SS]
```

- Downloads into `<out>/_local_media/source.mp4` (gitignored) via `yt-dlp` (`<=720p` mp4, `--js-runtimes node --remote-components ejs:github`, `--download-sections` if `--start`/`--end` provided). Never bypass bot/sign-in gates.
- Outputs:
  - `<out>/analysis.json`: fps, resolution, duration, shot cuts (`HSV Bhattacharyya > 0.45`, min 6 frames), ones-vs-twos duplicate runs, hitstop freeze windows, foreground bbox aspect ratio curve, dense optical-flow peak velocity arcs (`cv2.calcOpticalFlowFarneback` on 160px grayscale), and camera motion (`cv2.phaseCorrelate` static/pan/shake).
  - `<out>/motion_track.json`: per-frame motion track for Blender/Remotion reference.
  - `<out>/analysis_summary.md`: human-readable breakdown.
  - `<out>/sheets/overview_01.png` (`fps=1,scale=320:-1,tile=6x5`) and `<out>/sheets/dense_shotNN.png` (24-frame strips for top 2 highest-motion shots).

## Empirical Benchmarks (Measured)
From 3 top 60fps YouTube Roblox R6 fight animations (`WR6VH4x5VTw`, `fAB0qFQglJ0`, `0CKOoDy3Ols`):
- **Shot pacing**: 3 to 35 shots in 20–35s clips.
- **Hitstops**: 17 to 33 hitstop freeze windows per clip.
- **Ones vs Twos**: Fast combos run on ones (`fAB0qFQglJ0`, `0CKOoDy3Ols`); stylized heavy beats run on twos (`WR6VH4x5VTw`).
- **Peak optical flow & camera**: Up to `509.7px` peak flow (`fAB0qFQglJ0`) and `136.5px` max camera shift (`0CKOoDy3Ols`).

## Rules
- Always inspect `overview_01.png` and `dense_shotNN.png` with `read_file` before writing choreography.
- Learn craft (timing, spacing, camera); NEVER copy copyrighted IP or exact frame-for-frame choreography.
