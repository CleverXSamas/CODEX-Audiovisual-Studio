"""Produz tomadas e sincroniza o episódio com o ritmo natural do Chatterbox."""
from pathlib import Path
import json
import math
import re
import hashlib
import subprocess
import wave

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT / ".voice" / "chatterbox"
RATE = 24000
START = 6561
STOP = 6562
options = ort.SessionOptions()
options.intra_op_num_threads = 2
options.inter_op_num_threads = 1


def load(name):
    return ort.InferenceSession(str(ROOT / 'onnx' / f'{name}.onnx'), sess_options=options,
                                providers=['CPUExecutionProvider'])


def log(message):
    print(message, flush=True)


log('Carregando modelos de CPU')
language = load('language_model_q4')
embedding = load('embed_tokens')
encoder = load('speech_encoder')
decoder = load('conditional_decoder')
tokenizer = Tokenizer.from_file(str(ROOT / 'tokenizer.json'))
reference = subprocess.check_output([
    'ffmpeg','-v','error','-i',str(ROOT/'default_voice.wav'),
    '-f','f32le','-ar', str(RATE),'-ac','1','pipe:'
])
ref = np.frombuffer(reference,dtype='<f4')[None,:]
condition, prompt, speaker, features = encoder.run(None, {'audio_values':ref})
empty_past = {
    x.name: np.zeros((1, x.shape[1], 0, x.shape[3]), dtype=np.float32)
    for x in language.get_inputs() if x.name.startswith('past_key_values.')
}


def line_to_voice(text, energy):
    ids = np.asarray([tokenizer.encode('[pt]' + text).ids],dtype=np.int64)
    positions = np.where(ids >= START, 0, np.arange(ids.shape[1])[None,:] - 1)
    cache = empty_past.copy()
    tokens = [START]
    continuations = {}
    limit = max(92, min(250, round(20 * len(text.split()) + 24)))
    for step in range(limit):
        embeds, = embedding.run(None, {
            'input_ids': ids, 'position_ids': positions,
            'exaggeration': np.array([energy], dtype=np.float32)
        })
        if step == 0:
            embeds = np.concatenate((condition, embeds),axis=1)
            mask = np.ones((1,embeds.shape[1]), dtype=np.int64)
        logits, *valid_cache = language.run(None, {
            'inputs_embeds':embeds, 'attention_mask': mask, **cache
        })
        weights = logits[0,-1].copy()
        repeated = np.unique(tokens)
        weights[repeated] = np.where(weights[repeated]<0, weights[repeated]*1.24, weights[repeated]/1.24)
        pattern = tuple(tokens[-2:])
        for blocked in continuations.get(pattern, ()):
            weights[blocked] = -np.inf
        weights[START] = -np.inf
        token = int(weights.argmax())
        continuations.setdefault(pattern,set()).add(token)
        if token == STOP:
            break
        tokens.append(token)
        ids = np.array([[token]],dtype=np.int64)
        positions = np.array([[step+1]],dtype=np.int64)
        mask = np.concatenate((mask,np.ones((1,1),dtype=np.int64)),axis=1)
        cache = dict(zip(cache,valid_cache,strict=True))
        if step and step % 60 == 0:
            log(f'  {step} tokens')
    else:
        raise ValueError('A locução não atingiu o fim do trecho.')
    audio, = decoder.run(None, {
        'speech_tokens':np.concatenate((prompt,[tokens[1:]]),axis=1),
        'speaker_embeddings': speaker, 'speaker_features': features
    })
    take = audio.reshape(-1)
    if take.size < RATE * .5 or not np.isfinite(take).all():
        raise ValueError('Trecho de áudio inválido')
    return take



FPS = 24
CACHE = PROJECT / '.voice' / 'ep01-mesa'


def read_wave(path):
    with wave.open(str(path), 'rb') as file:
        if (file.getframerate(), file.getnchannels(), file.getsampwidth()) != (RATE, 1, 2):
            raise ValueError(f'Formato de voz inesperado: {path}')
        return np.frombuffer(file.readframes(file.getnframes()), dtype='<i2').astype(np.float32)/32768


