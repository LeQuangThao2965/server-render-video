import asyncio
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest import mock

import yaml

import hermes_studio as studio


class HermesStudioTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.packs = studio.packages()

    def test_packages_cover_expected_plugins_and_skills(self):
        self.assertEqual(tuple(self.packs), studio.NAMES)
        self.assertEqual(len(self.packs), 6)
        counts = {name: sum(k.endswith("/SKILL.md") for k in files)
                  for name, files in self.packs.items()}
        self.assertEqual(counts, {"shorts-forge": 9, "tube-pulse": 2,
                                  "shorts-story-craft": 4,
                                  "stickman-animation-studio": 5,
                                  "roblox-animation-studio": 10,
                                  "cinematic-video-forge": 5})

    def test_skill_frontmatter_is_valid_and_names_match(self):
        for plugin, files in self.packs.items():
            for rel, raw in files.items():
                if not rel.endswith("/SKILL.md"):
                    continue
                text = raw.decode()
                self.assertTrue(text.startswith("---\n"))
                header = text.split("\n---\n", 1)[0][4:]
                data = yaml.safe_load(header)
                self.assertEqual(data["name"], Path(rel).parent.name)
                self.assertTrue(data.get("description"), (plugin, rel))

    def test_only_two_mcp_manifests_and_bare_executable_config(self):
        found = []
        for plugin, files in self.packs.items():
            if "mcp.json" not in files:
                continue
            found.append(plugin)
            config = json.loads(files["mcp.json"])
            self.assertEqual(len(config["mcpServers"]), 1)
            spec = next(iter(config["mcpServers"].values()))
            self.assertEqual(spec["type"], "stdio")
            self.assertIn(spec["command"], {"python", "python3", "python.exe"})
            self.assertNotIn("shell", spec)
            self.assertFalse(any(x in spec["command"] for x in (" ", "-c")))
            self.assertEqual(spec["args"], ["-I", "-B", "${PLUGIN_ROOT}/launch.py"])
        self.assertEqual(found, ["shorts-forge", "tube-pulse"])

    def test_preflight_refuses_unmanaged_and_modified_packages(self):
        with tempfile.TemporaryDirectory() as temp:
            home = Path(temp)
            plugins = home / "plugins"
            plugins.mkdir()
            (plugins / "shorts-forge").mkdir()
            with self.assertRaisesRegex(ValueError, "Unmanaged plugin"):
                studio.check_profile(home, {"shorts-forge": self.packs["shorts-forge"]})

            target = plugins / "shorts-forge"
            shutil.rmtree(target)
            studio.write_package(target, self.packs["shorts-forge"])
            (target / "plugin.json").write_text("edited", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Modified installed files"):
                studio.check_profile(home, {"shorts-forge": self.packs["shorts-forge"]})

    def test_preflight_refuses_native_mcp_conflict(self):
        with tempfile.TemporaryDirectory() as temp:
            home = Path(temp)
            (home / "config.yaml").write_text("mcp_servers:\n  shorts_forge_mcp: {}\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Existing MCP registration conflicts"):
                studio.check_profile(home, self.packs)

    def test_preflight_refuses_foreign_directory_with_duplicate_plugin_name(self):
        with tempfile.TemporaryDirectory() as temp:
            home = Path(temp)
            foreign = home / "plugins" / "someone-else"
            foreign.mkdir(parents=True)
            (foreign / "plugin.json").write_text(json.dumps({"name": "shorts-forge"}), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Plugin name already used"):
                studio.check_profile(home, self.packs)

    def test_profile_refuses_environment_cli_home_mismatch(self):
        with tempfile.TemporaryDirectory() as temp:
            cli_home = Path(temp) / "from-cli"
            env_home = Path(temp) / "from-env"
            cli_home.mkdir()
            env_home.mkdir()
            config_path = cli_home / "config.yaml"
            with mock.patch.object(studio, "hermes", return_value=str(config_path)), \
                 mock.patch.dict("os.environ", {"HERMES_HOME": str(env_home)}):
                with self.assertRaisesRegex(ValueError, "HERMES_HOME disagrees"):
                    studio.profile()

    def test_update_backs_up_previous_managed_package(self):
        with tempfile.TemporaryDirectory() as temp:
            home = Path(temp)
            name = "shorts-forge"
            old_files = dict(self.packs[name])
            old_files["plugin.json"] = old_files["plugin.json"].replace(b"1.0.0", b"0.9.0")
            target = home / "plugins" / name
            target.parent.mkdir(parents=True)
            studio.write_package(target, old_files)
            states = studio.check_profile(home, {name: self.packs[name]})
            self.assertEqual(states[name], "update")

            def fake_hermes(*args):
                if args == ("plugins", "list", "--user", "--enabled", "--json"):
                    return "[]"
                return ""

            with mock.patch.object(studio, "hermes", side_effect=fake_hermes):
                studio.install(home, {name: self.packs[name]}, states)

            backups = list((home / "backups").glob(f"shorts-studio-*/{name}/plugin.json"))
            self.assertEqual(len(backups), 1)
            self.assertEqual(backups[0].read_bytes(), old_files["plugin.json"])
            self.assertEqual(studio.check_profile(home, {name: self.packs[name]})[name], "same")

    def test_repeated_install_preserves_config_and_does_not_duplicate(self):
        with tempfile.TemporaryDirectory() as temp:
            home = Path(temp)
            (home / "config.yaml").write_text("model: keep-me\ncustom: 17\n", encoding="utf-8")
            states = studio.check_profile(home, self.packs)
            enabled = set()
            calls = []

            def fake_hermes(*args):
                calls.append(args)
                if args == ("plugins", "list", "--user", "--enabled", "--json"):
                    return json.dumps([{"name": x, "status": "enabled"} for x in enabled])
                if args[:2] == ("plugins", "enable"):
                    enabled.add(args[2])
                return ""

            with mock.patch.object(studio, "hermes", side_effect=fake_hermes):
                studio.install(home, self.packs, states)
                first_dirs = sorted(x.name for x in (home / "plugins").iterdir())
                second_states = studio.check_profile(home, self.packs)
                studio.install(home, self.packs, second_states)

            self.assertEqual(first_dirs, sorted(self.packs))
            self.assertEqual(sorted(x.name for x in (home / "plugins").iterdir()), first_dirs)
            self.assertEqual(yaml.safe_load((home / "config.yaml").read_text()),
                             {"model": "keep-me", "custom": 17})
            self.assertTrue(all(x == "same" for x in second_states.values()))
            self.assertEqual(len([c for c in calls if c[:2] == ("plugins", "enable")]), 6)

    def test_real_mcp_probe_calls_from_temp_package_configs(self):
        async def one(plugin, server_key):
            with tempfile.TemporaryDirectory() as temp:
                root = Path(temp)
                files = self.packs[plugin]
                for rel, raw in files.items():
                    dest = root / rel
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    dest.write_bytes(raw)
                conf = json.loads(files["mcp.json"])
                cfg = conf["mcpServers"][server_key]
                cfg["args"] = [x.replace("${PLUGIN_ROOT}", str(root)) for x in cfg["args"]]
                cfg["cwd"] = str(root)
                return await studio.probe(server_key, cfg)

        sf = asyncio.run(one("shorts-forge", "shorts_forge"))
        self.assertIn("13 tools", sf)
        tp = asyncio.run(one("tube-pulse", "tube_pulse"))
        self.assertIn("9 tools", tp)


if __name__ == "__main__":
    unittest.main()
