import { expect, test } from '@playwright/test';
import { createQrSvg } from '../src/lib/qr';
import { publicShareOrigin } from '../src/data/share';
import { publicSiteOrigin } from '../src/data/site.mjs';

const pages = [
  ['/projetos/', '/en/projects/'],
  ['/pesquisa/', '/en/research/'],
  ['/links/', '/en/links/'],
] as const;

test('identity routes are paired and project discovery preserves the selected studies', async ({
  page,
}) => {
  for (const [pt, en] of pages) {
    await page.goto(pt);
    await expect(
      page.locator('#navigation [aria-current="page"]'),
    ).toHaveAttribute('href', pt);
    await page.getByRole('link', { name: /Read in English/ }).click();
    await expect(page).toHaveURL(en);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(
      page.locator('#navigation [aria-current="page"]'),
    ).toHaveAttribute('href', en);
  }

  await page.goto('/');
  await expect(page.locator('.project-card')).toHaveCount(6);
  await expect(page.locator('.repository-list')).toHaveCount(0);
  await page.getByRole('link', { name: 'Ver estudos e catálogo' }).click();
  await expect(page.locator('.project-card')).toHaveCount(6);
  await expect(page.locator('.repository-list')).toHaveCount(6);
  for (const slug of ['pipeline-ans', 'masmorra-2d']) {
    await expect(
      page.locator(`.other-studies a[href="/projects/${slug}/"]`),
    ).toBeVisible();
    await expect(
      page.locator(`.project-card a[href="/projects/${slug}/"]`),
    ).toHaveCount(0);
  }
  const repositories = await page
    .locator('.repository-list a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(repositories.length).toBeGreaterThan(6);
  for (const href of repositories) {
    expect(href).toMatch(
      /^https:\/\/github\.com\/DanielKulique\/[\w.-]+\/tree\/[a-f0-9]{40}$/,
    );
    expect(href).not.toMatch(/plataforma[_-]/i);
  }
});

test('publications combine year, type and accent-insensitive title search', async ({
  page,
}) => {
  await page.goto('/pesquisa/');
  await expect(page.locator('header [data-section=publications]')).toHaveCount(
    0,
  );
  await page.locator('a[href="#publications"]').click();
  await expect(page.locator('#publications-heading')).toBeInViewport();
  const entries = page.locator('.publication-card:visible');
  const search = page.getByRole('searchbox', { name: 'Buscar por título' });
  const year = page.getByRole('combobox', { name: 'Ano' });
  const type = page.getByRole('combobox', { name: 'Modalidade' });
  await expect(entries).toHaveCount(2);
  await year.selectOption('2026');
  await expect(entries).toContainText(['Análise de Similaridade']);
  await type.selectOption('expanded-abstract');
  await expect(entries).toHaveCount(0);
  await expect(page.locator('[data-publication-empty]')).toBeVisible();
  await year.selectOption('');
  await search.fill('plagio');
  await expect(entries).toContainText(['Plágio: Não Copie Essa Ideia 3.0']);
  await expect(page.locator('[role="status"]')).toContainText('1');
  await expect(
    entries.getByRole('link', { name: /Ver nos anais/ }),
  ).toHaveAttribute('href', /1266570/);
  await entries
    .getByRole('link', { name: 'Extensão em integridade acadêmica' })
    .click();
  await expect(page).toHaveURL('/pesquisa/#integridade-academica');
  await search.fill('inexistente');
  await expect(entries).toHaveCount(0);
  await page.getByRole('link', { name: 'Ver publicação (SEI 2025)' }).click();
  await expect(page).toHaveURL('/pesquisa/#sei-2025');
  await expect(page.locator('#sei-2025')).toBeInViewport();
  await expect(search).toHaveValue('');
  await page.getByRole('link', { name: /Read in English/ }).click();
  await expect(page).toHaveURL('/en/research/#sei-2025');
  await expect(page.locator('#sei-2025')).toContainText('Extended abstract');
  for (const [legacy, current] of [
    ['/producoes/', '/pesquisa/'],
    ['/en/publications/', '/en/research/'],
  ] as const) {
    const response = await page.request.get(legacy, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe(current);
    await page.goto(legacy + '#sei-2025');
    await expect(page).toHaveURL(current + '#sei-2025');
    await expect(page.locator('#sei-2025')).toBeInViewport();
  }
});

test('public links and records are available without JavaScript', async ({
  browser,
  page,
  baseURL,
  viewport,
}) => {
  if (viewport && viewport.width <= 740) {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('/links/');
    await expect(page.locator('#navigation')).toBeHidden();
    const menu = page.locator('.directory summary');
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAccessibleName('Abrir navegação');
    await menu.press('Enter');
    await expect(page.locator('.directory a[href="/pesquisa/"]')).toBeVisible();
  }

  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    viewport,
  });
  try {
    const page = await context.newPage();
    await page.goto('/links/');
    const hub = page.locator('main .professional-links');
    for (const [label, href] of [
      ['GitHub', 'https://github.com/DanielKulique'],
      [
        'LinkedIn',
        'https://www.linkedin.com/in/daniel-kulique-dos-passos-36a80425a/',
      ],
      ['Lattes', 'https://busca-cv-lattes.cnpq.br/curriculo/4536757554113912'],
      ['Código do portfólio', 'https://github.com/DanielKulique/Portfolio'],
    ]) {
      const link = hub.getByRole('link', { name: label });
      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAccessibleName(new RegExp(`^${label} .+`));
    }
    await expect(page.locator('footer a[href^="https:"]')).toHaveCount(0);
    if (await page.locator('#navigation').isHidden()) {
      await page.locator('.directory summary').click();
    }
    await page
      .locator('.dk-status')
      .getByRole('link', { name: 'Pesquisa' })
      .click();
    await expect(page.locator('.publication-card:visible')).toHaveCount(2);
    await expect(page.getByRole('searchbox')).toBeHidden();
    await expect(page.locator('footer .professional-links a')).toHaveCount(4);
  } finally {
    await context.close();
  }
});

