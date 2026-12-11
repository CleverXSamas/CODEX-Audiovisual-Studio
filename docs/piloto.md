# Episódio I · As Provações

## Referência

[C.O.D.E.X. 0.3.1, PDF anexado no Chat](<../../.codex-attachments/14319f14-c2e7-4632-8d18-892229a67736/f69896c5-e43d-411a-a225-eeb076fffff7/CODEX_0-3-1_Playtest_Nova_Diagramacao _1_.pdf>)

O caminho do anexo no ambiente é `/workspace/.codex-attachments/`. O pacote-fonte registra nome e SHA-256 em `data/playtest-031.json`, o que permite conferir a edição sem duplicar ou redistribuir o PDF.

| Página | Uso no piloto |
| --- | --- |
| 4 | Condição de uma Provação, LP anunciado antes dos dados, exemplo de Iara com Instinto d8, Cognição d4 e LP 7 |
| 5 | Quatro atributos, cálculo da margem e as cinco Intensidades. Ordinário cobre −1, 0 e +1, com sucesso e custo |
| 7–8 | A descrição orienta a dupla de atributos. O fluxo da Provação comum admite ajustes antes de ler a Intensidade |

A colocação do LP antes dos dados e o custo de Ordinário orientam a montagem. A apresentação usa uma Provação comum sem Auxílio, como no exemplo da página 4. As aplicações de Rolagem Alta e Rolagem Baixa ficam para o Episódio II. A explicação de Passos fica fora deste corte. O exemplo visual usa o moinho e a lamparina da página 4.

## Recursos

| Recurso | Proveniência |
| --- | --- |
| Moinho, moldura, régua e poliedros | Vetores e geometria escritos no estúdio para este estudo |
| Bitstream Charter e DejaVu Sans | Fontes instaladas no sistema, sob as respectivas licenças Bitstream |
| Dados e texto mecânico | PDF autoral de playtest 0.3.1 |
| Montagem anterior, locução e trilha do Suno | Arquivos aguardados no workspace |

## Revisão

Aprovação de arte, interpretação do roteiro e autorização de publicação cabem a Lipo. A validação sonora do episódio depende dos arquivos de produção. Conferir naturalidade, pronúncia, sincronismo, ducking e volume percebido com a locução e a trilha reais antes de aprovar a versão Full HD.

### Mixagem verificada com sinal de teste

O mesmo filtro da exportação foi executado em um vídeo de seis segundos com três faixas temporárias. Com e sem efeitos, o FFmpeg exportou áudio AAC estéreo. A medição isolada do tom da música passou de −36,3 dBFS fora da janela de voz para −44,7 dBFS durante o sinal de voz. Os tons servem apenas à verificação do filtro.

### Prévia visual verificada

O MP4 de revisão tem 59 segundos, 960 × 540, 24 fps e 1.416 quadros em H.264. O FFmpeg decodificou todo o arquivo sem erros. Foram inspecionados quadros de todas as cenas, com atenção à área da legenda, à leitura do LP antes dos dados e ao destaque de Ordinário. A leitura também foi observada em quadros reduzidos para simular a largura de um celular. A reprodução em aparelho real e a revisão sonora ficam para o próximo corte.

## Corte 0.2

O corte de 95 segundos amplia a explicação do LP, a leitura das Intensidades e o desfecho de Iara. A trilha instrumental de estudo e os efeitos foram escritos por código, em ré dórico, com cordas dedilhadas, bordões graves e percussão pontual. O roteiro e a marcação ficam prontos para receber uma gravação humana. A faixa original do Suno pode entrar na mixagem assim que for identificada. [Direção de locução e pesquisa de elenco](locucao-ep01.md)

A prévia musical foi exportada com vídeo H.264 de 960 × 540 a 24 fps e áudio AAC estéreo. Os 2.280 quadros foram decodificados sem erros. A revisão visual incluiu quadros das oito cenas à largura de 390 px. A mixagem instrumental mediu −24,15 LUFS integrados e pico real de −9,88 dBTP. O sincronismo e a inteligibilidade da locução ficam para a revisão com a gravação.

## Corte narrado de revisão

