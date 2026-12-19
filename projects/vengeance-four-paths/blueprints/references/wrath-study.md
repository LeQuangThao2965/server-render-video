# Wrath • sources and timing

## Evidence

[Candidate table](../../candidates.json) • [Tube Pulse notes](wrath-tube.json) • [original timing board](../wrath-spacing.svg)

The Varkyn channel feed sampled on 17 December 2026 returned 15 videos with a median of 1,145,349 views. The search endpoint returned titles but no usable view counts, so the comparison uses the channel feed and independent inspections. Counts are snapshots. The four scores in the table are editorial estimates, not retention measurements.

| Source | What was available | What matters for this row |
| --- | --- | --- |
| [Escaping First Isn't Winning](https://www.youtube.com/watch?v=pA3OAR7Aee8) | The creator's description contrasts escaping first with saving others. 9,443,717 views, 8.25× the sample median. | The apparent winner can lose. No inference about the clip's camera or first five seconds. |
| [Gate](https://www.youtube.com/watch?v=O9dyrnjhzUQ) | [Local 11–13 s study](varkyn-timing.png). At 30 fps, row two winds up around local f12, strikes near f18, raises both arms by f24 and strikes again near f36. 1,663,876 views, 1.45×. | Treat each lane as its own shot. Change the result of each attempt. |
| [Ricochet](https://www.youtube.com/watch?v=iBzLtNUspY0) | The [opening strip](../../../research-vault/alan-becker/iBzLtNUspY0/sheets/dense_shot01.png) at 24 fps shows a held draw, then an abrupt arrow release. | Make the loaded pose easy to read before a short burst. No transfer of frame counts between frame rates. |
| [How Do You Fight Your Own Shadow?](https://www.youtube.com/watch?v=DxaeNAdw4jQ) | The description specifies a delayed copy. 309,521 views in the channel sample, 0.27×. | Relevant theme. Avoid repeating the delayed-copy mechanic. |
| [The Shadow, H. C. Andersen](https://en.wikisource.org/wiki/Hans_Andersen%27s_Fairy_Tales/The_Shadow) | The shadow acquires independence and reverses the master's power. | Give the loss of control a visible cause and consequence. |
| [Animation Mentor on spacing](https://www.animationmentor.com/blog/tutorial-animate-with-timing-and-spacing-in-mind/) | Craft reference for the distinction between time and position. | Measure separate per-frame displacements and the two holds. |

## Original staging

The hand gives the order, signals a stop, then gets caught. A missed grab forces the father to summon the shadow. One overhead sweep is followed by a surrender. The second attack rises from the ground while the father is explicitly holding out his palm. The same line turns into a tether. Camera cuts separate the decision from the consequence.

## Review

The designed hip positions for frames 370–377 are 394, 397, 406, 425, 459, 499, 499, 499 px. These are local coordinates before camera projection. The old approach moved about 15, 36, 36, 15 px across the lunge and kept drifting. The new chart increases the gaps until contact and holds the pose over the next two frames. The other rows continue during those holds.

Use `node remotion-studio/scripts/verify_wrath.mjs` to check this exact spacing, ground travel, the two contacts, and silent playback. The [row sheet](../../out/wrath.png) samples the anticipation, both contacts and the turn. The [live preview](http://localhost:3000/VengeanceFourPathsEp01) is the place to judge pacing in motion.
