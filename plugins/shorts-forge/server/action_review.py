"""Evidence-backed action review. Read-only except explicit sample, strip, approve, and prepare operations."""
from __future__ import annotations

import hashlib
import io
import json
import math
import re
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from PIL import Image, ImageChops, ImageDraw, ImageStat

from .memory_store import VALID_CONFIDENCE_LEVELS, VALID_SOURCE_TYPES, _parse_frontmatter, shorts_memory_write


def require(condition, message):
    if not condition:
        raise ValueError(message)


def words(value):
    return (isinstance(value, str) and len(value.strip()) >= 2
            and value.strip().lower() not in {"tbd", "todo", "unknown", "ok", "n/a", "pass", "placeholder"})


def number(n):
    return type(n) in (float, int) and math.isfinite(n)


def inside(base, rel):
    require(isinstance(rel, str) and rel and not Path(rel).is_absolute(), f"Invalid relative path {rel}")
    target = (base / rel).resolve()
    require(target.is_relative_to(base.resolve()), f"Path escapes {base}: {rel}")
    return target


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def fingerprint(value):
    return digest(json.dumps(value, sort_keys=True, ensure_ascii=False).encode())


def file_hash(path):
    if path.suffix.lower() in {".ts", ".tsx", ".js", ".mjs", ".svg", ".json", ".css"}:
        # Windows checkout and cloud checkout may use different line endings.
        return digest(path.read_text(encoding="utf-8-sig").encode())
    h = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def policies(ws):
    return read(ws / "projects/_channel/action-review.json")


def learn(ws, item):
    """Promote a sourced finding to a reusable rule. Never silently replace an earlier one."""
    key = item["id"]
    require(re.fullmatch(r"[a-z0-9][a-z0-9-]+", key), "Use a kebab-case lesson ID")
    for k in ("mistake", "prevent", "verify", "source_ref"):
        require(words(item[k]), f"Missing {k}")
    require("\n" not in item["source_ref"] and "\r" not in item["source_ref"], "Invalid source reference")
    require(isinstance(item.get("rejectText", []), list) and all(words(s) for s in item.get("rejectText", [])),
            "rejectText must be an array of strings")
    if "appliesTo" in item:
        require(isinstance(item["appliesTo"], list) and all(words(t) for t in item["appliesTo"]),
                "appliesTo must be an array of tag strings")
    if "enforcement" in item:
        require(item["enforcement"] in {"editorial", "automated"}, "enforcement must be editorial or automated")
    if "supersedes" in item:
        sup = item["supersedes"]
        require(isinstance(sup, (str, list)), "supersedes must be a string or list of lesson IDs")
    require(key not in load_lessons(ws, None, None), f"Duplicate lesson ID: {key}")
    if "slug" in item or "scope" in item:
        episode = policies(ws)["episodes"].get(item.get("slug"))
        require(episode and ("scope" not in item or item["scope"] in episode["scopes"]),
                "Use a registered slug for a scoped lesson and check the scope name")
    name = f"action-{key}.md"
    require(not (ws / "shorts-memory/experiences" / name).exists(), f"Existing lesson: {name}")
    fields = ("id", "mistake", "prevent", "verify", "slug", "scope", "rejectText", "appliesTo", "enforcement", "supersedes")
    data = {k: item[k] for k in fields if k in item}
    return shorts_memory_write(
        category="experiences", filename=name, title=key, source_type=item["source_type"],
        source_ref=item["source_ref"], confidence=item["confidence"], workspace_dir=str(ws), tags=["action"],
        content="```action-lesson\n" + json.dumps(data, ensure_ascii=False, indent=2) + "\n```")


def load_lessons(ws, slug, scope, episode_tags: set[str] | None = None):
    root = ws / "shorts-memory"
    (root / "INDEX.md").read_text(encoding="utf-8-sig")
    raw_rules = {}
    superseded = set()
    for path in sorted((root / "experiences").glob("*.md")):
        source = path.read_text(encoding="utf-8-sig")
        if "```action-lesson" not in source:
            continue
        meta, body = _parse_frontmatter(source)
        require(meta.get("source_type") in VALID_SOURCE_TYPES and words(meta.get("source_ref"))
                and meta.get("confidence") in VALID_CONFIDENCE_LEVELS and words(meta.get("observed_at")),
                f"Missing lesson provenance: {path}")
        entries = re.findall(r"^```action-lesson\s*\n(.*?)^```\s*$", body, re.M | re.S)
        require(len(entries) == source.count("```action-lesson"), f"Broken lesson block: {path}")
        for block in entries:
            rule = json.loads(block)
            if slug is not None and (rule.get("slug", slug) != slug or rule.get("scope", scope) != scope):
                continue
            applies_to = rule.get("appliesTo")
            if applies_to and episode_tags is not None and not (set(applies_to) & episode_tags):
                continue
            key = rule["id"]
            require(words(key) and key not in raw_rules and all(words(rule[k]) for k in ("mistake", "prevent", "verify")),
                    f"Duplicate or incomplete lesson {key}")
            sup = rule.get("supersedes")
            if isinstance(sup, str):
                superseded.add(sup)
            elif isinstance(sup, list):
                superseded.update(sup)
            raw_rules[key] = {**rule, "path": path.relative_to(ws).as_posix(), "source": meta["source_ref"],
                              "sourceType": meta["source_type"], "observed": meta["observed_at"], "confidence": meta["confidence"]}
    result = {k: v for k, v in raw_rules.items() if k not in superseded}
    require(result or slug is None, "No applicable action lessons in shorts-memory/experiences")
    return result


