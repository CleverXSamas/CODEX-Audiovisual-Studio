"""Gera uma trilha instrumental de estudo para As Provações."""
import json
from pathlib import Path
import wave

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
RATE = 24_000
TAU = 2 * np.pi
BEAT = 60 / 66
RNG = np.random.default_rng(312)
EPISODE = json.loads((ROOT / 'data/ep01.json').read_text(encoding='utf-8'))
DURATION = sum(scene['seconds'] for scene in EPISODE['scenes'])
SIZE = round(RATE * DURATION)
bed = np.zeros((SIZE, 2), dtype=np.float32)


def window(length):
    return np.arange(round(length * RATE)) / RATE


def pitch(note):
    return 440 * 2 ** ((note - 69) / 12)


def place(signal, start, gain, pan):
    offset = round(RATE * start)
    available = min(signal.size, SIZE - offset)
    if available <= 0:
        return
    angle = (pan + 1) * np.pi / 4
    bed[offset:offset + available] += gain * signal[:available, None] * [np.cos(angle), np.sin(angle)]


def pluck(note, length):
    time = window(length)
    f = pitch(note)
    partials = sum(
        np.exp(-time * (1.75 + 0.6 * harmonic))
        * np.sin(TAU * f * harmonic * time * (1 + harmonic**2 * 0.00004))
        / harmonic**1.25
        for harmonic in range(1, 8)
    )
    fret = RNG.standard_normal(time.size) * 0.032 * np.exp(-time * 86)
    return (partials + fret) * np.minimum(time / 0.015, 1) * np.minimum((length-time) / 0.2, 1)


def bow(note, length, phase):
    time = window(length)
    f = pitch(note)
    vibration = 0.21 * np.sin(TAU * 3.6 * time + phase)
    harmonics = sum(
        np.sin(TAU * f * harmonic * time + phase + vibration * harmonic) * weight
        for harmonic, weight in enumerate([1, 0.3, 0.14, 0.06], 1)
    )
    fade = np.minimum(time / 1.6, 1) * np.minimum((length-time) / 1.9, 1)
    return harmonics * fade * (0.88 + 0.12 * np.sin(TAU * 0.43 * time + phase))


# Pedais e quintas abertas sustentam um motivo curto em ré dórico.
phrases = [
    (0.5,  [50, 57, 62, 64, 65, 64, 62, 57], (38, 45)),
    (7.8,  [50, 57, 60, 62, 65, 62, 60, 57], (36, 43)),
    (15.1, [48, 55, 60, 62, 64, 62, 60, 55], (36, 43)),
    (22.4, [43, 55, 59, 62, 64, 62, 59, 55], (43, 50)),
    (29.7, [50, 57, 62, 64, 65, 69, 65, 62], (38, 45)),
    (37.0, [48, 55, 60, 64, 67, 64, 62, 55], (36, 43)),
    (44.3, [50, 57, 62, 65, 64, 62, 57, 53], (38, 45)),
    (51.6, [50, 57, 60, 62, 64, 62, 60, 57], (38, 45)),
    (58.9, [43, 55, 59, 62, 67, 64, 62, 55], (43, 50)),
    (66.2, [48, 55, 60, 62, 64, 62, 60, 55], (36, 43)),
    (73.5, [50, 57, 62, 65, 69, 65, 64, 62], (38, 45)),
    (80.8, [50, 53, 57, 60, 62, 60, 57, 53], (38, 45)),
    (88.1, [50, 57, 62, 64, 65, 64, 62, 50], (38, 45)),
]
for phrase_index, (start, notes, drone) in enumerate(phrases):
    for index, (beat, note) in enumerate(zip([0, .85, 1.65, 2.75, 3.55, 4.35, 5.55, 6.45], notes)):
        level = (0.16 if index in (0, 4) else 0.095) * (1.2 if phrase_index in (0, 12) else 1)
        pan = [-0.2, 0.10, -0.04][index % 3]
        signal = pluck(note, 2.25)
        time = start + beat * BEAT
        place(signal, time, level, pan)
        place(signal, time + 0.13, level * 0.18, -pan - 0.22)
        place(signal, time + 0.27, level * 0.10, pan + 0.22)
    for voice, note in enumerate(drone):
        place(bow(note, 8.4, voice + phrase_index), start, 0.032 if voice == 0 else 0.019, (-0.28, 0.24)[voice])

# Cada batida breve marca uma mudança de cena ou a parada de um dado.
effects = np.zeros(SIZE, dtype=np.float32)
for time, strong in [(5, .5), (17, .4), (33, .55), (44.4, 1), (44.65, .8), (50, .4), (77, .4)]:
    elapsed = window(0.18)
    body = np.sin(TAU * (126 * elapsed - 82 * elapsed**2)) * np.exp(-elapsed * 40)
    grain = sosfilt(butter(2, [480, 5800], btype='bandpass', fs=RATE, output='sos'), RNG.standard_normal(elapsed.size))
    signal = (body * 0.40 + grain * 0.19 * np.exp(-elapsed * 63)) * np.minimum(elapsed / 0.006, 1)
    start = round(RATE * time)
    effects[start:start+signal.size] += strong * signal


def write(name, signal):
    path = ROOT / 'public/audio' / name
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as output:
        output.setnchannels(1 if signal.ndim == 1 else signal.shape[1])
        output.setsampwidth(2)
        output.setframerate(RATE)
        output.writeframes(np.round(np.clip(signal, -1, 1)*32767).astype('<i2').tobytes())
    print(path)


bed *= np.minimum(window(DURATION) / 1.6, 1)[:, None]
bed *= np.minimum((DURATION - window(DURATION)) / 2.8, 1)[:, None]
bed *= 0.57 / np.max(np.abs(bed))
write('trilha-estudo-v02.wav', bed)
write('efeitos-v02.wav', effects)
