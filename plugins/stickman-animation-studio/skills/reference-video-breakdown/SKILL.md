---
name: reference-video-breakdown
description: Run scripts/analyze_reference.py on a YouTube stickman reference, inspect overview and dense contact sheets, and label every finding as measured or observed.
---

# Reference Video Breakdown

1. Run `python plugins/stickman-animation-studio/scripts/analyze_reference.py --url <url> --out <dir> [--start HH:MM:SS --end HH:MM:SS]`.
2. Read `<dir>/analysis_summary.md` and `<dir>/analysis.json` for **measured** metrics (shot lengths, duplicate/hold ratios, camera `static`/`pan`/`shake`, palettes).
3. Inspect `<dir>/sheets/overview_01.png` and `<dir>/sheets/dense_shot*.png` via `read_file` for **observed** craft (proportions, smear frames, layering).
4. Always label claims **measured** vs **observed**; never invent numbers.