def active_editorial_lessons(lessons: dict) -> dict:
    return {k: v for k, v in lessons.items() if v.get("enforcement", "editorial") != "automated"}


def decode_frames(path, frames):
    """Decode exact zero-based frames from a local video, never from metadata or a URL."""
    require(path.suffix.lower() in {".mp4", ".webm", ".mov", ".mkv"} and path.is_file(), f"Missing local clip: {path}")
    require(3 <= len(frames) <= 24 and all(type(f) is int and 0 <= f <= 36000 for f in frames)
            and frames == sorted(set(frames)), "Use 3–24 distinct, ordered local sample frames")
    select = "+".join(f"eq(n\\,{n})" for n in frames)
    proc = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file,pipe",
                           "-i", str(path), "-map", "0:v:0", "-vf", f"select={select},scale=360:-2",
                           "-fps_mode", "passthrough", "-frames:v", str(len(frames)), "-c:v", "png",
                           "-f", "image2pipe", "pipe:1"], capture_output=True, timeout=75, check=True)
    end = b"\x00\x00\x00\x00IEND\xaeB\x60\x82"
    pieces = proc.stdout.split(end)
    require(len(pieces) == len(frames) + 1 and not pieces[-1], "Some sample frames are outside the clip")
    return [piece + end for piece in pieces[:-1]]


