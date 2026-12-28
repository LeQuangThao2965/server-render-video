"""Install the repository's Agent Plugins v1 packages in the active Hermes profile."""
from __future__ import annotations

import argparse
import ast
import asyncio
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = "https://agent-plugins.org/schemas/1.0.0/"
MARK = ".shorts-studio.json"
SERVERS = {"shorts-forge": "shorts_forge", "tube-pulse": "tube_pulse"}
NAMES = ("shorts-forge", "tube-pulse", "shorts-story-craft",
         "stickman-animation-studio", "roblox-animation-studio",
         "cinematic-video-forge")
PROBES = {"shorts_forge": ("shorts_memory_search", {"query": "action-lesson", "max_results": 1}),
          "tube_pulse": ("tube_score_title_hook", {"title": "The Last Gate", "hook_text": "One try left."})}


def need(ok, why):
    if not ok:
        raise ValueError(why)


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def dump(data):
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def skill_text(path, plugin):
    # The source skills have simple, one-line fields. Quote a raw colon in
    # descriptions on export only. Fail closed when the source format changes.
    import yaml
    raw = path.read_text(encoding="utf-8-sig")
    header, sep, body = raw.removeprefix("---\n").partition("\n---\n")
    need(raw.startswith("---\n") and sep and body.strip(), f"Malformed skill {path}")
    try:
        data = yaml.safe_load(header)
    except yaml.YAMLError:
        lines = header.splitlines()
        need(len(lines) == 2 and lines[0].startswith("name: ") and lines[1].startswith("description: "),
             f"Unsupported metadata {path}")
        data = {"name": lines[0][6:].strip(), "description": lines[1][13:].strip()}
    need(isinstance(data, dict) and data.get("name") == path.parent.name
         and re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", path.parent.name)
         and isinstance(data.get("description"), str) and 0 < len(data["description"]) <= 1024,
         f"Invalid skill metadata {path}")
    front = yaml.safe_dump(data, allow_unicode=True, sort_keys=False, width=1024)
    hint = (f"Hermes workspace: {ROOT}\n"
            "Load only the relevant skill via skill_view(name='plugin:skill'). "
            "Use the actual registered tool names for shorts_forge and tube_pulse. "
            "Codex roles are responsibilities, not guaranteed Hermes tools.\n")
    if plugin == "cinematic-video-forge":
        hint += ("For long-form 3D/VFX/SFX work, complete the Phase-0 4-perspective research_pack.json "
                 "and run plugins/cinematic-video-forge/scripts/audio_qa_sanitizer.py --audit before mixing. "
                 "No local full render.\n")
    elif plugin != "tube-pulse":
        hint += ("For action work read shorts-memory/INDEX.md and docs/ACTION_REVIEW.md first. "
                 "One scope. Require review.py prepare before scene edits. No local full render. "
                 "Generated images are study material or inspected empty plates only. "
                 "Never substitute a character image for a moving rig. Math alone is not visual QA.\n")
    return f"---\n{front}---\n\n{hint}\n{body.strip()}\n"


