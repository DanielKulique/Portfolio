# Daniel Kulique · Portfólio

Portfólio profissional de Daniel Ricardo Kulique dos Passos, estudante de Ciência da Computação na UTFPR, campus Ponta Grossa, com foco em back-end, engenharia de software e IA aplicada.

Astro estático, TypeScript strict, Tailwind CSS, Lucide Icons e ilhas Vue somente nas experiências interativas. Interface e seis estudos em português e inglês, com fontes verificáveis, instruções de execução e limitações técnicas. A página inicial apresenta uma prévia interativa de A*. O Laboratório de Engenharia oferece o editor completo, processado localmente.

## Executar localmente

Requer Node **24.20.0 LTS**, fixado em `.nvmrc`, `.node-version` e `package.json`.

```sh
nvm use
npm ci
npm run dev
```

Abra a URL local informada pelo Astro, normalmente http://localhost:4321. As rotas abaixo formam pares de idioma.

| Conteúdo                | Português           | English                |
| ----------------------- | ------------------- | ---------------------- |
| Início                  | `/`                 | `/en/`                 |
| Projetos e repositórios | `/projetos/`        | `/en/projects/`        |
| Pesquisa e extensão     | `/pesquisa/`        | `/en/research/`        |
| Produções acadêmicas    | `/producoes/`       | `/en/publications/`    |
| Central de links        | `/links/`           | `/en/links/`           |
| Laboratório             | `/lab/`             | `/en/lab/`             |
| Estudos de caso         | `/projects/<slug>/` | `/en/projects/<slug>/` |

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

O servidor dos testes usa a porta 4325 e não reutiliza o preview de desenvolvimento. As capturas comparativas do redesign ficam em `docs/goal04/screenshots/`. O relatório HTML fica em `playwright-report/`. Consulte os resultados e limites. [VALIDATION.md](docs/VALIDATION.md).

Lighthouse, com o servidor de produção local ativo:

```sh
LIGHTHOUSE_BASE_URL=http://127.0.0.1:4323 npm run audit:performance
```

Relatórios HTML/JSON: `artifacts/lighthouse/`. Compare sob as mesmas condições da baseline; não trate resultados locais como métricas de campo.

## Estrutura

```text
src/
  components/{layout,sections,interactive,ui,lab}/
  content/{projects,publications,activities}/  # coleções e esquemas editoriais
  data/                   # perfil, links autorizados e catálogo revisado
  i18n/                   # traduções da interface e do laboratório
  lib/algorithms/         # A* puro, independente da UI
  layouts/                # documento, SEO e JSON-LD factual
  pages/                  # homes, estudos, laboratório e 404 por idioma
  styles/                 # tokens, evolução responsiva e impressão
  assets/                 # recursos públicos otimizados pelo Astro
public/{images,documents,licenses}/
scripts/                  # CSP, links, fixture HTTP e Lighthouse
tests/                    # Playwright, axe e oráculo BFS
.github/workflows/        # CI com permissões mínimas
docs/                     # arquitetura, inventário, baseline e resultados
```

## Projetos e contato

A seleção começa por Sistema Distribuído de Reservas, Pipeline ANS, Modelagem de Sistema Educacional e ACO/TSP; os dois estudos de jogos aparecem depois. Capturas da aplicação ACO, protótipos UML, trechos de código e resultados reais de testes são identificados por origem. Veja o [inventário](docs/CONTENT_INVENTORY.md).

GitHub, LinkedIn, Lattes e o repositório do portfólio foram fornecidos pelo proprietário e aparecem na apresentação, no rodapé e na central de links. O PDF da raiz é uma impressão local do site. As ações de e-mail e currículo dependem de autorização explícita.

## Atualizar o catálogo e as produções

- Para incluir ou recategorizar um repositório, confira a visibilidade pública, os materiais associados e a revisão que sustenta a classificação. Registre categoria e SHA completo em `src/data/repository-review.json`.
- Execute `npm run update:github` para atualizar `src/data/repositories.json` a partir da API pública. A rotina pagina os resultados e grava o snapshot apenas após sucesso. Falhas retornam código diferente de zero e preservam a última versão. Compare o diff, confirme os links fixados e versione os dois arquivos. O build usa o snapshot local e a rotina dispensa tokens.
- Para incluir uma produção, adicione um JSON em `src/content/publications` com metadados da fonte original, modalidade e tema. Inclua DOI apenas se confirmado. Vincule a produção pelo ID de um JSON de atividade em `src/content/activities`, com conteúdo em português e inglês. Atualize o inventário com a fonte e as pendências.

A aprovação editorial cobre somente nomes, categoria, metadados de linguagem e revisão de repositórios inspecionados. Para publicar um estudo de caso, siga os requisitos de evidência e tradução de `src/content/projects`.

## Cloudflare Pages

Preservada a configuração estática: repositório **DanielKulique/Portfolio**, branch **main**, preset **Astro**, comando **npm run build**, saída **dist**, raiz do repositório e Node **24.20.0**. Não há adapter SSR, Functions, banco, secrets ou serviço pago obrigatório.

Após confirmar a origem pública, configure `SITE_URL` com a origem HTTPS e reconstrua. A configuração ativa QR codes locais em SVG para início, pesquisa e central de links em ambos os idiomas. A central oferece cópia, compartilhamento e download em SVG ou PNG. `CF_PAGES_URL` serve de fallback de metadados. [Procedimento de publicação e conferência dos QR codes](docs/DEPLOYMENT.md).

## Documentação

[Arquitetura](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Inventário](docs/CONTENT_INVENTORY.md) · [Roadmap](docs/ROADMAP.md) · [Engineering Lab](docs/ENGINEERING_LAB.md) · [Heurística de recrutamento](docs/RECRUITER_REVIEW.md) · [Validação](docs/VALIDATION.md) · [Baseline GOAL 02](docs/goal02/BASELINE.md)
