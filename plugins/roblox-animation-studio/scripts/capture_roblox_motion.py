#!/usr/bin/env python3
"""Capture and analyze Roblox animation motion from YouTube videos.

Downloads a YouTube video (or time-bounded clip) using yt-dlp, measures
shot cuts, ones-vs-twos duplicate runs, hitstop freeze windows, foreground
motion bounding-box aspect ratio curves, dense optical-flow peak velocity arcs,
and camera motion (static/pan/shake), then generates overview and dense
contact sheets plus JSON/Markdown reports.
"""

from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import Image, ImageDraw


def run_cmd(cmd: list[str], check: bool = True) -> subprocess.CompletedProcess[str]:
    """Run a subprocess command and return its result."""
    return subprocess.run(cmd, text=True, capture_output=True, check=check)


def download_video(
    url: str,
    out_mp4: Path,
    start: str | None = None,
    end: str | None = None,
) -> None:
    """Download video into out_mp4 using yt-dlp with required flags."""
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    if out_mp4.exists() and out_mp4.stat().st_size > 0:
        return

    cmd = [
        sys.executable,
        "-m",
        "yt_dlp",
        "--no-warnings",
        "--js-runtimes",
        "node",
        "--remote-components",
        "ejs:github",
        "-f",
        "bv*[height<=720][ext=mp4]+ba/b[height<=720]/18",
        "--merge-output-format",
        "mp4",
    ]
    if start and end:
        cmd.extend(["--download-sections", f"*{start}-{end}"])
    elif start:
        cmd.extend(["--download-sections", f"*{start}-inf"])
    cmd.extend(["-o", str(out_mp4), url])

    proc = run_cmd(cmd, check=False)
    if proc.returncode != 0:
        raise RuntimeError(
            f"yt-dlp failed (code {proc.returncode}):\n{proc.stderr.strip() or proc.stdout.strip()}"
        )


def compute_hsv_hist(frame_bgr: np.ndarray) -> np.ndarray:
    """Compute normalized 2D Hue-Saturation histogram for shot cut detection."""
    hsv = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2HSV)
    hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256])
    cv2.normalize(hist, hist, alpha=0, beta=1, norm_type=cv2.NORM_MINMAX)
    return hist


def resize_gray_160(frame_bgr: np.ndarray) -> np.ndarray:
    """Resize frame to 160px width grayscale for fast motion & flow analysis."""
    h, w = frame_bgr.shape[:2]
    target_w = 160
    target_h = max(16, int(round(h * (target_w / w))))
    small = cv2.resize(frame_bgr, (target_w, target_h), interpolation=cv2.INTER_AREA)
    return cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)


def classify_camera_motion(shifts: list[tuple[float, float]]) -> dict[str, Any]:
    """Classify per-frame and overall camera motion from phaseCorrelate shifts."""
    per_frame_labels: list[str] = []
    mags = [math.hypot(dx, dy) for dx, dy in shifts]
    for i, (dx, dy) in enumerate(shifts):
        mag = mags[i]
        if mag < 0.45:
            per_frame_labels.append("static")
        else:
            # Check if direction reverses rapidly compared to neighbors
            prev_dx, prev_dy = shifts[i - 1] if i > 0 else (dx, dy)
            dot = dx * prev_dx + dy * prev_dy
            if dot < -0.2 and mag > 0.8:
                per_frame_labels.append("shake")
            else:
                per_frame_labels.append("pan")

    counts = {
        "static": per_frame_labels.count("static"),
        "pan": per_frame_labels.count("pan"),
        "shake": per_frame_labels.count("shake"),
    }
    total = max(1, len(per_frame_labels))
    return {
        "counts": counts,
        "ratios": {k: round(v / total, 4) for k, v in counts.items()},
        "mean_shift_px_160w": round(float(np.mean(mags)) if mags else 0.0, 4),
        "max_shift_px_160w": round(float(np.max(mags)) if mags else 0.0, 4),
        "per_frame_labels": per_frame_labels,
    }


