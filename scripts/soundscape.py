"""Prepara a trilha aprovada e os efeitos do corte atual de As Provações."""
import json
from pathlib import Path
import subprocess
import wave

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'public/audio'
RATE = 24_000
episode = json.loads((ROOT / 'data/ep01.json').read_text())
cut = episode['cut']
starts = {}
duration = 0
for scene in episode['scenes']:
    starts[scene['id']] = duration
    duration += scene['seconds']
effects = np.zeros(round(duration * RATE), dtype=np.float32)
rng = np.random.default_rng(2026)


def place(signal, start, gain):
    index = round(start * RATE)
    samples = min(signal.size, effects.size - index)
    if samples > 0:
        effects[index:index + samples] += signal[:samples] * gain


def ambience(length, swell):
    time = np.arange(round(length * RATE)) / RATE
    texture = sosfilt(butter(2, [135, 1550], btype='bandpass', fs=RATE, output='sos'), rng.normal(size=time.size))
    breathing = .62 + .1 * np.sin(2*np.pi*.39*time) + .08 * np.sin(2*np.pi*.6*time + .5)
    ramp = np.minimum(time / .8, 1) * np.minimum((length-time) / 1.05, 1)
    return texture * breathing * ramp * (1 + swell * time / length)


def tap():
    time = np.arange(round(.165*RATE))/RATE
    contact = np.sin(2*np.pi*(198*time - 241*time**2)) * np.exp(-time*46)
    rattle = sosfilt(butter(2, [640, 5200], btype='bandpass', fs=RATE, output='sos'), rng.normal(size=time.size))
    return (contact*.56 + rattle*.19*np.exp(-time*95)) * np.minimum(time/.004, 1)


place(ambience(7.9, .17), starts['opening'], .11)
place(ambience(9.6, .71), starts['outcome'], .13)
for offset, gain in [(1.55, 1), (1.75, .84), (2.25,.28), (2.45,.23)]:
    place(tap(), starts['roll'] + offset, gain)

with wave.open(str(AUDIO / f'efeitos-{cut}.wav'), 'wb') as file:
    file.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
    file.writeframes(np.rint(np.clip(effects, -1, 1)*32767).astype('<i2').tobytes())

original = AUDIO / 'a-lamparina-do-moinho-suno-a.mp3'
probe = subprocess.run([
    'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', str(original)
], capture_output=True, text=True, check=True)
tempo = float(probe.stdout) / duration
subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-i', str(original), '-map', '0:a:0',
    '-af', f'atempo={tempo:.9f},apad,atrim=duration={duration}',
    '-ar', '48000', '-c:a', 'pcm_s24le', str(AUDIO / f'trilha-suno-a-{cut}.wav')
], check=True)
print(f'{duration}s · trilha A e efeitos para {cut}')
