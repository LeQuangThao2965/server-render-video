#!/usr/bin/env python3
"""Zero-dependency CLI to trigger, monitor, and download free GitHub Actions cloud renders."""
import argparse
import base64
import io
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
import zipfile

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _load_dotenv():
    env_path = os.path.join(REPO_ROOT, ".env")
    if not os.path.isfile(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as fp:
        for line in fp:
            s = line.strip()
            if not s or s.startswith("#") or "=" not in s:
                continue
            key, val = s.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key:
                os.environ.setdefault(key, val)


def detect_repo(explicit: str = "") -> str:
    if explicit:
        return explicit.strip()
    env_repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    if env_repo:
        return env_repo
    try:
        url = subprocess.check_output(
            ["git", "remote", "get-url", "origin"],
            cwd=REPO_ROOT,
            stderr=subprocess.DEVNULL,
            text=True,
        ).strip()
        m = re.search(r"github\.com[:/]([^/]+/[^/.]+?)(?:\.git)?$", url)
        if m:
            return m.group(1)
    except Exception:
        pass
    raise SystemExit(
        "Missing GitHub repo. Pass --repo owner/name, set GITHUB_REPOSITORY, or add git remote origin."
    )


def require_token() -> str:
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        raise SystemExit(
            "Missing GITHUB_TOKEN environment variable.\n"
            "Set it in PowerShell: $env:GITHUB_TOKEN = 'github_pat_...'"
        )
    return token


def gh_request(method: str, path: str, token: str, payload=None, raw: bool = False):
    url = path if path.startswith("http") else f"https://api.github.com{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "monatize-shorts-cloud-render",
    }
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read()
            if raw:
                return body
            return json.loads(body.decode("utf-8")) if body else {}
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", errors="replace")
        raise SystemExit(f"GitHub API error {e.code} on {method} {url}: {detail}")


def check_remotion_review(composition: str, props: str):
    review_mjs = os.path.join(REPO_ROOT, "remotion-studio", "ssr", "review.mjs")
    if os.path.exists(review_mjs):
        code = (
            "import {requireReview} from './remotion-studio/ssr/review.mjs'; "
            "requireReview(process.argv[1], process.argv[2]);"
        )
        subprocess.run(["node", "--input-type=module", "-e", code, composition, props], cwd=REPO_ROOT, check=True)
    else:
        subprocess.run([sys.executable, "review.py", "release", composition], cwd=REPO_ROOT, check=True)


def cmd_push(args):
    token = require_token()
    b64 = base64.b64encode(f"x-access-token:{token}".encode("utf-8")).decode("ascii")
    subprocess.run(
        [
            "git",
            "-c",
            "credential.helper=",
            "-c",
            f"http.https://github.com/.extraheader=AUTHORIZATION: Basic {b64}",
            "push",
            "-u",
            "origin",
            args.branch,
        ],
        cwd=REPO_ROOT,
        check=True,
    )
    print(f"Pushed branch '{args.branch}' to origin (token not stored in .git/config).")


def cmd_blender(args):
    repo = detect_repo(args.repo)
    token = require_token()
    gh_request(
        "POST",
        f"/repos/{repo}/actions/workflows/blender-cloud-render.yml/dispatches",
        token,
        {
            "ref": args.ref,
            "inputs": {
                "script": args.script,
                "out_name": args.out_name,
                "fps": str(args.fps),
            },
        },
    )
    print(f"Dispatched blender-cloud-render.yml on {repo}@{args.ref} for {args.script} -> {args.out_name}.mp4")


def cmd_remotion(args):
    check_remotion_review(args.composition, args.props)
    repo = detect_repo(args.repo)
    token = require_token()
    gh_request(
        "POST",
        f"/repos/{repo}/actions/workflows/remotion-cloud-render.yml/dispatches",
        token,
        {
            "ref": args.ref,
            "inputs": {
                "composition": args.composition,
                "props": args.props,
            },
        },
    )
    print(f"Dispatched remotion-cloud-render.yml on {repo}@{args.ref} for {args.composition}")


def cmd_status(args):
    repo = detect_repo(args.repo)
    token = require_token()
    data = gh_request("GET", f"/repos/{repo}/actions/runs?per_page={args.limit}", token)
    runs = data.get("workflow_runs", [])
    if not runs:
        print(f"No workflow runs found on {repo}.")
        return
    for r in runs:
        print(
            f"id={r['id']} | {r['name']} | status={r['status']} | "
            f"conclusion={r.get('conclusion') or '-'} | {r['html_url']}"
        )


def cmd_download(args):
    repo = detect_repo(args.repo)
    token = require_token()
    out_dir = os.path.abspath(args.out)
    os.makedirs(out_dir, exist_ok=True)
    data = gh_request("GET", f"/repos/{repo}/actions/runs/{args.run_id}/artifacts", token)
    artifacts = data.get("artifacts", [])
    if not artifacts:
        raise SystemExit(f"No artifacts found for run {args.run_id} on {repo}.")
    for art in artifacts:
        zip_bytes = gh_request("GET", art["archive_download_url"], token, raw=True)
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            zf.extractall(out_dir)
            print(f"Extracted artifact '{art['name']}' -> {out_dir}: {zf.namelist()}")


def main():
    _load_dotenv()
    parser = argparse.ArgumentParser(description="Free GitHub Actions cloud render helper")
    parser.add_argument("--repo", default="", help="GitHub repo (owner/name). Auto-detected from git remote if omitted.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_p = sub.add_parser("push", help="Push branch to origin using GITHUB_TOKEN header safely")
    p_p.add_argument("--branch", default="main")
    p_p.set_defaults(func=cmd_push)

    p_b = sub.add_parser("blender", help="Dispatch Blender 5.1 cloud render")
    p_b.add_argument("--script", default="blender-studio/pilot_ik_verified.py")
    p_b.add_argument("--out-name", default="pilot_ik_verified")
    p_b.add_argument("--fps", type=int, default=30)
    p_b.add_argument("--ref", default="main")
    p_b.set_defaults(func=cmd_blender)

    p_r = sub.add_parser("remotion", help="Dispatch Remotion cloud render (runs review gate first)")
    p_r.add_argument("--composition", required=True)
    p_r.add_argument("--props", default="{}")
    p_r.add_argument("--ref", default="main")
    p_r.set_defaults(func=cmd_remotion)

    p_s = sub.add_parser("status", help="List recent workflow runs")
    p_s.add_argument("--limit", type=int, default=5)
    p_s.set_defaults(func=cmd_status)

    p_d = sub.add_parser("download", help="Download and extract artifacts from a run ID")
    p_d.add_argument("--run-id", required=True)
    p_d.add_argument("--out", default=os.path.join(REPO_ROOT, "projects", "cloud-out"))
    p_d.set_defaults(func=cmd_download)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
