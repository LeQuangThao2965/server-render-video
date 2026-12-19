import json
import re
import sys


ALLOWED_PATTERNS = (
    r"--allow-local-render",
    r"\bremotion\s+studio\b",
    r"\bremotion\s+still\b",
    r"\bremotion\s+compositions\b",
    r"\bremotion\s+lambda\b",
    r"\bremotion\s+cloudrun\b",
    r"\bssr/",
    r"\bgh\s+workflow\s+run\b",
)

BLOCKED_PATTERNS = (
    r"\bremotion\s+render\b",
    r"\bnpm\s+run\s+render:local\b",
)


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        print(json.dumps({"decision": "allow"}))
        return 0

    tool_input = payload.get("tool_input") or {}
    cmd = (
        tool_input.get("CommandLine")
        or tool_input.get("command")
        or tool_input.get("cmd")
        or ""
    )

    if not isinstance(cmd, str) or not cmd.strip():
        print(json.dumps({"decision": "allow"}))
        return 0

    for pattern in ALLOWED_PATTERNS:
        if re.search(pattern, cmd, re.IGNORECASE):
            print(json.dumps({"decision": "allow"}))
            return 0

    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, cmd, re.IGNORECASE):
            reason = (
                "Potato Laptop Protection: local full-video renders (`remotion render` / "
                "`npm run render:local`) are blocked. Use `remotion studio` or `remotion still` "
                "for local checks, offload full renders to GitHub Actions SSR (`gh workflow run`), "
                "Remotion Lambda, Cloud Run, or `ssr/`, or pass `--allow-local-render` to override."
            )
            print(json.dumps({"decision": "deny", "reason": reason}))
            return 0

    print(json.dumps({"decision": "allow"}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
