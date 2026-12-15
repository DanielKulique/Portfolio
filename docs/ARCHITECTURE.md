# Arquitetura

## Geração estática e responsabilidades

Astro gera HTML por rota, sem SSR, API obrigatória ou banco. O build lê Content Collections e um snapshot local de metadados públicos do GitHub. O Wrangler serve o conteúdo de `dist/` via Cloudflare Workers Static Assets, sem script de aplicação.

- `BaseLayout`: documento semântico, idioma, SEO, Person/WebSite em JSON-LD e shell compartilhado.
- `Header` e `StatusBar` pertencem ao `BaseLayout` nas duas línguas, inclusive nas páginas 404. `bars.ts` controla relógio, som, CRT, menu, pausa e teclado. `desktop.ts` cuida das janelas do início e da transição Matrix. A altura disponível para as janelas e o espaço de rolagem vêm das dimensões das barras em `bars.css`.
- `SiteLogo` fornece o átomo do DK.ME para os cabeçalhos e o rodapé. A janela Sobre mim contém o retrato local.
- `ProfessionalLinks` + `src/data/profile.ts`: um contrato tipado para contatos e currículo autorizado; ações ausentes não são renderizadas.
- `Projects` e `ProjectCard`: seleção ordenada, filtros derivados dos projetos publicados e ações de estudo/código/demonstração.
- `ProjectsPage`: reutiliza a seleção e apresenta o catálogo por categoria. A rotina `update:github` cruza a API pública com a lista editorial de revisões e atualiza o snapshot local atomicamente.
- `ResearchPage` integra `Publications` e `PublicationCard` com links recíprocos por ID de atividade na mesma página. Busca por título e filtros combinados de ano e modalidade são aplicados em HTML pré-renderizado.
- `LinkHub` e `QRCode`: links autorizados compartilhados com a apresentação e o rodapé. A geração SVG ocorre no build a partir da origem pública de produção, com conversão PNG no navegador e compartilhamento ou cópia do endereço.
- `ProjectEvidence`: captura original, protótipo, trecho de código ou saída real de teste com proveniência explícita. O Astro otimiza imagens locais.
- `CaseStudy`: visão geral, problema/objetivo, contexto, contribuição, arquitetura, implementação, decisões, desafios, evidências, testes, resultados, limites, aprendizados, execução e fontes.
- `ProfileSections`: formação, sete áreas de competências com referências explícitas e contato.
- `ResearchSection` aproxima a introdução à pesquisa de um grafo ilustrativo calculado no build.
- `EngineeringSection` calcula uma prévia com o algoritmo puro e dá acesso à experiência editável. O diagrama de reservas fica abaixo dos projetos.
- `SystemDiagram.vue`: seleção de camadas; hidrata quando visível e mantém controles desabilitados até estar pronto.
- `PathfindingLab.vue`: editor acessível e reprodução do traço A*. Uma ilha local, sem servidor ou dados de pesquisa.
- `src/lib/algorithms/astar.ts`: busca pura, heap binário, Manhattan, validação e retorno de caminho/expansões/custo. Independente do Vue.

## Interações Matrix

A preferência de tema e a pausa são lidas antes do corpo. O build incorpora o código de `public/theme.js` e inclui seu hash na CSP. Nas páginas de texto o carregamento da Manrope começa no cabeçalho. Na página inicial, a imagem das mãos tem prioridade no carregamento.

A transição Matrix usa Canvas 2D e recorta a seção anterior na altura do caractere luminoso de cada coluna. Uma nova navegação, rolagem ou mudança de tamanho encerra a transição em curso. Os gráficos das seções de pesquisa e laboratório usam SVG estático. As introduções continuam legíveis com scripts desativados.

O botão do terminal abre um diálogo nativo e importa `src/lib/terminal/commands.ts` sob demanda. Os comandos são chaves de um Map local. O histórico guarda até 60 entradas em memória e é descartado ao trocar de documento. A saída de texto usa textContent. Os links vêm dos contatos permitidos e os destinos internos usam os mesmos identificadores do HTML. Nenhuma entrada é enviada ao servidor.

## Modelo editorial

Os JSONs em `src/content/projects` possuem slug, draft, ordem, categorias, tecnologias, status/contexto, evidências, fontes e textos pt-BR/en. O esquema exige os campos técnicos e, para publicar, valida visão geral, instruções de execução e um artefato de evidência utilizável e atribuído nas duas línguas.

