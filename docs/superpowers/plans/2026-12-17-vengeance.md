# Four paths implementation plan

> **For agentic workers:** Use superpowers:executing-plans. Keep the source and review in this workspace.

**Goal** Give each row its own story and let the final path cause the rewind.
**Architecture** The beat sheet selects independent lenses for the four shots. The fourth camera expands from the bottom row through a close grip into a wide shot of the mechanism.
**Tech Stack** Remotion, SVG, TypeScript and the existing CC0 sound project.
**Spec** projects/contents-vault/vengeance-four-paths-design.md with the approved four-row edit and Ascension pullback.

## Global constraints
1080 by 1920, 30 fps, 1080 frames. Keep the four paths, the existing stamp times, no external headline or footer, no local movie render.

## Review focus
1. Repeated poses passing as action.
2. Misaligned contact after a cut.
3. A label covering eyes.
4. Stretched arms or a frame jump when the bottom shot fills the screen.
5. The last rain changing on wrap.

### Task 1. Row actions and cinematography
- [x] Add motion-range tests and lens checks to remotion-studio/scripts/verify_vengeance_ep01.mjs. Expect failure on the old holds.
- [x] Use projects/vengeance-four-paths/beat_sheet.json to select each shot. Change choreography.ts, Realities.tsx and Titles.tsx in the episode. Sample through the original holds and test at least eight distinct cuts per row.

### Task 2. Pullback and return
- [x] Check the hand positions in screen space, lens scale, rewind order and opening match.
- [x] Implement the fourth shot in Finale.tsx, reuse it in index.tsx and the stage. Test both hands against the frame, then the shrinking figure against the expanding clock.

### Task 3. Verify
- [x] Run typecheck, the episode, quad and VFX checks. Review all stills and the two additional shot sheets, repair and repeat. Verify 36 seconds of sound and the two identical PNGs.

## Execution notes
The folder is outside Git. Work directly on the existing episode. Keep the original shared defaults for other compositions.
