---
name: shorts-music-sfx
description: Gen-Z music selection, SFX timing, free edge_tts neural voiceover + 30fps captions, FFmpeg -14 LUFS loudness normalization, and beat_grid.json extraction. Use when sourcing, generating, normalizing, or beat-analyzing audio for a Short.
---

# Shorts Music & SFX

Audio drives 50% of Shorts retention. Match the track energy to the beat sheet.

## 1. Gen-Z Music & Sound Design Palette
- **Phonk / Brazilian Funk / Montagem:** High-energy edits, aura/sigma moments, rapid cutaways (heavy 808s, cowbells, distorted bass).
- **Lo-Fi / Ambient:** Storytelling, cozy/nostalgic lore, late-night confessionals.
- **Synthwave:** Retro-futuristic, tech/gaming explainers, dramatic reveals.
- **SFX Timing:** Layer risers before beat drops, whooshes on every camera whip/cut, pops/clicks on kinetic captions, and sub-hits on hook reveals.

## 2. Sourcing & Generation (100% Free & Copyright-Safe)
- **Voiceover:** Use `shorts_list_voices` to pick a neural voice (default `en-US-AndrewNeural`) and `shorts_generate_voiceover` (`edge_tts` + `ffmpeg`) to generate `-14 LUFS` normalized MP3 + 30fps word-boundary `captions.json`.
- **Royalty-Free / CC0 Music & SFX:** Use CC0 or cleared royalty-free stems only; never use uncleared copyrighted commercial tracks or paid audio MCPs.

## 3. Loudness Normalization & Beat Grid
1. Normalize all final music/VO stems to **-14 LUFS** (YouTube Shorts target) using FFmpeg `loudnorm=I=-14:TP=-1.5:LRA=11`.
2. Run `shorts_analyze_audio` on the normalized music track to generate `projects/<slug>/beat_grid.json` (BPM, beat timestamps, and energy peaks for Remotion `beatPulse`).
