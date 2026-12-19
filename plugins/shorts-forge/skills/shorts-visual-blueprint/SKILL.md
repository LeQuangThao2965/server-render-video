---
name: shorts-visual-blueprint
description: Blueprint-first visual pre-production using image-generator (Nano Banana) or external ChatGPT image drop-ins, uniform-grid sprite sheet prompts, read_file visual verification, and shorts_slice_spritesheet. Use when creating characters, expressions, backgrounds, or storyboard keyframes.
---

# Shorts Visual Blueprint

Design and verify all visual assets before writing Remotion code.

## 1. Asset Sources (Blueprint-Only)
- **Action Episodes**: Sample real local clips with `python review.py sample <clip> --range <start> <end>`, draw a panel-labeled SVG/image board matching `plan.json`, and run `python review.py prepare <slug> <scope>` before coding.
- **Primary:** `image-generator` (Nano Banana) for fast, consistent visual blueprints.
- **External Drop-In:** Users can drop ChatGPT/Midjourney images into `projects/<slug>/blueprints/external/`.
- **Blueprint-Only Rule:** Generated images are strictly visual blueprints/references for `shorts-remotion-coder` to code clean 30fps Remotion assets, SVGs, and deterministic animations.

## 2. Prompt Recipes
- **Uniform-Grid Character Sprite Sheet:** Request a clean `NxM` uniform grid (e.g., `4x2` or `3x3`), solid chroma/transparent-friendly background, consistent character proportions, no overlapping limbs across cell boundaries.
- **Expression Sheet:** Same character seed/description, `2x2` or `3x2` grid (neutral, shocked, smirk, angry, hyped, sad).
- **Parallax Backgrounds:** Separate foreground, midground, and sky/backdrop layers at `9:16` vertical aspect ratio (`1080x1920`).
- **4-Panel Storyboard Keyframes:** `2x2` grid covering Hook (0-2s), Escalation, Climax, and Loopable Ending.

## 3. Visual Verification & Slicing
1. **Always inspect** every generated or dropped-in image with `read_file` to check for grid alignment, artifacts, or clipped limbs.
2. Slice verified sprite/expression sheets into individual frames using `shorts_slice_spritesheet`.
