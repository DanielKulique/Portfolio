# Validação do portfólio

Use a versão do Node indicada em `.nvmrc` e instale as dependências com `npm ci`. Em um ambiente novo, instale o Chromium com `npx playwright install chromium`.

```sh
SITE_URL=https://portfolio.test npm run validate
```

O domínio reservado exercita metadados, sitemap e QR codes localmente. A validação usa o build estático com os cabeçalhos de segurança em `dist/_headers`. O servidor de testes usa a porta 4325 e pode rodar em paralelo com o Astro na porta 4321.

## Cobertura

- Astro, Vue, ESLint e Prettier verificam tipos, código e formatação.
- Os testes do algoritmo A* comparam os caminhos com BFS em 128 configurações de obstáculos e verificam entradas inválidas, empates e destinos inacessíveis.
- O verificador de links confere rotas, âncoras, recursos internos, idiomas, sitemap e exclusão de rascunhos.
- O Playwright usa Chromium nas larguras de 360, 390, 768, 1024, 1440 e 1920 px. Os cenários cobrem os dois idiomas e temas, navegação por teclado, terminal, movimento reduzido, demonstrações, filtros, laboratório, impressão, JavaScript desativado e verificações com axe.
- Nos seis projetos em destaque, os testes conferem a extensão dos resumos e a correspondência dos rótulos entre a página inicial e os estudos.

## Saídas locais

| Caminho                  | Conteúdo                                                       |
| ------------------------ | -------------------------------------------------------------- |
| `dist/`                  | Site estático e cabeçalhos                                     |
| `artifacts/screenshots/` | Capturas por largura, idioma e tema, além de PDFs de impressão |
| `playwright-report/`     | Relatório HTML do Playwright                                   |
| `test-results/`          | Resultados e rastros de falhas                                 |
| `artifacts/lighthouse/`  | Relatórios opcionais de `npm run audit:performance`            |

O GitHub Actions conserva as capturas e o relatório HTML por 14 dias no artefato `interface-validation`. Os arquivos gerados ficam fora do Git.

Para limpar os caches locais, pare o servidor Astro e remova `.astro/`, `node_modules/.astro/` e `node_modules/.vite/`. O próximo comando de desenvolvimento ou build recria os arquivos necessários.

## Limites

As verificações automáticas em Chromium precisam ser complementadas por revisão com leitores de tela, outros navegadores e dispositivos reais. Os resultados de Lighthouse são simulações locais. As suítes dos repositórios apresentados nos estudos são independentes dos testes do portfólio.
