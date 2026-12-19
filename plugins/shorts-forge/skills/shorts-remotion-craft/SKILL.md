---
name: shorts-remotion-craft
description: 30fps Remotion animation, VFX, and YouTube Shorts UI craft including spring physics, beatPulse, SpriteSheetAnimator, VfxLayer, KineticCaptions inside the Shorts Safe Zone, AudioTrackManager sidechain ducking, Zod Studio Inspector props, and low-spec Studio preview tips.
---

# Shorts Remotion Craft (30fps)

Build crisp `1080x1920` `30fps` Remotion compositions with zero wasted frames.

## 1. Motion & Physics
- Use `spring({ frame, fps: 30, config: { damping, stiffness, mass } })` for **anticipation -> overshoot -> settle** instead of linear `interpolate`.
- Sync camera punches, scale pops, and flash frames to `beat_grid.json` via `beatPulse`.

## 2. Core Components
- **`SpriteSheetAnimator`:** Drives sliced character/expression frames by beat or dialogue state.
- **`VfxLayer`:** Speedlines, chromatic aberration, screen shake, and particle bursts on climax beats.
- **`KineticCaptions`:** Word-by-word pop-in captions kept strictly inside the **YouTube Shorts Safe Zone** (avoid top 15% status bar, bottom 25% title/channel UI, and right 15% like/comment/share buttons).
- **`AudioTrackManager`:** Sidechain-ducks background music (`-6dB` to `-10dB`) whenever voiceover is active.

## 3. Studio Inspector & Potato-Laptop Preview
- Expose key tuning parameters (hook text, BPM offset, ducking level, VFX intensity) via **Zod schemas** for live tweaking in Remotion Studio.
- For action episodes, run `node remotion-studio/scripts/audit_episode.mjs --scope <scope> --strict`, `python review.py strip <slug> <scope>`, and `python review.py check <slug> <scope>` after edits.
- For low-spec/potato laptops, preview at `--scale=0.5` or `0.33`, disable heavy blur/glow layers during layout passes, and **never** run final full-res renders locally—use `shorts-cloud-render`.