def packages():
    """Build in memory from local sources. No Codex hooks, secrets or plugin caches."""
    result = {}
    for name in NAMES:
        src = ROOT / "plugins" / name
        meta = read(src / ".codex-plugin/plugin.json")
        need(meta["name"] == name, f"Manifest mismatch: {name}")
        manifest = {"$schema": SCHEMA + "plugin.schema.json",
                    **{k: meta[k] for k in ("name", "description", "version")}}
        files = {"plugin.json": dump(manifest)}
        for skill in sorted(src.glob("skills/*/SKILL.md")):
            need(skill.resolve().is_relative_to(src.resolve()), "Skill outside plugin")
            files[skill.relative_to(src).as_posix()] = skill_text(skill, name)
        need(len(files) > 1, f"No skills: {name}")
        if name in SERVERS:
            entry = src / "server/mcp_server.py"
            need(entry.is_file(), f"No server: {name}")
            # v1 requires a bare executable. Launch the exact interpreter used
            # at install even when Desktop's default Python is a different one.
            exe = "python.exe" if os.name == "nt" else "python3"
            files["launch.py"] = (
                "import os, subprocess, sys\n"
                f"cmd = {[sys.executable, '-B', '-X', 'utf8', str(entry)]!r}\n"
                f"os.chdir({str(ROOT)!r})\n"
                "raise SystemExit(subprocess.call(cmd))\n")
            server = {"type": "stdio", "command": exe,
                      "args": ["-I", "-B", r"${PLUGIN_ROOT}/launch.py"],
                      "env": {"SHORTS_FORGE_WORKSPACE": str(ROOT)}}
            files["mcp.json"] = dump({"$schema": SCHEMA + "mcp.schema.json",
                                      "mcpServers": {SERVERS[name]: server}})
        result[name] = {key: value.encode() for key, value in files.items()}
    return result


def hashes(files):
    return {k: hashlib.sha256(v).hexdigest() for k, v in files.items()}


def inspect_target(dest, files):
    need(not dest.is_symlink() and not (hasattr(dest, "is_junction") and dest.is_junction()),
         f"Linked plugin path: {dest}")
    if not dest.exists():
        return "new"
    marker = dest / MARK
    need(marker.is_file() and not marker.is_symlink(), f"Unmanaged plugin, refusing overwrite: {dest}")
    receipt = read(marker)
    need(receipt.get("root") == str(ROOT), f"Plugin belongs to a different workspace: {dest}")
    actual = {}
    for path in dest.rglob("*"):
        need(not path.is_symlink() and path.resolve().is_relative_to(dest.resolve()), f"Linked content: {path}")
        if path.is_file() and path != marker and "__pycache__" not in path.parts:
            actual[path.relative_to(dest).as_posix()] = path.read_bytes()
    need(hashes(actual) == receipt.get("files"), f"Modified installed files: {dest}. Resolve manually.")
    return "same" if actual == files else "update"


def write_package(stage, files):
    stage.mkdir(parents=True)
    for rel, data in files.items():
        target = stage / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    (stage / MARK).write_text(dump({"root": str(ROOT), "files": hashes(files)}), encoding="utf-8")


def hermes(*args):
    cli = shutil.which("hermes")
    need(cli, "Hermes CLI missing from PATH. Run in the Hermes Agent terminal.")
    res = subprocess.run([cli, *args], stdin=subprocess.DEVNULL, capture_output=True, timeout=90,
                         env={**os.environ, "NO_COLOR":"1", "PYTHONUTF8":"1"})
    # Never echo the profile's config, diagnostics containing env vars, or unrelated plugins.
    need(res.returncode == 0, f"hermes {' '.join(args)} failed (exit {res.returncode}). Run that command to diagnose.")
    return res.stdout.decode("utf-8-sig", errors="replace").strip()


def profile():
    path = Path(hermes("config", "path").splitlines()[-1].strip())
    need(path.is_absolute() and path.name == "config.yaml", "Cannot resolve Hermes profile")
    home = path.parent.resolve()
    env = os.getenv("HERMES_HOME")
    need(not env or Path(env).expanduser().resolve() == home, "HERMES_HOME disagrees with Hermes CLI. Stop and verify profile.")
    os.environ["HERMES_HOME"] = str(home)
    return home


