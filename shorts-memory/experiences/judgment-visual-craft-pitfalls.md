---
title: Judgment Visual Craft Pitfalls & Non-Negotiables
source_type: user_feedback
source_ref: judgment_v2_2.5_of_10_and_v3_audit
confidence: observed_pattern
observed_at: 2026-12-18
appliesTo:
  - 2d-stickman
  - quad-row
  - action
enforcement: editorial
---

# Judgment Visual Craft Pitfalls & Non-Negotiables

```action-lesson
{
  "id": "facing-arm-ik-mirror",
  "mistake": "Mirrored body visually while leaving arm target X and elbow bendDir locked to +1, causing backward chicken-wing elbows and stomach-glued hands.",
  "prevent": "Use facing-local hand targets (localHands: true) mirrored by fx and set elbowDirL/elbowDirR = fx; use natural relaxed arm poses instead of y=88 stomach fists.",
  "verify": "Run checkArmAnatomy and checkMoonwalk in action-metrics.mjs across all frames.",
  "appliesTo": ["2d-stickman", "quad-row", "action"],
  "enforcement": "editorial"
}
```

```action-lesson
{
  "id": "real-scale-art-plates",
  "mistake": "Drew toy-sized police cars, hollow MS-Paint rectangles, and donut circles instead of real 2D anime backgrounds and human-scale props.",
  "prevent": "Generate layered 2D anime background art plates via image-generator (Nano Banana) at human scale and composite 30fps characters/VFX on top; disable wet floor reflections on non-street scenes.",
  "verify": "Inspect every background plate and 1:1 rendered frame via read_file.",
  "appliesTo": ["2d-stickman", "quad-row", "action"],
  "enforcement": "editorial"
}
```

```action-lesson
{
  "id": "independent-1x1-visual-critic",
  "mistake": "Self-reported PASS after glancing at a shrunk 13-panel contact sheet while obvious visual defects remained.",
  "prevent": "Require independent model:pro shorts-visual-critic audit on full-resolution 1:1 PNGs before claiming PASS.",
  "verify": "Run python review.py critique-check <slug> <scope>.",
  "appliesTo": ["2d-stickman", "quad-row", "action"],
  "enforcement": "editorial"
}
```
