# Vengeance Four Paths | Motion review

17 December 2026 · Four-row working version · 30 fps

## What the earlier test missed

The episode checks the sum of movement across 11 joint positions against 0.2 px per frame. Small changes to breathing or posture can clear that threshold while the audience sees the same action for several seconds. The comparison below uses the untransformed joint positions from `evalPanels`. Each range is max minus min along the two axes across the whole interval. It is neither cumulative distance nor a rating of the acting.

| Actor | Frames inclusive | Seconds | Hip range in px | Right wrist range in px | What stays the same |
| --- | --- | ---: | ---: | ---: | --- |
| Judgment | 505–613 | 3.63 | 6.0 × 5.8 | 15.0 × 7.6 | Hand on the same shoulder |
| Judgment | 750–839 | 3.00 | 6.0 × 5.4 | 19.0 × 13.1 | Raised hand after release |
| The Haunting | 744–849 | 3.53 | 6.0 × 5.3 | 27.8 × 9.4 | Hands covering face |
| Ascension | 583–705 | 4.10 | 8.0 × 5.4 | 19.5 × 15.3 | Same meditation pose |
| Wrath | 610–829 | 7.33 | 35.0 × 9.5 | 76.9 × 82.2 | Last opponent gone, no new threat |

These intervals overlap. Do not add them to claim a total freeze duration. The shared view lasts 735 frames, or 24.5 seconds, from f165 through f899. There are no individual camera cuts in that section. The training movement repeats a punch cycle, and the hands at the last border contact rely on stretched limbs. The frame at f182 also shows the Judgment and Haunting labels crowding the actors.

The production directory contains a four-image storyboard and an audio cue list. The timed shot-by-shot beat sheet and the audio beat grid named in the Shorts Forge pipeline are missing. The key images establish the colors and silhouettes but cannot demonstrate timing or causality.

## What is visible in the reference

[Varkyn study sheet](varkyn-timing.png) · [local source](../../../contents-vault/references/_local_media/O9dyrnjhzUQ_11_13.mp4) · [original Short](https://www.youtube.com/shorts/O9dyrnjhzUQ)

The local extract covers seconds 11–13 only. Read the ten labeled tiles left to right in 0.2-second increments. Local f0 is the start of the extract.

- **Measured across the full frame.** The Stickman Animation Studio analyzer decoded 60 frames at 360 × 640 and 30 fps. Its full-frame histogram found one shot, labeled static. The mean phase-correlation offset at 160 px width was 0.106 px.
- **Measured in row one.** A color component measurement in y=86–204 gives a green head width of 16 px at local f24, 21 at f30, 32 at f36, and 38 at f42. This is a change of visible scale by roughly 2.4× over 0.6 seconds, not a measurement of a lens or an AE setting.
- **Observed.** The first character bends as the gate drops. The view tightens on the hands and the cracked surface. The second character winds up at f12, strikes at f18, lifts both arms at f24, strikes again at f36, then steps back into a wider shot by f48. The advancing wall of spikes makes the delay costly. The other rows retain their own framing.
- **Limit.** The extract does not establish how every video on this channel is edited, what software was used, or how a particular choice affected retention.

## Relevant craft notes

The project's [timing reference](../../../research-vault/alan-becker/STYLE_BIBLE.md) distinguishes a preparatory pose, a quick action, contact and recoil. Its 4–6, 2–4, 2–3 and 6–10 frame ranges are starting points for strikes at 30 fps. A character who misses still needs a recovery, and the target needs a visible response.

Adobe's [speed graph](https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/speed-between-keyframes/speed.html) distinguishes how fast a movement enters and leaves a key pose. Uniform easing makes every beat slow down at its endpoint. [Motion blur](https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/assorted-animation-tools/assorted-animation-tools.html) depends on movement during exposure. At 30 fps a 180° shutter corresponds to 1/60 second. Preserve the legibility of the point of contact and the stationary labels. A blurred full-frame overlay does not describe how a hand travels.

Adobe's [match cut examples](https://www.adobe.com/creativecloud/video/discover/match-cut.html) separate matching the action, the graphic shape and the sound. In this episode a tightening hand and a pulling hand can share a direction across cuts. The round eclipse, spotlight and clock are natural shape matches. A clock tick before the cut can pull attention toward the next row.

The most revealing comparison is a muted playback at normal speed plus adjacent frames around each contact. For each beat, identify what someone attempted, what resisted them, and what visibly changed afterward. Motion of rain, cloth and lamps by itself cannot answer those questions.

## Recheck after the four-row edit

These measurements use the same frame ranges, joint names and coordinate system as the earlier table. Camera movement and atmospheric effects contribute zero to the ranges.

| Actor | Frames inclusive | Hip range in px | Right wrist range in px | Action to check |
| --- | --- | ---: | ---: | --- |
| Judgment | 505–613 | 142.1 × 40.7 | 139.5 × 23.8 | Second tug, resistance, projection and the ribbon leaving the wall |
| Judgment | 750–839 | 158.8 × 63.0 | 289.4 × 18.3 | Father steps in, reaches and withdraws while the culprit covers his face |
| The Haunting | 744–849 | 79.5 × 5.3 | 120.3 × 65.3 | The shadow crawls out across the road, rises behind him and makes him recoil |
| Ascension | 583–705 | 51.1 × 50.4 | 59.9 × 138.4 | He catches the first drop, reverses its fall and rises |
| Wrath | 610–829 | 204.4 × 50.3 | 210.9 × 199.6 | The shadow turns on the father, jerks him backwards and takes his face |

The [shot list](../../beat_sheet.json) covers f165–872 with 15, 15, 16 and 16 shots respectively. The longest uninterrupted framing lasts 81 frames, or 2.70 seconds. These counts describe editorial timing. They do not measure audience response.

At f873 the lower frame rises. The hands reach the inner edges at f897, the clock breaks at f900 and the camera pulls back from f903 through f947. The memories play back from f899 to f165 in reverse order using a fixed lens, so the three rows remain legible at small scale. A circular opening reveals the earlier street scene. The last shot runs back into the first frame.

Review the [four stories](../../out/edit.png), [first strike](../../out/contact.png), [pullback](../../out/pull.png) and [loop](../../out/climax-rewind.png). Use the live composition for real-time pacing and the mix.
