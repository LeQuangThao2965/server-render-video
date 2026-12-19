"""Episode scaffolding, validation, and cloud SSR dispatch for shorts-forge."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from .memory_store import resolve_workspace
from .action_review import ERRORS, policies, release

KEBAB_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def _to_pascal_case(slug: str) -> str:
    return "".join(part.capitalize() for part in slug.split("-") if part)


def shorts_project_init(
    slug: str,
    title: str,
    theme: str,
    duration_seconds: int = 45,
    music_genre: str = "phonk",
    workspace_dir: str | None = None,
) -> dict[str, Any]:
    """Initialize a 30fps 1080x1920 Shorts episode project and optional Remotion scaffold."""
    if not slug or not KEBAB_RE.match(slug):
        raise ValueError(
            f"Invalid slug '{slug}'. Must be lowercase kebab-case (e.g. 'neon-drift-01')."
        )
    if duration_seconds <= 0 or duration_seconds > 180:
        raise ValueError("duration_seconds must be between 1 and 180.")

    ws = resolve_workspace(workspace_dir)
    proj_dir = ws / "projects" / slug
    ep = ws / "remotion-studio" / "src" / "episodes" / _to_pascal_case(slug)
    for directory in (proj_dir, ep):
        if directory.exists() and any(directory.iterdir()):
            raise FileExistsError(f"Refusing to overwrite existing work: {directory}. Resume using review.py context.")
    for sub in ("blueprints", "audio", "out"):
        (proj_dir / sub).mkdir(parents=True, exist_ok=True)

    fps = 30
    width = 1080
    height = 1920
    total_frames = duration_seconds * fps

    brief = {
        "slug": slug,
        "title": title,
        "theme": theme,
        "fps": fps,
        "width": width,
        "height": height,
        "durationSeconds": duration_seconds,
        "totalFrames": total_frames,
        "musicGenre": music_genre,
    }
    (proj_dir / "brief.json").write_text(json.dumps(brief, indent=2), encoding="utf-8")

    candidates = {"slug": slug, "candidates": []}
    (proj_dir / "candidates.json").write_text(
        json.dumps(candidates, indent=2), encoding="utf-8"
    )

    storyboard = {
        "slug": slug,
        "fps": fps,
        "totalFrames": total_frames,
        "scenes": [],
    }
    (proj_dir / "storyboard.json").write_text(
        json.dumps(storyboard, indent=2), encoding="utf-8"
    )

    cue_sheet = {
        "slug": slug,
        "fps": fps,
        "musicGenre": music_genre,
        "cues": [],
    }
    (proj_dir / "audio-cue-sheet.json").write_text(
        json.dumps(cue_sheet, indent=2), encoding="utf-8"
    )

    remotion_scaffolded = False
    pascal = _to_pascal_case(slug)
    remotion_dir = ws / "remotion-studio"
    if remotion_dir.exists() and remotion_dir.is_dir():
        ep_dir = remotion_dir / "src" / "episodes" / pascal
        ep_dir.mkdir(parents=True, exist_ok=True)

        schema_ts = (
            'import { z } from "zod";\n\n'
            f"export const {pascal}Schema = z.object({{\n"
            '  title: z.string().default("' + title.replace('"', '\\"') + '"),\n'
            "});\n\n"
            f"export type {pascal}Props = z.infer<typeof {pascal}Schema>;\n"
        )
        (ep_dir / "schema.ts").write_text(schema_ts, encoding="utf-8")

        index_tsx = (
            'import React from "react";\n'
            'import { AbsoluteFill } from "remotion";\n'
            f'import type {{ {pascal}Props }} from "./schema";\n\n'
            f"export const {pascal}: React.FC<{pascal}Props> = ({{ title }}) => {{\n"
            "  return (\n"
            '    <AbsoluteFill style={{ backgroundColor: "#0a0a0f", color: "#fff", justifyContent: "center", alignItems: "center" }}>\n'
            "      <h1>{title}</h1>\n"
            "    </AbsoluteFill>\n"
            "  );\n"
            "};\n"
        )
        (ep_dir / "index.tsx").write_text(index_tsx, encoding="utf-8")

        registry_path = remotion_dir / "src" / "episodes" / "registry.ts"
        registry_path.parent.mkdir(parents=True, exist_ok=True)
        existing_reg = (
            registry_path.read_text(encoding="utf-8")
            if registry_path.exists()
            else "// Auto-generated episode registry\nexport const EPISODES: string[] = [];\n"
        )
        if f'"{pascal}"' not in existing_reg:
            existing_reg += f'// Registered: "{pascal}" ({slug})\n'
            registry_path.write_text(existing_reg, encoding="utf-8")
        remotion_scaffolded = True

    return {
        "status": "ok",
        "slug": slug,
        "pascalName": pascal,
        "projectDir": str(proj_dir),
        "remotionScaffolded": remotion_scaffolded,
        "review": "Scaffold only. Register action scopes in projects/_channel/action-review.json and run review.py context before planning.",
    }


def shorts_validate_episode(
    slug: str,
    workspace_dir: str | None = None,
) -> dict[str, Any]:
    """Validate an episode's project files and Remotion registration."""
    ws = resolve_workspace(workspace_dir)
    proj_dir = ws / "projects" / slug
    errors: list[str] = []
    warnings: list[str] = []

    if not proj_dir.exists():
        return {
            "status": "FAIL",
            "errors": [f"Project directory not found: {proj_dir}"],
            "warnings": [],
            "summary": {"slug": slug},
        }

    # A registered action production uses its timed shot plan and environment
    # instead of requiring a second storyboard or an audio file for silent work.
    managed = None
    if (ws / "projects/_channel/action-review.json").is_file():
        try:
            managed = policies(ws)["episodes"].get(slug)
            if not managed:
                errors.append("Unregistered project. Register the episode and its review scopes.")
        except ERRORS as exc:
            errors.append(f"Invalid review policy: {exc}")
    required_json = ["beat_sheet.json", "blueprints/environment_spec.json"] if managed else [
        "brief.json",
        "candidates.json",
        "storyboard.json",
        "audio-cue-sheet.json",
    ]
    parsed: dict[str, Any] = {}
    for fname in required_json:
        fpath = proj_dir / fname
        if not fpath.exists():
            errors.append(f"Missing required file: {fname}")
            continue
        try:
            parsed[fname] = json.loads(fpath.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"Invalid JSON in {fname}: {exc}")

    brief = parsed.get("brief.json", {})
    if brief:
        if brief.get("fps") != 30:
            errors.append(f"brief.json fps must be 30, got {brief.get('fps')}.")
        if brief.get("width") != 1080 or brief.get("height") != 1920:
            errors.append(
                f"brief.json resolution must be 1080x1920, got {brief.get('width')}x{brief.get('height')}."
            )
        if not isinstance(brief.get("durationSeconds"), (int, float)) or brief["durationSeconds"] <= 0:
            errors.append("brief.json durationSeconds must be > 0.")

    if not managed and not parsed.get("storyboard.json", {}).get("scenes"):
        errors.append("Empty storyboard. Scaffold is not ready for dispatch.")
    gate = None
    if managed:
        gate = release(ws, managed["composition"])
        if gate["status"] != "READY":
            errors.append("Action review is incomplete. Inspect the review field.")
    remotion_dir = ws / "remotion-studio"
    if remotion_dir.exists():
        pascal = managed["composition"] if managed else _to_pascal_case(slug)
        ep_dir = remotion_dir / "src" / "episodes" / pascal
        if not (ep_dir / "index.tsx").exists():
            warnings.append(f"Missing Remotion component: {ep_dir / 'index.tsx'}")
        if not managed and not (ep_dir / "schema.ts").exists():
            warnings.append(f"Missing Remotion schema: {ep_dir / 'schema.ts'}")

    status = "PASS" if not errors else "FAIL"
    return {
        "status": status,
        "review": gate,
        "errors": errors,
        "warnings": warnings,
        "summary": {
            "slug": slug,
            "projectDir": str(proj_dir),
            "filesChecked": len(required_json),
        },
    }


