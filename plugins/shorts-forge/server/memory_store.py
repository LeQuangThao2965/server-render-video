"""Truth-only persistent memory store for shorts-forge."""

from __future__ import annotations

import os
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PLUGIN_ROOT = Path(__file__).resolve().parent.parent

VALID_SOURCE_TYPES = frozenset({
    "tube_pulse",
    "web_search",
    "antigravity_deep_research",
    "youtube_public",
    "google_trends",
    "local_production_run",
    "user_feedback",
})

VALID_CONFIDENCE_LEVELS = frozenset({
    "verified_data",
    "observed_pattern",
    "experiment_result",
})

PLACEHOLDER_PATTERNS = (
    re.compile(r"\bTBD\b", re.IGNORECASE),
    re.compile(r"\bTODO\b", re.IGNORECASE),
    re.compile(r"example\.com", re.IGNORECASE),
    re.compile(r"\bplaceholder\b", re.IGNORECASE),
    re.compile(r"\bfake\b", re.IGNORECASE),
)


def resolve_workspace(workspace_dir: str | None = None) -> Path:
    """Resolve the workspace root from argument, env var, or plugin parent."""
    if workspace_dir and workspace_dir.strip():
        return Path(workspace_dir).expanduser().resolve()
    env_ws = os.environ.get("SHORTS_FORGE_WORKSPACE", "").strip()
    if env_ws:
        return Path(env_ws).expanduser().resolve()
    return PLUGIN_ROOT.parent.parent


def _check_placeholders(fields: dict[str, str]) -> list[str]:
    """Return a list of validation errors for any placeholder strings found."""
    errors: list[str] = []
    for name, value in fields.items():
        for pattern in PLACEHOLDER_PATTERNS:
            if pattern.search(value):
                errors.append(
                    f"Field '{name}' contains disallowed placeholder matching '{pattern.pattern}'."
                )
                break
    return errors


def _memory_root(workspace_dir: str | None = None) -> Path:
    return resolve_workspace(workspace_dir) / "shorts-memory"


def _parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    """Extract simple key: value frontmatter and body from a markdown file."""
    if not text.startswith("---"):
        return {}, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}, text
    meta: dict[str, str] = {}
    for line in parts[1].splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    return meta, parts[2].lstrip("\r\n")


