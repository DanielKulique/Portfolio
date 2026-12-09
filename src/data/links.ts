export type HttpsUrl = `https://${string}`;

export interface ProfessionalLink {
  kind: 'github' | 'linkedin' | 'lattes' | 'portfolio' | 'email';
  href: HttpsUrl | `mailto:${string}`;
  label: string;
  authorized: true;
}

export const githubAccount = 'DanielKulique';
export const publicProfiles = {
  linkedin: 'https://www.linkedin.com/in/daniel-kulique-dos-passos-36a80425a/',
  github: `https://github.com/${githubAccount}`,
  lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/4536757554113912',
  portfolio: `https://github.com/${githubAccount}/Portfolio`,
} as const satisfies Record<string, HttpsUrl>;
