#!/usr/bin/env python3
"""Audio QA Auditor & Sanitizer for YouTube Shorts / Long-form Remotion & Blender pipelines.

Detects:
  - CLIP: True Peak > -1.0 dBTP or Flat_factor > 0 (hard-clipped samples)
  - STATIC_XET: Harsh HF radio-static dominance (>4kHz energy vs 80-1kHz body) on non-airy cues
  - EDGE_CLICK: Start or end 5ms peak > -35 dBFS (abrupt non-zero-crossing cut)
  - DC_OFFSET: |DC_offset| > 0.01
  - TOO_QUIET / TOO_LOUD: Outside target LUFS window for role (vo/sfx/bed/bgm)
  - SUB_ONLY_LAPTOP_LOSS: <250Hz > 85% and spectral centroid < 200Hz (disappears on laptop/phone speakers)

Sanitizes safely (never overwrites inputs unless --overwrite and same dir):
  - Clips >= 3.0s: two-pass loudnorm (linear=true, 48kHz) + HPF 45Hz + alimiter(-1.5 dBTP, level=false)
  - Clips <  3.0s: constant linear gain (avoids FFmpeg <3s loudnorm dynamic pumping trap!)
                   + de-harshness/laptop-body EQ + qsin 15ms/25ms micro-fades
                   + alimiter(limit=0.8414, attack=5, release=50, level=false, latency=true)
"""
from __future__ import annotations

import argparse
import glob
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

try:
    import numpy as np
except ImportError:  # pragma: no cover
    np = None

AUDIO_EXTS = {".mp3", ".wav", ".flac", ".ogg", ".m4a", ".aac", ".opus"}

ROLE_TARGETS = {
    "vo": (-14.5, 2.0),
    "sfx": (-17.5, 2.5),
    "bed": (-21.0, 2.5),
    "bgm": (-25.0, 2.5),
}

PRESETS = {
    "punchy": "highpass=f=45:poles=2,lowpass=f=14000:poles=2,equalizer=f=220:t=q:w=1.2:g=2.0,equalizer=f=3800:t=q:w=1.5:g=-3.0,highshelf=f=6500:g=-3.5",
    "whoosh": "highpass=f=60:poles=2,lowpass=f=11000:poles=2,equalizer=f=240:t=q:w=1.0:g=3.0,equalizer=f=3800:t=q:w=1.4:g=-4.5,highshelf=f=6000:g=-5.0",
    "mechanical": "highpass=f=50:poles=2,lowpass=f=14000:poles=2,equalizer=f=220:t=q:w=1.2:g=2.5,equalizer=f=3800:t=q:w=1.5:g=-2.5,highshelf=f=7000:g=-2.5",
    "vo": "highpass=f=65:poles=2,lowpass=f=16000:poles=2",
    "bed": "highpass=f=45:poles=2,lowpass=f=12000:poles=2,equalizer=f=220:t=q:w=1.1:g=2.5",
}


def find_bin(name: str) -> str:
    found = shutil.which(name)
    if found:
        return found
    if os.name == "nt":
        pattern = os.path.join(
            os.environ.get("LOCALAPPDATA", ""),
            "Microsoft", "WinGet", "Packages", "Gyan.FFmpeg_*", "*", "bin", f"{name}.exe",
        )
        matches = sorted(glob.glob(pattern))
        if matches:
            return matches[-1]
    raise RuntimeError(f"{name} not found on PATH or WinGet packages.")