def _rebuild_index(mem_root: Path) -> list[dict[str, str]]:
    """Scan shorts-memory/ and rewrite INDEX.md deterministically."""
    mem_root.mkdir(parents=True, exist_ok=True)
    entries: list[dict[str, str]] = []

    for md_file in sorted(mem_root.rglob("*.md")):
        if md_file.name.upper() == "INDEX.MD" and md_file.parent == mem_root:
            continue
        rel = md_file.relative_to(mem_root).as_posix()
        category = md_file.parent.relative_to(mem_root).as_posix() if md_file.parent != mem_root else "general"
        text = md_file.read_text(encoding="utf-8", errors="replace")
        meta, _ = _parse_frontmatter(text)
        title = meta.get("title") or md_file.stem
        source_type = meta.get("source_type", "unknown")
        confidence = meta.get("confidence", "unknown")
        observed_at = meta.get("observed_at", "")
        entries.append({
            "path": rel,
            "category": category,
            "title": title,
            "source_type": source_type,
            "confidence": confidence,
            "observed_at": observed_at,
        })

    lines = [
        "# Shorts Memory Index",
        "",
        f"Total entries: {len(entries)}",
        "",
        "| Category | Title | Source Type | Confidence | Observed At | Path |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for e in entries:
        lines.append(
            f"| {e['category']} | {e['title']} | {e['source_type']} | {e['confidence']} | {e['observed_at']} | `{e['path']}` |"
        )
    lines.append("")
    (mem_root / "INDEX.md").write_text("\n".join(lines), encoding="utf-8")
    return entries


def shorts_memory_index(workspace_dir: str | None = None) -> dict[str, Any]:
    """Index all truth-only memory files and update shorts-memory/INDEX.md."""
    mem_root = _memory_root(workspace_dir)
    entries = _rebuild_index(mem_root)
    return {
        "status": "ok",
        "memory_root": str(mem_root),
        "index_path": str(mem_root / "INDEX.md"),
        "count": len(entries),
        "entries": entries,
    }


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
) -> dict[str, Any]:
    """Write or append a truth-only memory entry after strict validation."""
    errors: list[str] = []

    if not category or not category.strip():
        errors.append("category must be non-empty.")
    if not filename or not filename.strip():
        errors.append("filename must be non-empty.")
    if not title or not title.strip():
        errors.append("title must be non-empty.")
    if not content or not content.strip():
        errors.append("content must be non-empty.")
    if not source_ref or not source_ref.strip():
        errors.append("source_ref is required and must be non-empty.")
    if source_type not in VALID_SOURCE_TYPES:
        errors.append(
            f"Invalid source_type '{source_type}'. Must be one of: {sorted(VALID_SOURCE_TYPES)}."
        )
    if confidence not in VALID_CONFIDENCE_LEVELS:
        errors.append(
            f"Invalid confidence '{confidence}'. Must be one of: {sorted(VALID_CONFIDENCE_LEVELS)}."
        )

    fields_to_check = {
        "category": category or "",
        "filename": filename or "",
        "title": title or "",
        "content": content or "",
        "source_ref": source_ref or "",
    }
    if tags:
        fields_to_check["tags"] = " ".join(tags)
    errors.extend(_check_placeholders(fields_to_check))

    if errors:
        raise ValueError("Truth-only validation failed: " + " ".join(errors))

    safe_cat = re.sub(r"[^a-zA-Z0-9_-]", "-", category.strip().lower()).strip("-") or "general"
    safe_name = filename.strip()
    if not safe_name.endswith(".md"):
        safe_name += ".md"
    safe_name = Path(safe_name).name

    obs = (observed_at or "").strip() or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    tag_str = ", ".join(tags) if tags else ""

    mem_root = _memory_root(workspace_dir)
    target_dir = mem_root / safe_cat
    target_dir.mkdir(parents=True, exist_ok=True)
    target_path = target_dir / safe_name

    if append and target_path.exists():
        existing = target_path.read_text(encoding="utf-8", errors="replace").rstrip()
        addition = f"\n\n## Update ({obs})\n- source_type: {source_type}\n- source_ref: {source_ref}\n- confidence: {confidence}\n\n{content.strip()}\n"
        target_path.write_text(existing + addition, encoding="utf-8")
    else:
        frontmatter = [
            "---",
            f"title: {title.strip()}",
            f"category: {safe_cat}",
            f"source_type: {source_type}",
            f"source_ref: {source_ref.strip()}",
            f"confidence: {confidence}",
            f"observed_at: {obs}",
            f"tags: [{tag_str}]",
            "---",
            "",
            f"# {title.strip()}",
            "",
            content.strip(),
            "",
        ]
        target_path.write_text("\n".join(frontmatter), encoding="utf-8")

    entries = _rebuild_index(mem_root)
    return {
        "status": "ok",
        "path": str(target_path),
        "relative_path": target_path.relative_to(mem_root).as_posix(),
        "index_count": len(entries),
    }


def shorts_memory_search(
    query: str,
    category: str | None = None,
    max_results: int = 10,
    workspace_dir: str | None = None,
) -> dict[str, Any]:
    """Search truth-only memory files by keyword."""
    if not query or not query.strip():
        return {"status": "ok", "query": query, "results": []}

    mem_root = _memory_root(workspace_dir)
    if not mem_root.exists():
        return {"status": "ok", "query": query, "results": []}

    terms = [t.lower() for t in query.strip().split() if t.strip()]
    results: list[dict[str, Any]] = []

    for md_file in sorted(mem_root.rglob("*.md")):
        if md_file.name.upper() == "INDEX.MD" and md_file.parent == mem_root:
            continue
        rel_cat = md_file.parent.relative_to(mem_root).as_posix() if md_file.parent != mem_root else "general"
        if category and rel_cat.lower() != category.strip().lower():
            continue

        text = md_file.read_text(encoding="utf-8", errors="replace")
        lower_text = text.lower()
        score = sum(lower_text.count(term) for term in terms)
        if score <= 0:
            continue

        meta, body = _parse_frontmatter(text)
        snippet = body.strip().replace("\n", " ")[:240]
        results.append({
            "path": md_file.relative_to(mem_root).as_posix(),
            "category": rel_cat,
            "title": meta.get("title", md_file.stem),
            "source_type": meta.get("source_type", ""),
            "confidence": meta.get("confidence", ""),
            "score": score,
            "snippet": snippet,
        })

    results.sort(key=lambda r: (-r["score"], r["path"]))
    return {
        "status": "ok",
        "query": query,
        "count": min(len(results), max_results),
        "results": results[:max_results],
    }
