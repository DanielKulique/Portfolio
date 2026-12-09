/** Public profile and explicitly authorized contact channels. */
import { publicProfiles, type ProfessionalLink } from './links';

export interface PublicResume {
  href: `/documents/${string}.pdf`;
  authorized: true;
}

const links: ProfessionalLink[] = [
  {
    kind: 'linkedin',
    href: publicProfiles.linkedin,
    label: 'LinkedIn',
    authorized: true,
  },
  {
    kind: 'github',
    href: publicProfiles.github,
    label: 'GitHub',
    authorized: true,
  },
  {
    kind: 'lattes',
    href: publicProfiles.lattes,
    label: 'Lattes',
    authorized: true,
  },
  {
    kind: 'portfolio',
    href: publicProfiles.portfolio,
    label: 'Portfolio',
    authorized: true,
  },
];

export const profile = {
  name: 'Daniel Kulique',
  fullName: 'Daniel Ricardo Kulique dos Passos',
  education: 'Universidade Tecnológica Federal do Paraná',
  campus: 'Ponta Grossa',
  links,
  resume: null as PublicResume | null,
};
