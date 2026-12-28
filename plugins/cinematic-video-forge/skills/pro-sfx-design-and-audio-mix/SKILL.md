---
name: pro-sfx-design-and-audio-mix
description: "Root-cause fix for AI SFX static/radio-crack ('tieng xet'), verified free CC0/commercial-safe SFX libraries (with BBC RemArc warning), YouTube -14 LUFS mixing ladder, FFmpeg DSP sanitization, and audio_qa_sanitizer.py gate."
---

# Pro SFX Design, Free Libraries & Anti-Static Audio Mixing

---

## 1. Why AI SFX & Procedural Scripts Produce "Tiếng Xẹt" (Harsh Static)

Measured causes verified both in literature and directly on `MantaFilm` audio:
1. **Un-normalized loudness + HF dominance + clipping**: On `MantaFilm`, `bridge-whoosh.mp3` (playing at `00:13.15`, peaking `~00:13.27–00:13.29`) measured **`-10.9 LUFS`**, **Peak `+0.81 dBFS` (CLIPPED)**, **`67.7%` energy `>4 kHz`**, centroid **`6,089 Hz`** — so even at `gain=0.43` it hit **`-18.2 LUFS`**, louder than the un-normalized Voiceover (`-20.5 LUFS`)! Meanwhile `servo-whirr` (`-32.6 LUFS`), `metal-clank` (`-29.6 LUFS`), and `space-ambient-bed` (`-41.4 LUFS`, `86.7% <250 Hz`) vanished on laptop speakers.
2. **ISO 226 Ear Sensitivity Peak (`2–5 kHz`)**: Ears amplify `3–4 kHz` sharply. Unfiltered AI whooshes/air/metal or procedural `Math.random()` white-noise bursts dump `>4 kHz` energy with zero `120–350 Hz` body → perceived immediately as harsh radio static (`xẹt`).
3. **Generative Model Artifacts**:
   - **ElevenLabs `/v1/sound-generation`**: Legacy `v2` clips HF transients more than `eleven_text_to_sound_v3`; `mp3_44100_128` adds metallic pre-echo; `<1s` durations end with tail cutoff clicks; `prompt_influence` extremes (`<0.2` or `>0.7`) hallucinate hiss or strained artifacts.
   - **AudioGen** (16 kHz EnCodec tokens): 8 kHz Nyquist ceiling + discrete quantization = metallic phasing.
   - **Stable Audio Open**: Leftover HF diffusion Gaussian noise ("sandy hiss") + VAE phase smearing.
4. **Non-Zero-Crossing Cuts & DC Offset**: Starting/ending off zero amplitude creates a step impulse (click/pop).
5. **FFmpeg `<3s` `loudnorm` Trap**: Single-pass `loudnorm` uses a 3-second sliding window; running it on `<3s` SFX forces dynamic pumping/distortion.

---

## 2. Verified Free / CC0 / Commercial-Safe SFX Libraries

| Library | License | Commercial YouTube? | Programmatic / Trap Notes |
| --- | --- | --- | --- |
| **Sonniss GDC Game Audio Bundles** (`sonniss.com/gameaudiogdc`) | Royalty-Free Commercial | **YES** (no attribution) | Best pro WAV library to download once & index locally. No standalone redistribution or AI/ML training. |
| **Kenney.nl Audio Packs** (`kenney.nl/assets/category:Audio`) | **CC0 1.0** | **YES** (no attribution) | Direct ZIP packs (Impact, Interface, Sci-Fi, Digital). Clean UI/impact bases. |
| **NASA Audio Collection** (`images-api.nasa.gov/search?q=<term>&media_type=audio`) | **U.S. Public Domain** | **YES** (credit recommended) | Free no-key JSON API! Launches, thrusters, telemetry. Strip third-party credited music. |
| **Freesound.org** (`freesound.org/docs/api/`) | Mixed — **MUST pass `filter=license:"Creative Commons 0"`** | **YES** (CC0 only) | Official free REST API. Token gets previews (`60/min`, `2,000/day`); lossless originals require OAuth2. |
| **OpenGameArt.org** | Mixed (CC0 / CC-BY / GPL) | **YES** (verify **CC0**) | Avoid GPL/CC-BY-SA audio in closed pipelines. |
| **Pixabay SFX** / **Mixkit SFX** | Royalty-Free (per-site terms) | **YES** | **No public SFX API** (Pixabay API is Images/Videos only; Mixkit forbids scraping). Manual download only. Keep Pixabay download cert for Content ID disputes; use Mixkit *SFX* license (not Music). |
| **BBC Sound Effects** | **RemArc License** | **NO — HARD BLOCK** | Strictly non-commercial. Monetized YouTube violates RemArc! Never use in pipeline. |

