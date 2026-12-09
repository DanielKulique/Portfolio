# GOAL 04 — Caderno de engenharia

## Fase A

Baseline local `d25b402` da main. O histórico `7bf4a95` e `dc86e37` consolidou os destinos acadêmicos e estabilizou o layout durante a hidratação. Preservar essas rotas e o conteúdo de `421a5db` em diante. O PR de WebGL segue independente.

As capturas de referência mostram a introdução competindo com uma lista de especialidades duplicada e o primeiro estudo quase fora da primeira tela de desktop. Aos 390 px, os contatos e a formação quebram em várias linhas e os filtros ocupam espaço antes dos projetos. Aos 768 px, o painel técnico desaparece. Os seis cards têm peso semelhante e a seção de tecnologias repete os mesmos destinos em caixas separadas. Preservar o nome em primeiro plano, contatos autorizados, contraste dos controles, menu, temas, idioma e conteúdo pré-renderizado.

## Critérios

- Em uma leitura rápida, apresentar nome, foco e disponibilidade com A* visível nos dois formatos.
- Destacar Reservas e expor código e estudo com acesso direto. Organizar as demais evidências conforme o tipo de material.
- Manter demonstração utilizável no teclado, resultado legível sem JS, movimento sob demanda e design coerente nas seis larguras.
- Manter pares de idioma e rotas, medir o build com CSP, inspecionar os dois temas e comparar Lighthouse antes/depois.
- Verificar a descoberta de projetos, pesquisa e contato por heurística documentada.

## Referências e decisões

A pesquisa partiu de [UI Vault, revisão bcfd26a](https://github.com/en970/ui-vault/tree/bcfd26a08ac1b48c102d76e39339ce2c6487b6d4). O catálogo serviu para selecionar padrões de leitura e implementação. A direção usa o código do portfólio e suas próprias evidências.

| Categoria          | Recurso avaliado                                                                                                                                                                                                           | Avaliação e decisão                                                                                                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tipografia         | [Bricolage Grotesque](https://github.com/ateliertriay/bricolage/tree/84745e5b96261ae5f8c6c856e262fe78d1d6efdd) e [Source Sans 3](https://github.com/adobe-fonts/source-sans/tree/87b37a2daaed80fcb8e8ccb0085c4d72ddade12e) | OFL 1.1. Títulos expressivos e corpo com formas abertas. Os dois WOFF2 latinos são locais, com cerca de 41 e 29 KiB, carregamento por CSS e cobertura de PT/EN. A combinação substitui Manrope e funciona com HTML Astro e ilhas Vue.        |
| Design systems     | [IBM Carbon](https://github.com/carbon-design-system/carbon/tree/5541fb890ec53b871b1a745688bb837aa94b7d38)                                                                                                                 | Apache 2.0. Referência conceitual para contraste entre superfícies, densidade e leitura por linhas. A matriz usa uma lista de definições semântica. Assim, empilha em telas estreitas com CSS, sem pacote ou adaptação de componentes React. |
| Componentes        | [Headless UI](https://github.com/tailwindlabs/headlessui/tree/eea57cf46fd6767ed1059012f7073b88eb159fba)                                                                                                                    | MIT. A versão Vue serviria para interfaces compostas. Aqui, links, botões e `details` nativos oferecem foco, teclado e HTML estático com menos código e manutenção.                                                                          |
| Visualização       | [D3](https://github.com/d3/d3/tree/7b634fc81455388e8ac4c2f7fbf79b20e16b94a8)                                                                                                                                               | ISC. As primitivas SVG são compatíveis com Astro/Vue. A grade fixa cabe em SVG escrito no componente e precisa de legenda e descrição em ambos os casos. O A* fornece todos os dados.                                                        |
| Fundos e padrões   | [Hero Patterns](https://heropatterns.com/)                                                                                                                                                                                 | CC BY 4.0. Padrões repetíveis oferecem textura com pouco custo técnico. A grade SVG desenhada para a busca comunica a unidade do algoritmo e evita texturas concorrentes e dependência de outro conjunto de assets.                          |
| Rolagem e animação | [Lenis](https://github.com/darkroomengineering/lenis/tree/5d74a656fb5519089dd6346edc8e5595e94f91d1)                                                                                                                        | MIT, com integração nativa e Vue. O efeito necessário é local e dura 1,15 s. O botão usa `requestAnimationFrame` somente durante a reprodução e consulta `prefers-reduced-motion`. A rolagem permanece nativa.                               |

## Fases B e C

A hero concentra nome, especialidade, formação, disponibilidade e links confirmados. O A* aparece com seu resultado já calculado no HTML. O botão reproduz a expansão dos nós e revela o caminho, e o link abre o editor completo.

Projetos de sistemas e dados usam fluxos e trechos de código. Casos centrados em modelos e algoritmos usam o esquema UML simplificado e a captura ACO existente. Jogos ficam juntos com capturas das aplicações executadas. A matriz agrupa tecnologias que compartilham evidências e identifica experiência informada, formação e estudo em andamento. Pesquisa e contato levam às coleções e perfis completos.

A construção continua estática. Somente a reprodução da grade e o diagrama preservado usam Vue na home. Os filtros continuam disponíveis no catálogo. O CSS da home substitui regras das composições anteriores e usa os tokens compartilhados.