def write_wave(path, samples):
    with wave.open(str(path), 'wb') as output:
        output.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(np.rint(np.clip(samples, -1, 1)*32767).astype('<i2').tobytes())


def spoken_take(text):
    for energy in (.55, .51, .60):
        try:
            take = line_to_voice(text, energy)
            if take.size/RATE > max(2.7, len(text.split())*.72 + .95):
                raise ValueError('A tomada é longa demais para a frase.')
            return take
        except ValueError as error:
            log(f'  Nova interpretação ({energy}): {error}')
    parts = re.split(r'(?<=[.!?])\s+', text)
    if len(parts) == 1:
        parts = re.split(r'(?<=,)\s+', text, maxsplit=1)
    if len(parts) == 1:
        parts = re.split(r'\s+(?=e|ou|para|que|antes)', text, maxsplit=1)
    if len(parts) == 1:
        raise ValueError(f'Não foi possível concluir a fala: {text}')
    pause = np.zeros(round(.16*RATE), dtype=np.float32)
    joined = spoken_take(parts[0])
    for part in parts[1:]:
        joined = np.concatenate((joined, pause, spoken_take(part)))
    return joined


def load_take(take):
    if audio := take.get('audio'):
        recording = read_wave(PROJECT / audio[0])
        return recording[round(RATE*audio[1]):round(RATE*audio[2])]
    text = take.get('spoken', take['text']).replace(chr(10),' ')
    key = hashlib.sha256(text.encode()).hexdigest()[:20]
    path = CACHE / f'{key}.wav'
    if path.is_file():
        return read_wave(path)
    samples = spoken_take(text)
    audible = np.flatnonzero(np.abs(samples) >= .007)
    if not audible.size:
        raise ValueError(f'Fala silenciosa: {text}')
    samples = samples[max(0,audible[0]-round(.06*RATE)):min(samples.size,audible[-1]+round(.13*RATE))]
    write_wave(path, samples)
    return samples


def timecode(samples):
    return round(samples / RATE, 5)


def render_episode():
    CACHE.mkdir(parents=True,exist_ok=True)
    data = PROJECT / 'data'
    episode = json.loads((data/'ep01.json').read_text(encoding='utf-8'))
    script = json.loads((data/'ep01-mesa-roteiro.json').read_text(encoding='utf-8'))
    episode['cut'] = 'v04'
    episode['approach'] = 'mesa'
    episode['scenes'] = []
    segments = []
    for scene in script:
        start_delay = .68 if scene['id'] == 'opening' else .40
        chunks = [np.zeros(round(start_delay*RATE), dtype=np.float32)]
        position = chunks[0].size
        cues = []
        for take in scene['takes']:
            log(f"{scene['id']}: {take['text'].replace(chr(10),' ')}")
            samples = load_take(take)
            cues.append([timecode(position), timecode(position+samples.size), take['text']])
            pause = np.zeros(round(take.get('pause',.34)*RATE),dtype=np.float32)
            chunks.extend([samples,pause])
            position += samples.size+pause.size
            log(f'  {timecode(samples.size):.2f}s')
        duration = math.ceil((position/RATE+.46)*FPS)/FPS
        chunks.append(np.zeros(round(duration*RATE)-position,dtype=np.float32))
        segments.append(np.concatenate(chunks))
        episode['scenes'].append({'id':scene['id'],'seconds':duration,'cues':cues})
    voice = np.concatenate(segments)
    voice *= .68 / np.max(np.abs(voice))
    write_wave(PROJECT/'public/audio/voz-chatterbox-v04.wav', voice)
    out = data/'ep01.json'
    out.write_text(json.dumps(episode,ensure_ascii=False,indent=2)+chr(10),encoding='utf-8')
    log(f'Voz pronta: {voice.size/RATE:.2f}s, sem alteração de velocidade.')


if __name__ == '__main__':
    render_episode()
