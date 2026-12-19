"""Rebuild 36 s of rain, tuned impacts and reverse Foley from one CC0 source."""
from pathlib import Path
import json
import subprocess
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE / 'clock.wav'
SR, FPS = 48000, 30
N = SR * 36
time = np.arange(N) / SR
with wave.open(str(HERE / 'raw/rain_on_window_loop.wav'), 'rb') as w:
    rate = w.getframerate()
    raw = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768

# Match the 36 s seam sample by sample. Leave the middle of the source available
# for crossfading the other wraps, which must resume after the overlapped head.
pos = np.arange(0, len(raw)-1, rate/SR)
rain = np.stack([np.interp(pos, np.arange(len(raw)), c) for c in raw.T], axis=1)
rain -= rain.mean(axis=0)
rain /= np.sqrt(np.mean(rain**2))
fade = SR // 4
w = np.linspace(0, np.pi/2, fade)[:, None]
rain[-fade:] = rain[-fade:]*np.cos(w) + rain[:fade]*np.sin(w)
bed = np.tile(rain[fade:], (5, 1))[:N]
bed[-fade:] = bed[-fade:]*np.cos(w) + rain[:fade]*np.sin(w)
level = np.interp(time, [0, 2.6, 2.98, 3.21, 4.66, 5.5, 27, 29.9, 30.1, 34.5, 35.4, 36],
                   [.078, .072, .012, .023, .034, .014, .019, .006, .033, .012, .078, .078])
mix = bed * level[:, None]
source = bed.mean(axis=1)

def norm(signal):
    return signal / max(np.max(np.abs(signal)), 1e-8)

def band(at, seconds, hz, width):
    """Gaussian bandpass on the recording. Narrow bands give resonant tails."""
    count = round(SR*seconds)
    clip = source[at:at+count]
    bins = np.fft.rfftfreq(count, 1/SR)
    spectrum = np.fft.rfft(clip) * np.exp(-.5*((bins-hz)/width)**2)
    return norm(np.fft.irfft(spectrum, n=count))

def place(frame, sound, gain, pan=0):
    index = round(frame * SR / FPS)
    length = min(len(sound), N-index)
    mix[index:index+length] += sound[:length, None] * gain * np.sqrt([1-pan, 1+pan])

def ring(frame, hz, seconds, gain, pan=0, backwards=False, width=2.2):
    n = round(seconds*SR)
    u = np.arange(n)/SR
    a = band(int(hz*227+frame*67) % 500000, seconds, hz, width)
    a *= np.minimum(1, u/.0025) * np.exp(-5*u/seconds)
    place(frame, norm(a)[::-1] if backwards else norm(a), gain, pan)

def chime(frame, freq, gain, pan=0, backwards=False):
    for partial, volume in [(1, 1), (2.012, .41), (2.71, .24), (4.06, .15)]:
        ring(frame, partial*freq, 1.5, gain*volume, pan, backwards, 1.45)

def fracture(frame):
    ring(frame, 68, 1.35, .42, width=11)
    ring(frame, 1700, .24, .22, width=1600)
    for i in range(19):
        ring(frame+i**1.4*.4, 889+(i*619)%4117, .23+(i%5)*.14,
             .104*(1-i/24), .78*(-1)**i, width=6)

# The same three glass notes return in reverse at the time break.
for frame, hz in [(6, 659), (36, 494), (65, 440)]:
    chime(frame, hz, .047, -.25)
    chime(1030-frame, hz, .079, .32, True)

for frame in (90, 115, 375, 590, 686, 830, 840, 850, 865, 900):
    ring(frame, 58, 1, .42 if frame in (90, 865) else .26, width=3)
    ring(frame+5.6, 83, .44, .19, width=7)
    ring(frame, 650, .18, .114, width=500)
for frame in [140, 900]:
    fracture(frame)
for frame in (230, 323, 410, 483, 550, 607, 652, 686):
    ring(frame, 1720, .5, .069, -.58, width=9)

# New-edit contact foley carved from the same CC0 rain recording.
def contact(frame, at, seconds, gain, pan=0, reverse=False, decay=16):
    a = band(at, seconds, 1150 if seconds < .10 else 420,
             900 if seconds < .10 else 260)
    u = np.arange(len(a)) / SR
    a *= np.exp(-decay*u/seconds)
    if reverse:
        a = a[::-1]
    place(frame, norm(a), gain, pan)

# Wet path footfalls.
for frame, pan in zip((195, 212, 245, 270), (-.34, .24, -.16, .35)):
    contact(frame, 18000 + frame*283, .16, .13, pan, decay=9)
# Ascension punches.
for frame, pan in ((282, -.3), (311, .28), (473, -.2), (507, .32)):
    contact(frame, 42000 + frame*317, .22, .18, pan, decay=7)
# Judgment tugs and knee contact.
for frame, pan in ((366, -.3), (443, .3), (528, -.2), (668, .35)):
    contact(frame, 76000 + frame*191, .13 if frame == 668 else .19,
            .12, pan, decay=10)
# Glass breaks reuse the established filtered fracture design.
for frame in (550, 686):
    fracture(frame)
# Shadow backlash and reversed clicks.
for frame, pan in ((713, -.35), (775, .35)):
    contact(frame, 128000 + frame*233, .26, .16, pan, reverse=True, decay=6)
for frame in (922, 935, 944, 951):
    contact(frame, 211000 + frame*97, .055, .085,
            .24 if frame % 2 else -.24, reverse=True, decay=18)

# A breathing, minor-key cluster. All pitches isolate bands in the CC0 rain.
for k, frame in enumerate(range(102, 950, 120)):
    swell = np.sin(np.linspace(0, np.pi, 6*SR))**1.6
    for j, hz in enumerate([(110, 98, 82.4, 73.4)[k%4], 164.81, 220, 329.63]):
        a = band(100013*k + 1782*j, 6, hz, 1.75)
        place(frame, a*swell, [.164, .084, .072, .041][j], (-1)**j*.34)

for k, frame in enumerate([*range(165, 780, 15), *range(780, 900, 8)]):
    ring(frame, [1730, 1290][k%2], .071, .124, (-1)**k*.34, width=61)
    ring(frame, 4210, .043, .122, (-1)**k*.4, width=690)
    if k%4 == 0:
        ring(frame, 88, .54, .19, width=6)
for frame in (375, 590, 900):
    u = np.linspace(0, 1, SR)
    air = band(771*frame, 1, 370, 209)*np.sin(u*np.pi)**4
    place(frame-15, air*(1-u), .41, -.86)
    place(frame-15, air*u, .41, .86)

