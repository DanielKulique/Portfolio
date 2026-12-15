/** The short labels fit the project picker. Full study titles stay in the collection. */
export const desktop = {
  'pt-BR': {
    home: 'Início',
    pages: 'Páginas do portfólio',
    status: 'Barra inferior',
    about: 'Sobre mim',
    sound: 'Som',
    crt: 'Efeito CRT',
    close: 'Fechar',
    navigate: 'Navegar',
    open: 'Abrir',
    developer: 'Desenvolvedor de software',
    study: 'e estudante de',
    course: 'Ciência da Computação na UTFPR.',
    bio: 'Estudo Ciência da Computação na UTFPR. Trabalho com back-end, IA aplicada e desenvolvimento de jogos.',
    research:
      'Na iniciação científica, pesquiso como identificar semelhanças entre textos acadêmicos enquanto o autor escreve.',
    invitation: 'Vamos conversar?',
    message:
      'Para falar sobre oportunidades, pesquisa ou projetos de software, me envie uma mensagem pelo LinkedIn.',
    profile: 'Perfil completo',
    project: 'Projeto',
    catalog: 'Catálogo',
    projects: {
      courses: [
        'Plataforma de cursos',
        'Criei a plataforma para facilitar o gerenciamento de turmas e matrículas do projeto de extensão “Plágio: Não Copie Essa Ideia”.',
      ],
      colors: [
        'Jogo de Cores',
        'Desenvolvi um jogo educativo que combina cores, símbolos e sons para indicar acertos e erros sem depender só da cor.',
      ],
      colony: [
        'Colônia de Formigas',
        'Simulei formigas que usam a distância e trilhas de feromônio para encontrar rotas mais curtas entre cidades.',
      ],
      education: [
        'Sistema educacional',
        'Modelei em UML como turmas compartilham atividades e como professores registram as avaliações dos alunos.',
      ],
      reservations: [
        'Reserva de salas',
        'Desenvolvi um servidor que permite consultar horários e evita que duas pessoas reservem a mesma sala ao mesmo tempo.',
      ],
      arena: [
        'Space Arena',
        'Criei um jogo de exploração espacial com mapas procedurais. A cada partida, o jogador enfrenta inimigos e busca o portal central.',
      ],
    },
  },
  en: {
    home: 'Home',
    pages: 'Portfolio pages',
    status: 'Status bar',
    about: 'About me',
    sound: 'Sound',
    crt: 'CRT effect',
    close: 'Close',
    navigate: 'Navigate',
    open: 'Open',
    developer: 'Software developer',
    study: 'and Computer',
    course: 'Science student at UTFPR.',
    bio: 'I study Computer Science at UTFPR. I work on back-end systems, applied AI and game development.',
    research:
      'In my undergraduate research, I study how to identify similarities between academic texts as the author writes.',
    invitation: 'Let’s talk',
    message:
      'Send me a message on LinkedIn to talk about opportunities, research or software projects.',
    profile: 'Full profile',
    project: 'Project',
    catalog: 'Catalog',
    projects: {
      courses: [
        'Course platform',
        'I built a platform to help the “Plágio: Não Copie Essa Ideia” outreach team manage cohorts and enrollments.',
      ],
      colors: [
        'Color Game',
        'I built an educational game that uses symbols and sound alongside color to signal correct answers and mistakes.',
      ],
      colony: [
        'Ant Colony',
        'I simulated ants using distance and pheromone trails to find shorter routes between cities.',
      ],
      education: [
        'Educational system',
        'I used UML to model how classes share activities and how teachers record each student’s assessments.',
      ],
      reservations: [
        'Room booking',
        'I built a server that lets people check availability and prevents two people from booking the same room at the same time.',
      ],
      arena: [
        'Space Arena',
        'I built a space exploration game with procedural maps. Players face enemies and search for the central portal on each run.',
      ],
    },
  },
} as const;
