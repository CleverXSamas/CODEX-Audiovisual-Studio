# Handoff para Codex Local no Windows

## Ponto de retomada

O **C.O.D.E.X. Audiovisual Studio** produz a série *Anatomia das Regras*. O Episódio I, **As Provações**, está no corte **v04**. A direção escolhida por Lipo é **Mesa de jogo**, com locução **Chatterbox em velocidade natural**, a **faixa B de A Lamparina do Moinho** e exercício no fim. A revisão tem 101,042 segundos, 1.920 × 1.080, 24 fps e 21 entradas de locução. O corte foi validado tecnicamente e segue para revisão autoral.

A referência mecânica é o PDF de playtest **0.3.1**, fornecido no Chat. O pacote o guarda em `resources/referencias/codex-playtest-0.3.1.pdf`. O hash do PDF e as páginas de referência estão em `data/playtest-031.json`. A orientação do agente está em [AGENTS.md](AGENTS.md).

## Abrir o projeto

No PowerShell do Windows, para trabalhar a partir do GitHub:

```powershell
git clone https://github.com/CleverXSamas/CODEX-Audiovisual-Studio.git
Set-Location .\CODEX-Audiovisual-Studio
git status --short --branch
```

Se você receber o ZIP, extraia `CODEX-Audiovisual-Studio` e abra essa pasta no Codex Local. O ZIP contém o projeto, as mídias e o histórico em `historico.bundle`. Se quiser iniciar um checkout Git a partir do bundle, use o comando abaixo em uma pasta irmã. O clone recria o conteúdo versionado. Se o clone ainda precisar das mídias locais, copie as pastas `public/audio/`, `resources/voz/`, `resources/referencias/`, `resources/experimentos/` e `out/` da pasta extraída.

```powershell
git clone .\CODEX-Audiovisual-Studio\historico.bundle .\codex-studio-historico
```

O pacote de produção contém as trilhas, as tomadas originais do Chatterbox, os áudios preparados, os protótipos e os cortes exportados. O [inventário](docs/INVENTARIO.md) registra a origem dos arquivos, e `SHA256SUMS` permite conferir a extração.

## Instalar o necessário

Abra um terminal do PowerShell. Instale Node.js 24 LTS, Git e FFmpeg com FFprobe no PATH. Se for regenerar voz, trilha ou efeitos, instale Python 3.12. Blender, Manim e os modelos de voz são opcionais para abrir o estúdio e renderizar com as faixas já prontas.

```powershell
winget install --exact --id OpenJS.NodeJS.LTS
winget install --exact --id Git.Git
winget install --exact --id Gyan.FFmpeg
winget install --exact --id Python.Python.3.12
```

Reabra o terminal após instalar. A partir da raiz do projeto:

```powershell
node --version
ffmpeg -version
ffprobe -version
npm.cmd ci
npm.cmd run check
npm.cmd run studio
```

As quatro verificações de regras e roteiro devem passar. No Studio, abra a composição **AsProvacoes**. Se o Remotion precisar de um Chrome instalado:

```powershell
$env:CHROMIUM_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
```

Para renderizar com a mesma tipografia do Cloud, instale Bitstream Charter e DejaVu Sans antes de iniciar o Studio. Com as fontes de reserva do sistema, confira a quebra de linhas e o alinhamento em uma prévia. [Distribuição DejaVu](https://dejavu-fonts.github.io/) · [Charter](https://practicaltypography.com/charter.html)

## Conferir e renderizar o corte atual

O MP4 de referência é `out/ep01-v04-full-locucao.mp4`. As legendas externas estão em `out/ep01-v04-full-locucao.srt`.

Use as faixas já preparadas para rever ou renderizar. A prévia sai em 960 × 540. O master sai em 1.920 × 1.080.

```powershell
npm.cmd run preview -- public/audio/voz-chatterbox-v04.wav public/audio/trilha-suno-b-v04.wav public/audio/efeitos-v04.wav
npm.cmd run render -- public/audio/voz-chatterbox-v04.wav public/audio/trilha-suno-b-v04.wav public/audio/efeitos-v04.wav
ffmpeg -v error -xerror -i out/ep01-v04-full-locucao.mp4 -f null -
```

Os scripts escrevem no caminho do corte informado em `data/ep01.json`. Para criar uma nova revisão, exporte com um novo valor em `cut`. Ao refazer o v04 para teste, use uma cópia de trabalho e reserve os masters históricos do pacote de produção.

### Gerar voz, trilha e efeitos

A faixa v04 pode ser usada diretamente. Para gerar novas tomadas a partir do roteiro:

```powershell
py -3.12 -m venv .voice\.venv
.\.voice\.venv\Scripts\python.exe -m pip install -r requirements-audio.txt
.\.voice\.venv\Scripts\python.exe scripts/setup-chatterbox.py
.\.voice\.venv\Scripts\python.exe scripts/narrate-chatterbox.py
.\.voice\.venv\Scripts\python.exe scripts/soundscape.py --track b
```

O instalador usa a revisão e os hashes em `resources/chatterbox-modelos.json` e baixa cerca de 1,55 GB. O roteiro `data/ep01-mesa-roteiro.json` reutiliza duas gravações originais em `resources/voz/`. A síntese escreve a pista montada e as durações do episódio. O `soundscape.py` gera os efeitos e uma cópia da música que se ajusta à duração do corte. A locução mantém a velocidade de geração. O retiming de música aplica-se só à trilha.

## Onde mexer

| Local | Função |
| --- | --- |
| `data/playtest-031.json` | Fonte, parâmetros oficiais e exemplo de Iara |
| `data/ep01-mesa-roteiro.json` | Texto, pronúncias, pausas e tomadas de origem |
| `data/ep01.json` | Corte, edição e janelas de falas compiladas |
| `src/index.jsx` e `src/mesa-ep01.jsx` | Composição do episódio e visual da mesa |
| `src/dice.jsx` e `src/engraving.jsx` | Dados procedurais e gravura animada |
| `src/prototypes/` e `data/prototipos-ep01.json` | Estudos A, B e C |
| `scripts/` | Síntese, trilha, efeitos, mixagem, render e testes |
| `docs/` | Arquitetura, roteiro de locução, referências e histórico do piloto |

Para continuar, assista ao v04, recolha a aprovação ou ajustes de Lipo e trabalhe no corte seguinte em Git. Nos próximos episódios, preserve o exercício de encerramento, a identificação da edição oficial e a revisão da locução. A aprovação autoral precede a publicação.

## Conferir a integridade do pacote

Execute na pasta extraída:

```powershell
Get-Content -Encoding utf8 SHA256SUMS | ForEach-Object {
    if ($_ -notmatch '^([0-9a-f]{64})  (.+)$') { throw "Linha inválida no manifesto" }
    $esperado = $Matches[1]
    $arquivo = $Matches[2]
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $arquivo).Hash -ne $esperado) {
        throw "Hash diferente: $arquivo"
    }
}
git bundle list-heads .\historico.bundle
```

As dependências instaladas ficam sob `node_modules/` e `.voice/`. Baixe-as pelos manifestos de versão. Segredos de autenticação, ambientes virtuais e caches ficam no computador que os usa.
