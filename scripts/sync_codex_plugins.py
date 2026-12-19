"""Sync workspace shorts-forge plugin to ~/.codex cache/skills/agents (--dry-run by default)."""
import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "plugins/shorts-forge"


def main():
    parser = argparse.ArgumentParser(description="Sync shorts-forge plugin to Codex user directory")
    parser.add_argument("--apply", action="store_true", help="Actually copy files (default is dry-run)")
    args = parser.parse_args()
    codex = Path.home() / ".codex"
    targets = [
        (SRC / "skills", codex / "skills"),
        (SRC / "agents", codex / "agents"),
        (SRC, codex / "plugins/cache/shorts-studio-local/shorts-forge/1.1.0"),
    ]
    for src, dst in targets:
        print(f"{'[APPLY]' if args.apply else '[DRY-RUN]'} {src} -> {dst}")
        if args.apply:
            if src.name == "shorts-forge":
                shutil.copytree(src, dst, dirs_exist_ok=True)
            else:
                dst.mkdir(parents=True, exist_ok=True)
                for item in src.iterdir():
                    if item.is_dir():
                        shutil.copytree(item, dst / item.name, dirs_exist_ok=True)
                    elif item.is_file():
                        shutil.copy2(item, dst / item.name)


if __name__ == "__main__":
    main()
