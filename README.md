# Daniel Kulique · Portfólio

Portfólio profissional de Daniel Ricardo Kulique dos Passos, estudante de Ciência da Computação na UTFPR, campus Ponta Grossa, com foco em back-end, engenharia de software e IA aplicada.

Astro estático, TypeScript strict, Tailwind CSS, Lucide Icons e ilhas Vue somente nas experiências interativas. Interface e oito estudos em português e inglês, com fontes verificáveis, instruções de execução e limitações técnicas. O Laboratório de Engenharia oferece uma demonstração A* completa, processada localmente.

## Interface DK.ME

O início abre em tema escuro, com CRT ligado e som desligado. Clique nos atalhos ou use as setas e Enter para abrir Projetos, Sobre mim e Contato. As setas também percorrem os seis destaques em Projetos. Esc volta para o início. No desktop, arraste a barra verde para mover a janela.

Todas as páginas compartilham as barras do DK.ME. A superior abre as janelas do início e mantém os controles de som e CRT. Essas preferências valem na aba atual. A inferior mantém GitHub, idioma, menu e hora de Brasília. Catálogo, Pesquisa, Links e Laboratório ficam nessa barra e passam para o menu em telas de até 740 px. O menu também oferece perfil, tecnologias, tema, movimento e terminal. Role a página inicial para explorar as demonstrações e o perfil completo. Sem JavaScript, os atalhos levam às seções estáticas.

No terminal local, use `help` para consultar os comandos, Tab para completar, ↑ e ↓ para navegar no histórico e Esc para sair. O comando `matrix` pausa ou retoma as animações, incluindo a transição entre janelas e as demonstrações de projetos. A preferência de movimento reduzido do sistema tem prioridade.

A ilustração das mãos e o recorte do retrato ficam em `src/assets/images/`. A foto aparece apenas na janela Sobre mim. A página funciona sem buscar imagens, modelos ou fontes externas.

## Executar localmente

Requer Node **24.20.0 LTS**, fixado em `.nvmrc`, `.node-version` e `package.json`.

```sh
nvm use
npm ci
npm run dev
```

Abra a URL local informada pelo Astro, normalmente http://localhost:4321. As rotas abaixo formam pares de idioma.

| Conteúdo                | Português                 | English                      |
| ----------------------- | ------------------------- | ---------------------------- |
| Início                  | `/`                       | `/en/`                       |
| Projetos e repositórios | `/projetos/`              | `/en/projects/`              |
| Pesquisa e extensão     | `/pesquisa/`              | `/en/research/`              |
| Publicações acadêmicas  | `/pesquisa/#publications` | `/en/research/#publications` |
| Central de links        | `/links/`                 | `/en/links/`                 |
| Laboratório             | `/lab/`                   | `/en/lab/`                   |
| Estudos de caso         | `/projects/<slug>/`       | `/en/projects/<slug>/`       |

A página de Pesquisa inclui os registros acadêmicos e os filtros de título, ano e modalidade. As rotas antigas de produções redirecionam para Pesquisa pelo arquivo `public/_redirects` no Cloudflare e na prévia de produção local.

Para analisar o build com os mesmos headers/CSP de produção:

```sh
npm run build
PORT=4323 node scripts/serve.mjs
```

Abra http://127.0.0.1:4323. O resultado está em `dist/`. Astro preview não aplica `_headers`.

## Verificação

```sh
npx playwright install chromium
SITE_URL=https://portfolio.test npm run validate
```

A origem `.test` é reservada exclusivamente para validar metadados e sitemap; não representa um deployment. O gate inclui tipos Astro/Vue, lint, formatação, quatro testes de algoritmo, build, links e testes Playwright nas larguras 360, 390, 768, 1024, 1440 e 1920px. As verificações cobrem temas, idiomas, contatos autorizados, teclado, filtros, estudos, laboratório, 404, impressão, a11y e erros de execução/CSP.

O servidor dos testes usa a porta 4325 e não reutiliza o preview de desenvolvimento. O Playwright grava as capturas e os PDFs em `artifacts/screenshots/` e o relatório HTML em `playwright-report/`. O GitHub Actions reúne ambos no artefato `interface-validation`. Consulte o [guia de validação](docs/VALIDATION.md).

Lighthouse, com o servidor de produção local ativo:

