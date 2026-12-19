"""Deterministic audio beat and energy analyzer using ffmpeg + numpy."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any

import numpy as np


def _decode_pcm_mono(audio_path: Path, sample_rate: int = 22050) -> np.ndarray:
    """Decode an audio file to mono float32 PCM in [-1.0, 1.0] using ffmpeg."""
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-i",
        str(audio_path),
        "-f",
        "s16le",
        "-ac",
        "1",
        "-ar",
        str(sample_rate),
        "pipe:1",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=False)
    if proc.returncode != 0:
        stderr = proc.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"ffmpeg failed ({proc.returncode}): {stderr}")
    if not proc.stdout:
        raise RuntimeError(f"ffmpeg produced no audio samples for {audio_path}")

    samples = np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    return samples


def shorts_analyze_audio(
    audio_path: str,
    output_json_path: str | None = None,
    fps: int = 30,
    sensitivity: float = 1.35,
) -> dict[str, Any]:
    """Analyze audio beats, drops, BPM, and per-frame energy curve."""
    src = Path(audio_path).expanduser().resolve()
    if not src.exists():
        raise FileNotFoundError(f"Audio file not found: {src}")
    if fps <= 0:
        raise ValueError("fps must be positive.")

    sr = 22050
    samples = _decode_pcm_mono(src, sample_rate=sr)
    duration_seconds = float(len(samples)) / float(sr)
    total_frames = max(1, int(round(duration_seconds * fps)))

    rms = float(np.sqrt(np.mean(samples ** 2)) + 1e-12)
    peak = float(np.max(np.abs(samples)) + 1e-12)
    rms_db = round(20.0 * float(np.log10(rms)), 2)
    peak_db = round(20.0 * float(np.log10(peak)), 2)

    # Frame-aligned energy curve
    samples_per_frame = max(1, int(round(sr / fps)))
    frame_energies = np.zeros(total_frames, dtype=np.float32)
    for idx in range(total_frames):
        start = idx * samples_per_frame
        end = min(len(samples), start + samples_per_frame)
        if start < len(samples):
            chunk = samples[start:end]
            frame_energies[idx] = float(np.sqrt(np.mean(chunk ** 2)))

    max_e = float(np.max(frame_energies)) if len(frame_energies) else 0.0
    if max_e > 1e-9:
        energy_curve = (frame_energies / max_e).tolist()
    else:
        energy_curve = [0.0] * total_frames

    # Spectral flux onset detection at ~10ms hop
    hop = 256
    win = 1024
    num_hops = max(1, (len(samples) - win) // hop + 1)
    hann = np.hanning(win).astype(np.float32)
    prev_mag: np.ndarray | None = None
    flux = np.zeros(num_hops, dtype=np.float32)

    for i in range(num_hops):
        s = i * hop
        frame = samples[s : s + win]
        if len(frame) < win:
            frame = np.pad(frame, (0, win - len(frame)))
        mag = np.abs(np.fft.rfft(frame * hann))
        if prev_mag is not None:
            diff = mag - prev_mag
            flux[i] = float(np.sum(np.maximum(0.0, diff)))
        prev_mag = mag

    # Adaptive threshold peak picking
    win_radius = max(3, int(round(0.25 * sr / hop)))
    min_beat_hops = max(1, int(round(0.22 * sr / hop)))  # max ~272 BPM
    beats: list[dict[str, Any]] = []
    last_beat_hop = -min_beat_hops

    for i in range(1, num_hops - 1):
        if flux[i] <= flux[i - 1] or flux[i] < flux[i + 1]:
            continue
        lo = max(0, i - win_radius)
        hi = min(num_hops, i + win_radius + 1)
        local_mean = float(np.mean(flux[lo:hi]))
        if flux[i] > local_mean * sensitivity and flux[i] > 1e-4:
            if i - last_beat_hop >= min_beat_hops:
                t_sec = (i * hop) / float(sr)
                frame_num = min(total_frames - 1, int(round(t_sec * fps)))
                beats.append({
                    "frame": frame_num,
                    "timeSeconds": round(t_sec, 4),
                    "strength": round(float(flux[i] / (local_mean + 1e-9)), 3),
                })
                last_beat_hop = i

    # Estimate BPM from median inter-beat interval
    estimated_bpm = 0.0
    if len(beats) >= 2:
        intervals = np.diff([b["timeSeconds"] for b in beats])
        valid = intervals[(intervals > 0.22) & (intervals < 2.0)]
        if len(valid) > 0:
            median_ibi = float(np.median(valid))
            estimated_bpm = round(60.0 / median_ibi, 1)

    # Detect energy drops (sharp upward jumps in frame energy)
    drops: list[dict[str, Any]] = []
    if total_frames >= 10:
        arr = np.array(energy_curve, dtype=np.float32)
        for idx in range(4, total_frames - 1):
            prev_avg = float(np.mean(arr[idx - 4 : idx]))
            jump = float(arr[idx]) - prev_avg
            if jump >= 0.35 and arr[idx] >= 0.6:
                if not drops or (idx - drops[-1]["frame"]) >= int(fps * 1.0):
                    drops.append({
                        "frame": idx,
                        "timeSeconds": round(idx / float(fps), 4),
                        "energyJump": round(jump, 3),
                    })

    result = {
        "status": "ok",
        "audioPath": str(src),
        "durationSeconds": round(duration_seconds, 4),
        "totalFrames": total_frames,
        "fps": fps,
        "estimatedBpm": estimated_bpm,
        "rmsDb": rms_db,
        "peakDb": peak_db,
        "beats": beats,
        "drops": drops,
        "energyCurveByFrame": [round(float(x), 4) for x in energy_curve],
    }

    if output_json_path:
        out_path = Path(output_json_path).expanduser().resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")
        result["outputJsonPath"] = str(out_path)

    return result