def analyze_video(video_path: Path) -> tuple[dict[str, Any], dict[str, Any], list[dict[str, Any]]]:
    """Run full frame-by-frame motion, shot-cut, cadence, and flow analysis."""
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {video_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames_prop = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    prev_hist: np.ndarray | None = None
    prev_gray: np.ndarray | None = None
    prev_gray_f32: np.ndarray | None = None

    shot_cuts: list[int] = [0]
    min_shot_frames = 6

    frame_diffs: list[float] = []
    flow_peaks: list[float] = []
    flow_means: list[float] = []
    cam_shifts: list[tuple[float, float]] = []
    bbox_records: list[dict[str, Any]] = []

    frame_idx = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break

        hist = compute_hsv_hist(frame)
        gray = resize_gray_160(frame)
        gray_f32 = gray.astype(np.float32)

        if prev_hist is not None and prev_gray is not None and prev_gray_f32 is not None:
            bhatta = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))
            if bhatta > 0.45 and (frame_idx - shot_cuts[-1]) >= min_shot_frames:
                shot_cuts.append(frame_idx)

            mad = float(np.mean(np.abs(gray_f32 - prev_gray_f32)))
            frame_diffs.append(mad)

            # Dense optical flow (Farneback) on 160px grayscale
            flow = cv2.calcOpticalFlowFarneback(
                prev_gray,
                gray,
                None,
                pyr_scale=0.5,
                levels=3,
                winsize=11,
                iterations=3,
                poly_n=5,
                poly_sigma=1.1,
                flags=0,
            )
            mag = np.sqrt(flow[..., 0] ** 2 + flow[..., 1] ** 2)
            peak_vel = float(np.percentile(mag, 98))
            mean_vel = float(np.mean(mag))
            flow_peaks.append(round(peak_vel, 4))
            flow_means.append(round(mean_vel, 4))

            # Camera motion via phaseCorrelate
            shift, _ = cv2.phaseCorrelate(prev_gray_f32, gray_f32)
            cam_shifts.append((round(float(shift[0]), 4), round(float(shift[1]), 4)))

            # Foreground motion bounding box from flow magnitude
            fg_mask = (mag > max(0.8, mean_vel * 1.5)).astype(np.uint8) * 255
            ys, xs = np.where(fg_mask > 0)
            if len(xs) >= 12:
                x0, x1 = int(xs.min()), int(xs.max())
                y0, y1 = int(ys.min()), int(ys.max())
                bw = max(1, x1 - x0 + 1)
                bh = max(1, y1 - y0 + 1)
                aspect = round(bw / bh, 4)
            else:
                x0, y0, bw, bh, aspect = 0, 0, 0, 0, 0.0
            bbox_records.append(
                {
                    "frame": frame_idx,
                    "x": x0,
                    "y": y0,
                    "w": bw,
                    "h": bh,
                    "aspect_w_over_h": aspect,
                }
            )
        else:
            frame_diffs.append(0.0)
            flow_peaks.append(0.0)
            flow_means.append(0.0)
            cam_shifts.append((0.0, 0.0))
            bbox_records.append(
                {"frame": 0, "x": 0, "y": 0, "w": 0, "h": 0, "aspect_w_over_h": 0.0}
            )

        prev_hist = hist
        prev_gray = gray
        prev_gray_f32 = gray_f32
        frame_idx += 1

    cap.release()
    frame_count = frame_idx
    duration_sec = round(frame_count / fps, 3) if fps > 0 else 0.0

    # Build shots list
    shots: list[dict[str, Any]] = []
    for i, start_f in enumerate(shot_cuts):
        end_f = (shot_cuts[i + 1] - 1) if (i + 1 < len(shot_cuts)) else (frame_count - 1)
        if end_f < start_f:
            continue
        shot_flow_peaks = flow_peaks[start_f : end_f + 1]
        shot_flow_means = flow_means[start_f : end_f + 1]
        shots.append(
            {
                "shot_id": i + 1,
                "start_frame": start_f,
                "end_frame": end_f,
                "frame_count": end_f - start_f + 1,
                "duration_sec": round((end_f - start_f + 1) / fps, 3),
                "mean_flow": round(float(np.mean(shot_flow_means)) if shot_flow_means else 0.0, 4),
                "peak_flow": round(float(np.max(shot_flow_peaks)) if shot_flow_peaks else 0.0, 4),
            }
        )

    # Ones-vs-twos duplicate run analysis & hitstop freeze windows
    dup_threshold = 1.2
    run_lengths: list[int] = []
    hitstops: list[dict[str, Any]] = []
    cur_run = 1
    run_start = 0
    for f in range(1, frame_count):
        if frame_diffs[f] < dup_threshold:
            cur_run += 1
        else:
            run_lengths.append(cur_run)
            if cur_run >= 4:
                hitstops.append(
                    {
                        "start_frame": run_start,
                        "end_frame": f - 1,
                        "duration_frames": cur_run,
                        "duration_sec": round(cur_run / fps, 3),
                    }
                )
            cur_run = 1
            run_start = f
    run_lengths.append(cur_run)
    if cur_run >= 4:
        hitstops.append(
            {
                "start_frame": run_start,
                "end_frame": frame_count - 1,
                "duration_frames": cur_run,
                "duration_sec": round(cur_run / fps, 3),
            }
        )

    ones = sum(1 for r in run_lengths if r == 1)
    twos = sum(1 for r in run_lengths if r == 2)
    threes_plus = sum(1 for r in run_lengths if r >= 3)
    total_runs = max(1, len(run_lengths))

    cam_summary = classify_camera_motion(cam_shifts)

    # Peak velocity arcs (frames where flow_peaks > mean + 1.5 * std)
    arr_peaks = np.array(flow_peaks, dtype=np.float32)
    vel_thresh = float(np.mean(arr_peaks) + 1.5 * np.std(arr_peaks)) if len(arr_peaks) else 0.0
    peak_arc_frames = [int(i) for i, v in enumerate(flow_peaks) if v > vel_thresh and v > 1.5]

    analysis = {
        "video": {
            "path": str(video_path),
            "fps": round(fps, 3),
            "width": width,
            "height": height,
            "frame_count": frame_count,
            "total_frames_prop": total_frames_prop,
            "duration_sec": duration_sec,
        },
        "shots": {
            "count": len(shots),
            "cut_frames": shot_cuts,
            "items": shots,
        },
        "cadence": {
            "ones_runs": ones,
            "twos_runs": twos,
            "threes_plus_runs": threes_plus,
            "ones_ratio": round(ones / total_runs, 4),
            "twos_ratio": round(twos / total_runs, 4),
            "dominant_cadence": "ones" if ones >= twos else "twos",
            "hitstop_count": len(hitstops),
            "hitstops": hitstops[:20],
        },
        "optical_flow": {
            "mean_peak_velocity_160w": round(float(np.mean(arr_peaks)) if len(arr_peaks) else 0.0, 4),
            "max_peak_velocity_160w": round(float(np.max(arr_peaks)) if len(arr_peaks) else 0.0, 4),
            "peak_arc_frame_count": len(peak_arc_frames),
            "peak_arc_frames_sample": peak_arc_frames[:30],
        },
        "camera_motion": {
            "counts": cam_summary["counts"],
            "ratios": cam_summary["ratios"],
            "mean_shift_px_160w": cam_summary["mean_shift_px_160w"],
            "max_shift_px_160w": cam_summary["max_shift_px_160w"],
        },
    }

    motion_track = {
        "fps": round(fps, 3),
        "frame_count": frame_count,
        "frames": [
            {
                "frame": i,
                "mad": round(frame_diffs[i], 4),
                "flow_peak": flow_peaks[i],
                "flow_mean": flow_means[i],
                "cam_dx": cam_shifts[i][0],
                "cam_dy": cam_shifts[i][1],
                "cam_label": cam_summary["per_frame_labels"][i],
                "fg_bbox": bbox_records[i],
            }
            for i in range(frame_count)
        ],
    }

    return analysis, motion_track, shots


