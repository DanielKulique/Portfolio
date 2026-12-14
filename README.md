# Daniel Kulique · Portfólio

Portfólio profissional de Daniel Ricardo Kulique dos Passos, estudante de Ciência da Computação na UTFPR, campus Ponta Grossa, com foco em back-end, engenharia de software e IA aplicada.

Astro estático, TypeScript strict, Tailwind CSS, Lucide Icons e ilhas Vue somente nas experiências interativas. Interface e oito estudos em português e inglês, com fontes verificáveis, instruções de execução e limitações técnicas. O Laboratório de Engenharia oferece uma demonstração A* completa, processada localmente.

## Interface Matrix

O tema escuro abre a primeira visita. O cabeçalho preserva a escolha de tema e oferece o terminal local nos dois idiomas. Use `help` para consultar os comandos, Tab para completar, ↑ e ↓ para navegar no histórico e Esc para sair. A chuva decorativa pode ser pausada no botão do retrato ou com `matrix`. A preferência de movimento reduzido do sistema tem prioridade.

A fotografia de origem e a prévia conceitual ficam fora do Git. O Astro gera as variantes responsivas a partir de `src/assets/images/daniel-foto3.webp`. A página funciona sem buscar imagens, modelos ou fontes externas.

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

O servidor dos testes usa a porta 4325 e não reutiliza o preview de desenvolvimento. O Playwright grava as capturas e os PDFs em `artifacts/screenshots/` e o relatório HTML em `playwright-report/`. O GitHub Actions reúne ambos no artefato `interface-validation`. Consulte o [guia de validação](docs/VALIDATION.md).

Lighthouse, com o servidor de produção local ativo:

```sh
LIGHTHOUSE_BASE_URL=http://127.0.0.1:4323 npm run audit:performance
```

Relatórios HTML/JSON: `artifacts/lighthouse/`. Compare execuções locais sob as mesmas condições.

## Estrutura

```text
src/
  components/{layout,sections,interactive,ui,lab,effects,demos}/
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

A seleção reúne Plataforma de Cursos Online, Jogo de Cores, Colônia de Formigas, Modelagem de Sistema Educacional, Reservas de Salas e Jogo 2D com Geração Procedural. Cada projeto apresenta uma demonstração SVG com descrição acessível e controles locais. Com movimento reduzido, o visitante pode avançar uma etapa por vez. O Jogo de Cores também permite comparar os símbolos em tons de cinza.

Os estudos de Pipeline ANS e Dungeon 2D continuam no catálogo. As páginas individuais preservam fontes, artefatos técnicos e orientações de execução. A [revisão editorial](docs/CONTENT_INVENTORY.md) identifica os recortes e as adaptações das ilustrações.

GitHub, LinkedIn, Lattes e o repositório do portfólio foram fornecidos pelo proprietário e aparecem na apresentação, no rodapé e na central de links. As ações de e-mail e currículo dependem de autorização explícita.

## Atualizar o catálogo e as produções

- Para incluir ou recategorizar um repositório, confira a visibilidade pública, os materiais associados e a revisão que sustenta a classificação. Registre categoria e SHA completo em `src/data/repository-review.json`.
- Execute `npm run update:github` para atualizar `src/data/repositories.json` a partir da API pública. A rotina pagina os resultados e grava o snapshot apenas após sucesso. Falhas retornam código diferente de zero e preservam a última versão. Compare o diff, confirme os links fixados e versione os dois arquivos. O build usa o snapshot local e a rotina dispensa tokens.
- Para incluir uma produção, adicione um JSON em `src/content/publications` com metadados da fonte original, modalidade e tema. Inclua DOI apenas se confirmado. Vincule a produção pelo ID de um JSON de atividade em `src/content/activities`, com conteúdo em português e inglês. Atualize o inventário com a fonte e as pendências.

A aprovação editorial cobre somente nomes, categoria, metadados de linguagem e revisão de repositórios inspecionados. Para publicar um estudo de caso, siga os requisitos de evidência e tradução de `src/content/projects`.

## Cloudflare Pages

Preservada a configuração estática: repositório **DanielKulique/Portfolio**, branch **main**, preset **Astro**, comando **npm run build**, saída **dist**, raiz do repositório e Node **24.20.0**. Não há adapter SSR, Functions, banco, secrets ou serviço pago obrigatório.

Após confirmar a origem pública, configure `SITE_URL` com a origem HTTPS e reconstrua. A configuração ativa QR codes locais em SVG para início, pesquisa e central de links em ambos os idiomas. A central oferece cópia, compartilhamento e download em SVG ou PNG. `CF_PAGES_URL` serve de fallback de metadados. [Procedimento de publicação e conferência dos QR codes](docs/DEPLOYMENT.md).

## Documentação

[Arquitetura](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Inventário](docs/CONTENT_INVENTORY.md) · [Roadmap](docs/ROADMAP.md) · [Engineering Lab](docs/ENGINEERING_LAB.md) · [Heurística de recrutamento](docs/RECRUITER_REVIEW.md) · [Validação](docs/VALIDATION.md)
