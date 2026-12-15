import { expect, test, type Page } from '@playwright/test';

const live = '.stage:not(.snapshot)';
const wipe = '.snapshot, .matrix-wipe';

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

test('Matrix reveals the destination along the leading glyphs for 1800 ms', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.clock.install({ time: new Date('2026-01-01T15:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T15:00:02Z'));
  await page.goto('/');
  await expect(page.locator('.clock time')).toHaveText('12:00:02');
  await expect(page.locator('header .atom .electron')).toHaveCount(3);
  await expect(page.locator('h1 .blink')).toHaveCSS(
    'animation-name',
    'dk-blink',
  );
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('nav [data-open=projects]')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.clock.runFor(800);
  const old = page.locator('.snapshot');
  await expect(old).toHaveJSProperty('inert', true);
  await expect(old).toHaveAttribute('aria-hidden', 'true');
  await expect(old.locator('[id]')).toHaveCount(0);
  await expect(old.locator('.intro')).toBeVisible();
  await expect(page.locator('#caption')).toHaveText('Projetos.dir');
  // Check actual bright glyph pixels at the clip boundary, in viewport coordinates.
  const result = await old.evaluate((el) => {
    const ctx = document
      .querySelector<HTMLCanvasElement>('.matrix-wipe')!
      .getContext('2d')!;
    const rect = el.getBoundingClientRect();
    const pairs = Array.from(
      el.style.clipPath.matchAll(/(\d+)px (\d+)px/g),
      (m) => [Number(m[1]), Number(m[2])] as const,
    );
    const heights = new Set<number>();
    let lit = 0;
    for (let i = 0; i < pairs.length; i += 2) {
      const [left, y] = pairs[i]!;
      const [right] = pairs[i + 1]!;
      heights.add(y);
      const pixels = ctx.getImageData(
        left,
        rect.top + y - 8,
        right - left,
        16,
      ).data;
      if (pixels.some((v, i) => i % 4 === 0 && v > 210 && pixels[i + 3]! > 100))
        lit++;
    }
    return { heights: heights.size, lit, columns: pairs.length / 2 };
  });
  expect(result.heights).toBeGreaterThan(10);
  expect(result.lit).toBeGreaterThan(result.columns * 0.8);
  await page.clock.runFor(990);
  await expect(page.locator(wipe)).toHaveCount(2);
  await page.clock.runFor(40);
  await expect(page.locator(wipe)).toHaveCount(0);
  await expect(page.locator('.clock time')).toHaveText('12:00:03');
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.list [aria-pressed=true]')).toHaveText(
    'Space Arena',
  );
  await expect(page.locator(wipe)).toHaveCount(0);
  for (const id of ['about', 'contact', '']) {
    await page.locator('nav [data-open="' + id + '"]').click();
    await expect(page.locator(wipe)).toHaveCount(2);
    await page.clock.runFor(1840);
    await expect(page.locator(wipe)).toHaveCount(0);
    await expect(page.locator('nav [aria-current]')).toHaveAttribute(
      'data-open',
      id,
    );
  }
  await expect(page.locator('.window')).toBeHidden();
  expect(errors).toEqual([]);
});