def shorts_dispatch_ssr(
    slug: str,
    composition_id: str,
    backend: str = "github-actions",
    props_json: str | None = None,
    dry_run: bool = True,
    workspace_dir: str | None = None,
) -> dict[str, Any]:
    """Validate an episode and prepare/dispatch a cloud SSR render (never local)."""
    validation = shorts_validate_episode(slug, workspace_dir=workspace_dir)
    if validation["status"] != "PASS":
        return {
            "status": "FAIL",
            "reason": "Episode validation failed before SSR dispatch.",
            "validation": validation,
        }

    props: dict[str, Any] = {}
    ws = resolve_workspace(workspace_dir)
    if validation.get("review") and policies(ws)["episodes"][slug]["composition"] != composition_id:
        return {"status": "FAIL", "reason": "Composition does not match the reviewed episode."}
    if props_json:
        try:
            props = json.loads(props_json)
        except json.JSONDecodeError as exc:
            return {
                "status": "FAIL",
                "reason": f"Invalid props_json: {exc}",
            }

    if validation.get("review") and validation["review"]["props"] != props:
        return {"status": "FAIL", "reason": "Props differ from reviewed settings."}
    payload = {
        "slug": slug,
        "compositionId": composition_id,
        "backend": backend,
        "props": props,
        "dryRun": dry_run,
        "localRenderBlocked": True,
    }

    return {
        "status": "DRY_RUN" if dry_run else "DISPATCHED",
        "payload": payload,
        "validation": validation,
    }
