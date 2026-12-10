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

### Prévia com trilha de estudo

A trilha e os efeitos são gerados localmente por `scripts/score.py`. O script usa Python 3.12, NumPy e SciPy e escreve arquivos WAV em `public/audio/`.

```sh
python3 scripts/score.py
npm run preview -- --music public/audio/trilha-estudo-v02.wav public/audio/efeitos-v02.wav
```

A trilha de estudo permite revisar a atmosfera enquanto a faixa original do Suno está indisponível. A [direção de locução](docs/locucao-ep01.md) contém uma amostra de audição e as marcações para a gravação humana.

### Com áudio de produção

Exporte arquivos alinhados ao início da composição. Use voz com picos sem saturação, a faixa original autorizada sem sobrescrever a matriz e, se disponíveis, efeitos em uma faixa separada. Posicione as pausas e revise os tempos das legendas em `data/ep01.json` depois de editar a locução.

```sh
npm run preview -- public/audio/voz.wav public/audio/trilha-original.wav
npm run render -- public/audio/voz.wav public/audio/trilha-original.wav public/audio/efeitos.wav
```

O terceiro arquivo é opcional. A mixagem adapta as faixas para 48 kHz, reduz a música durante as falas, aplica fades nas pontas da trilha e limita picos. A exportação de revisão e a Full HD usam H.264 com vídeo YUV 4:2:0 e, com áudio, AAC. O render tenta decodificar todo o MP4 com FFmpeg e informa os metadados com FFprobe.

## Registro editorial

- [Arquitetura, direção de arte, dependências e série](docs/arquitetura.md)
- [Fonte e revisão do piloto](docs/piloto.md)
- [Histórico de produção](CHANGELOG.md)
