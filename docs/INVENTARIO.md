# Inventário da migração

O estúdio importado do Cloud termina no corte v04 do Episódio I. O merge preserva o commit inicial do GitHub e os nove commits de produção. As mídias foram copiadas do workspace de produção e conferidas por SHA-256.

## Conteúdo versionado

- `src/`, `data/` e `scripts/` contêm as composições, a mecânica, os roteiros e a automação de áudio, testes e render.
- `package.json`, `package-lock.json`, `requirements-audio.txt` e `resources/chatterbox-modelos.json` descrevem as dependências recuperáveis.
- `AGENTS.md`, `HANDOFF.md`, `README.md`, `CHANGELOG.md` e `docs/` registram a orientação do agente, a retomada no Windows e as decisões de produção.
- `SHA256SUMS` registra o hash dos arquivos do corte de migração.

## Recursos e arquivos de produção

| Arquivo | Bytes |
| --- | ---: |
| `out/audicao-ep01/chatterbox-cena-limiar.mp4` | 507,222 |
| `out/audicao-ep01/chatterbox.mp3` | 178,093 |
| `out/audicao-ep01/pf_dora.mp3` | 140,059 |
| `out/audicao-ep01/pm_alex.mp3` | 140,059 |
| `out/ep01-preview-imagem.mp4` | 1,072,619 |
| `out/ep01-preview.mp4` | 1,072,619 |
| `out/ep01-preview.srt` | 1,337 |
| `out/ep01-v02-preview-narrado.mp4` | 3,843,418 |
| `out/ep01-v02-preview-narrado.srt` | 2,051 |
| `out/ep01-v02-preview-suno-a.mp4` | 3,860,140 |
| `out/ep01-v02-preview-suno-a.srt` | 2,051 |
| `out/ep01-v02-preview-trilha-imagem.mp4` | 1,508,573 |
| `out/ep01-v02-preview-trilha.mp4` | 3,873,674 |
| `out/ep01-v02-preview-trilha.srt` | 2,051 |
| `out/ep01-v03-full-locucao-imagem.mp4` | 14,588,575 |
| `out/ep01-v03-full-locucao.mp4` | 17,272,154 |
| `out/ep01-v03-full-locucao.srt` | 2,176 |
| `out/ep01-v04-full-locucao-imagem.mp4` | 7,096,340 |
| `out/ep01-v04-full-locucao.mp4` | 9,647,446 |
| `out/ep01-v04-full-locucao.srt` | 1,913 |
| `out/gravacao-ep01/ep01-guia-de-gravacao.md` | 2,997 |
| `out/gravacao-ep01/ep01-guia-sem-voz.mp4` | 3,124,954 |
| `out/prototipos-ep01/a-cena-ilustrada.mp4` | 1,880,896 |
| `out/prototipos-ep01/b-mesa-de-jogo.mp4` | 769,800 |
| `out/prototipos-ep01/c-regua-comentada.mp4` | 646,055 |
| `public/audio/a-lamparina-do-moinho-suno-a.mp3` | 2,215,094 |
| `public/audio/a-lamparina-do-moinho-suno-b.mp3` | 2,179,703 |
| `public/audio/efeitos-v02.wav` | 4,560,044 |
| `public/audio/efeitos-v03.wav` | 5,232,044 |
| `public/audio/efeitos-v04.wav` | 4,850,044 |
| `public/audio/trilha-estudo-v02.wav` | 9,120,044 |
| `public/audio/trilha-suno-a-v03.wav` | 31,392,246 |
| `public/audio/trilha-suno-b-v04.wav` | 29,100,246 |
| `public/audio/voz-chatterbox-v04.wav` | 4,850,044 |
| `public/audio/voz-kokoro-v02.wav` | 4,560,044 |
| `public/audio/voz-kokoro-v03.wav` | 5,232,044 |
| `resources/experimentos/amostra.txt` | 137 |
| `resources/experimentos/chatterbox/audicao.py` | 3,625 |
| `resources/experimentos/chatterbox/limiar.py` | 5,024 |
| `resources/experimentos/chatterbox/prototipos.py` | 3,664 |
| `resources/experimentos/chatterbox-cena-limiar.wav` | 624,044 |
| `resources/experimentos/pf_dora-audicao.wav` | 417,388 |
| `resources/experimentos/pm_alex-audicao.wav` | 417,388 |
| `resources/experimentos/prototipos-ep01/trilha.wav` | 6,048,246 |
| `resources/experimentos/prototipos-ep01/voz-natural.wav` | 1,008,044 |
| `resources/referencias/codex-playtest-0.3.1.pdf` | 2,192,691 |
| `resources/voz/chatterbox-audicao.wav` | 530,924 |
| `resources/voz/chatterbox-resultado.wav` | 364,844 |

O conjunto de recursos e produção contém 48 arquivos. Os arquivos `*-imagem.mp4` são masters de imagem para remontagem e mixagem. Ficam preservados com as versões narradas, as legendas, as audições e os protótipos.

## Recursos recuperáveis e arquivos locais

Os pesos ONNX, a voz padrão e o tokenizer do Chatterbox são obtidos da revisão fixa indicada no manifesto. Os ambientes Python, os módulos npm, os modelos de transcrição, o cache de síntese e os dados de autenticação pertencem ao ambiente local. A locução montada, as tomadas reutilizadas no v04 e as amostras autorais ou geradas para a produção estão entre os recursos.
