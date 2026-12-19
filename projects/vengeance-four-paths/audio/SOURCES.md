# Shadow Clock audio

The only recording in this mix is [Rain on Window Loop by alxl](https://opengameart.org/content/rain-on-window-loop), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The [original stereo WAV](https://opengameart.org/sites/default/files/rain_on_window_loop.wav) is stored in `raw/rain_on_window_loop.wav`. There is no voiceover.

The sound design isolates narrow frequency bands from the rain for the three glass notes, heartbeat, alternating clock ticks and rising reverse effects. The rain drops back under the four panels. The glass notes return in reverse order as the clock draws them together. The final quarter-second crossfades to the start of the rain bed.

| Frames | Cue |
| --- | --- |
| 6, 36, 65 | Three glass notes |
| 90, 115 | Heartbeat, then the Witness |
| 140, 900 | Fracture and border break |
| 165–899 | Clock every 15 frames, accelerating to 8 frames at f780 |
| 375, 590 | Stereo sweeps and impacts |
| 230–686 | Eight mirror flickers |
| 830, 840, 850, 865 | Outcome stamps |
| 905–1079 | Rising scrubs, reversed notes, chime, rain |
| 195, 212, 245, 270 | Soft stereo wet footfalls, filtered from the existing CC0 recording |
| 282, 311, 473, 507 | Ascension punch contacts |
| 366, 443, 528, 668 | Judgment tugs; knee contact at frame 668 |
| 550, 686 | Glass break fractures |
| 713, 775 | Shadow backlash, reversed source contacts |
| 922, 935, 944, 951 | Reversed click pulls |

To rebuild the audio only, run `python projects/vengeance-four-paths/audio/build_mix.py` from the repository root with NumPy and FFmpeg available. The script applies two-pass loudness normalization and measures the encoded result. It also checks the sample count and true peak.

The episode is silent pending the music selection. The archived mix stays outside Remotion’s public assets. The previous `projects/vengeance-four-paths/audio/clock.wav` is 36.000 seconds of stereo 24-bit PCM at 48 kHz. FFmpeg measured −14.00 LUFS integrated and −1.93 dBTP.
