import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image


def run_cmd(cmd: list[str]) -> None:
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stdout[-1500:]}")


def download_video(url: str, media_dir: Path, max_height: int, start: str | None, end: str | None) -> Path:
    media_dir.mkdir(parents=True, exist_ok=True)
    out_mp4 = media_dir / "source.mp4"
    if out_mp4.exists() and out_mp4.stat().st_size > 10000:
        return out_mp4

    fmt = f"bv*[height<={max_height}][ext=mp4]+ba/b[height<={max_height}]/18"
    cmd = [
        sys.executable, "-m", "yt_dlp",
        "--no-warnings",
        "--js-runtimes", "node",
        "--remote-components", "ejs:github",
        "-f", fmt,
        "--merge-output-format", "mp4",
        "-o", str(out_mp4),
    ]
    if start and end:
        cmd.extend(["--download-sections", f"*{start}-{end}"])
    cmd.append(url)
    run_cmd(cmd)
    if not out_mp4.exists():
        raise RuntimeError("yt-dlp finished but source.mp4 was not created")
    return out_mp4


def analyze_video(mp4_path: Path) -> dict:
    cap = cv2.VideoCapture(str(mp4_path))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {mp4_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    prev_hist = None
    prev_gray = None
    cuts = [0]
    frame_diffs: list[float] = []
    cam_dx: list[float] = []
    cam_dy: list[float] = []
    idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        small = cv2.resize(frame, (160, max(1, int(160 * height / max(1, width)))))
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [24, 24], [0, 180, 0, 256])
        cv2.normalize(hist, hist)
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)

        if prev_hist is not None:
            dist = cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA)
            if dist > 0.45 and (idx - cuts[-1]) >= 6:
                cuts.append(idx)

            diff = float(np.mean(np.abs(gray.astype(np.float32) - prev_gray.astype(np.float32))))
            frame_diffs.append(diff)

            (dx, dy), _ = cv2.phaseCorrelate(prev_gray.astype(np.float32), gray.astype(np.float32))
            cam_dx.append(float(dx))
            cam_dy.append(float(dy))

        prev_hist = hist
        prev_gray = gray
        idx += 1

    cap.release()
    total_frames = idx
    duration_sec = total_frames / max(1.0, fps)

    shots = []
    for i, start_f in enumerate(cuts):
        end_f = (cuts[i + 1] - 1) if i + 1 < len(cuts) else (total_frames - 1)
        length_f = end_f - start_f + 1
        s_diffs = frame_diffs[start_f:end_f] if end_f > start_f else []
        dup_count = sum(1 for d in s_diffs if d < 1.0)
        dup_ratio = (dup_count / len(s_diffs)) if s_diffs else 0.0

        dxs = cam_dx[start_f:end_f] if end_f > start_f else [0.0]
        dys = cam_dy[start_f:end_f] if end_f > start_f else [0.0]
        mags = [float(np.hypot(x, y)) for x, y in zip(dxs, dys)]
        mean_mag = float(np.mean(mags)) if mags else 0.0
        sign_flips = sum(1 for a, b in zip(dxs, dxs[1:]) if a * b < -0.05) + sum(1 for a, b in zip(dys, dys[1:]) if a * b < -0.05)
        if mean_mag < 0.3:
            cam_type = "static"
        elif sign_flips >= max(2, len(dxs) // 4):
            cam_type = "shake"
        else:
            cam_type = "pan"

        motion_score = float(np.mean(s_diffs)) if s_diffs else 0.0
        shots.append({
            "shot": i + 1,
            "startFrame": start_f,
            "endFrame": end_f,
            "frames": length_f,
            "durationSec": round(length_f / fps, 2),
            "duplicateRatio": round(dup_ratio, 3),
            "cameraType": cam_type,
            "meanCamShiftPx160": round(mean_mag, 3),
            "motionScore": round(motion_score, 3),
        })

    # Run-length histogram of held/duplicate frames
    run_hist: dict[str, int] = {}
    cur_run = 1
    for d in frame_diffs:
        if d < 1.0:
            cur_run += 1
        else:
            k = str(min(cur_run, 6))
            run_hist[k] = run_hist.get(k, 0) + 1
            cur_run = 1

    # Palette of middle frame of top 5 shots
    cap2 = cv2.VideoCapture(str(mp4_path))
    palettes = []
    for s in shots[:5]:
        mid = (s["startFrame"] + s["endFrame"]) // 2
        cap2.set(cv2.CAP_PROP_POS_FRAMES, mid)
        ret, frm = cap2.read()
        if ret:
            rgb = cv2.cvtColor(cv2.resize(frm, (160, 90)), cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(rgb).quantize(colors=6)
            pal = pil_img.getpalette()[:18]
            counts = sorted(pil_img.getcolors(), reverse=True)
            total_px = sum(c for c, _ in counts)
            hexes = []
            for c, ci in counts:
                r, g, b = pal[ci * 3: ci * 3 + 3]
                hexes.append({"hex": f"#{r:02x}{g:02x}{b:02x}", "pct": round(100.0 * c / total_px, 1)})
            palettes.append({"shot": s["shot"], "colors": hexes})
    cap2.release()

    shot_secs = [s["durationSec"] for s in shots]
    all_dup_ratio = (sum(1 for d in frame_diffs if d < 1.0) / len(frame_diffs)) if frame_diffs else 0.0

    return {
        "video": {"fps": round(fps, 3), "width": width, "height": height, "totalFrames": total_frames, "durationSec": round(duration_sec, 2)},
        "summary": {
            "shotCount": len(shots),
            "avgShotSec": round(float(np.mean(shot_secs)), 2) if shot_secs else 0.0,
            "medianShotSec": round(float(np.median(shot_secs)), 2) if shot_secs else 0.0,
            "overallDuplicateRatio": round(all_dup_ratio, 3),
            "holdRunLengthHist": run_hist,
        },
        "shots": shots,
        "samplePalettes": palettes,
    }


def generate_sheets(mp4_path: Path, out_dir: Path, shots: list[dict]) -> list[str]:
    sheets_dir = out_dir / "sheets"
    sheets_dir.mkdir(parents=True, exist_ok=True)
    run_cmd([
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", str(mp4_path),
        "-vf", "fps=1,scale=320:-1,tile=6x5",
        str(sheets_dir / "overview_%02d.png"),
    ])

    top_shots = sorted([s for s in shots if s["frames"] >= 24], key=lambda x: x["motionScore"], reverse=True)[:3]
    dense_files = []
    for s in top_shots:
        sf = s["startFrame"]
        ef = sf + 23
        out_png = sheets_dir / f"dense_shot{s['shot']:02d}.png"
        run_cmd([
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(mp4_path),
            "-vf", f"select='between(n\\,{sf}\\,{ef})',setpts=PTS-STARTPTS,scale=320:-1,tile=6x4",
            "-frames:v", "1",
            str(out_png),
        ])
        dense_files.append(str(out_png))
    return dense_files


def write_summary_md(out_dir: Path, data: dict) -> None:
    v = data["video"]
    sm = data["summary"]
    lines = [
        "# Reference Video Analysis",
        "",
        f"- **Resolution**: {v['width']}x{v['height']} @ {v['fps']} fps",
        f"- **Duration**: {v['durationSec']}s ({v['totalFrames']} frames)",
        f"- **Shots**: {sm['shotCount']} (avg {sm['avgShotSec']}s, median {sm['medianShotSec']}s)",
        f"- **Duplicate/Held Frame Ratio**: {sm['overallDuplicateRatio']} (run-length hist: `{sm['holdRunLengthHist']}`)",
        "",
        "## Top 10 Highest-Motion Shots",
        "| Shot | Frames | Sec | DupRatio | Camera | MotionScore |",
        "| ---: | :--- | ---: | ---: | :--- | ---: |",
    ]
    top10 = sorted(data["shots"], key=lambda x: x["motionScore"], reverse=True)[:10]
    for s in top10:
        lines.append(f"| {s['shot']} | {s['startFrame']}-{s['endFrame']} | {s['durationSec']} | {s['duplicateRatio']} | {s['cameraType']} | {s['motionScore']} |")
    (out_dir / "analysis_summary.md").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description="Analyze stickman animation reference video.")
    ap.add_argument("--url", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--max-height", type=int, default=720)
    ap.add_argument("--start", default=None)
    ap.add_argument("--end", default=None)
    args = ap.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    mp4 = download_video(args.url, out_dir / "_local_media", args.max_height, args.start, args.end)
    data = analyze_video(mp4)
    dense = generate_sheets(mp4, out_dir, data["shots"])
    data["denseSheets"] = dense
    (out_dir / "analysis.json").write_text(json.dumps(data, indent=2), encoding="utf-8")
    write_summary_md(out_dir, data)
    print(json.dumps(data["summary"], indent=2))


if __name__ == "__main__":
    main()
