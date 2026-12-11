"""Teste local do Chatterbox Multilingual com a voz padrão do modelo."""
from pathlib import Path
import subprocess
import wave

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

ROOT = Path(__file__).resolve().parent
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
    for step in range(256):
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
        weights[repeated] = np.where(weights[repeated]<0, weights[repeated]*1.20, weights[repeated]/1.20)
        pattern = tuple(tokens[-2:])
        for blocked in continuations.get(pattern, ()):
            weights[blocked] = -np.inf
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
    if take.size < RATE or not np.isfinite(take).all():
        raise ValueError('Trecho de áudio inválido')
    return take


text = "Iara tira cinco e três. O total é oito. A margem é oito menos sete. Mais um: Ordinário."
take = line_to_voice(text, energy=.55)
log(f"Resultado: {take.size/RATE:.3f}s no ritmo original")
with wave.open(str(ROOT.parent/'prototipos-ep01'/'resultado.wav'),'wb') as wav:
    wav.setparams((1,2,RATE,0,'NONE','not compressed'))
    wav.writeframes(np.rint(np.clip(take,-1,1)*32767).astype('<i2').tobytes())
