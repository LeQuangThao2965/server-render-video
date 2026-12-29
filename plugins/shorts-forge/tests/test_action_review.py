"""Run entirely inside a temporary workspace. No project fixtures or media are changed."""
import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server.action_review import review, release, learn, check_motion
from server.episode_ops import shorts_validate_episode, shorts_dispatch_ssr, shorts_project_init


def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content if isinstance(content, str) else json.dumps(content), encoding="utf8")


def photo(path, color):
    path.parent.mkdir(parents=True, exist_ok=True)
    image = Image.new("RGB", (128, 128), color)
    image.paste("white", (16,16,80,80))
    image.save(path)


class TestReview(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.ws = Path(temp.name)
        self.p = self.ws / "projects/demo"
        self.r = self.p / "review/scene"
        self.cfg = self.ws / "projects/_channel/action-review.json"
        write(self.cfg, {"episodes": {"demo": {"composition": "Demo", "scopes": {"scene": [0, 9]}}}, "exempt": ["ShowcaseShort"]})
        self.lesson = self.ws / "shorts-memory/experiences/example.md"
        self.add_lesson("speed")
        write(self.ws / "shorts-memory/INDEX.md", "Test index")
        self.src = self.ws / "remotion-studio/src/episodes/Demo/index.tsx"
        write(self.src, "sample scene")
        self.assertions = {"speed": {"frame": 2, "change": "Coil first then push off"}}
        self.plan: dict = {
            "board": "blueprints/test.png",
            "references": [{"id": "abcdefghijk", "clip": "projects/demo/abcdefghijk.mp4",
                            "url": "https://www.youtube.com/watch?v=abcdefghijk",
                            "samples": [{"frame": i, "sha256": hashlib.sha256(bytes([i])).hexdigest(),
                                         "observed": obs} for i, obs in enumerate(["Hand rises", "Wrist snaps", "Hand recovers"])]}],
            "shots": [{"frames": [0, 4], "panel": "A", "ref": "abcdefghijk", "evidence": [0,1], "angle": "side",
                       "move": "locked", "purpose": "Map the gap", "action": "Gather and launch", "framing": "wide", "maxShare": .45},
                      {"frames": [5, 9], "panel": "B", "ref": "abcdefghijk", "evidence": [1,2], "angle": "low",
                       "move": "track", "purpose": "Read the landing", "action": "Land and recoil", "framing": "medium", "maxShare": .85}],
            "apply": self.assertions, "captions": []}
        write(self.r / "plan.json", self.plan)
        write(self.p / "beat_sheet.json", {"fps": 30, "frames": 10})
        write(self.p / "abcdefghijk.mp4", "mock clip")
        photo(self.p / "blueprints/test.png", "green")
        photo(self.p / "blueprints/photo.jpg", "blue")
        write(self.p / "blueprints/environment_spec.json", {"palette": {"sky": "#123"}, "colliders": {"ground": 12},
              "sources": [{"file": "photo.jpg", "page": "https://unsplash.com/photos/test", "observed": "Side lighting"}],
              "street": {"props": ["lamp"], "light": "from camera left"}})
        stub = patch("server.action_review.decode_frames", side_effect=lambda path, frames: [bytes([f]) for f in frames])
        stub.start()
        self.addCleanup(stub.stop)

    def add_lesson(self, name):
        write(self.lesson.with_name(name + ".md"), """---
source_type: user_feedback
source_ref: test conversation
observed_at: 2026-12-17
confidence: observed_pattern
---
```action-lesson
""" + json.dumps({"id": name, "mistake": "Uniform spacing", "prevent": "Plan contact timing", "verify": "Measure the gaps"}) + "\n```\n")

    def call(self, stage):
        return review(self.ws, "demo", "scene", stage)

    def blocked(self, stage, part):
        result = self.call(stage)
        self.assertEqual(result["status"], "BLOCKED", result)
        self.assertIn(part, str(result).lower())

    def test_one_detail_requires_character_and_three_hooks(self):
        cfg = json.loads(self.cfg.read_text())
        cfg['episodes']['demo']['tags'] = ['one-detail']
        write(self.cfg, cfg)
        self.blocked('prepare', 'story')
        self.plan['story'] = {
            'character': 'magpie', 'goal': 'build a roof',
            'opening': [0, 'steals spikes'], 'reaction': [2, 'worker checks empty ledge'],
            'turn': [5, 'flies past the ledge'], 'payoff': [9, 'reveals nest roof'],
        }
        write(self.r / 'plan.json', self.plan)
        self.assertEqual(self.call('prepare')['status'], 'PREPARED')
        self.plan['story']['turn'][0] = 2
        write(self.r / 'plan.json', self.plan)
        self.blocked('prepare', 'turn')

    def test_actor_motion_rejects_dead_windows_and_camera_only(self):
        from server.action_review import check_actor_motion
        track = {'subject': 'beak', 'space': 'pre-camera', 'xy': [[i, 4] for i in range(22)]}
        check_actor_motion([track], [100, 121])
        for bad in [dict(track, space='screen'), dict(track, xy=track['xy'][:-1]),
                    dict(track, xy=[[float('nan'), 0]]*22)]:
            with self.assertRaises(ValueError):
                check_actor_motion([bad], [100, 121])
        frozen = dict(track, xy=track['xy'][:12]+[[12, 4]]*10)
        with self.assertRaisesRegex(ValueError, '112.*121'):
            check_actor_motion([frozen], [100, 121])
        check_actor_motion([frozen, dict(track, subject='wing')], [100, 121])

    def test_missing_and_unregistered_are_not_passes(self):
        self.assertEqual(review(self.ws, "demo", "other", "prepare")["status"], "BLOCKED")
        self.assertEqual(release(self.ws, "NotRegistered")["status"], "BLOCKED")
        self.assertEqual(release(self.ws, "ShowcaseShort")["status"], "EXEMPT")
        (self.r / "plan.json").unlink()
        self.blocked("prepare", "plan.json")
        self.assertEqual(shorts_validate_episode("demo", str(self.ws))["status"], "FAIL")
        self.assertEqual(shorts_dispatch_ssr("demo", "Demo", workspace_dir=str(self.ws))["status"], "FAIL")

    def test_new_lesson_changes_next_invocation(self):
        self.assertEqual(self.call("prepare")["status"], "PREPARED")
        self.add_lesson("blocking")
        self.assertIn("blocking", self.call("context")["lessons"])
        self.blocked("check", "blocking")
        self.blocked("prepare", "blocking")

    def test_board_and_reference_are_bound(self):
        self.assertEqual(self.call("prepare")["status"], "PREPARED")
        photo(self.p / "blueprints/test.png", "red")
        self.blocked("check", "stale")
        self.assertEqual(self.call("prepare")["status"], "PREPARED")
        write(self.p / "abcdefghijk.mp4", "other clip")
        self.blocked("check", "stale")

    def test_rejects_unsupported_reference_and_broken_links(self):
        ref = self.plan["references"][0]
        for key, value, expected in [("samples", [], "sample"), ("clip", "../outside.mp4", "path"),
                                      ("url", "https://youtube.com.evil/watch?v=abcdefghijk", "url")]:
            write(self.r / "plan.json", {**self.plan, "references": [{**ref, key: value}]})
            self.blocked("prepare", expected)
        ref["samples"][1]["sha256"] = "a" * 64
        write(self.r / "plan.json", self.plan)
        self.blocked("prepare", "digest")

    def test_bad_inputs(self):
        for field, value, expected in [("board", "blueprints/photo.jpg", "board"), ("apply", {}, "speed"),
                                       ("captions", [{"text": "He runs", "purpose": "describe"}], "caption"),
                                       ("shots", [], "shot")]:
            write(self.r / "plan.json", {**self.plan, field: value})
            self.blocked("prepare", expected)
        self.plan["shots"][0]["framing"] = "close"
        write(self.r / "plan.json", self.plan)
        self.blocked("prepare", "wide")

    def test_no_reinit_over_existing_evidence(self):
        with self.assertRaises((ValueError, FileExistsError)):
            shorts_project_init("demo", "demo", "action", workspace_dir=str(self.ws))
        self.assertFalse((self.p / "brief.json").exists())

    def test_learning_loop_and_feedback(self):
        item = {"id":"remove-filler", "source_type":"user_feedback", "source_ref":"review session #2",
                "confidence":"observed_pattern", "mistake":"Unneeded words", "prevent":"Use a silent cut",
                "verify":"Read against image", "rejectText":["His shadow rose first."]}
        learn(self.ws, item)
        self.assertIn("remove-filler", self.call("context")["lessons"])
        with self.assertRaises(ValueError):
            learn(self.ws, item)
        self.plan["apply"]["remove-filler"] = {"frame":1, "change":"Cut voiceover"}
        self.plan["captions"] = [{"text":"HIS shadow rose first!", "purpose":"dialogue","lostWithout":"Plot detail"}]
        write(self.r / "plan.json", self.plan)
        self.blocked("prepare", "rejected caption")

    def test_false_evidence(self):
        self.plan["shots"][0]["evidence"] = [1,77]
        write(self.r / "plan.json", self.plan)
        self.blocked("prepare", "evidence")
        self.plan["shots"][0]["evidence"] = [0,1]
        write(self.r / "plan.json", self.plan)
        Image.new("RGB", (128,128), "white").save(self.p / "blueprints/test.png")
        self.blocked("prepare", "blank")

    def test_source_frame_cannot_be_submitted_as_original_board(self):
        data = (self.p / "blueprints/test.png").read_bytes()
        self.plan["references"][0]["samples"][0]["sha256"] = hashlib.sha256(data).hexdigest()
        write(self.r / "plan.json", self.plan)
        with patch("server.action_review.decode_frames", return_value=[data, bytes([1]), bytes([2])]):
            self.blocked("prepare", "board")

    def test_blanket_approval_cannot_cross_scopes_or_props(self):
        self.assertEqual(self.call("prepare")["status"], "PREPARED")
        result = self.call("check")
        photo(self.r / "strip.png", "purple")
        qa = {"revision": result["revision"], "strip":"strip.png", "lessons":{"speed":"f1–3 accelerate"},
              "playback":"The landing reads", "shots":[{"frame":0,"top":.2,"share":.4,"change":"starts"},
                                                       {"frame":7,"top":.1,"share":.7,"change":"lands"}]}
        write(self.r / "qa.json", qa)
        write(self.p / "review/approval.json", {"approved":True, "source_type":"user_feedback",
             "source_ref":"test case", "revisions":{"other":self.call("check")["reviewId"]}})
        self.assertEqual(release(self.ws,"Demo")["status"],"BLOCKED")

    def test_spindle_is_not_an_actor_joint(self):
        sample = {"start": 1, "joint": "spindle", "axis": "x", "values": [0,1,4,9,16,25]}
        with self.assertRaises(ValueError):
            check_motion(sample, [0,9])
        check_motion(sample, [0,9], mechanism=True)
        with self.assertRaises(ValueError):
            check_motion({**sample, "values": list(range(6))}, [0,9], mechanism=True)

    def test_spacing_is_not_camera_sway_or_uniform_drift(self):
        sample = {"start":1,"joint":"hip","axis":"x","values":[0,5,10,15,20,25]}
        for positions in ([1,1,1,1,1,1], sample["values"], [3,4,3,4,3,4]):
            with self.assertRaisesRegex(ValueError, "spacing"):
                check_motion({**sample, "values":positions}, [0,9])
        check_motion({**sample, "values":[0,3,12,31,31,31]}, [0,9])

    def test_caption_feedback_is_visible_before_a_new_plan(self):
        cfg = json.loads(self.cfg.read_text())
        cfg["episodes"]["demo"]["captionScope"] = "scene"
        write(self.cfg, cfg)
        write(self.src.parent / "captions.json", [{"text":"Look, he jumps!"}])
        learn(self.ws, {"id":"jump", "source_type":"user_feedback", "source_ref":"test feedback",
            "confidence":"observed_pattern","mistake":"Filler","prevent":"Cut text","verify":"Watch muted",
            "rejectText":["Look he jumps"]})
        self.assertIn("Look, he jumps!", str(self.call("context")["findings"]))

    def test_qa_and_review_are_separate_and_bound_to_source(self):
        self.assertEqual(self.call("prepare")["status"], "PREPARED")
        result = self.call("check")
        self.assertEqual(result["status"], "BLOCKED")
        photo(self.r / "strip.png", "purple")
        qa = {"revision": result["revision"], "strip": "strip.png",
              "lessons": {"speed": "f2 moved 3px then f3 moved 19px"}, "playback": "Read takeoff clearly at 1x",
              "shots": [{"frame": 2, "share": .32, "top": .2, "change": "Launch reads"},
                        {"frame": 8, "share": .65, "top": .1, "change": "Landing reads"}]}
        write(self.r / "qa.json", qa)
        result = self.call("check")
        self.assertEqual(result["status"], "REVIEW_REQUIRED", result)
        self.assertEqual(release(self.ws, "Demo")["status"], "BLOCKED")
        write(self.p / "review/approval.json", {"revisions": {"scene": result["reviewId"]}, "source_type": "user_feedback",
              "source_ref": "Test fixture user confirms preview", "approved": True})
        self.assertEqual(release(self.ws, "Demo")["status"], "READY")
        self.assertEqual(shorts_validate_episode("demo", str(self.ws))["status"], "PASS")
        self.assertEqual(shorts_dispatch_ssr("demo", "Other", workspace_dir=str(self.ws))["status"], "FAIL")
        self.assertEqual(shorts_dispatch_ssr("demo", "Demo", workspace_dir=str(self.ws))["status"], "DRY_RUN")
        self.assertEqual(shorts_dispatch_ssr("demo", "Demo", props_json='{"zoom":2}', workspace_dir=str(self.ws))["status"], "FAIL")
        with patch("server.action_review.decode_frames", side_effect=AssertionError("raw footage in CI")):
            self.assertEqual(release(self.ws, "Demo", offline=True)["status"], "READY")
        photo(self.r / "strip.png", "yellow")
        self.assertEqual(release(self.ws, "Demo")["status"], "BLOCKED")
        qa["shots"][0]["share"] = .8
        write(self.r / "qa.json", qa)
        self.blocked("check", "share")
        write(self.src, "revised scene")
        self.blocked("check", "revision")

    def test_studio_review_pending_blocks_release_until_observed(self):
        self.assertEqual(self.call("prepare")["status"], "PREPARED")
        result = self.call("check")
        photo(self.r / "strip.png", "purple")
        qa = {"revision": result["revision"], "strip": "strip.png",
              "lessons": {"speed": "f2 moved 3px then f3 moved 19px"},
              "playback": {"observed": False, "note": "Pending Studio 1x playback"},
              "shots": [{"frame": 2, "share": .32, "top": .2, "change": "Launch reads"},
                        {"frame": 8, "share": .65, "top": .1, "change": "Landing reads"}]}
        write(self.r / "qa.json", qa)
        pending = self.call("check")
        self.assertEqual(pending["status"], "STUDIO_REVIEW_PENDING")
        write(self.p / "review/approval.json", {"revisions": {"scene": pending["reviewId"]}, "source_type": "user_feedback",
              "source_ref": "Premature approval", "approved": True})
        self.assertEqual(release(self.ws, "Demo")["status"], "BLOCKED")

    def test_lesson_lifecycle_applies_to_and_automated_enforcement(self):
        learn(self.ws, {"id": "auto-ik", "source_type": "local_production_run", "source_ref": "test rig",
                        "confidence": "verified_data", "mistake": "Flipped knee", "prevent": "Set bendDir",
                        "verify": "Automated rig check", "appliesTo": ["2d-sword-duel"], "enforcement": "automated"})
        ctx = self.call("context")
        self.assertIn("auto-ik", ctx["lessons"])
        # Automated lesson does not require manual plan.apply entry
        self.assertEqual(self.call("prepare")["status"], "PREPARED")

    def test_check_motion_rejects_teleport_and_supports_svg_panel_check(self):
        with self.assertRaisesRegex(ValueError, "jump"):
            check_motion({"start": 1, "joint": "hip", "axis": "x", "values": [0, 0, 0, 300, 300, 300]}, [0, 9])
        svg_board = self.p / "blueprints/board.svg"
        write(svg_board, '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/><circle r="5"/><path d="M0 0L1 1"/><text>A</text></svg>')
        write(self.r / "plan.json", {**self.plan, "board": "blueprints/board.svg"})
        self.blocked("prepare", "panel")

    def test_action_review_guard_hook_blocks_self_approval_and_unprepared_edits(self):
        import subprocess
        hook_path = Path(__file__).resolve().parents[1] / "hooks" / "action_review_guard.py"
        # 1. Self-approval blocked
        p1 = subprocess.run([sys.executable, str(hook_path)],
                            input=json.dumps({"tool_input": {"Path": "projects/vengeance-four-paths/review/approval.json"}}),
                            text=True, capture_output=True, check=False)
        self.assertEqual(json.loads(p1.stdout).get("decision"), "deny")
        # 2. Unrelated file allowed
        p2 = subprocess.run([sys.executable, str(hook_path)],
                            input=json.dumps({"tool_input": {"Path": "docs/ACTION_REVIEW.md"}}),
                            text=True, capture_output=True, check=False)
        self.assertEqual(json.loads(p2.stdout).get("decision"), "allow")
        # 3. Unprepared registered episode edit denied
        p3 = subprocess.run([sys.executable, str(hook_path)],
                            input=json.dumps({"tool_input": {"Path": "remotion-studio/src/episodes/CrimsonScarfDuel/index.tsx"}}),
                            text=True, capture_output=True, check=False)
        self.assertEqual(json.loads(p3.stdout).get("decision"), "deny")

    def test_visual_critique_gate_rejects_fail_and_stale_sha(self):
        from server.action_review import CRITIQUE_AXES, file_hash, verify_visual_critique
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            folder = ws / "projects/demo/review/judgment"
            folder.mkdir(parents=True)
            img_paths = []
            for i in range(3):
                p = folder / f"f{i}.png"
                Image.new("RGB", (320, 120), (i * 40, 20, 50)).save(p)
                img_paths.append(p)
            frames = [{"path": p.relative_to(ws).as_posix(), "sha256": file_hash(p)} for p in img_paths]
            checks = {ax: "PASS" for ax in CRITIQUE_AXES}
            (folder / "visual-critique.json").write_text(json.dumps({
                "reviewer": "shorts-visual-critic", "verdict": "PASS", "frames": frames, "checks": checks, "defects": []
            }), encoding="utf-8")
            self.assertEqual(verify_visual_critique(ws, folder, required=True)["status"], "CRITIQUE_PASS")

            # Failing verdict must raise
            (folder / "visual-critique.json").write_text(json.dumps({
                "reviewer": "shorts-visual-critic", "verdict": "FAIL", "frames": frames, "checks": checks,
                "defects": [{"frame": 0, "severity": "blocker", "issue": "Broken elbow"}]
            }), encoding="utf-8")
            with self.assertRaises(ValueError):
                verify_visual_critique(ws, folder, required=True)

            # Stale SHA-256 after PNG edit must raise
            (folder / "visual-critique.json").write_text(json.dumps({
                "reviewer": "shorts-visual-critic", "verdict": "PASS", "frames": frames, "checks": checks, "defects": []
            }), encoding="utf-8")
            Image.new("RGB", (320, 120), (200, 200, 200)).save(img_paths[0])
            with self.assertRaises(ValueError):
                verify_visual_critique(ws, folder, required=True)
