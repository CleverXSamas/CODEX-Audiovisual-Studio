# CODEX-Audiovisual-Studio

C.O.D.E.X. Audiovisual Studio

Estúdio de produção por código para o RPG de Lipo. A primeira composição é **As Provações**, da série **Anatomia das Regras**, baseada no PDF de playtest 0.3.1 anexado ao projeto no Chat.

## Renderizar

Para instalar e continuar no Codex Local com Windows, use o [HANDOFF.md](HANDOFF.md).

No Cloud, o render usa o Chromium em `/usr/bin/chromium` quando disponível. No Windows, use o navegador padrão do Remotion ou defina `CHROMIUM_PATH` com o caminho de um Chrome instalado. Ajuste `RENDER_CONCURRENCY` se necessário. Instale Node 24, npm, Chromium, FFmpeg com FFprobe e as fontes indicadas em [arquitetura](docs/arquitetura.md).

```sh
npm ci
npm run check
npm run studio
npm run preview
```

A prévia usa 960 × 540 a 24 quadros por segundo. O render escreve o MP4 com legendas incorporadas e o SRT para revisão em `out/`. O nome do arquivo inclui a revisão do corte e, quando houver áudio, indica se o arquivo contém trilha de estudo sem narração ou locução. No corte narrado, os tempos das legendas acompanham a pista de voz.

### Corte atual do Episódio I

O corte v04 segue o protótipo B, **Mesa de jogo**. A ficha de Iara e os dados permanecem como apoio entre as etapas da Provação. O roteiro, as fontes de fala já gravadas e a pausa do exercício ficam em `data/ep01-mesa-roteiro.json`. O Chatterbox produz as falas, e o tempo medido de cada tomada define a cena e as legendas em `data/ep01.json`.

```sh
.voice/.venv/bin/python scripts/narrate-chatterbox.py
python3 scripts/soundscape.py --track b
npm run preview -- public/audio/voz-chatterbox-v04.wav public/audio/trilha-suno-b-v04.wav public/audio/efeitos-v04.wav
npm run render -- public/audio/voz-chatterbox-v04.wav public/audio/trilha-suno-b-v04.wav public/audio/efeitos-v04.wav
```

A locução é mantida no ritmo de geração. O preparo da trilha B produz uma cópia adequada à duração do corte e preserva o MP3 recebido do Suno. As fontes de áudio e os modelos ficam fora do Git. O sintetizador usa ONNX Runtime e Tokenizers no ambiente local, com os modelos e a voz padrão do [Chatterbox Multilingual ONNX](https://huggingface.co/onnx-community/chatterbox-multilingual-ONNX) em `.voice/chatterbox/`. O MP4 e o SRT saem em `out/`.

### Trilha instrumental local

O arquivo `public/audio/trilha-estudo-v02.wav` foi usado na revisão anterior e permanece disponível como alternativa. A [direção de locução](docs/locucao-ep01.md) contém uma amostra de audição e as marcações para uma gravação humana.

### Com áudio de produção

Exporte arquivos alinhados ao início da composição. Use voz com picos sem saturação, a faixa original autorizada sem sobrescrever a matriz e, se disponíveis, efeitos em uma faixa separada. Posicione as pausas e revise os tempos das legendas em `data/ep01.json` depois de editar a locução.

```sh
npm run preview -- public/audio/voz.wav public/audio/trilha-original.wav
npm run render -- public/audio/voz.wav public/audio/trilha-original.wav public/audio/efeitos.wav
```

O terceiro arquivo é opcional. A mixagem adapta as faixas para 48 kHz, reduz a música durante as falas, aplica fades nas pontas da trilha e limita picos. Quando há locução, o alvo de volume integrado do MP4 é −17 LUFS. A exportação de revisão e a Full HD usam H.264 com vídeo YUV 4:2:0 e, com áudio, AAC. O render tenta decodificar todo o MP4 com FFmpeg e informa os metadados com FFprobe.

## Registro editorial

- [Arquitetura, direção de arte, dependências e série](docs/arquitetura.md)
- [Fonte e revisão do piloto](docs/piloto.md)
- [Histórico de produção](CHANGELOG.md)

### Locução sintética do corte anterior

O corte v03 usa a voz Dora, do **Kokoro ONNX**. O histórico do Git preserva o roteiro, a duração e o código daquela montagem no commit `ba4a28d`. Os modelos e as faixas exportadas permanecem no workspace, fora do Git.