A narração sintética usa Kokoro ONNX v1.0 int8 e a voz brasileira Dora. Foi gerada localmente e temporizada a partir das legendas do corte de revisão. O modelo é licenciado sob Apache 2.0. Os arquivos de modelo ficam fora do Git. [Modelo Kokoro](https://huggingface.co/hexgrad/Kokoro-82M)

O Suno Free gerou duas versões de **A Lamparina do Moinho** para este episódio. A geração é para uso não comercial nos termos do plano. [Versão A](https://suno.com/song/82913c72-abd8-49ec-8697-c6673f91a2d1) · [Versão B](https://suno.com/song/9073effe-c3c9-469a-a4f3-fc2ae2493596) · [Condições do Suno Free](https://help.suno.com/en/articles/2416769)

As 22 falas foram verificadas dentro dos intervalos de suas legendas. O vídeo narrado com a trilha local tem 95 segundos e áudio AAC estéreo a 48 kHz. A mixagem mediu −17,16 LUFS integrados e pico real de −1,49 dBTP. O FFmpeg decodificou os 2.280 quadros e o áudio sem erros. Essa primeira prévia narrada usa a trilha instrumental local.

### Prévia com a faixa escolhida

Lipo autorizou a **versão A** de *A Lamparina do Moinho*. O download consumiu um crédito incluído no Suno Free, sem cobrança. O MP3 de origem está em `public/audio/a-lamparina-do-moinho-suno-a.mp3` e tem SHA-256 `76cd185f253c7bda9cf7f95a752b5d1ba25f2651a2a63ab50b48083021bec9f1`. [Faixa no Suno](https://suno.com/song/82913c72-abd8-49ec-8697-c6673f91a2d1)

A mixagem incorpora a faixa escolhida, a locução local e os efeitos do corte. O MP4 `out/ep01-v02-preview-suno-a.mp4` tem 95 segundos, vídeo H.264 a 960 × 540 e áudio AAC estéreo a 48 kHz. O FFmpeg decodificou o arquivo sem erros. A mixagem mediu −17,10 LUFS integrados e pico real de −1,49 dBTP. O fluxo de vídeo corresponde quadro a quadro à prévia já revisada.

## Corte 0.3

O roteiro de 109 segundos usa as páginas 4, 5 e 8. A referência de LP admite outros números inteiros. O Auxílio, quando disponível, acontece antes do desfecho. Depois do exemplo oficial, um exercício muda o total de 8 para 6 e mantém LP 7. A margem −1 ainda produz Ordinário. O exercício é uma hipótese didática.

A gravura vetorial, a luz e o avanço da água foram desenhados por código para esta montagem. No exercício, a resposta fica fora de tela até depois de uma pausa. As legendas foram ampliadas com relação ao corte anterior. Em quadros reduzidos a 400 px, foram conferidos o contraste e os limites das cartelas.

A faixa A foi reaproveitada com ajuste de tempo que mantém a altura musical, a partir do MP3 preservado. Não foi preciso gerar outra música. O roteiro foi sintetizado novamente com a voz local Dora. As 23 falas ficaram dentro das janelas de legenda.

A exportação Full HD de revisão tem 1.920 × 1.080 a 24 fps, 2.616 quadros e áudio AAC estéreo a 48 kHz. Os fluxos de áudio e vídeo começam juntos e têm 109 segundos. A mixagem final mediu −17,13 LUFS integrados e pico real de −1,46 dBTP. Todos os quadros e o áudio decodificaram sem erro. No próprio MP4 foram verificados o início e a parada dos dados, o avanço da água e os momentos anterior e posterior à resposta do exercício. [MP4 de revisão](../out/ep01-v03-full-locucao.mp4) · [SRT](../out/ep01-v03-full-locucao.srt)

## Corte 0.4 · Mesa de jogo

A direção B escolhida por Lipo leva a ficha de Iara, o Limiar e a bandeja de dados do protótipo ao episódio inteiro. A leitura de Intensidade usa cartelas de consulta e, no exercício, o total 6 e o LP 7 ficam visíveis durante a pausa. O cálculo e o resultado entram depois da pergunta.

O roteiro de voz está em `data/ep01-mesa-roteiro.json`, e o arranjo de cena em `src/mesa-ep01.jsx`. O Chatterbox usa as tomadas originais no ritmo em que foram geradas. O compilador mede as falas, insere as pausas e escreve a duração de cada cena e legenda. A faixa de música usa uma cópia da versão B ajustada ao tempo do episódio. Esse ajuste está no preparo da música e é independente da locução.

A faixa B de *A Lamparina do Moinho* foi baixada com um dos créditos gratuitos autorizados. A matriz é `public/audio/a-lamparina-do-moinho-suno-b.mp3` e tem SHA-256 `c591eacca766fa6b442d98b48eca1e41df38704b723900283350f43d1d85a278`. [Faixa B no Suno](https://suno.com/song/9073effe-c3c9-469a-a4f3-fc2ae2493596) · [Condições do plano gratuito](https://help.suno.com/en/articles/2416769)

Foram verificadas 21 janelas de fala e quatro testes de regras e roteiro. Uma transcrição local de apoio permitiu revisar os trechos de Provação, Limiar e margem antes da exportação. A decodificação completa do MP4 passou sem erros. A exportação tem 2.425 quadros, 1.920 × 1.080, 24 fps e 101,042 segundos, com áudio AAC estéreo. A mixagem mede −16,59 LUFS integrados e pico real de −1,49 dBTP. No vídeo exportado, foram inspecionados os dados de Iara, a pausa com a pergunta do exercício e a resposta de margem −1. [MP4 Full HD](../out/ep01-v04-full-locucao.mp4) · [Legendas SRT](../out/ep01-v04-full-locucao.srt)
