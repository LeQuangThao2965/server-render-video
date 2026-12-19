# Stickman Animation Studio Rules

- **Action Episode Review Gate**: For action episodes, follow `docs/ACTION_REVIEW.md` and run `python review.py context/prepare/check`.
- **Learn Techniques, Never Copy IP**: Study Alan Becker's proportions, timing, camera language, and layering—never copy his characters or stories.
- **Local Study Media Only**: Keep downloaded reference videos inside `projects/research-vault/**/_local_media/`.
- **Check `STYLE_BIBLE.md` First**: Before animating, verify line weight (`3.5%–4.5%` of height), head ratio (`1:5.5–1:6.5`), and shot length (`3.0s–4.5s`).
- **Clear Camera Sightlines**: Never place foreground objects in front of fighters.
- **Zero Local Full Renders**: Use `remotion still` for QA; never run `remotion render` locally.
- **Structure Only**: Copy rig structure from tutorials, never a specific creator's character design.

## Mandatory Environment Reference Rule
- **NEVER imagine backgrounds from thin air**: You MUST search real references, save & inspect them via `read_file`, extract `environment_spec.json` (palette, props, lighting, colliders), and build scenes directly from that spec.
