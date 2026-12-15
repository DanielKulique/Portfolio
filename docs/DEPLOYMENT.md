# Cloudflare Workers com Static Assets

O Astro gera HTML estático em `dist/`. O [wrangler.jsonc](../wrangler.jsonc) aponta para essa pasta e habilita as páginas 404 por idioma. O Worker serve os arquivos diretamente, sem script de aplicação, SSR, adaptador ou banco de dados. A versão do Wrangler está fixada nas dependências de desenvolvimento e no lockfile.

## Validar sem publicar

Com Node 24.20.0, execute os seguintes comandos na raiz do repositório.

```sh
npm ci
npm run build
npx wrangler deploy --dry-run
```

Para conferir também os metadados com uma origem reservada a testes e abrir uma prévia local, use a sequência abaixo.

```sh
SITE_URL=https://portfolio.test npm run build
npm run test:links
npx wrangler deploy --dry-run
npx wrangler dev --local
```

O `--dry-run` verifica o empacotamento sem publicar. Confira o comportamento no endereço local informado pelo Wrangler.

- `/` e `/en/` retornam 200. As rotas `/projetos` e `/en/projects/index.html` redirecionam para `/projetos/` e `/en/projects/`.
- `/inexistente/` e `/en/inexistente/` retornam 404 em português e inglês, respectivamente. O Workers usa o [404.html mais próximo](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).
- O HTML recebe a CSP, e os recursos com hash em `/_astro/` recebem cache imutável. O Workers interpreta [`_headers`](https://developers.cloudflare.com/workers/static-assets/headers/) como configuração.
- Com uma origem configurada, `/robots.txt` aponta para `/sitemap-index.xml`. O sitemap exclui os dois erros 404.

Use sempre `npm run build`. O script `scripts/security.mjs` posiciona `en/404.html`, calcula os hashes da CSP a partir do HTML final e gera `_headers` e `robots.txt`. Alterar o HTML depois dessa etapa pode invalidar a CSP. A [regra de barra final](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) acompanha `trailingSlash: 'always'` do Astro.

## Conectar o GitHub quando quiser publicar

Em **Workers & Pages → Create application → GitHub**, autorize o repositório abaixo. Para um Worker existente, use **Settings → Build → Connect**. Consulte a [integração Git](https://developers.cloudflare.com/workers/ci-cd/builds/) e os [campos de configuração](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).

| Campo                         | Valor                                                                |
| ----------------------------- | -------------------------------------------------------------------- |
| Repository                    | `DanielKulique/Portfolio`                                            |
| Worker name                   | `portfolio`                                                          |
| Production branch             | `main`                                                               |
| Root directory                | `/` (raiz do repositório)                                            |
| Build command                 | `npm run build`                                                      |
| Deploy command                | `npx wrangler deploy`                                                |
| Preview builds                | Desativado para publicar somente a produção                          |
| Build API token               | Geração automática pelo painel                                       |
| Build variable `NODE_VERSION` | `24.20.0`                                                            |
| Build variable `SITE_URL`     | Opcional. Substitui a origem de produção. Use HTTPS sem barra final. |

Mantenha a [instalação automática de dependências](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/) ativa, incluindo as de desenvolvimento. O diretório de assets é `./dist` e a data de compatibilidade é `2026-12-14`. Ambos já estão no Wrangler. O fluxo de Workers dispensa o preset e o campo de saída do Pages.

**Save and Deploy inicia a publicação real.** Depois da conexão, cada push em `main` dispara o Workers Builds. O [GitHub Actions](../.github/workflows/validate.yml) executa a validação e uma simulação independente. Ele não publica nem bloqueia o build da Cloudflare. Nenhum token precisa entrar no repositório.

## Origem pública e domínio próprio

1. Se usar primeiro o endereço `workers.dev`, confirme no painel qual URL foi atribuída. Defina `SITE_URL` em **Settings → Build → Build variables and secrets** com a origem HTTPS. Reconstrua para gerar URLs canônicas, hreflang, Open Graph, sitemap e QR codes. A origem `https://portfolio.test` é exclusiva dos testes.
2. Quando tiver uma zona ativa na Cloudflare, selecione **Settings → Domains & Routes → Add → Custom Domain** e informe o nome do host, sem protocolo. A confirmação dessa ação cria registros DNS e emite o certificado. O repositório deixa a escolha e a ativação do [domínio personalizado](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) a cargo do proprietário.
3. Após confirmar o HTTPS, atualize `SITE_URL` com a nova origem e execute um novo build de produção. Confira os endereços do sitemap, os links alternativos e os QR codes em `/links/` e `/en/links/`. Use sempre a origem estável, inclusive se ativar prévias no futuro.

Em Workers Builds, a branch `main` usa `https://danielkulique.me` por padrão. A decisão depende das [variáveis do Cloudflare](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#default-variables) `WORKERS_CI=1` e `WORKERS_CI_BRANCH=main`. A variável `SITE_URL` tem prioridade. Builds locais e de outras branches sem origem configurada omitem metadados absolutos, sitemap e QR codes. O fallback legado `CF_PAGES_URL` fornece apenas a origem para os metadados e o sitemap.

## Plano gratuito e reversão

O projeto usa [requisições gratuitas de assets estáticos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). No plano Free, o [limite por versão](https://developers.cloudflare.com/workers/platform/limits/) é de 20.000 arquivos e 25 MiB por arquivo. O [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) inclui 3.000 minutos mensais por conta e limita cada build a 20 minutos.

Para desfazer uma alteração publicada, reverta o commit em `main` com `git revert` e envie a reversão para o GitHub. Confira o novo build e os caminhos acima.
