"""Sintetiza o roteiro temporizado em português brasileiro com Kokoro local."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import wave

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[1]
RATE = 24_000


class FloatSpeedSession:
    """Adapta a entrada speed do pacote 0.5.0 ao export ONNX int8 v1.0."""

    def __init__(self, session):
        self.session = session
        self.speed = 1.0

    def get_inputs(self):
        return self.session.get_inputs()

    def run(self, output_names, inputs):
        return self.session.run(output_names, {
            **inputs, 'speed': np.array([self.speed], dtype=np.float32)
        })


def spoken_caption(caption):
    text = caption.replace('\n', ' ')
    pronunciations = {'d8': 'dê oito', 'd4': 'dê quatro', 'LP': 'éle pê'}
    return re.sub(r'\b(?:d8|d4|LP)\b', lambda token: pronunciations[token[0]], text)


def adjust_tempo(audio, factor):
    run = subprocess.run([
        'ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', 'pipe:',
        '-af', f'atempo={factor:.6f}', '-f', 'f32le', 'pipe:'
    ], input=audio.astype('<f4').tobytes(), capture_output=True, check=True)
    return np.frombuffer(run.stdout, dtype='<f4').copy()


def render_take(engine, voice, caption, seconds):
    speech = spoken_caption(caption)
    engine.sess.speed = 1.0
    samples, rate = engine.create(speech, voice=voice, lang='pt-br')
    if rate != RATE or samples.size == 0 or not np.isfinite(samples).all():
        raise ValueError(f'Faixa de voz inválida: {speech}')

    # A locução começa após a entrada da legenda e mantém margem para respirar.
    budget = round((seconds - 0.15) * RATE)
    ratio = samples.size / budget
    if ratio > 1.0:
        engine.sess.speed = min(1.17, ratio * 1.035)
        samples, _ = engine.create(speech, voice=voice, lang='pt-br')
    ratio = samples.size / budget
    if ratio > 1.0:
        samples = adjust_tempo(samples, ratio * 1.025)
    if samples.size > budget:
        raise ValueError(f'A fala ultrapassa a janela: {speech}')

    # Evita transientes nas extremidades dos recortes.
    fade = min(round(0.012 * RATE), samples.size // 2)
    gain = np.linspace(0, 1, fade, dtype=np.float32)
    samples[:fade] *= gain
    samples[-fade:] *= gain[::-1]
    return samples


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path)
    parser.add_argument('voices', type=Path)
    parser.add_argument('--voice', default='pf_dora')
    parser.add_argument('--output', type=Path, default=ROOT / 'public/audio/voz-kokoro-v02.wav')
    args = parser.parse_args()

    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(args.model), sess_options=options, providers=['CPUExecutionProvider'])
    engine = Kokoro.from_session(session, str(args.voices))
    engine.sess = FloatSpeedSession(session)

    episode = json.loads((ROOT / 'data/ep01.json').read_text(encoding='utf-8'))
    duration = sum(scene['seconds'] for scene in episode['scenes'])
    output = np.zeros(round(duration * RATE), dtype=np.float32)
    position = 0
    for scene in episode['scenes']:
        for start, end, caption in scene['cues']:
            voice = render_take(engine, args.voice, caption, end - start)
            first_sample = round((position + start + 0.07) * RATE)
            output[first_sample:first_sample + voice.size] = voice
            print(f'{scene["id"]:<10} {position + start + 0.07:5.2f}s  {voice.size / RATE:4.2f}s', flush=True)
        position += scene['seconds']

    peak = np.max(np.abs(output))
    if peak <= 0:
        raise ValueError('A narração está silenciosa.')
    output *= 0.66 / peak
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.output), 'wb') as file:
        file.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        file.writeframes(np.rint(output * 32767).astype('<i2').tobytes())


if __name__ == '__main__':
    main()
