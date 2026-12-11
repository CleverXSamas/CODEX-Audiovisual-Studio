# Protótipos de As Provações

Três estudos de 21 segundos para decidir a direção da próxima montagem. Todos usam o mesmo trecho do exemplo de Iara, a mesma faixa A de fundo e a mesma locução Chatterbox em velocidade natural. As imagens são feitas para o C.O.D.E.X. e as regras seguem o playtest 0.3.1.

| Estudo | O que aparece | O que a referência ajudou a decidir |
| --- | --- | --- |
| A · Cena ilustrada | O moinho permanece em cena. Os números entram junto da narração e a água sobe quando o custo aparece. [Vídeo](../out/prototipos-ep01/a-cena-ilustrada.mp4) | Começar com uma situação de aventura e ensinar pela consequência. [Como Jogar Old Dragon](https://olddragon.com.br/jogar) · [Call of Cthulhu Quick-Start, com The Haunting](https://www.chaosium.com/cthulhu-quickstart/) |
| B · Mesa de jogo | A ficha de Iara, os dados e o total ocupam posições estáveis. A demonstração permite acompanhar o que o grupo registra a cada passo. [Vídeo](../out/prototipos-ep01/b-mesa-de-jogo.mp4) | Ensinar com a ficha e os dados à mão antes da ação. O guia apresenta as rolagens dentro de uma sessão guiada. [Daggerheart Quickstart Adventure](https://www.daggerheart.com/wp-content/uploads/2025/05/Quickstart-Adventure-5-20-2025.pdf) |
| C · Régua comentada | Limiar, total e margem têm colunas próprias. O número aparece junto da explicação e a faixa de Ordinário fecha a sequência. [Vídeo](../out/prototipos-ep01/c-regua-comentada.mp4) | Dar a um procedimento curto o seu próprio bloco de ensino, com apoio gráfico para termos e cálculos. [Handbooker Helper, episódio 7](https://critrole.com/qtvideo/handbooker-helper-ability-checks-proficiencies-saving-throws-ep7/) |

## Preparação da voz

O teste junta dois trechos já sintetizados pelo Chatterbox e uma fala nova sobre o total e a margem. As pausas ficam entre os trechos. A faixa de voz é montada por cópia das amostras PCM originais e corre no mesmo ritmo em todos os vídeos. A mixagem ajusta volume e frequência de amostragem. O roteiro e as marcações dos testes estão em `data/prototipos-ep01.json`. As três composições Remotion ficam em `src/prototypes/index.jsx`.

A versão integral pode usar um dos caminhos ou combinar trechos. A direção escolhida conserva o exercício de encerramento e parte da duração natural das falas do Chatterbox.

## Verificação

As três prévias foram exportadas em 960 × 540, a 24 fps, com 504 quadros e áudio estéreo. O FFmpeg decodificou vídeo e áudio sem erros. As três faixas de áudio exportadas têm o mesmo SHA-256. Os quadros de anúncio do LP e de desfecho foram conferidos em escala reduzida.
