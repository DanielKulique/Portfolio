/** Recruiting journeys, actual production CSP, translations and all six width/theme accessibility combinations. */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const selected = [
  'plataforma-cursos',
  'jogo-cores',
  'otimizacao-colonia-formigas',
  'modelagem-sistema-educacional',
  'sistemas-distribuidos',
  'space-arena',
];
const slugs = [...selected, 'pipeline-ans', 'masmorra-2d'];
const internalText =
  /aguarda (?:verificação|confirmação)|aguardam confirmação|contexto informado para este portfólio|nenhum resultado científico é apresentado nesta versão|conteúdo em construção|materiais serão adicionados|awaiting (?:verification|confirmation)/;
async function ready(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(
    () => !document.querySelector('astro-island[client="load"][ssr]'),
  );
}
async function lab(page: Page) {
  await page.goto('/lab/');
  await ready(page);
}
test('professional identity and earlier project discovery', async ({
  page,
}) => {
  await page.goto('/');
  await ready(page);
  await expect(page.locator('h1')).toHaveText('Daniel Kulique');
  await expect(page.locator('h1 .blink')).toBeVisible();
  await expect(page.locator('.intro p')).toContainText(
    'Ciência da Computação na UTFPR',
  );
  await expect(page.locator('#profile')).toContainText(
    'engenharia de software',
  );
  await expect(page.locator('#profile')).toContainText('estágio');
  await expect(page.locator('#profile img')).toHaveCount(0);
  await expect(page.locator('.other-studies a:visible')).toHaveCount(2);
  expect(
    await page
      .locator('.other-studies a')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
  ).toEqual(slugs.slice(selected.length).map((slug) => `/projects/${slug}/`));
  await expect(page.locator('.project-card')).toHaveCount(6);
  const links = page.locator('.project-card .study-link');
  expect(
    await links.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
  ).toEqual(selected.map((slug) => `/projects/${slug}/`));
  await expect(page.locator('#projects-title')).toHaveText(
    'Principais projetos',
  );
  await expect(page.locator('.project-card:visible')).toHaveCount(6);
  await expect(page.locator('.project-pager')).toHaveCount(0);
  const rows = await page
    .locator('.project-card')
    .evaluateAll((cards) =>
      cards.map((card) => card.getBoundingClientRect().toJSON()),
    );
  for (const [index, row] of rows.entries()) {
    expect(row.left).toBe(rows[0].left);
    expect(row.width).toBe(rows[0].width);
    if (index) expect(row.top).toBeGreaterThanOrEqual(rows[index - 1].bottom);
  }
  await expect(
    page.locator(
      '.project-grid :is(pre,img,.project-contribution,.project-subtitle)',
    ),
  ).toHaveCount(0);
  await expect(page.locator('.card-bottom .project-repo')).toHaveCount(6);
});
test('every published category filters correctly and code links are public', async ({
  page,
}) => {
  await page.goto('/');
  const select = page.locator('.project-filter-select');
  const active = page.locator('.project-card:visible');
  for (const [category, indices] of [
    ['backend', [0, 4]],
    ['ai', [2]],
    ['research', [5]],
    ['systems', [2, 3, 4, 5]],
    ['games', [1, 5]],
    ['automation', [0]],
    ['data', [1]],
    ['all', [0, 1, 2, 3, 4, 5]],
  ] as const) {
    const button = page.locator(`[data-filter="${category}"]`);
    if (await select.isVisible()) await select.selectOption(category);
    else await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(select).toHaveValue(category);
    await expect(page.locator('.filter-count')).toHaveText(
      `${indices.length} ${indices.length === 1 ? 'projeto' : 'projetos'}`,
    );
    await expect(active).toHaveCount(indices.length);
    const hrefs = await active
      .locator('.study-link')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(hrefs).toEqual(
      indices.map((index) => `/projects/${selected[index]}/`),
    );
  }
  for (const link of await page.locator('.card-bottom a[href^="https:"]').all())
    expect(await link.getAttribute('href')).toMatch(
      /^https:\/\/github.com\/DanielKulique\//,
    );
});
test('theme persists, storage denial is handled and primary remains active', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.directory summary').click();
  await page.getByRole('button', { name: 'Alternar tema' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const style = await page.locator('.intro .primary').evaluate((el) => ({
    opacity: getComputedStyle(el).opacity,
    background: getComputedStyle(el).backgroundColor,
  }));
  expect(style.opacity).toBe('1');
  expect(style.background).not.toBe('rgba(0, 0, 0, 0)');
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Blocked');
      },
    }),
  );
  await page.reload();
  await page.locator('.directory summary').click();
  await page.getByRole('button', { name: 'Alternar tema' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
test('language pairs studies, laboratory and section fragments', async ({
  page,
}) => {
  for (const route of ['/projects/pipeline-ans/', '/lab/']) {
    await page.goto(route);
    await page.getByRole('link', { name: /Read in English/ }).click();
    await expect(page).toHaveURL(`/en${route}`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).not.toBeEmpty();
  }
  await page.goto('/#about');
  await page.getByRole('link', { name: /Read in English/ }).click();
  await expect(page).toHaveURL('/en/#about');
});
test('skip link, keyboard menu and authorized contact configuration', async ({
  page,
}) => {
  await page.goto('/');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  expect(await skip.evaluate((el) => getComputedStyle(el).clipPath)).not.toBe(
    'none',
  );
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  expect(await skip.evaluate((el) => getComputedStyle(el).clipPath)).toBe(
    'none',
  );
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  const menu = page.locator('.directory');
  const toggle = menu.locator('summary');
  await toggle.press('Enter');
  await expect(menu).toHaveJSProperty('open', true);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveJSProperty('open', false);
  await expect(toggle).toBeFocused();
  await page
    .locator('.dk-header nav')
    .getByRole('link', { name: 'Contato', exact: true })
    .click();
  await expect(page).toHaveURL(/#contact/);
  await expect(
    page
      .locator('.stage:not(.snapshot) [data-panel=contact] a')
      .filter({ hasText: 'LinkedIn' }),
  ).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/daniel-kulique-dos-passos-36a80425a/',
  );
  await expect(
    page.locator('#contact a').filter({ hasText: 'LinkedIn' }),
  ).toHaveCount(1);
  await expect(page.locator('a[href^="mailto:"],a[download]')).toHaveCount(0);
});
test('original layer diagram remains keyboard-accessible below projects', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.architecture-details summary').click();
  const node = page.getByRole('button', { name: /Persistência MySQL/ });
  await expect(node).toBeEnabled();
  await node.focus();
  await page.keyboard.press('Enter');
  await expect(node).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#layer-detail')).toContainText('Transações JDBC');
});
test('case studies expose engineering evidence and run instructions', async ({
  page,
}) => {
  for (const prefix of ['/', '/en/']) {
    await page.goto(prefix);
    const labels = await page
      .locator('.project-body .project-context:has(+ h3)')
      .allTextContents();
    expect(labels).toHaveLength(selected.length);
    const summaries = await page.locator('.project-body > p').allTextContents();
    expect(summaries).toHaveLength(selected.length);
    for (const summary of summaries) {
      const words = summary.trim().split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(35);
      expect(words).toBeLessThanOrEqual(50);
    }
    for (const slug of slugs) {
      const response = await page.goto(`${prefix}projects/${slug}/`);
      expect(response?.status()).toBe(200);
      if (selected.includes(slug)) {
        const label = page.locator('.case-study > .project-context:has(+ h1)');
        await expect(label).toBeVisible();
        await expect(label).toHaveText(labels[selected.indexOf(slug)]);
      }
      await expect(page.locator('#evidence')).toBeVisible();
      await expect(page.locator('#execution pre')).not.toBeEmpty();
      await expect(page.locator('#limitations')).not.toBeEmpty();
      expect(await page.locator('main').innerText()).not.toMatch(internalText);
    }
  }
});
test('local A* supports steps, animation, reset and keyboard grid editing', async ({
  page,
}) => {
  await lab(page);
  await page
    .getByRole('button', { name: 'Limpar obstáculos', exact: true })
    .click();
  const first = page.getByRole('gridcell').first();
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('gridcell').nth(1)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByRole('gridcell').nth(1)).toHaveAccessibleName(
    /Obstáculo/,
  );
  await page
    .getByRole('button', { name: 'Próximo passo', exact: true })
    .click();
  await expect(page.locator('.lab-metrics dd').first()).toHaveText('1');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  await expect(page.locator('.lab-status')).toHaveText('Exploração pausada.');
  await page
    .getByRole('button', { name: 'Reiniciar busca', exact: true })
    .click();
  await expect(page.locator('.lab-status')).toHaveText('Pronto para explorar.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await ready(page);
  await page
    .getByRole('button', { name: 'Limpar obstáculos', exact: true })
    .click();
  await page.getByRole('button', { name: 'Executar A*', exact: true }).click();
  await expect(page.locator('.lab-status')).toHaveText('Caminho encontrado.');
  await expect(page.locator('.lab-metrics dd').nth(1)).toHaveText('16');
  await expect(page.locator('.path-cell.path')).not.toHaveCount(0);
});
test('A* validates endpoint edits and reports an unreachable goal', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await lab(page);
  await page
    .getByRole('button', { name: 'Limpar obstáculos', exact: true })
    .click();
  for (let row = 0; row < 10; row++)
    await page
      .getByRole('gridcell')
      .nth(row * 12 + 5)
      .click();
  await page.getByRole('button', { name: 'Executar A*', exact: true }).click();
  await expect(page.locator('.lab-status')).toHaveText(
    'Não existe caminho entre os pontos.',
  );
  await expect(page.locator('.lab-metrics dd').nth(1)).toHaveText(
    'Sem caminho',
  );
  await page.getByRole('radio', { name: 'Origem', exact: true }).check();
  await page.getByRole('gridcell').nth(5).click();
  await expect(page.getByRole('gridcell').nth(5)).toHaveAccessibleName(
    /Origem/,
  );
  await page.getByRole('radio', { name: 'Destino', exact: true }).check();
  await page.getByRole('gridcell').nth(5).click();
  await expect(page.locator('.path-cell.start')).toHaveCount(1);
  await expect(page.locator('.path-cell.goal')).toHaveCount(1);
});
test('all public routes have no runtime errors, private drafts or editorial placeholders', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('404'))
      errors.push(m.text());
  });
  for (const prefix of ['/', '/en/'])
    for (const route of [
      prefix,
      `${prefix}lab/`,
      ...slugs.map((slug) => `${prefix}projects/${slug}/`),
    ]) {
      await page.goto(route);
      await ready(page);
      expect(await page.locator('main').innerText()).not.toMatch(internalText);
    }
  for (const route of [
    '/missing/',
    '/en/missing/',
    '/projects/extensao-plagio/',
    '/projects/mips-imagens/',
    '/en/projects/similaridade-textual/',
  ]) {
    const res = await page.goto(route);
    expect(res?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      route.startsWith('/en/') ? 'en' : 'pt-BR',
    );
  }
  expect(errors).toEqual([]);
});
test('WCAG AA and horizontal overflow after fonts load in both themes', async ({
  page,
}) => {
  for (const theme of ['dark', 'light']) {
    await page.addInitScript(
      (value) => localStorage.setItem('theme', value),
      theme,
    );
    for (const prefix of ['/', '/en/'])
      for (const route of [
        prefix,
        `${prefix}lab/`,
        ...(prefix === '/en/'
          ? ['/en/projects/', '/en/research/', '/en/links/']
          : ['/projetos/', '/pesquisa/', '/links/']),
        ...slugs.map((slug) => `${prefix}projects/${slug}/`),
      ]) {
        await page.goto(route);
        await ready(page);
        for (const region of ['header', '.site-footer']) {
          const logo = page.locator(`${region} a.logo`);
          await expect(logo).toHaveAttribute('href', prefix);
          await expect(logo.locator('.atom .electron')).toHaveCount(3);
        }
        if (route.endsWith('lab/')) {
          await page.emulateMedia({ reducedMotion: 'reduce' });
          await page
            .getByRole('button', {
              name: prefix === '/en/' ? 'Run A*' : 'Executar A*',
              exact: true,
            })
            .click();
        }
        const scan = await new AxeBuilder({ page })
          .withTags([
            'wcag2a',
            'wcag2aa',
            'wcag21a',
            'wcag21aa',
            'wcag22a',
            'wcag22aa',
          ])
          .analyze();
        expect(scan.violations, `${theme} ${route}`).toEqual([]);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          route,
        ).toBeLessThanOrEqual(page.viewportSize()!.width);
      }
  }
});
test('screenshots, printing, metadata and no-JavaScript content', async ({
  page,
  browser,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const prefix of ['/', '/en/']) {
    await page.goto(prefix);
    await ready(page);
    for (const theme of ['dark', 'light']) {
      await page.evaluate(
        (value) => (document.documentElement.dataset.theme = value),
        theme,
      );
      await page.screenshot({
        path: `artifacts/screenshots/${info.project.name}-${prefix === '/' ? 'pt' : 'en'}-${theme}.png`,
        fullPage: true,
        animations: 'disabled',
      });
    }
    const schema = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(schema!)[0]['@type']).toBe('Person');
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      'content',
      prefix === '/' ? 'pt_BR' : 'en_US',
    );
  }
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.skip-link')).toBeHidden();
  await expect(page.locator('.site-header')).toBeHidden();
  await page.pdf({
    path: `artifacts/screenshots/${info.project.name}-print.pdf`,
    format: 'A4',
    printBackground: true,
  });
  const context = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await context.newPage();
  await staticPage.goto('http://127.0.0.1:4325/');
  await expect(staticPage.locator('.project-card')).toHaveCount(6);
  await expect(staticPage.locator('.filter-bar')).toBeHidden();
  await expect(
    staticPage.locator(
      '.project-card .demo-stage[role="img"][aria-label] svg.demo-art:visible',
    ),
  ).toHaveCount(6);
  await expect(staticPage.locator('.demo-tools:visible')).toHaveCount(0);
  await staticPage.locator('.project-card h3 a').first().click();
  await expect(staticPage.locator('#execution')).not.toBeEmpty();
  await context.close();
});