### Safe ElevenLabs Fallback Rules (Only When Free Libraries Miss)
- Use `eleven_text_to_sound_v3` (keep `v2` only when `loop: true` is required).
- Generate `>= 1.2s` and trim with fades (avoid `<1s` truncation clicks).
- Set `prompt_influence` around `0.3–0.5`.
- Isolate **one sound per call**, use concrete dry acoustic phrasing (*clean studio recording, dry, heavy steel thud*), and avoid words like *gritty, static, hiss, lo-fi*.

---

## 3. YouTube Broadcast Mixing Ladder (`-14 LUFS`, `-1.5 dBTP` Ceiling)

YouTube turns louder mixes down to `-14 LUFS` and never boosts quieter ones.

| Stem | Target Integrated LUFS | Relation to VO | Notes |
| --- | --- | --- | --- |
| **Voiceover (VO)** | **-14 to -15 LUFS** | **0 dB (Primary Lead)** | Always 2-pass `loudnorm` FIRST so VO is consistent across clips. |
| **One-Shot SFX / Transitions** | **-17 to -18 LUFS** | **-2 to -4 dB below VO** | Crisp, audible, clearly felt without masking VO consonants. |
| **Continuous Mechanical Beds** | **-22 to -20 LUFS** | **-6 to -8 dB** | Sidechain-ducked `-4` to `-6 dB` during active VO. |
| **Ambient / BGM** | **-26 to -24 LUFS** | **-10 to -12 dB** | Sidechain-ducked `-4` to `-6 dB` during active VO. |

**Laptop / Phone Speaker Rule**: Small speakers roll off sharply below `150–300 Hz`. Strip sub-rumble (`highpass=f=45`), add `+2.0–2.5 dB` body around `220 Hz` so heavy engines/clanks read clearly on laptop speakers, and cut harshness at `3.8 kHz` (`-3 dB`) + `6.5 kHz` highshelf (`-3.5 dB`).

---

## 4. Verified FFmpeg DSP Sanitization & Sidechain Recipes

Two critical FFmpeg gotchas (verified locally):
1. `alimiter` `limit` is **linear amplitude (`0.0625–1.0`), NOT dB**, AND `level=true` (auto-gain boost back to `0 dBFS`) is **ON by default**! Always pass `level=false:latency=true` and `limit=0.8414` (`-1.5 dBTP`).
2. Never run single-pass `loudnorm` on `<3s` clips — use constant linear `volume=<gain>dB` instead.

### Sidechain Ducking Under Voiceover
```text
[vo]asplit=2[vo_sc][vo_out];
[bed][vo_sc]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=250:makeup=1[bed_duck];
[vo_out][bed_duck]amix=inputs=2:normalize=0
```

---

## 5. Mandatory Automated Audio QA Gate

Always run the bundled script before mounting SFX/VO in Remotion or Blender:

```powershell
# Audit existing audio (simulating mix gain if needed)
python -B plugins/cinematic-video-forge/scripts/audio_qa_sanitizer.py --audit remotion-studio/public/manta-09/sfx --role sfx

# Sanitize into a clean folder (never overwrites originals unless --overwrite)
python -B plugins/cinematic-video-forge/scripts/audio_qa_sanitizer.py --sanitize <input_dir> --out-dir <clean_dir> --role sfx --preset punchy --format wav
```

Flags caught automatically: `CLIP`, `STATIC_XET`, `EDGE_CLICK`, `DC_OFFSET`, `SUB_ONLY_LAPTOP_LOSS`, `TOO_QUIET`, `TOO_LOUD`.