test('QR generation requires a canonical site and provides a four-module margin', async ({
  page,
}) => {
  const production = { WORKERS_CI: '1', WORKERS_CI_BRANCH: 'main' };
  expect(publicSiteOrigin(production)).toBe('https://danielkulique.me');
  expect(
    publicSiteOrigin({ ...production, SITE_URL: 'https://portfolio.test' }),
  ).toBe('https://portfolio.test');
  expect(
    publicSiteOrigin({ ...production, WORKERS_CI_BRANCH: 'preview' }),
  ).toBeUndefined();
  expect(publicSiteOrigin({ WORKERS_CI_BRANCH: 'main' })).toBeUndefined();
  for (const invalid of [
    undefined,
    'https://portfolio.test',
    'https://work.sample.pages.dev',
    'http://localhost:4325',
    'https://127.0.0.1',
    'https://github.com/DanielKulique/Portfolio',
  ]) {
    expect(publicShareOrigin(invalid)).toBeUndefined();
  }
  const source = 'https://github.com/DanielKulique/Portfolio';
  const svg = createQrSvg(source);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain('M32,32');
  expect(createQrSvg(source + '/')).not.toEqual(svg);
  const origin = publicShareOrigin(publicSiteOrigin(process.env));
  if (!origin) {
    await page.goto('/links/');
    await expect(page.locator('.share-target')).toHaveCount(0);
    expect((await page.request.get('/qr/portfolio-pt-br.svg')).status()).toBe(
      404,
    );
  } else {
    for (const [path, targets] of [
      ['/links/', ['/', '/pesquisa/', '/links/']],
      ['/en/links/', ['/en/', '/en/research/', '/en/links/']],
    ] as const) {
      await page.goto(path);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        origin + path,
      );
      const qr = page.locator('.share-target');
      await expect(qr).toHaveCount(3);
      for (const [index, target] of targets.entries()) {
        await expect(qr.nth(index).locator('input')).toHaveValue(
          origin + target,
        );
        const src = await qr.nth(index).locator('img').getAttribute('src');
        expect((await page.request.get(src!)).status()).toBe(200);
      }
    }
  }
});
