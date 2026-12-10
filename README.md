# C.O.D.E.X. Audiovisual Studio

Estúdio de produção por código para o RPG de Lipo. A primeira composição é **As Provações**, da série **Anatomia das Regras**, baseada no PDF de playtest 0.3.1 anexado ao projeto no Chat.

## Renderizar

No ambiente Cloud atual, o Chromium está em `/usr/bin/chromium`. Em outra máquina, use `CHROMIUM_PATH` com o caminho do navegador. Ajuste `RENDER_CONCURRENCY` se necessário. Instale Node 24, npm, Chromium, FFmpeg com FFprobe e as fontes indicadas em [arquitetura](docs/arquitetura.md).

```sh
npm ci
npm run check
npm run studio
npm run preview
```

A prévia usa 960 × 540 a 24 quadros por segundo. O render escreve o MP4 com legendas incorporadas e o SRT para revisão em `out/`. O nome do arquivo inclui a revisão do corte e, quando houver áudio, indica se o arquivo contém trilha de estudo sem narração ou locução. Os tempos das legendas do piloto indicam a leitura prevista até a entrada da locução gravada.

### Corte atual do Episódio I

O corte v03 usa a versão A de *A Lamparina do Moinho*, escolhida por Lipo, como fonte da música. O MP3 recebido do Suno fica em `public/audio/a-lamparina-do-moinho-suno-a.mp3`. O preparo cria uma cópia ajustada ao novo tempo sem modificar o arquivo recebido. A ambiência de água e o contato dos dados são gerados por código.

```sh
python3 scripts/soundscape.py
.voice/.venv/bin/python scripts/narrate.py .voice/.models/kokoro-v1.0.int8.onnx .voice/.models/voices-v1.0.bin --output public/audio/voz-kokoro-v03.wav
npm run render -- public/audio/voz-kokoro-v03.wav public/audio/trilha-suno-a-v03.wav public/audio/efeitos-v03.wav
```

O MP4 de revisão em Full HD e o SRT saem em `out/`. Para uma prévia em 960 × 540, use `npm run preview` com as mesmas faixas.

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

### Locução sintética de revisão

O roteiro de `data/ep01.json` também pode ser narrado localmente com **Kokoro ONNX**. O script usa o pacote `kokoro-onnx==0.5.0`, o modelo `kokoro-v1.0.int8.onnx` e o banco `voices-v1.0.bin` da [distribuição Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1). A voz padrão é Dora, em português brasileiro. No workspace Cloud, a instalação e os arquivos de modelo estão em `.voice/`, fora do Git.

```sh
.voice/.venv/bin/python scripts/narrate.py .voice/.models/kokoro-v1.0.int8.onnx .voice/.models/voices-v1.0.bin --output public/audio/voz-kokoro-v03.wav
npm run preview -- public/audio/voz-kokoro-v03.wav public/audio/trilha-suno-a-v03.wav public/audio/efeitos-v03.wav
```

Cada fala é produzida na janela da legenda correspondente. O script expande `LP`, `d8` e `d4` para pronúncia. O FFmpeg ajusta a duração quando necessário e faz a mixagem com trilha e efeitos. Os arquivos WAV originais permanecem disponíveis para substituir locução ou música.
