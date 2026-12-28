#!/usr/bin/env python3
"""Deterministic Lauren Tan Floor 1-3 lint gate for monetize-youtube-channel.

Checks:
  1. AGENTS.md exists and stays <= MAX_AGENTS_CHARS (forces scripts/tests instead of prose bloat).
  2. FEATURE_MAP.md exists (Floor 1 fast navigation).
  3. All plugins/*/skills/*/SKILL.md have valid YAML frontmatter matching folder name.
  4. Optional --with-tests runs scripts/test_hermes_studio.py.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
MAX_AGENTS_CHARS = 4500


def check_frontmatter(skill_md: Path) -> str | None:
    import yaml
    raw = skill_md.read_text(encoding="utf-8-sig")
    if not raw.startswith("---\n"):
        return "missing leading ---"
    hdr, sep, body = raw[4:].partition("\n---\n")
    if not sep or not body.strip():
        return "malformed frontmatter or empty body"
    try:
        data = yaml.safe_load(hdr)
    except yaml.YAMLError as exc:
        return f"invalid YAML: {exc}"
    if not isinstance(data, dict):
        return "frontmatter is not a mapping"
    if data.get("name") != skill_md.parent.name:
        return f"name {data.get('name')!r} != folder {skill_md.parent.name!r}"
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", skill_md.parent.name):
        return f"invalid folder name {skill_md.parent.name!r}"
    desc = data.get("description")
    if not isinstance(desc, str) or not (0 < len(desc) <= 1024):
        return "description missing or > 1024 chars"
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--with-tests", action="store_true", help="Also run scripts/test_hermes_studio.py")
    args = parser.parse_args()

    errors: list[str] = []

    agents_md = ROOT / "AGENTS.md"
    if not agents_md.is_file():
        errors.append("MISSING AGENTS.md")
        agents_len = 0
    else:
        agents_len = len(agents_md.read_text(encoding="utf-8", errors="replace"))
        if agents_len > MAX_AGENTS_CHARS:
            errors.append(
                f"AGENTS.md TOO LONG ({agents_len} > {MAX_AGENTS_CHARS} chars). "
                "Add a script/lint check instead of appending prose rules!"
            )

    fmap = ROOT / "FEATURE_MAP.md"
    if not fmap.is_file():
        errors.append("MISSING FEATURE_MAP.md")

    skills = sorted((ROOT / "plugins").glob("*/skills/*/SKILL.md"))
    bad_skills = []
    for sk in skills:
        err = check_frontmatter(sk)
        if err:
            bad_skills.append(f"{sk.relative_to(ROOT)}: {err}")
    errors.extend(bad_skills)

    if args.with_tests:
        res = subprocess.run(
            [sys.executable, "-B", "-m", "unittest", "discover", "-s", "scripts", "-p", "test_hermes_studio.py"],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            errors.append(f"test_hermes_studio.py FAILED:\n{res.stderr[-500:]}")

    status = "PASS" if not errors else "FAIL"
    print(f"LAUREN_GATE {status} | AGENTS.md={agents_len}/{MAX_AGENTS_CHARS} chars | FEATURE_MAP={'OK' if fmap.is_file() else 'MISS'} | skills={len(skills)} (bad={len(bad_skills)})")
    for e in errors:
        print(" -", e)
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
