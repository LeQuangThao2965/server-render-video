"""Free voiceover and word-boundary caption tools using edge-tts and ffmpeg."""

from __future__ import annotations

import asyncio
import json
import subprocess
import tempfile
from pathlib import Path
from typing import Any

import edge_tts

TICKS_PER_SECOND = 10_000_000


async def _fetch_voices() -> list[dict[str, Any]]:
    return await edge_tts.list_voices()


def shorts_list_voices(language_prefix: str = "en", limit: int = 30) -> dict[str, Any]:
    """List available free Microsoft Edge neural voices filtered by language prefix."""
    voices = asyncio.run(_fetch_voices())
    prefix = (language_prefix or "").strip().lower()
    filtered = [
        {
            "short_name": v.get("ShortName", ""),
            "locale": v.get("Locale", ""),
            "gender": v.get("Gender", ""),
            "friendly_name": v.get("FriendlyName", ""),
        }
        for v in voices
        if not prefix or str(v.get("Locale", "")).lower().startswith(prefix)
    ]
    capped = filtered[: max(1, int(limit))]
    return {
        "ok": True,
        "language_prefix": language_prefix,
        "count": len(capped),
        "total_matching": len(filtered),
        "voices": capped,
    }


async def _synthesize_with_word_boundaries(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    raw_mp3_path: Path,
    fps: int,
) -> list[dict[str, Any]]:
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate=rate,
        pitch=pitch,
        boundary="WordBoundary",
    )
    words: list[dict[str, Any]] = []
    with raw_mp3_path.open("wb") as audio_file:
        async for chunk in communicate.stream():
            chunk_type = chunk.get("type")
            if chunk_type == "audio":
                audio_file.write(chunk["data"])
            elif chunk_type == "WordBoundary":
                offset_ticks = int(chunk.get("offset", 0))
                duration_ticks = int(chunk.get("duration", 0))
                start_sec = offset_ticks / TICKS_PER_SECOND
                end_sec = (offset_ticks + duration_ticks) / TICKS_PER_SECOND
                start_frame = round(start_sec * fps)
                end_frame = max(start_frame + 1, round(end_sec * fps))
                words.append({
                    "word": str(chunk.get("text", "")),
                    "startSec": round(start_sec, 4),
                    "endSec": round(end_sec, 4),
                    "startFrame": start_frame,
                    "endFrame": end_frame,
                })
    return words


def _normalize_mp3_lufs(raw_mp3_path: Path, output_mp3_path: Path) -> None:
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(raw_mp3_path),
        "-af",
        "loudnorm=I=-14:TP=-1.5:LRA=11",
        "-ar",
        "44100",
        "-b:a",
        "192k",
        str(output_mp3_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg loudnorm failed: {proc.stderr.strip()}")


def shorts_generate_voiceover(
    text: str,
    output_mp3_path: str,
    voice: str = "en-US-AndrewNeural",
    rate: str = "+5%",
    pitch: str = "+0Hz",
    captions_json_path: str | None = None,
    normalize_lufs: bool = True,
    fps: int = 30,
) -> dict[str, Any]:
    """Generate a free neural voiceover MP3 and optional 30fps word-boundary captions JSON."""
    clean_text = (text or "").strip()
    if not clean_text:
        return {"ok": False, "error": "text must not be empty"}
    if fps <= 0:
        return {"ok": False, "error": "fps must be positive"}

    out_path = Path(output_mp3_path).expanduser().resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if normalize_lufs:
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
            raw_path = Path(tmp.name)
        try:
            words = asyncio.run(
                _synthesize_with_word_boundaries(
                    text=clean_text,
                    voice=voice,
                    rate=rate,
                    pitch=pitch,
                    raw_mp3_path=raw_path,
                    fps=fps,
                )
            )
            _normalize_mp3_lufs(raw_path, out_path)
        finally:
            if raw_path.exists():
                raw_path.unlink()
    else:
        words = asyncio.run(
            _synthesize_with_word_boundaries(
                text=clean_text,
                voice=voice,
                rate=rate,
                pitch=pitch,
                raw_mp3_path=out_path,
                fps=fps,
            )
        )

    cap_path_str: str | None = None
    if captions_json_path:
        cap_path = Path(captions_json_path).expanduser().resolve()
        cap_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "fps": fps,
            "voice": voice,
            "word_count": len(words),
            "words": words,
        }
        cap_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        cap_path_str = str(cap_path)

    return {
        "ok": True,
        "output_mp3_path": str(out_path),
        "captions_json_path": cap_path_str,
        "voice": voice,
        "rate": rate,
        "pitch": pitch,
        "fps": fps,
        "normalized_lufs": -14 if normalize_lufs else None,
        "word_count": len(words),
        "duration_frames": max((w["endFrame"] for w in words), default=0),
    }
