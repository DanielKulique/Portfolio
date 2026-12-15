import { home, type Locale } from './index';

const segments = {
  'pt-BR': {
    projects: 'projetos',
    research: 'pesquisa',
    links: 'links',
  },
  en: {
    projects: 'projects',
    research: 'research',
    links: 'links',
  },
};

export type IdentityPage = keyof (typeof segments)['en'];
export const identityPath = (page: IdentityPage, locale: Locale) =>
  `${home(locale)}${segments[locale][page]}/`;

export const identity = {
  'pt-BR': {
    projects: 'Projetos',
    projectsIntro:
      'Estudos de caso com decisões técnicas, evidências e instruções de execução. Explore também os repositórios públicos por área.',
    catalog: 'Repositórios públicos',
    catalogIntro:
      'Catálogo de código e exercícios do GitHub. Cada link aponta para a revisão consultada.',
    allProjects: 'Ver estudos e catálogo',
    toCatalog: 'Ir ao catálogo',
    categories: {
      backend: 'Back-end e APIs',
      ai: 'Inteligência artificial e pesquisa',
      systems: 'Sistemas e algoritmos',
      data: 'Dados e automação',
      games: 'Jogos e computação gráfica',
      academic: 'Outros projetos acadêmicos',
    },
    research: 'Pesquisa',
    researchIntro:
      'Iniciação científica na UTFPR, campus Ponta Grossa, sobre similaridade textual acadêmica e ferramentas de apoio à revisão humana.',
    researchLink: 'Ver pesquisa e metodologia',
    areas: 'Áreas de investigação',
    methodology: 'Metodologia',
    findings: 'Resultados e limites',
    relatedPublication: 'Ver publicação',
    publications: 'Publicações',
    publicationsIntro:
      'Trabalhos em anais de eventos, organizados por ano, modalidade e área temática.',
    year: 'Ano',
    type: 'Modalidade',
    event: 'Evento',
    theme: 'Área temática',
    relatedProject: 'Projeto relacionado',
    all: 'Todos',
    search: 'Buscar por título',
    found: 'Publicações encontradas',
    empty: 'Nenhuma publicação corresponde à busca e aos filtros.',
    original: 'Ver nos anais',
    types: { abstract: 'Resumo', 'expanded-abstract': 'Resumo expandido' },
    links: 'Links',
    linkHub: 'Central de links',
    linkHubIntro:
      'Perfis profissionais, currículo acadêmico e código do portfólio.',
    linkDescriptions: {
      linkedin: 'Trajetória e contato',
      github: 'Repositórios e contribuições',
      lattes: 'Currículo acadêmico no CNPq',
      portfolio: 'Repositório deste site',
      email: 'Contato por e-mail',
    },
    portfolioRepository: 'Código do portfólio',
    home: 'Portfólio principal',
    resume: 'Baixar currículo',
    shareTitle: 'Compartilhar páginas',
    share: 'Compartilhar',
    svg: 'Baixar SVG',
    png: 'Baixar PNG',
    copy: 'Copiar endereço',
    copied: 'Endereço copiado.',
    selectToCopy: 'Endereço selecionado para copiar.',
    shareError: 'Compartilhamento indisponível. Você pode copiar o endereço.',
    pngError: 'Não foi possível baixar o PNG. O SVG está disponível.',
  },
  en: {
    projects: 'Projects',
    projectsIntro:
      'Case studies with technical decisions, evidence and run instructions. Browse public repositories by area.',
    catalog: 'Public repositories',
    catalogIntro:
      'Code and exercises on GitHub. Each link points to the revision reviewed.',
    allProjects: 'Browse case studies and repositories',
    toCatalog: 'Jump to repository catalog',
    categories: {
      backend: 'Back-end and APIs',
      ai: 'Artificial intelligence and research',
      systems: 'Systems and algorithms',
      data: 'Data and automation',
      games: 'Games and computer graphics',
      academic: 'Other academic projects',
    },
    research: 'Research',
    researchIntro:
      'Undergraduate research at UTFPR, Ponta Grossa, on academic text similarity and tools that support human review.',
    researchLink: 'Explore research and methodology',
    areas: 'Research areas',
    methodology: 'Methodology',
    findings: 'Findings and limitations',
    relatedPublication: 'View publication record',
    publications: 'Publications',
    publicationsIntro:
      'Conference proceedings contributions organized by year, publication type and subject area.',
    year: 'Year',
    type: 'Publication type',
    event: 'Event',
    theme: 'Subject area',
    relatedProject: 'Related project',
    all: 'All',
    search: 'Search by title',
    found: 'Publications found',
    empty: 'No publications match your search and filters.',
    original: 'View in proceedings',
    types: { abstract: 'Abstract', 'expanded-abstract': 'Extended abstract' },
    links: 'Links',
    linkHub: 'Link hub',
    linkHubIntro:
      'Professional profiles, academic CV and portfolio source code.',
    linkDescriptions: {
      linkedin: 'Experience and contact',
      github: 'Repositories and contributions',
      lattes: 'Academic CV on the CNPq platform',
      portfolio: 'This site’s GitHub repository',
      email: 'Get in touch by email',
    },
    portfolioRepository: 'Portfolio source',
    home: 'Main portfolio',
    resume: 'Download résumé',
    shareTitle: 'Share pages',
    share: 'Share',
    svg: 'Download SVG',
    png: 'Download PNG',
    copy: 'Copy address',
    copied: 'Address copied.',
    selectToCopy: 'Address selected for copying.',
    shareError: 'Sharing is unavailable. You can copy the address.',
    pngError: 'The PNG could not be downloaded. The SVG is available.',
  },
};
