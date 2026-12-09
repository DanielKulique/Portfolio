# Validação

## GOAL 02

Validação do artefato estático, sem deployment Cloudflare e sem métricas de campo. Baseline, métricas e capturas estão em `docs/goal02/` e `artifacts/goal02/`.

## Gate completo executado

```sh
npm ci
SITE_URL=https://portfolio.test npm run validate
npm audit --audit-level=moderate
```

Node 24.20.0, npm 11.19.0, TypeScript 5.9.3, Playwright 1.65.1, axe 4.14.0 e Chromium 159.0.8154.6. A origem `.test` é reservada exclusivamente à validação local/CI dos metadados; não é URL de produção.

| Gate                           | Resultado real                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| npm ci                         | Instalação reproduzível concluída; lockfile preservado                              |
| astro check + vue-tsc --noEmit | 0 erros, 0 avisos e 0 hints                                                         |
| ESLint                         | Aprovado                                                                            |
| Prettier                       | Aprovado                                                                            |
| Testes do algoritmo            | 4 aprovados; comparação independente com BFS em 128 grades                          |
| Build                          | 18 páginas HTML estáticas, incluindo dois fallbacks 404                             |
| Links e SEO estático           | 584 referências internas, 16 entradas no sitemap e pares hreflang absolutos válidos |
| Playwright                     | 72 testes aprovados nas seis larguras                                               |
| npm audit                      | 0 vulnerabilidades identificadas pelo registro no momento da consulta               |
| git diff --check               | Sem erros de whitespace                                                             |

Logs locais: `artifacts/goal02/validation-final.log` e `artifacts/goal02/lighthouse-final.log`. O relatório navegável do Playwright está em `playwright-report/`. Esses resultados se referem ao portfólio; não são pontuações de qualidade ou certificações dos projetos apresentados.

## Escopo dos testes de interface

Seis viewports de 1000px de altura, DPR 1: **360, 390, 768, 1024, 1440 e 1920px**. Os dois menores usam touch/mobile em Chromium; não são testes em Safari real ou em aparelhos físicos.

Os 12 fluxos são executados em cada largura:

1. Identidade profissional no h1, disponibilidade, especialidades e hero compacta.
2. Sete filtros e ações públicas dos seis cards.
3. Tema persistido, fallback quando storage está bloqueado e botão primário ativo.
4. Idiomas pareados para estudo, laboratório e fragmento da home.
5. Skip link por teclado, menu/Escape e contatos GitHub/LinkedIn autorizados nas duas seções.
6. Diagrama original acessível por teclado, sem corrida de hidratação.
7. Evidências, instruções de execução e limites dos 12 estudos traduzidos.
8. A*: teclado, passos, animação, pausa, reset, reduced motion e custo 16 na grade livre.
9. A*: destino inacessível, remoção de obstáculo ao posicionar endpoint e bloqueio de endpoints sobrepostos.
10. Rotas públicas sem erros JavaScript/CSP ou mensagens editoriais; 404 e idioma corretos; rascunhos indisponíveis.
11. axe e overflow depois de fontes/hidratação, nos dois temas e idiomas.
12. Screenshots, impressão, JSON-LD/metadados e conteúdo dos estudos sem JavaScript.

A fixture de produção usa **porta 4325**, `reuseExistingServer: false` e os headers de `dist/_headers`. Ela não reutiliza um servidor Astro de desenvolvimento que poderia esconder falhas da CSP.

### Acessibilidade automatizada

Foram avaliadas **192 combinações**: 16 páginas de conteúdo × 2 temas × 6 larguras, incluindo o laboratório em estado executado. Tags WCAG 2 A/AA, 2.1 A/AA e 2.2 A/AA. Zero violações nos scans finais e zero overflow acima da largura configurada, após carregar fontes e hidratar as ilhas relevantes.

Também houve validação funcional de teclado, foco, rótulos, estados anunciados e impressão. As capturas finais de desktop/mobile, laboratório e PDF foram inspecionadas visualmente; as seis larguras também foram conferidas em capturas dos testes. Isso não equivale a certificação integral WCAG ou teste manual com leitor de tela. A avaliação de recrutamento é heurística, sem participantes reais.

## Correções verificadas durante a evolução

- O h1 anterior privilegiava o slogan; agora apresenta Daniel Kulique.
- Uma camada decorativa com inset negativo causava overflow em tablet; o pseudo-elemento foi limitado à hero.
- O diagrama podia receber Enter antes de hidratar; agora controles ficam desabilitados até estar pronto e os testes aguardam sua habilitação.
- O skip link aparecia no PDF original; estilos de impressão o ocultam junto da navegação e dos controles.
- A cor acinzentada do CTA não se reproduziu no navegador. O estilo primário passou a ter fundo, contraste e opacidade explícitos; os testes verificam aparência ativa.
- A canonical da página 404 permanece ausente; os fallbacks por idioma são excluídos do sitemap.
- Mensagens de construção/confirmação saíram do conteúdo público; limites técnicos e resultados de validação continuam visíveis nos estudos.

