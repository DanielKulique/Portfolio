import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function command(page: Page, value: string) {
  const input = page.locator('#command');
  await input.fill(value);
  await input.press('Enter');
}

test('portrait, rain lifecycle, default theme, persistent pause and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const portrait = page.locator('.portrait');
  await expect(portrait).toHaveAttribute(
    'srcset',
    /240w.*400w.*512w.*640w.*719w$/,
  );
  await portrait.evaluate((img: HTMLImageElement) => img.decode());
  await expect(portrait).toHaveCSS('filter', 'none');
  const box = await portrait.boundingBox();
  const scene = await page.locator('.portrait-scene').boundingBox();
  expect(box!.width / box!.height).toBeCloseTo(719 / 906, 2);
  const width = page.viewportSize()!.width;
  const maxHeight = width > 700 ? width * 0.6 : scene!.height;
  expect(box!.height).toBeCloseTo(
    Math.min(scene!.height * 0.8835, maxHeight),
    0,
  );
  const cursorWidth = await page
    .locator('.cursor')
    .evaluate(
      (el) =>
        el.getBoundingClientRect().width /
        parseFloat(getComputedStyle(el).fontSize),
    );
  expect(cursorWidth).toBeCloseTo(0.174, 3);
  const title = page.locator('#hero-title');
  expect(
    await title.evaluate(
      (el) =>
        el.getBoundingClientRect().height /
        parseFloat(getComputedStyle(el).lineHeight),
    ),
  ).toBeLessThan(1.1);
  const canvas = page.locator('canvas.rain');
  await expect(canvas).toHaveAttribute('aria-hidden', 'true');
  await expect(canvas).toHaveAttribute('data-running', 'true');
  const frame = () =>
    canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const initial = await frame();
  await expect.poll(async () => (await frame()) !== initial).toBe(true);
  await page.locator('.motion-switch').click();
  await expect(canvas).toHaveAttribute('data-running', 'false');
  await expect(page.locator('.cursor')).toHaveCSS('animation-name', 'none');
  const frozen = await frame();
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 150)));
  expect((await frame()) === frozen).toBe(true);
  await page.reload();
  await expect(page.locator('.motion-switch')).toHaveAccessibleName(
    'Retomar animações',
  );
  await page.locator('.motion-switch').click();
  await expect(canvas).toHaveAttribute('data-running', 'true');
  await page
    .locator('#research')
    .evaluate((el) =>
      el.scrollIntoView({ behavior: 'instant', block: 'center' }),
    );
  await expect(canvas).toHaveAttribute('data-running', 'false');
  await expect(page.locator('.research-graph figcaption')).toContainText(
    'ilustrativo',
  );
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(canvas).toHaveAttribute('data-running', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toHaveAttribute('data-running', 'false');
  await expect(page.locator('.motion-switch')).toBeHidden();
  await expect(page.locator('.cursor')).toHaveCSS('animation-name', 'none');
});

test('local terminal keyboard, literal text, permissions and preferences in PT and EN', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  for (const locale of ['/', '/en/']) {
    await page.goto(locale);
    const en = locale === '/en/';
    const toggle = page.locator('.theme-toggle');
    await toggle.click();
    await toggle.click();
    const opener = page.locator('[data-terminal-open]');
    const input = page.locator('#command');
    const log = page.getByRole('log');
    await opener.click();
    await expect(input).toBeFocused();
    expect((await input.boundingBox())!.width).toBeGreaterThan(150);
    await command(page, 'help');
    await expect(log).toContainText('projects');
    await input.fill('who');
    await input.press('Tab');
    await expect(input).toHaveValue('whoami');
    await input.press('Enter');
    await expect(log).toContainText('UTFPR');
    await input.fill('draft');
    await input.press('ArrowUp');
    await expect(input).toHaveValue('whoami');
    await input.press('ArrowUp');
    await expect(input).toHaveValue('help');
    await input.press('ArrowDown');
    await input.press('ArrowDown');
    await expect(input).toHaveValue('draft');
    await command(page, 'history');
    await expect(log).toContainText('2  whoami');
    await command(page, 'clear');
    await expect(log).toBeEmpty();
    await command(page, '<b>text</b>');
    await expect(log).toContainText('<b>text</b>');
    await expect(log.locator('b')).toHaveCount(0);
    await expect(log).toContainText(
      en ? 'Unknown command' : 'Comando desconhecido',
    );
    await command(page, 'ls');
    await expect(log).toContainText('lab/');
    await command(page, 'neofetch');
    await expect(log).toContainText('Astro');
    for (const kind of ['github', 'linkedin']) {
      await command(page, kind);
      await expect(log.locator('a').last()).toHaveAttribute(
        'href',
        new RegExp('^https://(www\\.)?' + kind + '\\.com/'),
      );
    }
    await command(page, 'matrix');
    await expect(page.locator('.rain')).toHaveAttribute(
      'data-running',
      'false',
    );
    await command(page, 'matrix');
    await expect(page.locator('.rain')).toHaveAttribute('data-running', 'true');
    await command(page, 'theme');
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      en ? 'dark' : 'light',
    );
    const scan = await new AxeBuilder({ page })
      .include('dialog')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(scan.violations).toEqual([]);
    await input.press('Escape');
    await expect(opener).toBeFocused();
    await opener.click();
    await command(page, 'exit');
    await expect(page.locator('dialog')).toBeHidden();
    await expect(opener).toBeFocused();
  }
  expect(errors).toEqual([]);
});

test('terminal moves to real sections and the corresponding lab', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/projects/pipeline-ans/');
  for (const name of [
    'projects',
    'research',
    'skills',
    'about',
    'contact',
    'lab',
  ]) {
    await page.locator('[data-terminal-open]').click();
    await command(page, name);
    const hash = name === 'skills' ? 'stack' : name;
    await expect(page).toHaveURL(name === 'lab' ? '/en/lab/' : '/en/#' + hash);
    await expect(page.locator('dialog')).toBeHidden();
    if (name !== 'lab') await expect(page.locator('#' + hash)).toBeInViewport();
  }
  await expect(page.getByRole('grid')).toBeVisible();
});
