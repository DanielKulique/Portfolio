import { expect, test, type Locator } from '@playwright/test';

async function center(demo: Locator) {
  await demo.evaluate((el) =>
    el.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
}
const snapshot = (demo: Locator) =>
  demo.locator('.demo-art').evaluate((el) => el.innerHTML);

test('visible scenes animate, pause, restart and stop outside the viewport', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  const demos = page.locator('.project-demo');
  await expect(demos).toHaveCount(6);
  await expect(page.locator('.project-demo:visible')).toHaveCount(6);
  for (const demo of await demos.all()) {
    await center(demo);
    await expect(demo).toHaveAttribute('data-running', 'true');
    const initial = await snapshot(demo);
    await expect
      .poll(async () => (await snapshot(demo)) !== initial, { timeout: 5500 })
      .toBe(true);
    await demo.getByRole('button', { name: 'Pausar demonstração' }).click();
    await expect(demo).toHaveAttribute('data-running', 'false');
    const still = await snapshot(demo);
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    expect(await snapshot(demo)).toEqual(still);
    await demo.getByRole('button', { name: 'Reiniciar demonstração' }).click();
    await expect(demo).toHaveAttribute('data-running', 'true');
    await expect(demo.locator('.demo-track .lit')).toHaveCount(1);
  }
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('[data-demo][data-running="true"]')).toHaveCount(0);
  await expect(page.locator('.demo-static:visible')).toHaveCount(6);
  await expect(page.locator('.demo-tools:visible')).toHaveCount(0);
  await page.emulateMedia({ media: 'screen' });
  await center(page.locator('#stack'));
  await expect(demos.last()).not.toBeInViewport();
  await expect(page.locator('[data-demo][data-running="true"]')).toHaveCount(0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('.directory summary').click();
  await page.locator('[data-motion-toggle]').click();
  await page.keyboard.press('Escape');
  await center(demos.first());
  await expect(demos.first()).toHaveAttribute('data-running', 'false');
  await expect(demos.first().locator('.demo-motion')).toHaveAccessibleName(
    'Próxima etapa',
  );
  expect(errors).toEqual([]);
});

test('manual steps and grayscale work with reduced motion on the English catalog', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/projects/');
  await expect(page.locator('#projects-title')).toHaveText('Featured projects');
  const demos = page.locator('[data-demo]');
  await expect(demos).toHaveCount(6);
  await expect(page.locator('.project-demo:visible')).toHaveCount(6);
  for (const demo of await demos.all()) {
    await center(demo);
    await expect(demo).toHaveAttribute('data-running', 'false');
    await expect(demo.locator('.demo-info')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    await expect(demo.locator('.demo-overview')).toBeVisible();
    const count = await demo.locator('[data-step]').count();
    for (let i = 0; i < count; i++) {
      await demo.getByRole('button', { name: 'Next step' }).click();
      await expect(demo.locator('[data-step]').nth(i)).toBeVisible();
      expect(await snapshot(demo)).not.toMatch(/NaN|undefined|Infinity/);
    }
    await demo.getByRole('button', { name: 'Restart demo' }).click();
    await expect(demo.locator('[data-step]').first()).toBeVisible();
    await expect(demo).toHaveAttribute('data-running', 'false');
  }
  const colors = page.locator('[data-demo="colors"]');
  await center(colors);
  await colors.getByRole('button', { name: 'Grayscale' }).click();
  await expect(colors.locator('.demo-art')).toHaveCSS('filter', 'grayscale(1)');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(colors).toHaveAttribute('data-running', 'true');
  const backend = page.locator('[data-filter="backend"]');
  if (await backend.isVisible()) await backend.click();
  else await page.locator('.project-filter-select').selectOption('backend');
  await expect(colors).toHaveAttribute('data-running', 'false');
});
