/* global AbortSignal */
/** Refreshes public metadata for the editorial allowlist without fetching repository contents. */
import { readFile, writeFile, rename, rm } from 'node:fs/promises';

const account = 'DanielKulique';
const snapshot = new URL('../src/data/repositories.json', import.meta.url);
const temporary = new URL(`repositories.${process.pid}.tmp`, snapshot);
try {
  const review = JSON.parse(
    await readFile(
      new URL('../src/data/repository-review.json', import.meta.url),
      'utf8',
    ),
  );
  const repos = [];
  for (let page = 1; ; page++) {
    const url = new URL(`https://api.github.com/users/${account}/repos`);
    url.searchParams.set('type', 'owner');
    url.searchParams.set('per_page', '100');
    url.searchParams.set('page', String(page));
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    const entries = await response.json();
    if (!Array.isArray(entries)) throw new Error('Unexpected GitHub payload');
    for (const repo of entries) {
      if (
        typeof repo?.name !== 'string' ||
        typeof repo.private !== 'boolean' ||
        typeof repo.owner?.login !== 'string'
      )
        throw new Error('Unexpected repository metadata');
      if (
        repo.private === false &&
        repo.visibility === 'public' &&
        repo.owner.login === account &&
        Object.hasOwn(review, repo.name)
      ) {
        repos.push({ name: repo.name, language: repo.language ?? null });
      }
    }
    if (!response.headers.get('link')?.includes('rel="next"')) break;
  }
  repos.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  if (new Set(repos.map(({ name }) => name)).size !== repos.length)
    throw new Error(
      'GitHub returned duplicate repositories. Retry the refresh.',
    );
  await writeFile(temporary, JSON.stringify(repos, null, 2) + '\n', {
    flag: 'wx',
  });
  await rename(temporary, snapshot);
  const unavailable = Object.keys(review).filter(
    (name) => !repos.some((repo) => repo.name === name),
  );
  console.log(
    `Updated GitHub catalog: ${repos.length} reviewed public repositories.`,
  );
  if (unavailable.length)
    console.warn('Removed unavailable entries:', unavailable.join(', '));
} catch (error) {
  console.error(
    `GitHub refresh failed. The previous snapshot remains available. ${error.message}`,
  );
  process.exitCode = 1;
} finally {
  await rm(temporary, { force: true });
}