test('rapid navigation, Escape, scroll, resize and reduced motion clean up the wipe', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/');
  const nav = page.locator('.dk-header nav');
  for (const id of ['projects', 'about', 'contact', 'projects']) {
    await nav.locator('[data-open=' + id + ']').click();
    await expect(page.locator(wipe)).toHaveCount(2);
    await expect(page.locator('#caption')).toHaveCount(1);
  }
  await page.keyboard.press('Escape');
  await expect(nav.locator('[data-open=""]')).toBeFocused();
  await expect(page.locator(live + ' .window')).toBeHidden();
  await page.evaluate(() => window.scrollTo({ top: 20, behavior: 'instant' }));
  await expect(page.locator(wipe)).toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await nav.locator('[data-open=about]').click();
  await expect(page.locator(wipe)).toHaveCount(2);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width, height: height - 40 });
  await expect(page.locator(wipe)).toHaveCount(0);
  await page.locator('.bar button').click();
  await expect(page.locator(wipe)).toHaveCount(2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator(wipe)).toHaveCount(0);
  await expect(page.locator('.blink')).toHaveCSS('animation-name', 'none');
  await page.locator('.intro .primary').click();
  await expect(page.locator('.window')).toBeVisible();
  await expect(page.locator(wipe)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('touch, sound, CRT, project links, dragging and translated windows', async ({
  page,
  hasTouch,
}) => {
  const errors = watchErrors(page);
  await page.goto('/');
  const sound = page.locator('[data-sound]'),
    crt = page.locator('[data-crt]');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await crt.click();
  await expect(crt).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('body')).not.toHaveClass(/crt/);
  await crt.click();
  await expect(page.locator('body')).toHaveClass(/crt/);
  if (!hasTouch) {
    await page.mouse.move(30, 10);
    await expect(page.locator('.pic')).not.toHaveCSS('transform', 'none');
  }
  const orb = page.locator('.orb');
  if (hasTouch) {
    await page.evaluate(() =>
      window.scrollTo({ top: 90, behavior: 'instant' }),
    );
    await orb.tap();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  } else await orb.click();
  await expect(page.locator(wipe)).toHaveCount(2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator(wipe)).toHaveCount(0);
  await expect(page.locator('.pic')).toHaveCSS('transform', 'none');
  const names = [
    'Plataforma de cursos',
    'Jogo de Cores',
    'Colônia de Formigas',
    'Sistema educacional',
    'Reserva de salas',
    'Space Arena',
  ];
  const links = await page
    .locator('.project-card .study-link')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
  const repos = await page
    .locator('.project-repo')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
  const choices = page.locator('.list button');
  await expect(choices).toHaveText(names);
  for (const [i, name] of names.entries()) {
    await choices.nth(i).click();
    const detail = page.locator('.detail:visible');
    await expect(detail.locator('h2')).toHaveText(name);
    await expect(detail.locator('p')).not.toBeEmpty();
    await expect(detail.locator('a')).toHaveCount(3);
    await expect(detail.locator('a').first()).toHaveAttribute(
      'href',
      links[i]!,
    );
    await expect(detail.locator('a').nth(1)).toHaveAttribute('href', repos[i]!);
    await expect(detail.locator('.catalog')).toHaveAttribute(
      'href',
      '/projetos/',
    );
  }
  await page.locator('nav [data-open=about]').click();
  await expect(page.locator('.photo')).toBeVisible();
  const before = (await page.locator('.bar').boundingBox())!;
  await page.mouse.move(before.x + 25, before.y + 20);
  await page.mouse.down();
  await page.mouse.move(before.x + 45, before.y + 50);
  await page.mouse.up();
  const after = (await page.locator('.bar').boundingBox())!;
  expect(after.y - before.y).toBeCloseTo(hasTouch ? 0 : 30, 0);
  await page.locator('.language').click();
  await expect(page).toHaveURL('/en/#about');
  await expect(page.locator('#caption')).toHaveText('About me.exe');
  await page.keyboard.press('Escape');
  await page.locator('.intro .primary').click();
  await expect(page.locator('.detail:visible .action').first()).toHaveAttribute(
    'href',
    '/en/projects/plataforma-cursos/',
  );
  await page.locator('.detail:visible .catalog').click();
  await expect(page).toHaveURL('/en/projects/');
  expect(errors).toEqual([]);
});

test('shared bars stay aligned and keep their controls across routes and scrolling', async ({
  page,
}) => {
  await page.goto('/');
  const measurements = () =>
    page.evaluate(() =>
      [
        '.dk-header',
        '.dk-header .logo',
        '.dk-header nav',
        '.tools',
        '.dk-status',
        '.github-link',
        '.extras',
        '.clock time',
      ].map((selector) => {
        const { x, y, width, height } = document
          .querySelector(selector)!
          .getBoundingClientRect();
        return [x, y, width, height];
      }),
    );
  await expect(page.locator('.clock time')).toHaveText(/^\d\d:\d\d:\d\d$/);
  const initial = await measurements();
  const sound = page.locator('[data-sound]');
  const crt = page.locator('[data-crt]');
  const menu = page.locator('.directory summary');
  await sound.click();
  await crt.click();
  if (await page.locator('#navigation').isHidden()) await menu.click();
  await page
    .locator('.dk-status')
    .getByRole('link', { name: 'Pesquisa' })
    .click();
  await expect(page).toHaveURL('/pesquisa/');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await expect(crt).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('body')).not.toHaveClass(/crt/);
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  expect(await measurements()).toEqual(initial);
  const bar = await page.locator('.dk-status').boundingBox();
  const footer = await page.locator('.site-footer').boundingBox();
  expect(footer!.y + footer!.height).toBeLessThanOrEqual(bar!.y + 1);
  await menu.click();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await page.locator('.dk-header nav a').last().focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.dk-header nav a').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/');
  await expect(crt).toHaveAttribute('aria-pressed', 'false');
  await page
    .locator('#projects-title')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  const active = page.locator('.dk-header nav [aria-current]');
  await expect(active).toHaveAttribute('data-open', 'projects');
  await page.locator('.dk-header .logo').click();
  await expect(active).toHaveAttribute('data-open', '');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  expect(await measurements()).toEqual(initial);
});