## Comparação de layout

Medição local em Chromium, viewport de 1000px de altura, fontes carregadas e scroll no topo. Valores arredondados; os JSONs preservam as medidas completas.

| Medida                             |    Antes |  Depois |
| ---------------------------------- | -------: | ------: |
| Hero em 1440px                     |  793,8px | 515,5px |
| Início da seção Projetos em 1440px |  882,8px | 604,5px |
| Hero em 390px                      | 1285,3px | 563,1px |
| Início da seção Projetos em 390px  | 1358,3px | 636,1px |

A hero ficou aproximadamente 35% menor em desktop e 56% menor a 390px. Isso mede layout, não melhora de conversão ou comportamento de recrutadores. [Baseline](goal02/baseline-layout.json) e [layout final](goal02/after-layout.json).

| Comparação     | Antes                                                   | Depois                                                 |
| -------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| Desktop escuro | [Captura](goal02/screenshots/before-desktop-dark.webp)  | [Captura](goal02/screenshots/after-desktop-dark.webp)  |
| Desktop claro  | [Captura](goal02/screenshots/before-desktop-light.webp) | [Captura](goal02/screenshots/after-desktop-light.webp) |
| Mobile escuro  | [Captura](goal02/screenshots/before-mobile-dark.webp)   | [Captura](goal02/screenshots/after-mobile-dark.webp)   |
| Mobile claro   | [Captura](goal02/screenshots/before-mobile-light.webp)  | [Captura](goal02/screenshots/after-mobile-light.webp)  |

[Laboratório desktop](goal02/screenshots/lab-1440.webp), [laboratório mobile](goal02/screenshots/lab-390.webp), [estudo desktop](goal02/screenshots/case-1440.webp) e [estudo mobile](goal02/screenshots/case-390.webp). Originais completos e PDFs: `artifacts/goal02/before/` e `artifacts/goal02/after/`.

## Lighthouse comparado à baseline

Lighthouse **13.6.0**, Chrome headless 159.0.8154.6, mobile simulado **412 × 823**, DPR **1,75**, throttling simulado: RTT **150ms**, **1638,4 Kbps**, CPU **4×**. Build estático em loopback com CSP. Uma execução final por rota, sem esconder conteúdo do auditor ou alterar limites de pontuação.

| Rota                                   | Antes D/A/BP/SEO      | Depois D/A/BP/SEO     |
| -------------------------------------- | --------------------- | --------------------- |
| /                                      | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| /en/                                   | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| /projects/sistemas-distribuidos/       | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| /projects/otimizacao-colonia-formigas/ | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| /lab/                                  | Não existia           | 100 / 100 / 100 / 100 |
| /en/lab/                               | Não existia           | 100 / 100 / 100 / 100 |

D: desempenho; A: acessibilidade; BP: boas práticas. A baseline foi coletada antes das alterações; o build final usa a origem reservada de teste para validar os metadados absolutos. Ambas são medições locais, sem alegação de dados de campo. O novo experimento não reduz as pontuações observadas nessa execução.

Resumos: [antes](goal02/baseline-lighthouse.json), [depois](goal02/after-lighthouse.json). [Condições e métricas reais](goal02/lighthouse-details.json) incluem FCP, LCP, CLS, TBT e Speed Index por rota. TBT não é INP; não foram medidas métricas de campo, INP de usuários ou conversão. Relatórios completos HTML/JSON ficam em `artifacts/lighthouse/`.

Reprodução:

```sh
SITE_URL=https://portfolio.test npm run build
PORT=4323 node scripts/serve.mjs
# Em outro terminal:
LIGHTHOUSE_BASE_URL=http://127.0.0.1:4323 npm run audit:performance
```

## Evidências dos projetos apresentados

Em cópias descartáveis de commits públicos, sem modificar os repositórios originais:

- A* C++: **539/539** verificações aprovadas em isolamento.
- Java TesteArquivo: **11** verificações aprovadas.
- Java TesteEp1: **214** verificações aprovadas.
- Bateria adicional Java de comunicação: **42 casos, 536 verificações, uma falha** na comparação de saída por causa do aviso JAVA_TOOL_OPTIONS no subprocesso; não é apresentada como suíte integralmente aprovada ou vulnerabilidade demonstrada.

As condições de isolamento e limites constam do inventário. Não foi possível gerar novas capturas gráficas isoladas sem display virtual nem executar os projetos Python sem as dependências correspondentes. Foram usados screenshots/protótipos públicos originais e evidências de código/documentação claramente identificadas, sem produzir telas, GIFs ou benchmarks fictícios.

