"""Stdio MCP server for shorts-forge."""

from __future__ import annotations

import sys
from pathlib import Path

from mcp.server.fastmcp import FastMCP

# Ensure sibling imports work when invoked as `python server/mcp_server.py`
_SERVER_DIR = Path(__file__).resolve().parent
if str(_SERVER_DIR.parent) not in sys.path:
    sys.path.insert(0, str(_SERVER_DIR.parent))

from server.audio_analyzer import shorts_analyze_audio as _analyze_audio
from server.action_review import (
    learn as _learn,
    policies as _policies,
    release as _release,
    review as _review,
    sample as _sample,
)
from server.memory_store import resolve_workspace
from server.episode_ops import (
    shorts_dispatch_ssr as _dispatch_ssr,
    shorts_project_init as _project_init,
    shorts_validate_episode as _validate_episode,
)
from server.memory_store import (
    shorts_memory_index as _memory_index,
    shorts_memory_search as _memory_search,
    shorts_memory_write as _memory_write,
)
from server.sprite_tools import shorts_slice_spritesheet as _slice_spritesheet
from server.voiceover_tools import (
    shorts_generate_voiceover as _generate_voiceover,
    shorts_list_voices as _list_voices,
)

mcp = FastMCP("shorts-forge-mcp")


@mcp.tool()
def shorts_memory_index(workspace_dir: str | None = None) -> dict:
    """Index all truth-only memory files and update shorts-memory/INDEX.md."""
    return _memory_index(workspace_dir=workspace_dir)


@mcp.tool()
def shorts_memory_write(
    category: str,
    filename: str,
    title: str,
    content: str,
    source_type: str,
    source_ref: str,
    confidence: str,
    tags: list[str] | None = None,
    observed_at: str | None = None,
    append: bool = False,
    workspace_dir: str | None = None,
) -> dict:
    """Write or append a truth-only memory entry with strict provenance validation."""
    return _memory_write(
        category=category,
        filename=filename,
        title=title,
        content=content,
        source_type=source_type,
        source_ref=source_ref,
        confidence=confidence,
        tags=tags,
        observed_at=observed_at,
        append=append,
        workspace_dir=workspace_dir,
    )


@mcp.tool()
def shorts_memory_search(
    query: str,
    category: str | None = None,
    max_results: int = 10,
    workspace_dir: str | None = None,
) -> dict:
    """Search truth-only memory files by keyword."""
    return _memory_search(
        query=query,
        category=category,
        max_results=max_results,
        workspace_dir=workspace_dir,
    )


@mcp.tool()
def shorts_project_init(
    slug: str,
    title: str,
    theme: str,
    duration_seconds: int = 45,
    music_genre: str = "phonk",
    workspace_dir: str | None = None,
) -> dict:
    """Initialize a 30fps 1080x1920 Shorts episode project and optional Remotion scaffold."""
    return _project_init(
        slug=slug,
        title=title,
        theme=theme,
        duration_seconds=duration_seconds,
        music_genre=music_genre,
        workspace_dir=workspace_dir,
    )


@mcp.tool()
def shorts_analyze_audio(
    audio_path: str,
    output_json_path: str | None = None,
    fps: int = 30,
    sensitivity: float = 1.35,
) -> dict:
    """Decode audio with ffmpeg and detect beats, drops, BPM, and per-frame energy."""
    return _analyze_audio(
        audio_path=audio_path,
        output_json_path=output_json_path,
        fps=fps,
        sensitivity=sensitivity,
    )


@mcp.tool()
def shorts_slice_spritesheet(
    image_path: str,
    columns: int,
    rows: int,
    anim_fps: int = 12,
    frame_count: int | None = None,
    output_dir: str | None = None,
    ts_manifest_path: str | None = None,
) -> dict:
    """Slice a sprite sheet PNG into frames and optionally generate a TS manifest."""
    return _slice_spritesheet(
        image_path=image_path,
        columns=columns,
        rows=rows,
        anim_fps=anim_fps,
        frame_count=frame_count,
        output_dir=output_dir,
        ts_manifest_path=ts_manifest_path,
    )


@mcp.tool()
def shorts_action_review(slug: str, scope: str, stage: str = "context", workspace_dir: str | None = None) -> dict:
    """Load lessons (context), validate evidence before coding (prepare), bind QA to source (check), or verify release."""
    ws = resolve_workspace(workspace_dir)
    if stage == "release":
        ep = _policies(ws)["episodes"].get(slug)
        if not ep:
            return {"status": "BLOCKED", "error": f"Unregistered episode: {slug}"}
        return _release(ws, ep["composition"])
    result = _review(ws, slug, scope, stage)
    if stage != "context" and "lessons" in result and isinstance(result["lessons"], dict):
        result["lessons"] = list(result["lessons"])
    return result


@mcp.tool()
def shorts_action_sample(clip: str, frames: list[int], workspace_dir: str | None = None) -> dict:
    """Extract 3-24 local video frames via FFmpeg with SHA-256 digests and a labeled contact sheet."""
    ws = resolve_workspace(workspace_dir)
    return {"status": "SAMPLES_ONLY", **_sample(ws, clip, frames)}


@mcp.tool()
def shorts_action_learn(finding: dict, workspace_dir: str | None = None) -> dict:
    """Promote a verified action finding to a reusable structured lesson in shorts-memory/experiences/."""
    ws = resolve_workspace(workspace_dir)
    return _learn(ws, finding)


@mcp.tool()
def shorts_validate_episode(
    slug: str,
    workspace_dir: str | None = None,
) -> dict:
    """Validate an episode's project files and Remotion registration."""
    return _validate_episode(slug=slug, workspace_dir=workspace_dir)


@mcp.tool()
def shorts_dispatch_ssr(
    slug: str,
    composition_id: str,
    backend: str = "github-actions",
    props_json: str | None = None,
    dry_run: bool = True,
    workspace_dir: str | None = None,
) -> dict:
    """Validate an episode and prepare/dispatch a cloud SSR render (never local)."""
    return _dispatch_ssr(
        slug=slug,
        composition_id=composition_id,
        backend=backend,
        props_json=props_json,
        dry_run=dry_run,
        workspace_dir=workspace_dir,
    )


@mcp.tool()
def shorts_list_voices(language_prefix: str = "en", limit: int = 30) -> dict:
    """List free Microsoft Edge neural voices filtered by language prefix."""
    return _list_voices(language_prefix=language_prefix, limit=limit)


@mcp.tool()
def shorts_generate_voiceover(
    text: str,
    output_mp3_path: str,
    voice: str = "en-US-AndrewNeural",
    rate: str = "+5%",
    pitch: str = "+0Hz",
    captions_json_path: str | None = None,
    normalize_lufs: bool = True,
    fps: int = 30,
) -> dict:
    """Generate a free neural voiceover MP3 and optional 30fps word-boundary captions JSON."""
    return _generate_voiceover(
        text=text,
        output_mp3_path=output_mp3_path,
        voice=voice,
        rate=rate,
        pitch=pitch,
        captions_json_path=captions_json_path,
        normalize_lufs=normalize_lufs,
        fps=fps,
    )


if __name__ == "__main__":
    mcp.run(transport="stdio")
