"""Sprite-sheet slicing and typed TypeScript manifest generator."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from PIL import Image


def shorts_slice_spritesheet(
    image_path: str,
    columns: int,
    rows: int,
    anim_fps: int = 12,
    frame_count: int | None = None,
    output_dir: str | None = None,
    ts_manifest_path: str | None = None,
) -> dict[str, Any]:
    """Slice a sprite sheet into individual PNG frames and optionally emit a TS manifest."""
    src = Path(image_path).expanduser().resolve()
    if not src.exists():
        raise FileNotFoundError(f"Sprite sheet not found: {src}")
    if columns <= 0 or rows <= 0:
        raise ValueError("columns and rows must be positive integers.")
    if anim_fps <= 0:
        raise ValueError("anim_fps must be positive.")

    max_frames = columns * rows
    count = frame_count if frame_count is not None else max_frames
    if count <= 0 or count > max_frames:
        raise ValueError(f"frame_count must be between 1 and {max_frames}.")

    out_dir = (
        Path(output_dir).expanduser().resolve()
        if output_dir
        else src.parent / f"{src.stem}_frames"
    )
    out_dir.mkdir(parents=True, exist_ok=True)

    frames_meta: list[dict[str, Any]] = []
    with Image.open(src) as img:
        width, height = img.size
        frame_w = width // columns
        frame_h = height // rows
        if frame_w <= 0 or frame_h <= 0:
            raise ValueError(
                f"Image ({width}x{height}) is too small for {columns}x{rows} grid."
            )

        idx = 0
        for r in range(rows):
            for c in range(columns):
                if idx >= count:
                    break
                left = c * frame_w
                top = r * frame_h
                box = (left, top, left + frame_w, top + frame_h)
                tile = img.crop(box)
                frame_name = f"frame_{idx:03d}.png"
                frame_path = out_dir / frame_name
                tile.save(frame_path, format="PNG")
                frames_meta.append({
                    "index": idx,
                    "row": r,
                    "col": c,
                    "file": frame_name,
                    "path": str(frame_path),
                })
                idx += 1
            if idx >= count:
                break

    manifest_written: str | None = None
    if ts_manifest_path:
        ts_path = Path(ts_manifest_path).expanduser().resolve()
        ts_path.parent.mkdir(parents=True, exist_ok=True)
        frame_entries = ",\n".join(
            f'  {{ index: {f["index"]}, row: {f["row"]}, col: {f["col"]}, file: "{f["file"]}" }}'
            for f in frames_meta
        )
        ts_content = f"""export interface SpriteFrameMeta {{
  index: number;
  row: number;
  col: number;
  file: string;
}}

export interface SpriteSheetManifest {{
  source: string;
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  animFps: number;
  frameCount: number;
  frames: SpriteFrameMeta[];
}}

export const SPRITE_MANIFEST: SpriteSheetManifest = {{
  source: "{src.name}",
  frameWidth: {frame_w},
  frameHeight: {frame_h},
  columns: {columns},
  rows: {rows},
  animFps: {anim_fps},
  frameCount: {len(frames_meta)},
  frames: [
{frame_entries}
  ],
}};
"""
        ts_path.write_text(ts_content, encoding="utf-8")
        manifest_written = str(ts_path)

    return {
        "status": "ok",
        "source": str(src),
        "outputDir": str(out_dir),
        "frameWidth": frame_w,
        "frameHeight": frame_h,
        "columns": columns,
        "rows": rows,
        "animFps": anim_fps,
        "frameCount": len(frames_meta),
        "frames": frames_meta,
        "tsManifestPath": manifest_written,
    }