def _build_contact_sheet(frames: list[int], images: list[bytes], cols: int = 4) -> bytes:
    opened = [Image.open(io.BytesIO(raw)).convert("RGB") for raw in images]
    w, h = opened[0].size
    label_h, gap = 28, 6
    rows = math.ceil(len(opened) / cols)
    sheet = Image.new("RGB", (cols * (w + gap) + gap, rows * (h + label_h + gap) + gap), (18, 22, 30))
    draw = ImageDraw.Draw(sheet)
    for idx, (fnum, im) in enumerate(zip(frames, opened)):
        x = gap + (idx % cols) * (w + gap)
        y = gap + (idx // cols) * (h + label_h + gap)
        sheet.paste(im, (x, y))
        draw.text((x + 4, y + h + 6), f"f{fnum}", fill=(245, 245, 250))
    buf = io.BytesIO()
    sheet.save(buf, format="PNG")
    return buf.getvalue()


def _measure_sample_diffs(frames: list[int], images: list[bytes]) -> dict:
    grays = [Image.open(io.BytesIO(raw)).convert("L") for raw in images]
    diffs = []
    holds = 0
    for i in range(1, len(grays)):
        d = ImageStat.Stat(ImageChops.difference(grays[i - 1], grays[i])).mean[0]
        diffs.append(round(d, 3))
        if frames[i] == frames[i - 1] + 1 and d < 1.2:
            holds += 1
    return {
        "consecutivePairs": sum(1 for i in range(1, len(frames)) if frames[i] == frames[i - 1] + 1),
        "duplicateHoldCount": holds,
        "meanDiff": round(sum(diffs) / len(diffs), 3) if diffs else 0.0,
        "diffs": diffs,
    }


def sample(ws, clip, frames, make_sheet: bool = True):
    path = inside(ws, clip)
    images = decode_frames(path, frames)
    folder = inside(ws, "projects/_local_media/action-study/" + file_hash(path)[:16])
    folder.mkdir(parents=True, exist_ok=True)
    result = []
    for f, image in zip(frames, images):
        dest = folder / f"f{f}.png"
        dest.write_bytes(image)
        result.append({"frame": f, "sha256": digest(image), "inspect": dest.relative_to(ws).as_posix()})
    sheet_rel = None
    if make_sheet and len(frames) >= 3:
        sheet_dest = folder / f"sheet_{frames[0]}_{frames[-1]}.png"
        sheet_dest.write_bytes(_build_contact_sheet(frames, images))
        sheet_rel = sheet_dest.relative_to(ws).as_posix()
    return {
        "samples": result,
        "contactSheet": sheet_rel,
        "measuredTiming": _measure_sample_diffs(frames, images),
    }


def visual(path, board=False, required_panels: set[str] | None = None):
    if board and path.suffix.lower() == ".svg":
        root = ET.parse(path).getroot()
        tags = [el.tag.rsplit("}", 1)[-1] for el in root.iter()]
        require(tags[0] == "svg" and sum(t in {"path", "circle", "rect", "polygon", "line"} for t in tags) >= 3,
                "Empty SVG board")
        if required_panels:
            svg_text = path.read_text(encoding="utf-8-sig")
            missing = sorted(p for p in required_panels if p not in svg_text)
            require(not missing, f"SVG board missing panel labels: {missing}")
    else:
        with Image.open(path) as img:
            require(min(img.size) >= 64, f"Unusable image: {path}")
            img.verify()
        with Image.open(path) as img:
            require(img.convert("RGBA").getbbox() and any(a < b for a, b in img.convert("RGB").getextrema()),
                    f"Blank image: {path}")
    return file_hash(path)


def check_references(ws, references, files, *, offline=False):
    ids = {}
    for ref in references:
        key = ref["id"]
        url = urlparse(ref["url"])
        require(re.fullmatch(r"[\w-]{11}", key, flags=re.ASCII) and key not in ids
                and url.scheme == "https" and url.hostname in {"youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"}
                and ((url.hostname == "youtu.be" and url.path == "/" + key) or url.path == "/shorts/" + key
                     or (url.path == "/watch" and parse_qs(url.query).get("v") == [key])),
                f"Invalid or inconsistent YouTube URL for {key}")
        clip = inside(ws, ref["clip"])
        require(key in clip.parts or key in clip.stem, f"Clip path does not identify {key}")
        samples = ref["samples"]
        frames = [s["frame"] for s in samples]
        require(all(type(f) is int and 0 <= f <= 36000 for f in frames) and frames == sorted(set(frames))
                and all(re.fullmatch("[a-f0-9]{64}", s["sha256"]) for s in samples), "Invalid sample frame or digest")
        require(3 <= len(samples) <= 24 and all(words(s["observed"]) for s in samples)
                and len({s["observed"].strip().casefold() for s in samples}) >= 2, f"Missing sample observations: {key}")
        require(len({s["sha256"] for s in samples}) >= 2, f"Still samples cannot establish motion: {key}")
        if not offline:
            images = decode_frames(clip, frames)
            require([digest(img) for img in images] == [s["sha256"] for s in samples],
                    f"Sample digest mismatch. Inspect the decoded frames again: {key}")
            files[ref["clip"]] = file_hash(clip)
        ids[key] = set(frames)
    require(ids, "At least one observed motion reference is required")
    return ids


def is_reference_frame(plan, checksum):
    return any(s["sha256"] == checksum for ref in plan["references"] for s in ref["samples"])


def rejected_captions(captions, lessons):
    normalize = lambda s: re.sub(r"[\W_]+", "", s.casefold())
    rejected = {normalize(text) for rule in lessons.values() for text in rule.get("rejectText", [])}
    return [c["text"] for c in captions if normalize(c["text"]) in rejected]


def check_caption(captions, lessons):
    disallowed = rejected_captions(captions, lessons)
    require(not disallowed, f"Rejected caption: {disallowed}")
    for caption in captions:
        require(words(caption["text"]), "Empty caption")
        require(caption.get("purpose") in {"dialogue", "offscreen-context", "accessibility"}
                and words(caption.get("lostWithout")), "Caption needs a purpose and lostWithout explanation")


def check_shots(plan, ids, limits, lessons, wide_limit, profile: dict | None = None):
    shots = plan["shots"]
    require(shots, "No shots planned")
    profile = profile or {}
    require_wide = profile.get("requireWide", True)
    min_wide_frames = profile.get("minWideFrames", 1)
    effective_wide_limit = profile.get("maxWideShare", wide_limit)
    start, end = limits
    for shot in shots:
        a, b = shot["frames"]
        require(type(a) is int and type(b) is int and a == start and a <= b <= end, f"Shot gap/overlap at {start}")
        require(shot["ref"] in ids and all(words(shot[k]) for k in ("angle", "move", "purpose", "action"))
                and isinstance(shot["panel"], str) and shot["panel"].strip(), f"Missing source, panel, staging or purpose at {a}")
        evidence = shot.get("evidence", [])
        require(len(set(evidence)) >= 2 and set(evidence) <= ids[shot["ref"]], f"Unobserved evidence at {a}")
        require(shot["framing"] in {"wide", "medium", "close", "insert"} and number(shot["maxShare"])
                and shot["maxShare"] > 0, f"Invalid framing at {a}")
        if shot["framing"] == "wide":
            require(shot["maxShare"] <= effective_wide_limit, f"Wide target exceeds project limit of {effective_wide_limit:.0%}")
        start = b + 1
    require(start == end + 1, "Cover the full range")
    if require_wide:
        require(any(s["framing"] == "wide" and (s["frames"][1] - s["frames"][0] + 1) >= min_wide_frames for s in shots),
                f"Include a wide shot of at least {min_wide_frames} frames")
    require(len({s["action"].strip().casefold() for s in shots}) >= 2, "Repeated action without a change")
    require(len({s["panel"] for s in shots}) >= 2, "Single panel does not demonstrate a change")
    for key in active_editorial_lessons(lessons):
        entry = plan["apply"].get(key, {})
        require(words(entry.get("change")) and type(entry.get("frame")) is int
                and limits[0] <= entry["frame"] <= end, f"Apply lesson {key} at a specific frame")
    check_caption(plan["captions"], lessons)


def check_story(story, limits):
    """Validate timing and existence, never assume an idea is entertaining."""
    start, end = limits
    require(isinstance(story, dict) and all(words(story.get(k)) for k in ('character', 'goal')),
            'One Detail story needs a character and a visible goal')
    previous = start - 1
    seen = set()
    for key in ('opening', 'reaction', 'turn', 'payoff'):
        beat = story.get(key)
        require(isinstance(beat, list) and len(beat) == 2 and type(beat[0]) is int
                and previous < beat[0] <= end and words(beat[1]) and beat[1].strip().casefold() not in seen,
                f'Missing, repeated or out-of-order story beat: {key}')
        previous = beat[0]
        seen.add(beat[1].strip().casefold())
    require(story['opening'][0] == start, 'Stage the opening on the first frame')
    require(story['reaction'][0] < start + 300, 'Show a reaction within the first 10 seconds')


def check_actor_motion(tracks, limits):
    """Object-space landmarks in design pixels. Null means offstage, not movement."""
    start, end = limits
    count = end - start + 1
    require(isinstance(tracks, list) and tracks, 'Missing One Detail actorTracks')
    moved = [False] * max(1, count - 9)
    for track in tracks:
        points = track.get('xy')
        require(words(track.get('subject')) and track.get('space') == 'pre-camera'
                and isinstance(points, list) and len(points) == count, 'Invalid pre-camera actor track')
        require(all(p is None or (isinstance(p, list) and len(p) == 2 and all(map(number, p)))
                    for p in points), 'Invalid actor coordinates')
        for i in range(len(moved)):
            if moved[i]:
                continue
            window = points[i:i+10]
            # Do not bridge an invisible interval as a teleport or count subpixel jitter.
            anchor = None
            for point in window:
                if point is None or anchor is None:
                    anchor = point
                elif math.dist(point, anchor) >= 1:
                    moved[i] = True
                    break
    for i, active in enumerate(moved):
        require(active, f'No subject motion at frames {start+i}..{min(end, start+i+9)}')


def check_motion(sample_data, limits, *, mechanism=False):
    """One or more deliberately accented beats, rejecting uniform drift and teleport glitches."""
    start, positions = sample_data["start"], sample_data["values"]
    joints = {"spindle"} if mechanism else {"hip", "head", "wristL", "wristR", "ankleL", "ankleR"}
    require(sample_data["joint"] in joints
            and sample_data["axis"] in {"x", "y"}, "Measure a joint before camera projection")
    require(type(start) is int and limits[0] <= start and start + len(positions) - 1 <= limits[1]
            and len(positions) >= 6 and all(number(x) for x in positions), "Missing consecutive joint samples")
    gaps = [abs(a - b) for a, b in zip(positions, positions[1:])]
    require(max(gaps) > 0 and min(gaps) <= .5 * max(gaps),
            "Uniform spacing in the selected accent. Inspect anticipation, contact and recovery")
    require(max(gaps) <= 120, "Unrealistic single-frame jump in motion sample")


def parse_playback(val):
    if words(val):
        return "observed", val
    if isinstance(val, dict):
        if val.get("observed") is False and words(val.get("note", "pending")):
            return "pending", val
        if val.get("observed") is True and words(val.get("note", "")):
            return "observed", val
    raise ValueError("Missing real-time playback observation or pending status")


def prepare_inputs(ws, project, folder, config, scope, lessons, offline):
    plan = read(folder / "plan.json")
    limits = config["scopes"][scope]
    if 'one-detail' in config.get('tags', []):
        check_story(plan.get('story'), limits)
    profile = config.get("framingProfiles", {}).get(scope, {})
    beats = read(project / "beat_sheet.json")
    require(beats["fps"] == 30 and limits[1] < beats["frames"], "Beat sheet timing mismatch")
    env_path = project / "blueprints/environment_spec.json"
    env = read(env_path)
    scene = env.get("street", env)
    require(env["palette"] and env["colliders"] and scene["props"] and scene["light"], "Incomplete environment spec")
    files = {}
    for src in env["sources"]:
        if not src.get("page"):
            continue
        photo = (env_path.parent / src["file"]).resolve()
        require(photo.is_relative_to(ws) and src["page"].startswith("https://") and words(src["observed"]),
                "Missing environment photo provenance")
        files[photo.relative_to(ws).as_posix()] = visual(photo)
    require(files, "Need a sourced environment photo")
    board = inside(project, plan["board"])
    require(board.is_relative_to(project / "blueprints"), "Board must be in blueprints/")
    panel_labels = {s["panel"].strip() for s in plan.get("shots", []) if isinstance(s.get("panel"), str) and s["panel"].strip()}
    board_hash = visual(board, board=True, required_panels=panel_labels if board.suffix.lower() == ".svg" else None)
    require(board_hash not in files.values(), "Board must be distinct from source photos")
    files[plan["board"]] = board_hash
    ids = check_references(ws, plan["references"], files, offline=offline)
    require(not is_reference_frame(plan, board_hash), "Board duplicates a reference frame")
    check_shots(plan, ids, limits, lessons, config.get("wideLimit", 1), profile=profile)
    if scope in config.get("rows", {}):
        actual = [f for f, _ in beats["rows"][config["rows"][scope]] if limits[0] <= f <= limits[1]]
        require(actual == [s["frames"][0] for s in plan["shots"]], "Shot starts disagree with beat sheet")
    elif scope == "opening" and "opening" in beats:
        actual = [f for f, _ in beats["opening"] if limits[0] <= f <= limits[1]]
        require(actual == [s["frames"][0] for s in plan["shots"]], "Opening shot starts disagree with beat sheet")
    receipt = {"scope": scope, "lessons": fingerprint(lessons), "plan": fingerprint(plan),
               "environment": fingerprint(env), "beats": fingerprint(beats), "files": files, "config": fingerprint(config)}
    return plan, receipt


def source_revision(ws, config, receipt):
    src = inside(ws / "remotion-studio/src/episodes", config["composition"])
    sources = {p.relative_to(ws).as_posix(): file_hash(p) for base in [src, ws / "remotion-studio/src/lib"]
               for p in sorted(base.rglob("*")) if p.is_file()}
    require((src / "index.tsx").is_file() and sources, f"No entry point for {config['composition']}")
    return fingerprint([receipt, sources])


def _resolve_auditor(ws, config, scope):
    if config.get("auditor"):
        return inside(ws, config["auditor"]), True
    if config["composition"] == "VengeanceFourPathsEp01" and scope == "wrath":
        return ws / "remotion-studio/scripts/audit_wrath.mjs", False
    return None, False


def check_qa(ws, folder, config, scope, lessons, plan, revision):
    qa = read(folder / "qa.json")
    require(qa["revision"] == revision, "QA revision changed. Recheck scene, evidence and playback")
    if 'one-detail' in config.get('tags', []):
        check_actor_motion(qa.get('actorTracks'), config['scopes'][scope])
    strip = inside(folder, qa["strip"])
    strip_hash = visual(strip)
    require(strip_hash != file_hash(folder.parents[1] / plan["board"]) and not is_reference_frame(plan, strip_hash),
            "QA strip cannot reuse the board or a reference frame")
    playback_status, _ = parse_playback(qa["playback"])
    motion_items = qa.get("motions") if isinstance(qa.get("motions"), list) else ([qa["motion"]] if "motion" in qa else [])
    if "spacing-and-acting" in lessons:
        require(motion_items, "Missing motion spacing sample(s)")
        for m in motion_items:
            check_motion(m, config["scopes"][scope], mechanism=bool(config.get("auditor")) and "mechanism" in config.get("tags", []))
    for key in active_editorial_lessons(lessons):
        require(words(qa["lessons"].get(key)), f"Missing QA result for {key}")
    require(len(qa["shots"]) == len(plan["shots"]), "Missing shot measurements")
    for target, measured in zip(plan["shots"], qa["shots"]):
        a, b = target["frames"]
        f, top, share = measured["frame"], measured["top"], measured["share"]
        require(type(f) is int and a <= f <= b and words(measured["change"]), f"Unreviewed shot at {a}")
        require(number(top) and number(share) and 0 < share <= target["maxShare"], f"Shot share exceeds target at {f}")
        if target["framing"] == "wide":
            require(0 <= top and top + share <= 1, f"Wide shot cropped at {f}")
    if scope == config.get("captionScope"):
        source = ws / "remotion-studio/src/episodes" / config["composition"] / "captions.json"
        actual = [s["text"] for s in read(source)] if source.exists() else []
        require(actual == [s["text"] for s in plan["captions"]], "Episode captions differ from plan")

    auditor_path, generalized = _resolve_auditor(ws, config, scope)
    if auditor_path is not None:
        cmd = ["node", str(auditor_path)]
        if generalized:
            cmd.extend(["--scope", scope])
        cmd.append("--samples")
        samples = json.loads(subprocess.check_output(cmd, timeout=60))
        if "spacing-and-acting" in lessons:
            for motion in motion_items:
                for i, value in enumerate(motion["values"]):
                    frame = samples[motion["start"] + i - samples[0]["f"]]
                    require(abs(frame["joints"][motion["joint"]][motion["axis"]] - value) < .1,
                            f"Joint spacing disagrees with rig at {frame['f']}")
        profile = config.get("framingProfiles", {}).get(scope, {})
        max_norm_wide = profile.get("maxNormalizedWideShare")
        stand_min = profile.get("standMinFrames", 4)
        for target, measured in zip(plan["shots"], qa["shots"]):
            a, b = target["frames"]
            rows = [s for s in samples if a <= s["f"] <= b]
            require(len(rows) == b - a + 1 and all(s["frameShare"] <= target["maxShare"] for s in rows),
                    f"Camera share exceeds plan at {a}")
            if target["framing"] == "wide":
                require(all(s["top"] >= 0 and s["bottom"] <= 1 for s in rows), f"Cropped wide shot at {a}")
                if rows and "inFrameHorizontal" in rows[0]:
                    require(all(s["inFrameHorizontal"] for s in rows), f"Horizontally cropped wide shot at {a}")
                if max_norm_wide is not None and rows and "normalizedScaleShare" in rows[0]:
                    require(all(s["normalizedScaleShare"] <= max_norm_wide for s in rows),
                            f"Wide shot normalized scale exceeds {max_norm_wide} at {a}")
            observed = rows[measured["frame"] - a]
            require(abs(observed["frameShare"] - measured["share"]) < .01 and abs(observed["top"] - measured["top"]) < .01,
                    f"Framing claim disagrees with rig at {observed['f']}")
            if target.get("poseIntent") == "upright":
                streak, best = 0, 0
                for s in rows:
                    if s["planted"] and max(s["kneeL"], s["kneeR"]) <= 12 and abs(s["lean"]) <= 8:
                        streak += 1
                        best = max(best, streak)
                    else:
                        streak = 0
                require(best >= stand_min, f"Upright pose intent not sustained ({best} < {stand_min}f) in shot {a}..{b}")
        if scope == "wrath" and not any(t.get("poseIntent") == "upright" for t in plan["shots"]):
            require(any(827 <= s["f"] <= 833 and s["planted"] and max(s["kneeL"], s["kneeR"]) <= 12
                        and abs(s["lean"]) <= 8 for s in samples), "Wrath stand still bent at f827–833")
    verify_visual_critique(ws, folder, required=False)
    return fingerprint([revision, qa, strip_hash]), playback_status


def capture_strip(ws, slug: str, scope: str, frames: list[int]):
    ws = Path(ws).resolve()
    config = policies(ws)["episodes"].get(slug)
    require(config and scope in config["scopes"], "Unregistered episode or scope")
    require(3 <= len(frames) <= 32 and frames == sorted(set(frames)), "Provide 3–32 ordered distinct frame numbers")
    project = inside(ws / "projects", slug)
    folder = inside(project, "review/" + scope)
    folder.mkdir(parents=True, exist_ok=True)
    script = ws / "remotion-studio/scripts/capture_strip.mjs"
    require(script.is_file(), "Missing remotion-studio/scripts/capture_strip.mjs")
    tmp_dir = Path(tempfile.mkdtemp(prefix="strip-raw-"))
    try:
        subprocess.run([
            "node", str(script),
            "--composition", config["composition"],
            "--frames", ",".join(str(f) for f in frames),
            "--outDir", str(tmp_dir),
        ], check=True, timeout=180)
        opened = [Image.open(tmp_dir / f"f{f}.png").convert("RGB") for f in frames]
        if scope in config.get("rows", {}):
            env = read(project / "blueprints/environment_spec.json")
            row_idx = config["rows"][scope]
            top_px = int(round(env["panels"]["rowTops"][row_idx] / 3))
            h_px = int(round(env["panels"]["rowHeights"][row_idx] / 3))
            opened = [im.crop((0, top_px, im.width, min(im.height, top_px + h_px))) for im in opened]
        cols = 4
        w, h = opened[0].size
        label_h, gap = 28, 6
        rows = math.ceil(len(opened) / cols)
        sheet = Image.new("RGB", (cols * (w + gap) + gap, rows * (h + label_h + gap) + gap), (18, 22, 30))
        draw = ImageDraw.Draw(sheet)
        for idx, (fnum, im) in enumerate(zip(frames, opened)):
            x = gap + (idx % cols) * (w + gap)
            y = gap + (idx // cols) * (h + label_h + gap)
            sheet.paste(im, (x, y))
            draw.text((x + 4, y + h + 6), f"f{fnum:04d}", fill=(245, 245, 250))
        dest = folder / "strip.png"
        sheet.save(dest, format="PNG")
        return {
            "status": "STRIP_READY",
            "strip": "strip.png",
            "path": str(dest),
            "sha256": file_hash(dest),
            "size": list(sheet.size),
            "frames": frames,
        }
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


CRITIQUE_AXES = (
    "anatomy_and_facing",
    "prop_and_vehicle_scale",
    "actor_separation",
    "environment_art_quality",
    "ground_and_horizon_continuity",
    "acting_clarity_sound_off",
)


def verify_visual_critique(ws, folder: Path, *, required: bool = False):
    critique_path = folder / "visual-critique.json"
    if not critique_path.is_file():
        require(not required, f"Missing independent 1:1 visual critique: {critique_path}")
        return None
    data = read(critique_path)
    require(words(data.get("reviewer")), "Missing independent reviewer in visual-critique.json")
    require(data.get("verdict") in {"PASS", "FAIL"}, "Invalid verdict in visual-critique.json")
    frames = data.get("frames", [])
    require(isinstance(frames, list) and len(frames) >= 3, "visual-critique.json must inspect at least 3 1:1 PNG frames")
    for entry in frames:
        img_path = inside(ws, entry["path"])
        require(img_path.is_file(), f"Missing inspected PNG: {entry['path']}")
        with Image.open(img_path) as img:
            require(img.width >= 300, f"Inspected PNG too small (<300px): {entry['path']}")
        require(file_hash(img_path) == entry.get("sha256"), f"Stale visual-critique.json: PNG changed since audit ({entry['path']})")
    checks = data.get("checks", {})
    for axis in CRITIQUE_AXES:
        require(checks.get(axis) in {"PASS", "FAIL"}, f"Missing or invalid check axis '{axis}' in visual-critique.json")
    defects = data.get("defects", [])
    require(data["verdict"] == "PASS", f"Visual critic returned FAIL: {defects}")
    failed_axes = [ax for ax in CRITIQUE_AXES if checks.get(ax) != "PASS"]
    require(not failed_axes, f"Visual critic failed axes: {failed_axes}")
    blockers = [d for d in defects if isinstance(d, dict) and d.get("severity") == "blocker"]
    require(not blockers, f"Visual critic reported blocker defects: {blockers}")
    return {"status": "CRITIQUE_PASS", "reviewer": data["reviewer"], "frames": len(frames)}


def approve(ws, slug: str, source_ref: str):
    ws = Path(ws).resolve()
    require(words(source_ref), "Provide a concrete user feedback source_ref")
    config = policies(ws)["episodes"].get(slug)
    require(config, f"Unregistered episode: {slug}")
    checks = {s: review(ws, slug, s, "check") for s in config["scopes"]}
    errors = {s: v.get("error", v.get("status")) for s, v in checks.items() if v["status"] != "REVIEW_REQUIRED"}
    require(not errors, f"Cannot approve until all scopes reach REVIEW_REQUIRED: {errors}")
    approval = {
        "approved": True,
        "source_type": "user_feedback",
        "source_ref": source_ref.strip(),
        "approved_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "revisions": {s: v["reviewId"] for s, v in checks.items()},
    }
    dest = ws / "projects" / slug / "review/approval.json"
    dest.write_text(json.dumps(approval, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return {"status": "APPROVED", "path": str(dest), "revisions": approval["revisions"]}


ERRORS = (ValueError, TypeError, KeyError, IndexError, AttributeError, OSError, ET.ParseError, subprocess.SubprocessError)


def review(ws, slug, scope, stage="context", *, offline=False):
    """No automatic approval. Successful check hands the current evidence to the reviewer."""
    result = {"slug": slug, "scope": scope, "status": "BLOCKED"}
    try:
        ws = Path(ws).resolve()
        config = policies(ws)["episodes"].get(slug)
        require(config and scope in config["scopes"], "Unregistered episode or scope in projects/_channel/action-review.json")
        project = inside(ws / "projects", slug)
        folder = inside(project, "review/" + scope)
        ep_tags = set(config["tags"]) if "tags" in config else None
        lessons = load_lessons(ws, slug, scope, episode_tags=ep_tags)
        result.update(lessons=lessons, frames=config["scopes"][scope], folder=str(folder))
        if stage == "context":
            result["findings"] = []
            if scope == config.get("captionScope"):
                captions = ws / "remotion-studio/src/episodes" / config["composition"] / "captions.json"
                if captions.exists():
                    for line in rejected_captions(read(captions), lessons):
                        result["findings"].append(f"Rejected caption still in source: {line}")
            auditor_path, generalized = _resolve_auditor(ws, config, scope)
            if auditor_path is not None:
                cmd = ["node", str(auditor_path)]
                if generalized:
                    cmd.extend(["--scope", scope])
                report = json.loads(subprocess.check_output(cmd, timeout=60))
                result["findings"].extend(report.get("issues", []))
                if scope == config.get("captionScope") and "renderedTexts" in report:
                    rendered_caps = [{"text": t} for t in report["renderedTexts"]]
                    for line in rejected_captions(rendered_caps, lessons):
                        msg = f"Rejected caption in rendered text: {line}"
                        if msg not in result["findings"]:
                            result["findings"].append(msg)
            return {**result, "status": "CONTEXT_ONLY"}
        require(stage in {"prepare", "check"}, "Choose context, prepare or check")
        require(not offline or stage == "check", "Offline preparation is forbidden")
        plan, receipt = prepare_inputs(ws, project, folder, config, scope, lessons, offline)
        record = folder / "prepared.json"
        if stage == "prepare":
            folder.mkdir(parents=True, exist_ok=True)
            payload = dict(receipt)
            payload["_meta"] = {
                "preparedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "preEditSourceRevision": source_revision(ws, config, receipt),
            }
            record.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf8")
            return {**result, "status": "PREPARED", "receipt": str(record)}
        prior = read(record)
        prior_receipt = {k: v for k, v in prior.items() if k != "_meta"}
        if offline:
            # CI does not need any third-party raw clips. Trust only the preflight's pinned hashes.
            for ref in plan["references"]:
                receipt["files"][ref["clip"]] = prior_receipt["files"][ref["clip"]]
        require(receipt == prior_receipt, "Stale preparation. Review changed inputs and prepare again")
        result["revision"] = source_revision(ws, config, receipt)
        review_id, playback_status = check_qa(ws, folder, config, scope, lessons, plan, result["revision"])
        result["reviewId"] = review_id
        result["status"] = "STUDIO_REVIEW_PENDING" if playback_status == "pending" else "REVIEW_REQUIRED"
    except ERRORS as exc:
        result["error"] = str(exc)
    return result


def release(ws, composition, *, offline=False):
    try:
        policy = policies(ws)
        if composition in policy.get("exempt", []):
            return {"status": "EXEMPT", "composition": composition}
        matches = [(slug, config) for slug, config in policy["episodes"].items() if config["composition"] == composition]
        require(len(matches) == 1, f"Composition {composition} needs one registered project")
        slug, config = matches[0]
        checks = {s: review(ws, slug, s, "check", offline=offline) for s in config["scopes"]}
        errors = {s: v.get("error", v.get("status", "Review blocked")) for s, v in checks.items() if v["status"] != "REVIEW_REQUIRED"}
        if errors:
            return {"status": "BLOCKED", "errors": errors}
        require(checks, "Empty review scope list")
        ids = {s: v["reviewId"] for s, v in checks.items()}
        approval = read(ws / "projects" / slug / "review/approval.json")
        require(approval["approved"] is True and approval["source_type"] == "user_feedback"
                and words(approval["source_ref"]) and approval["revisions"] == ids,
                "Missing or stale explicit user approval for these review IDs")
        return {"status": "READY", "revisions": ids, "props": config.get("props", {})}
    except ERRORS as exc:
        return {"status": "BLOCKED", "error": str(exc)}