def check_profile(home, packs):
    """Never claim someone else's plugin or override a native MCP entry."""
    import yaml
    target = home / "plugins"
    need(target.resolve().parent == home and not target.is_symlink(), "Linked plugins directory")
    config_file = home / "config.yaml"
    try:
        config = yaml.safe_load(config_file.read_text(encoding="utf-8-sig")) if config_file.exists() else {}
    except yaml.YAMLError:
        raise ValueError("Cannot parse config.yaml safely. Use hermes config check.") from None
    config = config or {}
    aliases = {k.replace("-", "_").removesuffix("_mcp") for k in (config.get("mcp_servers") or {})}
    need(not aliases.intersection(SERVERS.values()), "Existing MCP registration conflicts. Do not install twice.")
    statuses = {name: inspect_target(target / name, files) for name, files in packs.items()}
    for other in target.glob("*/plugin.json"):
        if other.parent.name in packs:
            continue
        need(read(other).get("name") not in packs, f"Plugin name already used under {other.parent.name}")
        mcp = other.with_name("mcp.json")
        if mcp.is_file():
            need(not set(read(mcp).get("mcpServers", {})).intersection(SERVERS.values()),
                 f"MCP already provided by {other.parent.name}")
    return statuses


def enabled_plugins():
    rows = json.loads(hermes("plugins", "list", "--user", "--enabled", "--json"))
    return {row["name"] for row in rows if row["status"] == "enabled"}


def install(home, packs, states):
    parent = home / "plugins"
    parent.mkdir(exist_ok=True)
    enabled = enabled_plugins()
    todo = [name for name in packs if states[name] != "same" or name not in enabled]
    if not todo:
        print("UNCHANGED: all packages current and enabled")
        return
    backup = home / "backups" / ("shorts-studio-" + str(time.time_ns()))
    backup.mkdir(parents=True, mode=0o700)
    if (home / "config.yaml").exists():
        shutil.copy2(home / "config.yaml", backup / "config.yaml")
    print("Backup:", backup, flush=True)
    # Finish all validation before touching installed packages. Preserve old
    # versions; rerunning resumes a partial installation without duplicating it.
    with tempfile.TemporaryDirectory(dir=home, prefix="stage-shorts-") as temp:
        stage = Path(temp)
        for name in todo:
            if states[name] != "same":
                write_package(stage / name, packs[name])
        for name in todo:
            if states[name] == "same":
                continue
            dest = parent / name
            need(inspect_target(dest, packs[name]) == states[name], f"Concurrent change to {name}")
            if states[name] == "update":
                dest.rename(backup / name)
            try:
                (stage / name).rename(dest)
            except OSError:
                if (backup / name).exists() and not dest.exists():
                    (backup / name).rename(dest)
                raise
    for name in todo:
        if name not in enabled:
            print("Enabling", name, flush=True)
            hermes("plugins", "enable", name)


def use_hermes_runtime(home):
    """Use the installed Hermes reader and skill registry, not a mock parser."""
    info = hermes("--version")
    match = re.search(r"(?m)^Install directory:\s*(.+)$", info)
    if match:
        app = Path(match[1].strip())
        need(app.is_absolute() and (app / "hermes_cli/agent_plugins.py").is_file(),
             "Hermes Agent Plugins v1 runtime not found")
        sys.path.insert(0, str(app))
        # Windows Store ships a private environment. Import its dependencies
        # without launching or modifying the app's protected interpreter.
        for env in (app.parent / "venv", app / "venv", app / ".venv"):
            for path in (env / "Lib/site-packages", *env.glob("lib/python*/site-packages")):
                if path.is_dir():
                    sys.path.append(str(path))
    from hermes_constants import get_hermes_home
    need(get_hermes_home().resolve() == home, "Runtime profile differs from CLI")
    from hermes_cli.plugins import discover_plugins, get_plugin_manager
    from hermes_cli.mcp_config import server_configs_with_sources, _get_mcp_servers
    from tools.skills_tool import skill_view
    discover_plugins()
    manager = get_plugin_manager()
    configs, owners = server_configs_with_sources(_get_mcp_servers())
    return manager, skill_view, configs, owners


