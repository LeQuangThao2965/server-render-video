---
name: shorts-music-sfx
description: Gen-Z music selection, SFX timing, free edge_tts neural voiceover + 30fps captions, FFmpeg -14 LUFS loudness normalization, and beat_grid.json extraction. Use when sourcing, generating, normalizing, or beat-analyzing audio for a Short.
---

# Shorts Music & SFX

For One Detail, audio is locked until the viewer accepts the complete silent story. No VO, subtitles, music, ticks or SFX during story testing. Do not infer retention from sound design. After acceptance compare the silent cut with one restrained original cue. Match music to character intent, not a fixed BPM grid.

## 1. Gen-Z Music & Sound Design Palette
- **Phonk / Brazilian Funk / Montagem:** High-energy edits, aura/sigma moments, rapid cutaways (heavy 808s, cowbells, distorted bass).
- **Lo-Fi / Ambient:** Storytelling, cozy/nostalgic lore, late-night confessionals.
- **Synthwave:** Retro-futuristic, tech/gaming explainers, dramatic reveals.
- **Comedy:** try a deadpan lo-fi setup, a phonk/remix reversal, or a short original meme line. Pick one, not a stack. Use dry Gen Z delivery over serious animation. For a shared Shorts/TikTok master, keep all words clean, including sampled dialogue and lyrics. See `projects/_channel/one-detail/comedy.md`. A trending sound is a reference, not a license. Verify zero-cost commercial rights or make an original alternative.
- **SFX Timing:** No metronome ticks or automatic clicks per cut. Accentuate a choice or collision only if it reads better than silence. Leave room for the punchline.

## 2. Sourcing & Generation (100% Free & Copyright-Safe)
- **Voiceover:** Use `shorts_list_voices` to pick a neural voice (default `en-US-AndrewNeural`) and `shorts_generate_voiceover` (`edge_tts` + `ffmpeg`) to generate `-14 LUFS` normalized MP3 + 30fps word-boundary `captions.json`.
- **Royalty-Free / CC0 Music & SFX:** Use CC0 or cleared royalty-free stems only; never use uncleared copyrighted commercial tracks or paid audio MCPs.

## 3. Loudness Normalization & Beat Grid
1. Normalize all final music/VO stems to **-14 LUFS** (YouTube Shorts target) using FFmpeg `loudnorm=I=-14:TP=-1.5:LRA=11`.
2. Run `shorts_analyze_audio` on the normalized music track to generate `projects/<slug>/beat_grid.json` (BPM, beat timestamps, and energy peaks for Remotion `beatPulse`).

## 4. 2026 Free Voice & Anti-Static SFX Stack
- **Primary free local TTS & voice cloning:** Use `vieneu-tts` (`vieneu_speak`, 48 kHz Vietnamese/bilingual ONNX CPU, 3–8s cloning) or `edge_tts` fallback.
- **SFX sources:** Use `cinematic-sfx` (Kenney CC0, NASA Public Domain Audio, Freesound CC0 — **hard-block BBC RemArc**) for clean impacts/whooshes/beds, and `meme-sounds` (`0.5–1.5s` short comedic stingers only).
- **Mandatory Anti-Static QA Gate:** Always run `python -B plugins/cinematic-video-forge/scripts/audio_qa_sanitizer.py --audit <dir> --role sfx|vo|bed|bgm` before mixing (`VO -14 LUFS`, `SFX -17.5 LUFS`, `beds -21 LUFS`, `-1.5 dBTP`).
