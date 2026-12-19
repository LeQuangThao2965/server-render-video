# Roblox Cinematic Arena Environment Reference

All visual facts below are **`[OBSERVED]`** from the 4 downloaded reference thumbnails in `refs/`:
- `Gxb4DxJeIKg.jpg`: High-contrast dark neon tunnel/arena with glowing cyan (`#00E5FF`) and magenta (`#FF2A85`) rim/neon accents.
- `TkuWQ52Uokc.jpg`: Urban rooftop parkour arena with weathered concrete parapet walls, rooftop AC/crate props, and glowing vertical neon signs.
- `0CKOoDy3Ols.jpg`: Classic Roblox Battlegrounds slate-gray tiled baseplate (`#2D3546` / `#3B4559`) with crisp directional shadows.
- `slbn-cRpY78.jpg`: Monochrome/slate tiled courtyard with sharp rim-lit silhouettes and distant spire/pillar silhouettes.

## Extracted Arena Design
- **Sky Gradient**: Deep twilight/dusk (`#081024` zenith -> `#132347` mid -> `#1F3A68` horizon).
- **Lighting**: Cool moonlight key (`#DDE9FF`), crimson-magenta rim (`#FF3B6B`), cyan neon rim (`#00E5FF`).
- **Ground**: Slate-gray tiled baseplate (`#2D3546`) with `#3B4559` grid lines and subtle stud sheen.
- **Architectural Props** (all placed outside the central combat lane, `z <= -6` or `|x| >= 5.5`):
  1. Weathered concrete rear parapet wall (`z = -6.5`, `y = 0..1.4`)
  2. Stepped twin rooftop/shrine pillars (`x = ±5.5, z = -7.5`, height `6.5`)
  3. Glowing neon/lantern beacons (`x = ±4.5, z = -6.2`)
  4. Corner combat crates (`x = ±5.8, z = -4.2`)
