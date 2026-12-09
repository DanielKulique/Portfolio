import { expect, test } from '@playwright/test';

test('home pathfinding replays once by keyboard and respects reduced motion', async ({
  page,
}) => {
  for (const [route, title, complete, replay] of [
    ['/', 'Busca de caminho com A*', 'Caminho encontrado.', 'Reproduzir busca'],
    ['/en/', 'A* pathfinding', 'Path found.', 'Replay search'],
  ]) {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(route!);
    await page.evaluate(() => document.fonts.ready);
    const preview = page.getByRole('region', { name: title });
    const button = preview.getByRole('button', { name: replay });
    const line = preview.locator('.astar-route');
    await expect(button).toBeEnabled();
    const steps = Number(
      await preview.locator('.astar-cost strong').textContent(),
    );
    expect(steps).toBeGreaterThan(0);
    const points = await line.getAttribute('points');
    expect(points?.split(' ')).toHaveLength(steps + 1);
    expect(await preview.locator('.astar-visited').count()).toBeGreaterThan(
      steps,
    );
    await expect(
      preview.locator('.astar-point, .astar-destination'),
    ).toHaveCount(2);

    await button.focus();
    await page.keyboard.press('Enter');
    await expect(preview).toHaveAttribute('data-state', 'running');
    await expect(button).toBeFocused();
    await expect(preview).toHaveAttribute('data-state', 'complete');
    await expect(line).toHaveAttribute('points', points!);
    await expect(preview.getByRole('status')).toContainText(complete!);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.keyboard.press('Space');
    await expect(preview).toHaveAttribute('data-state', 'complete');
    await expect(line).toHaveAttribute('points', points!);

    const lab = preview.getByRole('link', { name: /laboratory|laboratório/i });
    await expect(lab).toHaveAttribute('href', `${route}lab/`);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});
