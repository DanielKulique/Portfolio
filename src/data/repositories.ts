import { z } from 'astro/zod';
import { publicProfiles } from './links';
import snapshot from './repositories.json';
import review from './repository-review.json';

export const repositoryCategory = z.enum([
  'backend',
  'ai',
  'systems',
  'data',
  'games',
  'academic',
]);
export type RepositoryCategory = z.infer<typeof repositoryCategory>;

const name = z.string().regex(/^[a-zA-Z0-9_.-]+$/);
const reviewedRepositories = z
  .record(
    name,
    z.object({
      category: repositoryCategory,
      revision: z.string().regex(/^[a-f0-9]{40}$/),
    }),
  )
  .parse(review);
const repositories = z
  .array(
    z.object({
      name,
      language: z.string().min(1).nullable(),
    }),
  )
  .parse(snapshot);

export const repositoryCatalog = repositories.map((repo) => {
  const entry = reviewedRepositories[repo.name];
  if (!entry)
    throw new Error(
      `GitHub catalog entry ${repo.name} requires editorial review.`,
    );
  return {
    ...repo,
    category: entry.category,
    href: `${publicProfiles.github}/${repo.name}/tree/${entry.revision}`,
  };
});