Os oito estudos têm fontes públicas fixadas por commit. Screenshot, protótipo, código e saída de teste não são intercambiáveis; cada legenda identifica o tipo real. Modelagem UML não é apresentada como sistema implementado, e uma demonstração independente não representa o executável C++.

Todos os estudos com `!draft` recebem rotas em `getStaticPaths`. Na seleção, `illustration` indica qual das seis cenas acompanha o projeto e `contextLabel` identifica seu contexto nos dois idiomas. Os demais estudos publicados ficam em “Outros estudos de caso” na página inicial e no catálogo. Nenhum rascunho é enviado às ilhas Vue.

O Astro produz as cenas acessíveis em SVG durante o build, incluindo os caminhos da arena e as rodadas de exploração da colônia. `src/lib/demos/player.ts` compartilha um ciclo de `requestAnimationFrame` entre as cenas visíveis, com limite de 30 quadros por segundo. `IntersectionObserver` acompanha cada figura, inclusive após a filtragem. A pausa global, a aba oculta e a preferência de movimento reduzido suspendem a reprodução. Sem JavaScript, as figuras completas e os links dos estudos continuam disponíveis.

## Idiomas e SEO

Projetos, Pesquisa e Central de links têm rotas em português e inglês. Os endereços antigos `/producoes/` e `/en/publications/` redirecionam para `/pesquisa/` e `/en/research/` com HTTP 301. Os identificadores de cada publicação foram preservados. A home, o laboratório e as rotas históricas `/projects/<slug>/` e `/en/projects/<slug>/` continuam disponíveis. O seletor mantém rota correspondente e fragmento. Interface, laboratório, estudos e metadados são traduzidos. Identificadores do código e títulos de fontes originais permanecem como publicados.

Com a origem definida em `src/data/site.mjs` (ou `CF_PAGES_URL` em builds legados do Pages), o build emite canonical/hreflang/x-default absolutos, Open Graph com cartão por idioma, sitemap e robots. JSON-LD Person contém somente nome, formação textual e perfis confirmados; WebSite é emitido com a origem configurada. A serialização escapa `<` antes da inserção no HTML.

Sem origem, o build local não inventa domínio. O CI usa a origem reservada `https://portfolio.test` apenas para exercitar SEO. Não há métricas falsas, ratings, títulos profissionais ou credenciais inventadas no dado estruturado.

O 404 padrão é pt-BR; `en/404.html` atende caminhos ingleses. Astro emite inicialmente `/en/404/index.html`; `security.mjs` move esse artefato para `en/404.html` antes de gerar hashes. O sitemap exclui os dois fallbacks. Com `not_found_handling` definido como `404-page`, o [Workers procura o 404 mais próximo](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).

## Interações e acessibilidade

Menu, filtros e tema usam scripts nativos tipados. Sem JavaScript, o conteúdo dos projetos/estudos continua disponível. O laboratório informa a necessidade de JS para executar o experimento e mantém explicação estática. Tab/Enter/Espaço e setas cobrem os controles apropriados; a grade usa roving tabindex. Os estados são anunciados e os endpoints não se sobrepõem.

Reduced motion remove transições e mostra o resultado da busca sem animação automática. O skip link só aparece ao receber foco visível. Estilos de impressão removem navegação e controles, mantêm conteúdo legível e evitam o skip link sobreposto ao PDF.

## Segurança e validação

`npm run build` sempre gera `_headers` com hashes SHA-256 do HTML final. CSP não usa unsafe-inline/unsafe-eval. Fontes, imagens, algoritmos e scripts são locais. Não há formulário, coleta de dados ou analytics. Os contatos são navegação externa explícita.

A fixture HTTP aplica os headers e o fallback por idioma. Playwright usa exclusivamente a porta 4325, sem reutilizar o dev server; espera fontes e hidratação antes de medir. A suite verifica seis larguras, dois temas/idiomas, conteúdo público, erros de console, CSP, teclado e a11y. O módulo A* tem um oráculo BFS independente. O [guia de validação](VALIDATION.md) indica onde encontrar as capturas e os relatórios locais.

## Referências consultadas

- https://docs.astro.build/en/guides/content-collections/
- https://docs.astro.build/en/guides/integrations-guide/vue/
- https://docs.astro.build/en/guides/styling/#tailwind
- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/workers/ci-cd/builds/

Detalhes do experimento: ENGINEERING_LAB.md. Resultados e limites reais: VALIDATION.md.
