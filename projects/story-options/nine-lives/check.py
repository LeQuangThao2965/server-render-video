#!/usr/bin/env python3
"""Validate nine-lives beat_sheet.json files using only the standard library."""
from __future__ import annotations
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ERRORS = 0
EXPECTED_GROUPS = ["Sad"] * 3 + ["Fever dream"] * 3 + ["Beast mode"] * 3
REQUIRED_TOP = {"id": int, "title": str, "group": str, "fps": int, "durationFrames": int, "beats": list}
REQUIRED_BEAT = {"startFrame": int, "endFrame": int, "startSec": (int, float), "endSec": (int, float), "shot": str, "action": str, "dialogue": str, "sound": str}

def err(path: Path, msg: str) -> None:
    global ERRORS
    ERRORS += 1
    print(f"ERROR {path.relative_to(ROOT)}: {msg}")

def check(path: Path, expected_id: int, expected_group: str, titles: set[str]) -> tuple[int, int, int]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        err(path, f"invalid JSON: {exc}"); return (0, 0, 0)
    if not isinstance(data, dict):
        err(path, "top-level JSON must be an object"); return (0, 0, 0)
    for key, typ in REQUIRED_TOP.items():
        value = data.get(key)
        valid = type(value) is typ
        if typ is int:
            valid = type(value) is int
        if not valid:
            err(path, f"{key} must be {typ.__name__}")
    if type(data.get("id")) is int and data["id"] != expected_id: err(path, f"id must be {expected_id}")
    if data.get("group") != expected_group: err(path, f"group must be {expected_group!r}")
    if data.get("fps") != 30: err(path, "fps must be 30")
    title = data.get("title")
    if isinstance(title, str):
        norm = title.strip().casefold()
        if not norm: err(path, "title must be nonempty")
        elif norm in titles: err(path, f"duplicate title: {title!r}")
        else: titles.add(norm)
    beats = data.get("beats", [])
    if not isinstance(beats, list) or not beats:
        err(path, "beats must be a nonempty array"); return (0, 0, 0)
    total_words = total_seconds = 0.0
    previous_end = None
    duration = data.get("durationFrames")
    for i, beat in enumerate(beats):
        label = f"beat {i+1}"
        if not isinstance(beat, dict): err(path, f"{label} must be an object"); continue
        valid = True
        for key, typ in REQUIRED_BEAT.items():
            value = beat.get(key)
            if key not in beat or (isinstance(typ, tuple) and (not isinstance(value, typ) or isinstance(value, bool))) or (not isinstance(typ, tuple) and type(value) is not typ):
                err(path, f"{label} {key} has invalid or missing type"); valid = False
        if not valid: continue
        start, end = beat["startFrame"], beat["endFrame"]
        if end <= start: err(path, f"{label} endFrame must be exclusive and greater than startFrame")
        if i == 0 and start != 0: err(path, "first beat must start at frame 0")
        if i == 0 and end > 60: err(path, "first beat must end within first 60 frames")
        if previous_end is not None and start != previous_end: err(path, f"{label} is not contiguous (expected startFrame {previous_end})")
        previous_end = end
        if abs(beat["startSec"] - start / 30) > 1e-6: err(path, f"{label} startSec does not match frame at 30fps")
        if abs(beat["endSec"] - end / 30) > 1e-6: err(path, f"{label} endSec does not match exclusive frame boundary at 30fps")
        dialogue = beat["dialogue"]
        # Exclude bracketed cues and a leading speaker label such as "Mira:"
        spoken = re.sub(r"\[[^\]]*\]", " ", dialogue)
        spoken = re.sub(r"(?m)^\s*[A-Za-z][\w -]{0,30}:\s*", "", spoken)
        words = re.findall(r"\b[\w’'-]+\b", spoken)
        secs = (end-start)/30
        total_words += len(words); total_seconds += secs
        for field in ("shot", "action", "sound"):
            if not beat[field].strip(): err(path, f"{label} {field} must be nonempty")
        if secs > 0 and len(words)/secs > 3.4:
            print(f"WARN {path.relative_to(ROOT)}: {label} dialogue is fast ({len(words)/secs:.1f} words/sec)")
    if isinstance(duration, int) and previous_end is not None and previous_end != duration:
        err(path, f"last beat boundary {previous_end} does not equal durationFrames {duration}")
    return (len(beats), int(total_words), total_seconds)

def main() -> int:
    files = sorted(ROOT.glob("*/beat_sheet.json"), key=lambda p: p.parent.name.casefold())
    files.sort(key=lambda p: (int(m.group(1)) if (m := re.match(r"^(\d+)-", p.parent.name)) else 999, p.parent.name.casefold()))
    if len(files) != 9:
        print(f"ERROR expected exactly 9 */beat_sheet.json files, found {len(files)}")
    titles: set[str] = set(); total_beats = total_words = total_secs = 0
    for i, path in enumerate(files):
        if i >= 9: break
        b, w, s = check(path, i+1, EXPECTED_GROUPS[i], titles)
        total_beats += b; total_words += w; total_secs += s
    print(f"Summary: files={len(files)}, beats={total_beats}, dialogue_words={total_words}, beat_seconds={total_secs}")
    # Explicitly check that directory sort corresponds to numeric ids when available.
    return 1 if ERRORS or len(files) != 9 else 0

if __name__ == "__main__":
    sys.exit(main())