```sh
LIGHTHOUSE_BASE_URL=http://127.0.0.1:4323 npm run audit:performance
```

Relatórios HTML/JSON: `artifacts/lighthouse/`. Compare execuções locais sob as mesmas condições.

## Estrutura

```text
src/
  components/{home,layout,sections,interactive,ui,lab,effects,demos}/
  content/{projects,publications,activities}/  # coleções e esquemas editoriais
  data/                   # perfil, links autorizados e catálogo revisado
  i18n/                   # traduções da interface e do laboratório
  lib/{demos,effects,terminal}/ # demonstrações, Canvas e comandos locais
  lib/algorithms/         # A* puro, independente da UI
  layouts/                # documento, SEO e JSON-LD factual
  pages/                  # homes, estudos, laboratório e 404 por idioma
  styles/                 # tokens, evolução responsiva e impressão
  assets/                 # recursos públicos otimizados pelo Astro
public/{images,documents,licenses}/
scripts/                  # CSP, links, fixture HTTP e Lighthouse
tests/                    # Playwright, axe e oráculo BFS
.github/workflows/        # CI com permissões mínimas
docs/                     # arquitetura, inventário, validação e publicação
```

## Projetos e contato

A seleção reúne Plataforma de Cursos Online, Jogo de Cores, Colônia de Formigas, Modelagem de Sistema Educacional, Reservas de Salas e Jogo 2D com Geração Procedural. Os seis destaques aparecem em uma coluna, com filtros por área e links para os demais estudos ao final. Cada destaque apresenta uma demonstração SVG com descrição acessível e controles locais. Com movimento reduzido, o visitante pode avançar uma etapa por vez. O Jogo de Cores também permite comparar os símbolos em tons de cinza.

Os estudos de Pipeline ANS e Dungeon 2D continuam no catálogo. As páginas individuais preservam fontes, artefatos técnicos e orientações de execução. A [revisão editorial](docs/CONTENT_INVENTORY.md) identifica os recortes e as adaptações das ilustrações.

GitHub, LinkedIn, Lattes e o repositório do portfólio foram fornecidos pelo proprietário e aparecem em Contato e na Central de links. O rodapé da Central oferece atalhos internos. Nas demais páginas, o rodapé mantém os links profissionais. As ações de e-mail e currículo dependem de autorização explícita.

## Atualizar o catálogo e as produções

- Para incluir ou recategorizar um repositório, confira a visibilidade pública, os materiais associados e a revisão que sustenta a classificação. Registre categoria e SHA completo em `src/data/repository-review.json`.
- Execute `npm run update:github` para atualizar `src/data/repositories.json` a partir da API pública. A rotina pagina os resultados e grava o snapshot apenas após sucesso. Falhas retornam código diferente de zero e preservam a última versão. Compare o diff, confirme os links fixados e versione os dois arquivos. O build usa o snapshot local e a rotina dispensa tokens.
- Para incluir uma produção, adicione um JSON em `src/content/publications` com metadados da fonte original, modalidade e tema. Inclua DOI apenas se confirmado. Vincule a produção pelo ID de um JSON de atividade em `src/content/activities`, com conteúdo em português e inglês. Atualize o inventário com a fonte e as pendências.

A aprovação editorial cobre somente nomes, categoria, metadados de linguagem e revisão de repositórios inspecionados. Para publicar um estudo de caso, siga os requisitos de evidência e tradução de `src/content/projects`.

## Cloudflare Workers com Static Assets

O [Wrangler](wrangler.jsonc) publica somente `./dist`, com as páginas 404 por idioma e os headers de segurança gerados por `npm run build`. Para validar sem publicar, execute `npm ci`, `npm run build` e `npx wrangler deploy --dry-run`. Use `npx wrangler dev --local` para conferir o roteamento.

A [configuração de deploy](docs/DEPLOYMENT.md) explica como conectar `DanielKulique/Portfolio` ao Workers Builds, selecionar `main` e definir `SITE_URL` para o domínio confirmado.

## Documentação

[Arquitetura](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Inventário](docs/CONTENT_INVENTORY.md) · [Roadmap](docs/ROADMAP.md) · [Engineering Lab](docs/ENGINEERING_LAB.md) · [Heurística de recrutamento](docs/RECRUITER_REVIEW.md) · [Validação](docs/VALIDATION.md)