## Limites e operação

A revisão de segurança foi focada em fonte, exposição de dados, dependências e política do build; não é um pen test abrangente. O audit de dependências não prova ausência de todas as vulnerabilidades. O código privado, corpora e documentos pessoais não foram incorporados.

Sem deployment confirmado, não há URL de produção ou medição de compressão/CDN em campo. A configuração Astro/Cloudflare foi preservada. E-mail, currículo, datas e detalhes de projetos privados dependem de dados/autorização do proprietário; continuam documentados e não geram ações quebradas.

## GitHub Actions e versionamento

Push normal concluído para `DanielKulique/Portfolio`, branch `main`, sem force push. O commit `1acb8665e4c3a74a583165a26e0a0012e2a690e2`, que reúne a implementação e documentação, passou no [workflow 45057881535](https://github.com/DanielKulique/Portfolio/actions/runs/45057881535), execução 3. Logs confirmam quatro testes de algoritmo, 18 páginas, 584 referências internas, 16 entradas no sitemap e **72 testes de navegador aprovados (1,9min)** no runner Ubuntu. Instalação, tipos, lint, formatação e build também foram aprovados. O workflow preserva os artefatos de interface por 14 dias.

O fechamento posterior altera somente documentação para registrar esse resultado e concluir o roadmap. O origin existente e o histórico foram preservados. A aplicação também foi iniciada para análise manual em `http://localhost:4321`; home, inglês e laboratório retornaram HTTP 200.

## GOAL 03 — Identidade profissional e acadêmica

Validação em 07/12/2026, com Node 24.20.0 e dependências instaladas por `npm ci`.

| Verificação                                        | Resultado                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL=https://portfolio.test npm run validate` | Tipos, lint, formatação, 4 testes de algoritmo, build e 96 testes Playwright aprovados.                                                                                                                                                                                                                                                                                                                     |
| Rotas, links internos e metadados                  | 26 páginas HTML, 802 referências internas válidas e 24 entradas no sitemap com alternates absolutos.                                                                                                                                                                                                                                                                                                        |
| Temas, idiomas e acessibilidade                    | 360, 390, 768, 1024, 1440 e 1920 px após fontes e hidratação. Sem overflow horizontal ou violações nos testes axe executados.                                                                                                                                                                                                                                                                               |
| Produções e navegação                              | Busca sem acentos, combinação ano/modalidade, estados vazios, vínculo pesquisa–publicação, alternância de idioma e leitura com JavaScript desativado.                                                                                                                                                                                                                                                       |
| GitHub                                             | Snapshot com 16 repositórios públicos em seis categorias. Falha simulada HTTP 429 retornou erro e preservou o SHA-256 do snapshot.                                                                                                                                                                                                                                                                          |
| Links externos                                     | 37 destinos únicos. 36 responderam HTTP 200, incluindo os anais, os links fixados do GitHub e a URL do Lattes. O LinkedIn respondeu HTTP 999 ao cliente automatizado. O perfil correspondente foi localizado no índice público do LinkedIn e o endereço fornecido pelo proprietário foi mantido.                                                                                                            |
| QR sob CSP de produção                             | Fixture isolada com seis destinos locais e `node scripts/serve.mjs`. Links abriram com HTTP 200. ZXing decodificou os SVGs rasterizados, PNGs baixados e códigos exibidos. Cópia, fallback de seleção manual e downloads foram exercitados no Chromium. O SVG ficou disponível com JavaScript desativado. O compartilhamento verificou o endereço entregue ao navegador com uma simulação da Web Share API. |
| Proteção contra origens de teste                   | `portfolio.test` e previews do Cloudflare ficam fora dos destinos. A suíte confirma que o build de CI omite os arquivos de QR e os controles.                                                                                                                                                                                                                                                               |

As capturas completas e os relatórios locais estão em `artifacts/goal03/`. A inspeção visual incluiu mobile de 390 px e desktop de 1440 px, com os dois temas e idiomas. [Comparativo da home](goal03/screenshots/compare.webp) · [Páginas internas em desktop](goal03/screenshots/desktop-pages.webp) · [Páginas internas em mobile](goal03/screenshots/mobile-pages.webp).

Os dois alertas transitivos das ferramentas de desenvolvimento, em `cross-spawn` e `minimatch`, já apareciam no lockfile anterior. `npm audit --omit=dev` reportou zero alertas. A análise automatizada de acessibilidade cobre os cenários testados e não substitui avaliações com usuários.

Permanece pendente a confirmação de uma origem HTTPS de produção para ativar os QR codes públicos. As capturas da seção de compartilhamento mostram a fixture local. O processo de ativação e conferência está documentado em [DEPLOYMENT.md](DEPLOYMENT.md).

### Lighthouse mobile

A comparação usa o commit `ab29c6c` como baseline, o perfil simulado mobile do Lighthouse 13.6.0, Chromium e o servidor estático com CSP. A primeira medição encontrou CLS de 0,103 no estudo de reservas e 0,296 em Produções. O ajuste antecipou a escolha do layout do menu e a exibição dos filtros para antes da renderização do corpo. Os testes também conferem o menu com o JavaScript de interação atrasado e a navegação estática com JavaScript desativado.

As seis rotas comparáveis obtiveram 100 em desempenho, acessibilidade, boas práticas e SEO na baseline e na medição final. As quatro novas rotas em português obtiveram 100 nessas categorias na medição final. O CLS caiu para 0,020 no estudo de reservas e para 0 em Produções. Entre as novas rotas, o maior CLS foi 0,055 na Central de links. O LCP medido ficou entre 1,05 s e 1,36 s. Os resultados vêm de simulação local. [Resumo numérico por rota](goal03/lighthouse.json).

## GOAL 04 — Caderno de engenharia

A comparação usa a `main` local `d25b402` como baseline. As duas versões foram construídas com Node 24.20.0, `npm ci` e a origem de teste `https://portfolio.test`. O servidor `scripts/serve.mjs` aplicou a CSP gerada no build. O Playwright manteve a porta 4325 exclusiva. O preview de desenvolvimento da branch usou a porta 4332.

### Inspeção visual

O Chromium capturou cada versão nas larguras de 360, 390, 768, 1024, 1440 e 1920 px, com viewport de 1000 px, DPR 1, ambos os temas e idiomas, fontes carregadas e hidratação concluída. As 48 capturas mostram a home com o A* estático no estado final. As imagens de projeto foram inspecionadas com os assets já decodificados.

| Comparativo             | Captura                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Celular                 | [360 px](goal04/screenshots/360px.webp) · [390 px](goal04/screenshots/390px.webp)                                                    |
| Tablet                  | [768 px](goal04/screenshots/768px.webp) · [1024 px](goal04/screenshots/1024px.webp)                                                  |
| Desktop                 | [1440 px](goal04/screenshots/1440px.webp) · [1920 px](goal04/screenshots/1920px.webp)                                                |
| Composição dos projetos | [Português, escuro](goal04/screenshots/projetos-1440-pt-dark.webp) · [Inglês, claro](goal04/screenshots/projetos-1440-en-light.webp) |

No tema escuro em português, a borda superior da seção de projetos passou de 699 para 896 px em uma tela de 390 px, em função da inclusão da grade. O botão da hero continua antes da visualização. Aos 768 px, a seção começa em 580 px, ante 612 px. Aos 1440 px, começa em 656 px, ante 605 px, e Reservas vem logo após a introdução da seção. As medições são de layout local. [Antes](goal04/before-layout.json) · [Depois](goal04/after-layout.json) · [Heurística de recrutamento](RECRUITER_REVIEW.md).

A inspeção do SVG mediu os obstáculos contra o fundo e as células exploradas. Os contrastes finais foram 4,10:1 e 3,38:1 no tema claro e 5,04:1 e 3,21:1 no escuro. Origem e destino usam formas distintas. A grade ocupa mais espaço no celular para manter a visualização e seus controles.

A revisão independente via Alethe usou somente o módulo A* público em uma worktree temporária. O worker gratuito encerrou com status 124 e não produziu relatório de revisão aproveitável. A implementação, a inspeção e a validação foram realizadas diretamente.

### Gate final

`SITE_URL=https://portfolio.test npm run validate` retornou 0. A verificação de tipos, o ESLint, o Prettier e os quatro testes unitários passaram. O build gerou 26 páginas HTML com CSP. O verificador percorreu 798 referências internas e confirmou 24 entradas de sitemap e os pares de idioma. O Playwright aprovou 102 testes em 2,3 minutos, incluindo reprodução por teclado, preferência por movimento reduzido, leitura sem JavaScript, impressão, erros de execução e CSP.

A suíte verificou as seis larguras, os dois temas e ambos os idiomas, com zero violações axe nos cenários executados e sem overflow horizontal. A inspeção e os testes usaram Chromium. Aparelhos físicos e sessões com leitores de tela ficaram fora desta rodada. A avaliação da descoberta de conteúdo é heurística.

### Lighthouse comparável

O Lighthouse 13.6.0 usou o mesmo perfil mobile simulado e a fixture de produção nas seis rotas. Todas obtiveram 100 em desempenho, acessibilidade, boas práticas e SEO na rodada final. A pontuação de desempenho ficou estável, enquanto o LCP da home subiu de 1,35 s para 1,52 s nos dois idiomas. O CLS final da home foi 0,0023 em português e 0,0230 em inglês. Os dois cenários registraram TBT de 0 ms. São medições de laboratório em Chromium. [Dados antes e depois por rota](goal04/lighthouse.json).
