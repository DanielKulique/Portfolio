# Matrix · Daniel Kulique

## Identidade

A composição de `previa.png` orientou a escala do nome, o contraste, as colunas verdes, as ações e o alinhamento do retrato. A página usa HTML, Canvas 2D e SVG. A referência continua local. O retrato em uso vem de `foto3.jpeg`, com a camiseta verde. O recorte WebP tem transparência, cores naturais e cinco larguras geradas pelo Astro. A luz, as linhas horizontais e os caracteres ficam atrás do retrato. A máscara CSS dissolve a borda inferior da camiseta.

O cabeçalho usa a marca de terminal, seis destinos, idioma, tema e acesso ao terminal. No celular o menu recolhe os destinos e mantém os três controles à vista. Sem JavaScript os links ficam expostos.

## Cores e tipografia

`src/styles/tokens.css` concentra cores, margens, escala de títulos e tempos de animação. O primeiro acesso usa o tema escuro. Uma escolha anterior salva no navegador tem prioridade.

| Token            | Escuro  | Claro   |
| ---------------- | ------- | ------- |
| background       | #020704 | #F5FAF6 |
| background-alt   | #050A07 | #EDF6EF |
| surface          | #0A120D | #FFFFFF |
| surface-hover    | #0E1D13 | #E3F2E7 |
| border           | #173C25 | #B7D3BF |
| border-active    | #238C47 | #398653 |
| accent           | #31FF75 | #006731 |
| accent-hover     | #65FF97 | #00491F |
| accent-secondary | #00B84A | #0B7A38 |
| rain             | #008F39 | #0A8A42 |
| text-primary     | #F0F5F1 | #0B2413 |
| text-secondary   | #A3B5A8 | #354E40 |
| text-muted       | #82988A | #476452 |

Manrope Variable sustenta os títulos e o texto. JetBrains Mono Variable identifica diretórios, seções, código e comandos. As fontes latinas são locais. O Canvas recorre à fonte monoespaçada do sistema para incluir glifos japoneses. A aparência desses glifos depende do sistema.

## Hierarquia e interação

- A apresentação ocupa até 1360 px, com divisão 52/48 no desktop. As ações precedem o retrato no celular. A largura de cada imagem é selecionada por `sizes` e `srcset`.
- Os dois destaques combinam texto à esquerda e uma demonstração à direita. A partir de 900 px, os quatro projetos seguintes formam uma grade de duas colunas. As ilustrações usam verde, linhas finas e a mesma área de desenho. Cor, forma, padrão e símbolos distinguem as opções do jogo. As evidências originais permanecem nos estudos.
- A pesquisa tem um grafo ilustrativo gerado no build com semente fixa. A prévia de A* usa o resultado de uma busca real. O experimento editável permanece em rota própria.
- Origem, destino, obstáculo, visita e caminho têm marcas distintas, repetidas na legenda. O teclado move o foco pela grade e edita células.
- A chuva usa um atlas de glifos, limite de DPR de 1,5 e alvo de 26 quadros por segundo. O botão de pausa e o comando `matrix` sincronizam a preferência. Movimento reduzido tem prioridade e mantém a composição estática.
- O terminal usa um diálogo nativo e carrega o interpretador local no primeiro uso. O foco volta ao botão ao sair. O histórico fica apenas na página atual.
- A impressão usa fundo branco e dispensa o cabeçalho fixo, efeitos e controles. Mantém as evidências, os estudos e os contatos.

Os ensaios e seus limites estão em [Validação](VALIDATION.md).
