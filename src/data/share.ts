import { home, type Locale } from '../i18n';
import { identity, identityPath } from '../i18n/identity';
import { publicSiteOrigin } from './site.mjs';

export function publicShareOrigin(value: string | undefined) {
  if (!value) return;
  const url = URL.parse(value);
  if (!url || url.protocol !== 'https:' || url.href !== `${url.origin}/`)
    return;
  const host = url.hostname;
  if (
    !host.includes('.') ||
    /(^|\.)(localhost|test|example|invalid|local)$/.test(host) ||
    /(^|\.)example\.(com|org|net)$/.test(host) ||
    /^[\d.]+$/.test(host) ||
    (host.endsWith('.pages.dev') && host.split('.').length > 3)
  )
    return;
  return url.origin;
}

export function shareTargets(locale: Locale) {
  const origin = publicShareOrigin(publicSiteOrigin(process.env));
  if (!origin) return [];
  const t = identity[locale];
  const routes = [
    { name: 'portfolio', path: home(locale), label: t.home },
    {
      name: 'research',
      path: identityPath('research', locale),
      label: t.research,
    },
    { name: 'links', path: identityPath('links', locale), label: t.linkHub },
  ];
  return routes.map(({ name, path, label }) => {
    const id = `${name}-${locale.toLowerCase()}`;
    return {
      id,
      label,
      href: new URL(path, origin).href,
      svg: `/qr/${id}.svg`,
    };
  });
}