def generate_overview_sheet(video_path: Path, out_png: Path) -> None:
    """Generate 6x5 overview contact sheet at 1fps using ffmpeg."""
    out_png.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(video_path),
        "-vf",
        "fps=1,scale=320:-1,tile=6x5",
        "-frames:v",
        "1",
        str(out_png),
    ]
    proc = run_cmd(cmd, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg overview failed: {proc.stderr.strip()}")


def generate_dense_strip(
    video_path: Path,
    shot: dict[str, Any],
    out_png: Path,
    num_frames: int = 24,
) -> None:
    """Generate a 24-frame dense contact sheet (6x4) for a given shot."""
    out_png.parent.mkdir(parents=True, exist_ok=True)
    start_f = shot["start_frame"]
    end_f = shot["end_frame"]
    indices = np.linspace(start_f, end_f, num=num_frames, dtype=int)

    cap = cv2.VideoCapture(str(video_path))
    tiles: list[Image.Image] = []
    tile_w, tile_h = 320, 180
    for idx in indices:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(idx))
        ret, frame = cap.read()
        if not ret:
            continue
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        pil_img = Image.fromarray(rgb)
        pil_img.thumbnail((tile_w, tile_h), Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", (tile_w, tile_h), (12, 12, 16))
        ox = (tile_w - pil_img.width) // 2
        oy = (tile_h - pil_img.height) // 2
        canvas.paste(pil_img, (ox, oy))
        draw = ImageDraw.Draw(canvas)
        draw.rectangle([4, 4, 72, 22], fill=(0, 0, 0))
        draw.text((8, 6), f"f{int(idx)}", fill=(255, 230, 120))
        tiles.append(canvas)
    cap.release()

    cols, rows = 6, 4
    sheet = Image.new("RGB", (cols * tile_w, rows * tile_h), (10, 10, 14))
    for i, tile in enumerate(tiles[: cols * rows]):
        r, c = divmod(i, cols)
        sheet.paste(tile, (c * tile_w, r * tile_h))
    sheet.save(out_png)


def write_summary_md(analysis: dict[str, Any], top_shots: list[dict[str, Any]], out_md: Path) -> None:
    """Write human-readable analysis_summary.md."""
    v = analysis["video"]
    s = analysis["shots"]
    c = analysis["cadence"]
    f = analysis["optical_flow"]
    cam = analysis["camera_motion"]

    lines = [
        f"# Motion Analysis Summary",
        "",
        f"- **Resolution / FPS / Duration**: {v['width']}x{v['height']} @ {v['fps']} fps, {v['duration_sec']}s ({v['frame_count']} frames)",
        f"- **Shot Cuts**: {s['count']} shots (cut frames: {s['cut_frames'][:15]})",
        f"- **Cadence (Ones vs Twos)**: {c['dominant_cadence']} (ones={c['ones_runs']}, twos={c['twos_runs']}, 3+={c['threes_plus_runs']})",
        f"- **Hitstop Freeze Windows (>=4f)**: {c['hitstop_count']}",
        f"- **Optical Flow (160px)**: mean_peak={f['mean_peak_velocity_160w']}, max_peak={f['max_peak_velocity_160w']}, peak_arc_frames={f['peak_arc_frame_count']}",
        f"- **Camera Motion**: static={cam['ratios']['static']*100:.1f}%, pan={cam['ratios']['pan']*100:.1f}%, shake={cam['ratios']['shake']*100:.1f}% (max_shift={cam['max_shift_px_160w']}px)",
        "",
        "## Top 2 Highest-Motion Shots",
        "",
    ]
    for sh in top_shots:
        lines.append(
            f"- **Shot {sh['shot_id']:02d}**: frames {sh['start_frame']}–{sh['end_frame']} ({sh['duration_sec']}s), mean_flow={sh['mean_flow']}, peak_flow={sh['peak_flow']}"
        )
    out_md.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Capture and analyze Roblox animation motion.")
    parser.add_argument("--url", required=True, help="YouTube video URL")
    parser.add_argument("--out", required=True, help="Output directory")
    parser.add_argument("--start", default=None, help="Optional start timestamp HH:MM:SS")
    parser.add_argument("--end", default=None, help="Optional end timestamp HH:MM:SS")
    args = parser.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    source_mp4 = out_dir / "_local_media" / "source.mp4"

    print(f"[1/4] Downloading {args.url} -> {source_mp4}")
    download_video(args.url, source_mp4, start=args.start, end=args.end)

    print("[2/4] Analyzing video motion, shots, cadence, and camera...")
    analysis, motion_track, shots = analyze_video(source_mp4)

    (out_dir / "analysis.json").write_text(json.dumps(analysis, indent=2), encoding="utf-8")
    (out_dir / "motion_track.json").write_text(json.dumps(motion_track, indent=2), encoding="utf-8")

    print("[3/4] Generating overview_01.png and top 2 dense shot strips...")
    sheets_dir = out_dir / "sheets"
    generate_overview_sheet(source_mp4, sheets_dir / "overview_01.png")

    top_shots = sorted(shots, key=lambda x: (x["mean_flow"], x["peak_flow"]), reverse=True)[:2]
    for sh in top_shots:
        strip_path = sheets_dir / f"dense_shot{sh['shot_id']:02d}.png"
        generate_dense_strip(source_mp4, sh, strip_path, num_frames=24)

    print("[4/4] Writing analysis_summary.md...")
    write_summary_md(analysis, top_shots, out_dir / "analysis_summary.md")
    print(f"Done! Outputs written to {out_dir}")


if __name__ == "__main__":
    main()
