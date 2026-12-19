"""PreToolUse guard preventing self-approval and unprepared episode edits."""
import json
import sys
from pathlib import Path

PLUGIN_ROOT = Path(__file__).resolve().parent.parent
if str(PLUGIN_ROOT) not in sys.path:
    sys.path.insert(0, str(PLUGIN_ROOT))

from server.action_review import load_lessons, policies, prepare_inputs, read


def _allow():
    print(json.dumps({"decision": "allow"}))
    return 0


def _deny(reason: str):
    print(json.dumps({"decision": "deny", "reason": reason}))
    return 0


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        return _allow()

    tool_input = payload.get("tool_input") or {}
    raw_path = (
        tool_input.get("Path")
        or tool_input.get("file_path")
        or tool_input.get("path")
        or tool_input.get("TargetFile")
        or tool_input.get("AbsolutePath")
        or ""
    )
    if not isinstance(raw_path, str) or not raw_path.strip():
        return _allow()

    ws = PLUGIN_ROOT.parent.parent.resolve()
    target = Path(raw_path)
    if not target.is_absolute():
        target = (ws / target).resolve()
    else:
        target = target.resolve()

    if not target.is_relative_to(ws):
        return _allow()

    rel = target.relative_to(ws).as_posix()

    if rel.startswith("projects/") and rel.endswith("/review/approval.json"):
        return _deny(
            "Action Review Guard: Agents cannot self-author approval.json. "
            "Wait for user Studio playback approval and have the user run 'python review.py approve <slug> --ref ...'."
        )

    if rel == "projects/_channel/action-review.json":
        return _deny(
            "Action Review Guard: Do not modify projects/_channel/action-review.json to bypass review gates."
        )

    ep_prefix = "remotion-studio/src/episodes/"
    if rel.startswith(ep_prefix):
        rest = rel[len(ep_prefix):]
        comp = rest.split("/", 1)[0]
        policy_path = ws / "projects/_channel/action-review.json"
        if policy_path.is_file():
            eps = policies(ws).get("episodes", {})
            for slug, cfg in eps.items():
                if cfg.get("composition") == comp:
                    ep_tags = set(cfg["tags"]) if "tags" in cfg else None
                    project = ws / "projects" / slug
                    for scope in cfg.get("scopes", {}):
                        folder = project / "review" / scope
                        rec_path = folder / "prepared.json"
                        if rec_path.is_file():
                            try:
                                prior = read(rec_path)
                                prior_receipt = {k: v for k, v in prior.items() if k != "_meta"}
                                lessons = load_lessons(ws, slug, scope, episode_tags=ep_tags)
                                _, receipt = prepare_inputs(ws, project, folder, cfg, scope, lessons, offline=True)
                                if all(prior_receipt.get(k) == receipt.get(k) for k in ("lessons", "plan", "beats", "environment", "config")):
                                    return _allow()
                            except Exception:
                                continue
                    return _deny(
                        f"Action Review Guard: No valid PREPARED receipt for '{slug}' ({comp}). "
                        f"Run 'python review.py context/sample/prepare {slug} <scope>' before editing episode code."
                    )

    return _allow()


if __name__ == "__main__":
    sys.exit(main())