async def probe(server, cfg):
    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client
    params = StdioServerParameters(command=cfg["command"], args=cfg["args"],
                                   env=cfg["env"], cwd=cfg["cwd"])
    verb, args = PROBES[server]
    plugin = next(k for k, v in SERVERS.items() if v == server)
    source = ROOT / "plugins" / plugin / "server/mcp_server.py"
    expected = {fn.name for fn in ast.parse(source.read_text(encoding="utf-8-sig")).body
                if isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef))
                and any(isinstance(d, ast.Call) and isinstance(d.func, ast.Attribute)
                        and d.func.attr == "tool" for d in fn.decorator_list)}
    async with asyncio.timeout(40):
        async with stdio_client(params) as (r, w):
            async with ClientSession(r, w) as session:
                await session.initialize()
                names = {tool.name for tool in (await session.list_tools()).tools}
                need(verb in names and names == expected, f"{server} tool mismatch: {sorted(expected ^ names)}")
                result = await session.call_tool(verb, args)
                need(not result.isError, f"Error from {verb}")
                data = result.structuredContent or json.loads(result.content[0].text)
                if server == "shorts_forge":
                    need(data.get("status") == "ok" and data.get("results"), "Project lesson not found")
                else:
                    need(0 <= data["overallScore"] <= 100, "Invalid offline title score")
                return f"{server}: {len(names)} tools, {verb} OK"


def check(home, packs):
    states = check_profile(home, packs)
    need(all(state == "same" for state in states.values()), "Missing or stale files. Run install.")
    # Actual namespaced skill resolution also verifies activation. Do not
    # start another CLI just to list the marketplace again.
    manager, skill_view, configs, owners = use_hermes_runtime(home)
    total = 0
    for name, files in packs.items():
        folder = home / "plugins" / name
        skills = [s for s in files if s.endswith("/SKILL.md")]
        for rel in skills:
            qualified = name + ":" + Path(rel).parent.name
            actual = manager.find_plugin_skill(qualified)
            need(actual and Path(actual).resolve() == (folder / rel).resolve(), f"Skill missing or shadowed: {qualified}")
            response = json.loads(skill_view(qualified, preprocess=False))
            need(not response.get("error") and response.get("content"), f"skill_view failed: {qualified}")
        total += len(skills)
        print(f"{name}: {len(skills)} skills OK", flush=True)
        if name in SERVERS:
            server = SERVERS[name]
            cfg = configs.get(server, {})
            need(owners.get(server) == name and cfg.get("enabled", True)
                 and Path(cfg.get("cwd", "")).resolve() == folder.resolve(), f"Unavailable or shadowed MCP: {server}")
            need(not cfg.get("tools"), f"{server} has custom tool filters. Check them in Hermes.")
    async def run():
        return await asyncio.gather(*(probe(server, configs[server]) for server in SERVERS.values()))
    for message in asyncio.run(run()):
        print(message)
    print(f"PASS: {len(packs)} plugins, {total} skills, {len(SERVERS)} MCP. Start a new Hermes chat.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["plan","install","check"], nargs="?", default="plan")
    args = parser.parse_args()
    missing = [m for m in ("yaml","mcp","numpy","PIL","edge_tts","httpx") if not importlib.util.find_spec(m)]
    need(not missing, f"Missing Python modules {missing}. See docs/HERMES.md for private venv setup.")
    home = profile()
    print("Hermes profile:", home, flush=True)
    packs = packages()
    if args.action == "plan":
        states = check_profile(home, packs)
        for k, v in states.items():
            print(f"{k}: {v}, {sum(key.endswith('/SKILL.md') for key in packs[k])} skills")
        print("PLAN ONLY. No packages installed.")
        return
    if args.action == "install":
        install(home, packs, check_profile(home, packs))
    check(home, packs)


if __name__ == "__main__":
    sys.dont_write_bytecode = True
    try:
        main()
    except (Exception, KeyboardInterrupt) as exc:
        while isinstance(exc, BaseExceptionGroup):
            exc = exc.exceptions[0]
        print(f"BLOCKED: {type(exc).__name__}: {exc}", file=sys.stderr)
        sys.exit(1)
