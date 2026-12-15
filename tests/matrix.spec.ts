import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function command(page: Page, value: string) {
  const input = page.locator('#command');
  await input.fill(value);
  await input.press('Enter');
}

test('the profile uses the About window, with persistent pause and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.hero, .portrait-scene, canvas.rain')).toHaveCount(
    0,
  );
  await expect(page.locator('.photo:visible')).toHaveCount(0);
  await expect(page.locator('.research-graph figcaption')).toContainText(
    'ilustrativo',
  );
  const menu = page.locator('.directory summary');
  const toggle = page.locator('[data-motion-toggle]');
  await menu.click();
  await toggle.click();
  await expect(page.locator('.blink')).toHaveCSS('animation-name', 'none');
  await page.reload();
  await menu.click();
  await expect(toggle).toHaveAccessibleName('Retomar animações');
  await toggle.click();
  await expect(page.locator('.blink')).toHaveCSS('animation-name', 'dk-blink');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(toggle).toBeHidden();
  await expect(page.locator('.blink')).toHaveCSS('animation-name', 'none');
  await page.getByRole('link', { name: 'Perfil completo' }).click();
  await expect(page.locator('#profile')).toBeInViewport();
  await expect(page.locator('#profile')).toContainText('UTFPR');
  await page.locator('nav [data-open=about]').click();
  const portrait = page.locator('[data-panel=about] .photo');
  await expect(portrait).toBeVisible();
  await portrait.evaluate((img: HTMLImageElement) => img.decode());
  await expect(portrait).toHaveAttribute('alt', 'Daniel Kulique');
  await page.keyboard.press('Escape');
  await expect(portrait).toBeHidden();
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
    await page.locator('.directory summary').click();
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
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    await expect(page.locator('.blink')).toHaveCSS('animation-name', 'none');
    await command(page, 'matrix');
    await expect(page.locator('html')).toHaveAttribute(
      'data-motion',
      'running',
    );
    await expect(page.locator('.blink')).toHaveCSS(
      'animation-name',
      'dk-blink',
    );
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
    if (await page.locator('.directory:not([open])').count())
      await page.locator('.directory summary').click();
    await page.locator('[data-terminal-open]').click();
    await command(page, name);
    const hash = name === 'skills' ? 'stack' : name;
    await expect(page).toHaveURL(name === 'lab' ? '/en/lab/' : '/en/#' + hash);
    await expect(page.locator('dialog')).toBeHidden();
    if (['projects', 'about', 'contact'].includes(name)) {
      await expect(
        page.locator('[data-panel="' + hash + '"]'),
      ).toBeInViewport();
    } else if (name !== 'lab')
      await expect(page.locator('#' + hash)).toBeInViewport();
  }
  await expect(page.getByRole('grid')).toBeVisible();
});
