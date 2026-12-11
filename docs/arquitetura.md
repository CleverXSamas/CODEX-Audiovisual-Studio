# Arquitetura do estúdio

## Diagnóstico de 10 de dezembro de 2026

Cloud Debian 13 x86_64. O cgroup disponibiliza o equivalente a 2 vCPUs e limita a memória a 8 GiB. A área de escrita tinha 7,5 GiB livres no início do trabalho. Nenhum dispositivo `/dev/dri` estava exposto. Node 24.22.3, npm 11.19.1, Chromium 156, FFmpeg/FFprobe 7.1.5, Python 3.12.14 e Git 2.56.1 já estavam instalados. FFmpeg oferece H.264, AAC, compressão sidechain e medição de loudness. Blender 4.3.2 iniciou em modo headless. Manim fica reservado a uma demonstração que justifique sua instalação.

O Remotion compõe a 1920 × 1080 e 24 fps. Uma prévia com escala 0,5 preserva enquadramento e tempos. A renderização inicial usa até dois processos com o Chromium instalado. O FFmpeg prepara a mixagem, exporta H.264/AAC e testa a decodificação. Blender pode gerar camadas transparentes em planos que exijam luz ou geometria mais complexas.

## Fluxo por episódio

1. Registrar a edição do PDF, as páginas e o hash de referência. Escrever o roteiro em português brasileiro com a terminologia dessa edição.
2. Preencher dados de cena, exemplos e referências. Calcular valores derivados a partir desses dados. Ligar diagramas, cartelas e dados animados por propriedades.
3. Trabalhar a diagramação e o storyboard no Remotion. Reservar área para legendas e usar os mesmos tempos para sua versão incorporada e o SRT.
4. Gravar locução natural em português brasileiro. Ajustar as entradas à gravação e revisar pausas e pronúncia. Manter a trilha original aprovada como arquivo de origem e criar a mixagem em uma faixa derivada.
5. Renderizar MP4 de revisão, conferir em tamanho móvel e revisar a fidelidade com Lipo. Usar a exportação Full HD como revisão de acabamento. A aprovação autoral precede a entrega definitiva.
6. Registrar o resultado da revisão, a edição do sistema, a revisão do Git e os créditos dos recursos. A publicação depende de autorização de Lipo.

## Organização

- `data/` contém edição da regra, faixas de Intensidade, exemplo e roteiro temporizado. A timeline consome o JSON.
- `src/` contém a composição Remotion. A gravura animada do moinho, a projeção dos dados, as cartelas, a régua e as legendas respondem ao tempo da cena e aos dados do roteiro.
- `public/audio/` recebe originais locais. `out/` contém exportações e arquivos derivados.
- `scripts/` contém os testes das regras e do roteiro, o preparo da trilha e dos efeitos, a locução local e a exportação FFmpeg.

## Direção de arte em revisão

Papel quente, tinta escura, rubrica em vermelho e fios em ouro envelhecido evocam páginas de manuscrito. A trama do papel, as molduras e as gravuras geométricas são desenhadas em código. O movimento conduz o olhar da situação para os dados e dos dados para a régua de Intensidade. A legenda tem fundo sólido e área reservada. O estudo tipográfico usa Bitstream Charter e DejaVu Sans disponíveis localmente. A paleta e os ornamentos são propostas editoriais para revisão de Lipo. A assinatura C.O.D.E.X. aparece como texto composto.

## Série Anatomia das Regras

| Episódio | Tema | Estado |
| --- | --- | --- |
| I · As Provações | Dupla de atributos, dados, LP e Intensidades | Piloto em produção com a edição de playtest 0.3.1 |
| II · Os dois rostos dos dados | Rolagem Alta e Rolagem Baixa | Em pauta |
| III · O ritmo do confronto | Iniciativa por equipes, alternância, ativações, Ações e Reações | Em pauta |
| IV · Uma Provação além do instante | Provações Duradouras, parcelas, progresso e complicações | Em pauta |
| V · À beira do Fim | Pontos Tenazes, resistência, inconsciência e Sinais do Fim | Em pauta |

Cada episódio terá sua edição identificada em cena. Os componentes de PT, Sinais do Fim, progresso, combate e zonas serão implementados com os episódios que os exercitam.

## Dependências e licenças

As versões dos pacotes JavaScript ficam fixadas em `package-lock.json`. Remotion 4.0.549 traz licença própria que inclui uso por pessoas físicas, pequenas empresas elegíveis e avaliação técnica. Consulte os termos da versão instalada ao mudar o enquadramento do estúdio. O projeto usa os binários do sistema para FFmpeg, FFprobe e Chromium. O estudo não redistribui o PDF, os arquivos de fonte nem a música.

## Encerramento didático da série

Os próximos episódios de **Anatomia das Regras** terminam com um exercício breve ligado à mecânica ensinada. Apresente uma situação e uma pergunta, reserve uma pausa de pelo menos dois segundos e revele o raciocínio e a resposta. Use as regras da edição identificada no episódio. No piloto, mudar o total e manter o Limiar permite verificar que margem −1 é Ordinário.
