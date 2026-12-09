import { getCollection } from 'astro:content';

export async function getScholarship() {
  const [activities, publications] = await Promise.all([
    getCollection('activities'),
    getCollection('publications'),
  ]);
  const byId = new Map(activities.map((entry) => [entry.id, entry]));
  for (const entry of publications) {
    if (!byId.has(entry.data.relatedProject)) {
      throw new Error(
        `Publication ${entry.id} references an unknown activity.`,
      );
    }
  }
  return {
    activities: activities.sort((a, b) => a.data.order - b.data.order),
    publications: publications.sort((a, b) => b.data.year - a.data.year),
    byId,
  };
}
