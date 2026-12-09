# Design system

## Caderno de engenharia

Tipografia expressiva identifica o profissional. Espaço e divisórias organizam a leitura. A visualização A* usa a grade como parte do conteúdo, enquanto projetos alternam fluxos, código, modelos e capturas conforme a evidência disponível. A [pesquisa de referências e os critérios do GOAL 04](goal04/DESIGN.md) registram as decisões.

Os tokens-base ficam em `src/styles/global.css`; a composição da página inicial fica em `src/styles/home.css`. Estudos, catálogo, laboratório e impressão conservam suas regras compartilhadas em `evolution.css` e `identity.css`.

| Papel              | Escuro  | Claro   |
| ------------------ | ------- | ------- |
| Fundo              | #0B1120 | #F6F7F9 |
| Superfície         | #121D30 | #FFFFFF |
| Superfície elevada | #19273D | #EAF0F5 |
| Texto              | #F1F5FB | #16212C |
| Texto secundário   | #ABBAD0 | #475B70 |
| Linhas             | #2C3D56 | #D3DAE2 |
| Azul de destaque   | #72C8EE | #0B6E99 |
| Caminho A*         | #F6AF43 | #9E5E00 |

Bricolage Grotesque Variable define os títulos. Source Sans 3 Variable é a família de leitura e JetBrains Mono Variable fica em código e números técnicos. A página inicial usa corpo de 17 px, títulos de seção entre 31 e 42 px e nome que responde à largura. As fontes são instaladas em versões fixas e servidas sob a mesma origem. As licenças OFL acompanham os assets.

## Evidências e interação

- Reservas recebe o bloco de abertura. A composição editorial distingue trechos, fluxos, diagramas, capturas de execução e resultados de testes.
- O catálogo mantém filtros derivados dos estudos publicados. A home apresenta seis estudos como conteúdo estático.
- A grade compacta tem endpoints com formas distintas, células exploradas em azul e caminho em âmbar. A reprodução é acionada pelo visitante e termina com o resultado visível.
- Botões e links preservam foco visível, skip link, Escape no menu e pares de idioma. Com movimento reduzido, o botão apresenta o resultado imediato.
- A hero fica em duas colunas a partir de 750 px. Em telas estreitas a grade fica abaixo dos dados profissionais. A matriz de tecnologias empilha termos e destinos.
- A impressão oculta navegação, controles e a grade da hero para privilegiar os estudos e o texto. O PDF original da raiz permanece preservado.

[Validação local](VALIDATION.md) · [Avaliação heurística](RECRUITER_REVIEW.md).