def collect_audio_files(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    if target.is_dir():
        return sorted(p for p in target.iterdir() if p.is_file() and p.suffix.lower() in AUDIO_EXTS)
    raise FileNotFoundError(f"Path not found: {target}")


def _last_float(pattern: str, text: str, default: float = float("nan")) -> float:
    matches = re.findall(pattern, text)
    if not matches:
        return default
    try:
        return float(matches[-1])
    except ValueError:
        return default


def _band_rms_db(ff: str, path: Path, af: str) -> float:
    proc = subprocess.run(
        [ff, "-hide_banner", "-i", str(path), "-af", f"{af},astats=metadata=0:reset=0", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    return _last_float(r"RMS level dB:\s*([-\d\.]+)", proc.stderr, float("nan"))


def analyze_file(
    ff: str,
    path: Path,
    role: str = "sfx",
    gain: float = 1.0,
    allow_airy: bool = False,
) -> dict:
    proc = subprocess.run(
        [ff, "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true,astats=metadata=0:reset=0", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    err = proc.stderr
    lufs = _last_float(r"I:\s*([-\d\.]+)\s*LUFS", err)
    true_peak = _last_float(r"Peak:\s*([-\d\.]+)\s*dBFS", err)
    rms_db = _last_float(r"RMS level dB:\s*([-\d\.]+)", err)
    peak_db = _last_float(r"Peak level dB:\s*([-\d\.]+)", err)
    dc_offset = _last_float(r"DC offset:\s*([-\d\.eE]+)", err, 0.0)
    flat_factor = _last_float(r"Flat factor:\s*([-\d\.eE]+)", err, 0.0)
    crest_db = _last_float(r"Crest factor:\s*([-\d\.]+)", err, float("nan"))

    # Band RMS for HF-to-Body ratio (ISO 226 fizz vs body check)
    rms_hi = _band_rms_db(ff, path, "highpass=f=4000,lowpass=f=16000")
    rms_body = _band_rms_db(ff, path, "highpass=f=80,lowpass=f=1000")
    hf_to_body_db = (rms_hi - rms_body) if (math.isfinite(rms_hi) and math.isfinite(rms_body)) else float("nan")

    # Spectral stats via ffmpeg aspectralstats (average flatness)
    sp = subprocess.run(
        [ff, "-hide_banner", "-i", str(path), "-af", "aspectralstats=measure=flatness,ametadata=mode=print", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    flat_vals = [float(x) for x in re.findall(r"flatness=([\d\.eE\-]+)", sp.stdout + sp.stderr)]
    flatness_med = float(sorted(flat_vals)[len(flat_vals) // 2]) if flat_vals else float("nan")

    # Decode mono 44.1kHz float32 for exact duration, spectral energy split, centroid & edge clicks
    raw = subprocess.check_output(
        [ff, "-hide_banner", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "44100", "-f", "f32le", "-"]
    )
    sr = 44100
    dur_s = (len(raw) // 4) / sr
    hi4k_pct = float("nan")
    lo250_pct = float("nan")
    centroid_hz = float("nan")
    edge_start_db = -120.0
    edge_end_db = -120.0

    if np is not None and len(raw) >= 4:
        x = np.frombuffer(raw, dtype=np.float32)
        if len(x) > 0:
            win = min(len(x), int(0.005 * sr))  # 5ms edges
            s_pk = float(np.max(np.abs(x[:win])))
            e_pk = float(np.max(np.abs(x[-win:])))
            edge_start_db = 20.0 * math.log10(max(s_pk, 1e-6))
            edge_end_db = 20.0 * math.log10(max(e_pk, 1e-6))
            spec = np.abs(np.fft.rfft(x)) ** 2
            freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
            tot = float(spec.sum()) + 1e-12
            hi4k_pct = 100.0 * float(spec[freqs >= 4000].sum()) / tot
            lo250_pct = 100.0 * float(spec[freqs <= 250].sum()) / tot
            centroid_hz = float((freqs * spec).sum() / tot)

    gain_db = 20.0 * math.log10(gain) if gain > 0 else -99.0
    eff_lufs = lufs + gain_db if math.isfinite(lufs) else float("nan")
    eff_tp = true_peak + gain_db if math.isfinite(true_peak) else float("nan")

    flags: list[str] = []
    if (math.isfinite(true_peak) and true_peak > -1.0) or flat_factor > 0.0:
        flags.append("CLIP")
    if abs(dc_offset) > 0.01:
        flags.append("DC_OFFSET")
    if not allow_airy and role != "vo":
        if (math.isfinite(hf_to_body_db) and hf_to_body_db > 3.0) or (
            math.isfinite(hi4k_pct) and math.isfinite(lo250_pct) and hi4k_pct > 55.0 and lo250_pct < 5.0
        ):
            flags.append("STATIC_XET")
    if role != "bed" and role != "bgm":
        if edge_start_db > -35.0 or edge_end_db > -35.0:
            flags.append("EDGE_CLICK")
    if role != "vo" and math.isfinite(lo250_pct) and math.isfinite(centroid_hz):
        if lo250_pct > 85.0 and centroid_hz < 200.0:
            flags.append("SUB_ONLY_LAPTOP_LOSS")

    target_lufs, tol = ROLE_TARGETS[role]
    if math.isfinite(eff_lufs):
        if eff_lufs < target_lufs - tol:
            flags.append("TOO_QUIET")
        elif eff_lufs > target_lufs + tol:
            flags.append("TOO_LOUD")

    hard_fail = any(f in flags for f in ("CLIP", "STATIC_XET", "DC_OFFSET"))
    status = "FAIL" if hard_fail else ("WARN" if flags else "PASS")

    return {
        "file": path.name,
        "role": role,
        "status": status,
        "flags": flags,
        "duration_s": round(dur_s, 3),
        "raw_lufs": round(lufs, 2) if math.isfinite(lufs) else None,
        "eff_lufs": round(eff_lufs, 2) if math.isfinite(eff_lufs) else None,
        "true_peak_dbtp": round(true_peak, 2) if math.isfinite(true_peak) else None,
        "eff_true_peak_dbtp": round(eff_tp, 2) if math.isfinite(eff_tp) else None,
        "rms_db": round(rms_db, 2) if math.isfinite(rms_db) else None,
        "peak_db": round(peak_db, 2) if math.isfinite(peak_db) else None,
        "flat_factor": round(flat_factor, 4),
        "dc_offset": round(dc_offset, 5),
        "crest_db": round(crest_db, 2) if math.isfinite(crest_db) else None,
        "hf_to_body_db": round(hf_to_body_db, 2) if math.isfinite(hf_to_body_db) else None,
        "hi4k_pct": round(hi4k_pct, 1) if math.isfinite(hi4k_pct) else None,
        "lo250_pct": round(lo250_pct, 1) if math.isfinite(lo250_pct) else None,
        "centroid_hz": round(centroid_hz, 0) if math.isfinite(centroid_hz) else None,
        "spectral_flatness_med": round(flatness_med, 4) if math.isfinite(flatness_med) else None,
        "edge_start_db": round(edge_start_db, 1),
        "edge_end_db": round(edge_end_db, 1),
    }


def _fmt(v, spec: str = ".1f", dash: str = "-") -> str:
    return format(v, spec) if v is not None else dash


def print_table(results: list[dict]) -> None:
    hdr = f"{'FILE':24s} | {'DUR':>5s} | {'LUFS':>6s} | {'TP':>6s} | {'>4k%':>5s} | {'<250%':>5s} | {'CENT':>6s} | {'H/B':>5s} | {'STATUS':6s} | FLAGS"
    print(hdr)
    print("-" * len(hdr))
    for r in results:
        flags = ",".join(r["flags"]) if r["flags"] else "OK"
        print(
            f"{r['file']:24s} | {r['duration_s']:5.2f} | {_fmt(r['eff_lufs'], '6.1f')} | "
            f"{_fmt(r['true_peak_dbtp'], '6.1f')} | {_fmt(r['hi4k_pct'], '5.1f')} | "
            f"{_fmt(r['lo250_pct'], '5.1f')} | {_fmt(r['centroid_hz'], '6.0f')} | "
            f"{_fmt(r['hf_to_body_db'], '+5.1f')} | {r['status']:6s} | {flags}"
        )


def sanitize_file(
    ff: str,
    src: Path,
    dst: Path,
    role: str,
    target_lufs: float,
    preset: str,
    allow_airy: bool,
) -> dict:
    info = analyze_file(ff, src, role=role, allow_airy=allow_airy)
    dur = info["duration_s"]
    eq_chain = PRESETS[preset]

    # Micro-fades protect against zero-crossing edge clicks on non-loop cues
    fade_chain = ""
    if role not in ("bed", "bgm") and dur > 0.06:
        fi = min(0.015, dur * 0.15)
        fo = min(0.025, dur * 0.20)
        fo_st = max(0.0, dur - fo)
        fade_chain = f",afade=t=in:st=0:d={fi:.4f}:curve=qsin,afade=t=out:st={fo_st:.4f}:d={fo:.4f}:curve=qsin"

    # alimiter limit is linear amplitude (10^(-1.5/20) = 0.8414 = -1.5 dBTP)
    # level=false is mandatory because FFmpeg enables auto-gain back to 0 dBFS by default!
    limiter = "alimiter=limit=0.8414:attack=5:release=50:level=false:latency=true"

    dst.parent.mkdir(parents=True, exist_ok=True)
    ext = dst.suffix.lower()
    codec_args = ["-c:a", "pcm_s24le"] if ext == ".wav" else ["-c:a", "libmp3lame", "-b:a", "192k"]

    if dur >= 3.0:
        # Two-pass loudnorm (linear=true) for clips >= 3s
        pre_af = f"{eq_chain}{fade_chain}"
        p1 = subprocess.run(
            [ff, "-y", "-hide_banner", "-i", str(src), "-af", f"{pre_af},loudnorm=I={target_lufs}:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
            capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
        if m:
            stats = json.loads(m.group(0))
            ln = (
                f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11:linear=true"
                f":measured_I={stats['input_i']}:measured_TP={stats['input_tp']}"
                f":measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}"
                f":offset={stats['target_offset']}"
            )
            af = f"{pre_af},{ln},{limiter}"
        else:
            gain_db = max(-18.0, min(18.0, target_lufs - (info["raw_lufs"] or target_lufs)))
            af = f"{pre_af},volume={gain_db:.2f}dB,{limiter}"
    else:
        # Constant gain for < 3s SFX (avoids FFmpeg <3s loudnorm dynamic pumping!)
        base_lufs = info["raw_lufs"] if info["raw_lufs"] is not None else target_lufs
        gain_db = max(-18.0, min(18.0, target_lufs - base_lufs))
        af = f"{eq_chain}{fade_chain},volume={gain_db:.2f}dB,{limiter}"

    subprocess.run(
        [ff, "-y", "-hide_banner", "-v", "error", "-i", str(src), "-af", af, "-ar", "48000", "-ac", "2", *codec_args, str(dst)],
        check=True,
    )
    return analyze_file(ff, dst, role=role, allow_airy=allow_airy)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--audit", help="Audit an audio file or directory")
    mode.add_argument("--sanitize", help="Sanitize & normalize an audio file or directory")
    parser.add_argument("--out-dir", help="Output directory for --sanitize (required for --sanitize)")
    parser.add_argument("--role", choices=sorted(ROLE_TARGETS), default="sfx")
    parser.add_argument("--preset", choices=sorted(PRESETS), default=None)
    parser.add_argument("--target-lufs", type=float, default=None)
    parser.add_argument("--gain", type=float, default=1.0, help="Linear gain multiplier to simulate mix gain during --audit")
    parser.add_argument("--allow-airy", action="store_true", help="Allow HF-heavy steam/wind/thruster cues without STATIC_XET fail")
    parser.add_argument("--overwrite", action="store_true", help="Allow writing into the same directory as input")
    parser.add_argument("--format", choices=["wav", "mp3"], default="wav", help="Output format for --sanitize (default: wav pcm_s24le)")
    parser.add_argument("--json", action="store_true", help="Print JSON instead of table")
    args = parser.parse_args()

    ff = find_bin("ffmpeg")
    if args.audit:
        files = collect_audio_files(Path(args.audit))
        if not files:
            print("No audio files found.", file=sys.stderr)
            return 2
        results = [analyze_file(ff, p, role=args.role, gain=args.gain, allow_airy=args.allow_airy) for p in files]
        if args.json:
            print(json.dumps(results, indent=2, ensure_ascii=False))
        else:
            print_table(results)
        return 1 if any(r["status"] == "FAIL" for r in results) else 0

    if not args.out_dir:
        parser.error("--sanitize requires --out-dir")
    src_path = Path(args.sanitize).resolve()
    out_dir = Path(args.out_dir).resolve()
    if (src_path.is_dir() and src_path == out_dir) or (src_path.is_file() and src_path.parent == out_dir):
        if not args.overwrite:
            parser.error("Refusing to write into input directory without --overwrite")
    target_lufs = args.target_lufs if args.target_lufs is not None else ROLE_TARGETS[args.role][0]
    preset = args.preset or ("vo" if args.role == "vo" else ("bed" if args.role in ("bed", "bgm") else "punchy"))
    files = collect_audio_files(src_path)
    out_results = []
    for p in files:
        dst = out_dir / (p.stem + "." + args.format)
        out_results.append(sanitize_file(ff, p, dst, args.role, target_lufs, preset, args.allow_airy))
    if args.json:
        print(json.dumps(out_results, indent=2, ensure_ascii=False))
    else:
        print_table(out_results)
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(2)
