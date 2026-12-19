"""Unit tests for shorts-forge MCP server and hooks."""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np
from PIL import Image

PLUGIN_ROOT = Path(__file__).resolve().parent.parent
if str(PLUGIN_ROOT) not in sys.path:
    sys.path.insert(0, str(PLUGIN_ROOT))

from server.audio_analyzer import shorts_analyze_audio
from server.episode_ops import (
    shorts_dispatch_ssr,
    shorts_project_init,
    shorts_validate_episode,
)
from server.memory_store import (
    shorts_memory_index,
    shorts_memory_search,
    shorts_memory_write,
)
from server.sprite_tools import shorts_slice_spritesheet


class TestMemoryStore(unittest.TestCase):
    def test_truth_only_rejections(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            # Missing source_ref
            with self.assertRaises(ValueError):
                shorts_memory_write(
                    category="hooks",
                    filename="bad.md",
                    title="Bad",
                    content="Some content",
                    source_type="tube_pulse",
                    source_ref="",
                    confidence="verified_data",
                    workspace_dir=tmp,
                )

            # Invalid source_type
            with self.assertRaises(ValueError):
                shorts_memory_write(
                    category="hooks",
                    filename="bad.md",
                    title="Bad",
                    content="Some content",
                    source_type="random_blog",
                    source_ref="https://www.youtube.com/shorts/demo1",
                    confidence="verified_data",
                    workspace_dir=tmp,
                )

            # Invalid confidence
            with self.assertRaises(ValueError):
                shorts_memory_write(
                    category="hooks",
                    filename="bad.md",
                    title="Bad",
                    content="Some content",
                    source_type="tube_pulse",
                    source_ref="https://www.youtube.com/shorts/demo1",
                    confidence="guess",
                    workspace_dir=tmp,
                )

            # Placeholder strings
            for bad_text in ("TBD", "TODO", "https://example.com/a", "placeholder", "fake"):
                with self.assertRaises(ValueError):
                    shorts_memory_write(
                        category="hooks",
                        filename="bad.md",
                        title="Title",
                        content=f"Data is {bad_text}",
                        source_type="web_search",
                        source_ref="tube-pulse:query:123",
                        confidence="verified_data",
                        workspace_dir=tmp,
                    )

    def test_write_index_and_search(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            res = shorts_memory_write(
                category="retention",
                filename="phonk-hook.md",
                title="Phonk 1.5s Hook Pattern",
                content="High-contrast visual cut at 0.8s improved 3-second retention to 78%.",
                source_type="local_production_run",
                source_ref="run:ep-01:analytics",
                confidence="observed_pattern",
                tags=["phonk", "retention"],
                workspace_dir=tmp,
            )
            self.assertEqual(res["status"], "ok")
            index_path = Path(tmp) / "shorts-memory" / "INDEX.md"
            self.assertTrue(index_path.exists())
            self.assertIn("Phonk 1.5s Hook Pattern", index_path.read_text(encoding="utf-8"))

            idx = shorts_memory_index(workspace_dir=tmp)
            self.assertEqual(idx["count"], 1)

            search = shorts_memory_search("retention", workspace_dir=tmp)
            self.assertEqual(search["count"], 1)
            self.assertEqual(search["results"][0]["title"], "Phonk 1.5s Hook Pattern")


class TestAudioAnalyzer(unittest.TestCase):
    def test_synthetic_rhythmic_wav(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            wav_path = Path(tmp) / "beat.wav"
            out_json = Path(tmp) / "analysis.json"
            sr = 22050
            duration = 3.0
            t = np.linspace(0, duration, int(sr * duration), endpoint=False)
            sig = np.zeros_like(t)
            # 120 BPM = beat every 0.5s
            for beat_t in [0.2, 0.7, 1.2, 1.7, 2.2, 2.7]:
                env = np.exp(-np.maximum(0.0, t - beat_t) * 25.0) * (t >= beat_t)
                sig += env * np.sin(2 * np.pi * 110.0 * t)
            sig = np.clip(sig * 0.8, -1.0, 1.0)
            pcm = (sig * 32767.0).astype(np.int16)

            with wave.open(str(wav_path), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sr)
                wf.writeframes(pcm.tobytes())

            res = shorts_analyze_audio(
                audio_path=str(wav_path),
                output_json_path=str(out_json),
                fps=30,
                sensitivity=1.35,
            )
            self.assertEqual(res["status"], "ok")
            self.assertEqual(res["fps"], 30)
            self.assertGreaterEqual(len(res["beats"]), 4)
            self.assertGreater(res["estimatedBpm"], 90.0)
            self.assertEqual(len(res["energyCurveByFrame"]), res["totalFrames"])
            self.assertTrue(out_json.exists())


class TestSpriteTools(unittest.TestCase):
    def test_slice_spritesheet(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            sheet_path = Path(tmp) / "sheet.png"
            out_dir = Path(tmp) / "frames"
            ts_path = Path(tmp) / "manifest.ts"

            img = Image.new("RGBA", (128, 64), (255, 0, 0, 255))
            img.save(sheet_path)

            res = shorts_slice_spritesheet(
                image_path=str(sheet_path),
                columns=4,
                rows=2,
                anim_fps=12,
                frame_count=6,
                output_dir=str(out_dir),
                ts_manifest_path=str(ts_path),
            )
            self.assertEqual(res["status"], "ok")
            self.assertEqual(res["frameWidth"], 32)
            self.assertEqual(res["frameHeight"], 32)
            self.assertEqual(res["frameCount"], 6)
            self.assertEqual(len(list(out_dir.glob("*.png"))), 6)
            self.assertTrue(ts_path.exists())
            self.assertIn("SPRITE_MANIFEST", ts_path.read_text(encoding="utf-8"))


class TestEpisodeOps(unittest.TestCase):
    def test_init_validate_and_dispatch(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            # Create remotion-studio dir so scaffolding is exercised
            (Path(tmp) / "remotion-studio").mkdir()

            init_res = shorts_project_init(
                slug="neon-drift-01",
                title="Neon Drift 01",
                theme="cyberpunk-drift",
                duration_seconds=30,
                music_genre="phonk",
                workspace_dir=tmp,
            )
            self.assertEqual(init_res["status"], "ok")
            self.assertTrue(init_res["remotionScaffolded"])

            val_res = shorts_validate_episode("neon-drift-01", workspace_dir=tmp)
            self.assertEqual(val_res["status"], "FAIL")
            self.assertIn("Empty storyboard", str(val_res["errors"]))
            self.assertEqual(shorts_dispatch_ssr("neon-drift-01", "NeonDrift01", workspace_dir=tmp)["status"], "FAIL")
            # Legacy workspace without an action-review policy.
            (Path(tmp) / "projects/neon-drift-01/storyboard.json").write_text(
                json.dumps({"scenes": [{"start": 0, "end": 899}]}), encoding="utf-8")
            val_res = shorts_validate_episode("neon-drift-01", workspace_dir=tmp)
            self.assertEqual(val_res["status"], "PASS")
            self.assertEqual(val_res["errors"], [])

            ssr_res = shorts_dispatch_ssr(
                slug="neon-drift-01",
                composition_id="NeonDrift01",
                dry_run=True,
                workspace_dir=tmp,
            )
            self.assertEqual(ssr_res["status"], "DRY_RUN")
            self.assertTrue(ssr_res["payload"]["localRenderBlocked"])


class TestPotatoLaptopGuardHook(unittest.TestCase):
    def test_hook_blocks_local_remotion_render(self) -> None:
        hook_path = PLUGIN_ROOT / "hooks" / "potato_laptop_guard.py"
        if not hook_path.exists():
            self.skipTest("potato_laptop_guard.py not yet present")

        payload = json.dumps({"tool_input": {"command": "npx remotion render NeonDrift01"}})
        proc = subprocess.run(
            [sys.executable, str(hook_path)],
            input=payload,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0)
        data = json.loads(proc.stdout)
        self.assertEqual(data.get("decision"), "deny")


class TestVoiceoverTools(unittest.TestCase):
    def test_list_voices_and_generate_voiceover_mocked(self) -> None:
        from unittest.mock import patch
        from server.voiceover_tools import shorts_generate_voiceover, shorts_list_voices

        fake_voices = [
            {
                "ShortName": "en-US-AndrewNeural",
                "Locale": "en-US",
                "Gender": "Male",
                "FriendlyName": "Microsoft Andrew Online (Natural) - English (United States)",
            },
            {
                "ShortName": "es-ES-AlvaroNeural",
                "Locale": "es-ES",
                "Gender": "Male",
                "FriendlyName": "Microsoft Alvaro Online (Natural) - Spanish (Spain)",
            },
        ]

        async def _fake_list_voices():
            return fake_voices

        class _FakeCommunicate:
            def __init__(self, text, voice, rate, pitch, boundary):
                self.text = text

            async def stream(self):
                yield {"type": "audio", "data": b"ID3fake-mp3-bytes"}
                yield {
                    "type": "WordBoundary",
                    "offset": 0,
                    "duration": 5_000_000,
                    "text": "Hello",
                }
                yield {
                    "type": "WordBoundary",
                    "offset": 5_000_000,
                    "duration": 5_000_000,
                    "text": "Shorts",
                }

        with patch("server.voiceover_tools.edge_tts.list_voices", side_effect=_fake_list_voices):
            res = shorts_list_voices(language_prefix="en", limit=10)
            self.assertTrue(res["ok"])
            self.assertEqual(res["count"], 1)
            self.assertEqual(res["voices"][0]["short_name"], "en-US-AndrewNeural")

        with tempfile.TemporaryDirectory() as tmp:
            mp3_out = Path(tmp) / "vo.mp3"
            cap_out = Path(tmp) / "captions.json"

            def _fake_norm(raw_path: Path, out_path: Path) -> None:
                out_path.write_bytes(raw_path.read_bytes())

            with (
                patch("server.voiceover_tools.edge_tts.Communicate", _FakeCommunicate),
                patch("server.voiceover_tools._normalize_mp3_lufs", side_effect=_fake_norm),
            ):
                vo_res = shorts_generate_voiceover(
                    text="Hello Shorts",
                    output_mp3_path=str(mp3_out),
                    captions_json_path=str(cap_out),
                    normalize_lufs=True,
                    fps=30,
                )

            self.assertTrue(vo_res["ok"])
            self.assertEqual(vo_res["word_count"], 2)
            self.assertEqual(vo_res["duration_frames"], 30)
            self.assertEqual(vo_res["normalized_lufs"], -14)
            self.assertTrue(mp3_out.exists())
            caps = json.loads(cap_out.read_text(encoding="utf-8"))
            self.assertEqual(caps["fps"], 30)
            self.assertEqual(caps["words"][0]["startFrame"], 0)
            self.assertEqual(caps["words"][0]["endFrame"], 15)
            self.assertEqual(caps["words"][1]["startFrame"], 15)
            self.assertEqual(caps["words"][1]["endFrame"], 30)


if __name__ == "__main__":
    unittest.main()
