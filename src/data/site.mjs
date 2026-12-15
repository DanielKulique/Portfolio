/** Only the production branch on Workers Builds gets the public default. */
export function publicSiteOrigin(env) {
  if (env.SITE_URL) return env.SITE_URL;
  if (env.WORKERS_CI === '1' && env.WORKERS_CI_BRANCH === 'main')
    return 'https://danielkulique.me';
}

// A legacy Pages URL can supply metadata, but is never printed in a QR code.
export const site = publicSiteOrigin(process.env) || process.env.CF_PAGES_URL;
