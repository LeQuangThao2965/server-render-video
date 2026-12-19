"""Local entry point. python review.py --help"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "plugins/shorts-forge"))
from server.action_review import ERRORS, approve, capture_strip, inside, learn, policies, read, release, review, sample, verify_visual_critique


def main():
    parser = argparse.ArgumentParser(description="Action review from repository sources (no plugin refresh needed)")
    commands = parser.add_subparsers(dest="action", required=True)
    for action in ("context", "prepare", "check", "critique-check"):
        cmd = commands.add_parser(action)
        cmd.add_argument("slug")
        cmd.add_argument("scope")
    cmd = commands.add_parser("sample", help="Extract 3–24 local frame numbers (or --range) and their digests")
    cmd.add_argument("clip")
    cmd.add_argument("frames", nargs="*", type=int)
    cmd.add_argument("--range", nargs=2, type=int, metavar=("START", "END"), help="Inclusive frame range START END")
    cmd = commands.add_parser("strip", help="Capture Remotion stills into a labeled strip.png for review")
    cmd.add_argument("slug")
    cmd.add_argument("scope")
    cmd.add_argument("frames", nargs="*", type=int)
    cmd.add_argument("--pair", nargs=2, type=int, metavar=("S1", "S2"), help="Capture two 12-frame sequences starting at S1 and S2")
    cmd = commands.add_parser("learn", help="Promote an observed finding to a reusable lesson")
    cmd.add_argument("file", help="JSON file relative to the repository")
    cmd = commands.add_parser("approve", help="Record explicit user Studio approval across all reviewed scopes")
    cmd.add_argument("slug")
    cmd.add_argument("--ref", required=True, help="User feedback reference")
    cmd = commands.add_parser("release")
    cmd.add_argument("composition")
    cmd.add_argument("--offline-ci", action="store_true", help="Use prepared raw clip hashes in cloud checks")
    args = parser.parse_args()
    try:
        if args.action == "sample":
            frames = list(range(args.range[0], args.range[1] + 1)) if args.range else args.frames
            sampled = sample(ROOT, args.clip, frames)
            result = {"status": "SAMPLES_ONLY", **sampled}
        elif args.action == "strip":
            if args.pair:
                s1, s2 = args.pair
                frames = sorted(set(list(range(s1, s1 + 12)) + list(range(s2, s2 + 12))))
            else:
                frames = args.frames
            result = capture_strip(ROOT, args.slug, args.scope, frames)
        elif args.action == "learn":
            result = learn(ROOT, read(inside(ROOT, args.file)))
        elif args.action == "approve":
            result = approve(ROOT, args.slug, args.ref)
        elif args.action == "release":
            result = release(ROOT, args.composition, offline=args.offline_ci)
        elif args.action == "critique-check":
            cfg = policies(ROOT)["episodes"].get(args.slug)
            if not cfg or args.scope not in cfg["scopes"]:
                raise ValueError("Unregistered episode or scope")
            folder = ROOT / "projects" / args.slug / "review" / args.scope
            result = verify_visual_critique(ROOT, folder, required=True)
        else:
            result = review(ROOT, args.slug, args.scope, args.action)
            if args.action != "context" and "lessons" in result:
                result["lessons"] = list(result["lessons"])
    except ERRORS as exc:
        result = {"status": "BLOCKED", "error": str(exc)}
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 1 if result["status"] == "BLOCKED" else 0


if __name__ == "__main__":
    raise SystemExit(main())
