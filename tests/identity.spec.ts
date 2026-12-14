import { expect, test } from '@playwright/test';
import { createQrSvg } from '../src/lib/qr';
import { publicShareOrigin } from '../src/data/share';

const pages = [
  ['/projetos/', '/en/projects/'],
  ['/pesquisa/', '/en/research/'],
  ['/producoes/', '/en/publications/'],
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
  await page.goto('/producoes/');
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
  await page
    .getByRole('link', { name: 'Ver registro da produção (SEI 2025)' })
    .click();
  await expect(page).toHaveURL('/producoes/#sei-2025');
  await page.getByRole('link', { name: /Read in English/ }).click();
  await expect(page).toHaveURL('/en/publications/#sei-2025');
  await expect(page.locator('#sei-2025')).toContainText('Extended abstract');
});

test('public links and records are available without JavaScript', async ({
  browser,
  page,
  baseURL,
  viewport,
}) => {
  if (viewport && viewport.width <= 800) {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('/links/');
    await expect(page.locator('#navigation')).toBeHidden();
    await expect(
      page.getByRole('button', { name: 'Abrir navegação' }),
    ).toBeVisible();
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
      await expect(hub.getByRole('link', { name: label })).toHaveAttribute(
        'href',
        href,
      );
      await expect(
        page.locator('footer').getByRole('link', { name: label }),
      ).toHaveAttribute('href', href);
    }
    await page
      .locator('#navigation')
      .getByRole('link', { name: 'Produções' })
      .click();
    await expect(page.locator('.publication-card:visible')).toHaveCount(2);
    await expect(page.getByRole('searchbox')).toBeHidden();
  } finally {
    await context.close();
  }
});

test('QR generation requires a canonical site and provides a four-module margin', async ({
  page,
}) => {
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
  if (!publicShareOrigin(process.env.SITE_URL)) {
    await page.goto('/links/');
    await expect(page.locator('.share-target')).toHaveCount(0);
    expect((await page.request.get('/qr/portfolio-pt-br.svg')).status()).toBe(
      404,
    );
  }
});
