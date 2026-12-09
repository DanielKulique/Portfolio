export const homeCopy = {
  'pt-BR': {
    specialty: 'Back-end, sistemas e inteligência artificial aplicada.',
    introduction:
      'Estudo Ciência da Computação na UTFPR, em Ponta Grossa. Desenvolvo sistemas e APIs e exploro algoritmos.',
    availability: 'Disponível para estágio e posições júnior',
    demo: {
      title: 'Busca de caminho com A*',
      description:
        'O A* explora uma grade com obstáculos para encontrar um caminho mínimo.',
      board: 'Grade de busca com origem, destino, obstáculos e caminho.',
      start: 'Origem',
      goal: 'Destino',
      explored: 'Explorados',
      wall: 'Obstáculos',
      path: 'Caminho',
      cost: 'Passos',
      running: 'Explorando a grade.',
      complete: 'Caminho encontrado.',
      replay: 'Reproduzir busca',
      lab: 'Abrir laboratório',
    },
    projectsIntro:
      'Sistemas, dados e algoritmos com código e evidências de projeto.',
    games: 'Desenvolvimento de jogos',
    featured: 'Projeto em destaque',
    studies: 'Estudos de caso',
    originalDiagram: 'Ver diagrama original',
    gameCapture: {
      arena: {
        alt: 'Nave triangular disparando contra inimigos em uma arena escura.',
        caption: 'Captura da execução da Space Arena em SFML.',
      },
      dungeon: {
        alt: 'Masmorra com paredes em grade, moedas amarelas e personagens geométricos.',
        caption:
          'Captura da execução em SFML com mapa e sprites demonstrativos.',
      },
    },
    architecture: {
      reservation: ['Cliente Swing', 'Servidor TCP', 'MySQL'],
      pipeline: ['PDFs da ANS', 'Tabula + Pandas', 'CSV'],
      operator: ['CSV de operadoras', 'FastAPI', 'Vue'],
      operatorLabel: 'Trilha de consulta de operadoras',
      classes: ['Turma', 'Atividade'],
      classCaption:
        'Diagrama simplificado do modelo UML. Turmas e atividades têm uma relação muitos-para-muitos.',
      reservationLabel: 'Fluxo resumido de uma reserva',
      pipelineLabel: 'Etapas do pipeline e da API',
    },
    engineering: 'Laboratório',
    labIntro:
      'Edite a grade e compare como novos obstáculos alteram o caminho e os nós explorados.',
    diagram: 'Explorar a arquitetura de reservas',
    researchIntro:
      'Investigo similaridade textual, NLP, embeddings e recuperação de informação na iniciação científica. Na extensão, o foco é a prevenção de plágio e a integridade acadêmica.',
    publications: 'Ver produções acadêmicas',
    applications: 'Aplicações e evidências',
    technology: 'Tecnologia',
    reported: 'Experiência informada',
    academic: 'Conhecimento acadêmico',
    learning: 'Em estudo',
    contact:
      'Entre em contato pelo LinkedIn ou explore meu trabalho e minha trajetória acadêmica nos perfis públicos.',
  },
  en: {
    specialty: 'Back-end, systems and applied artificial intelligence.',
    introduction:
      'I study Computer Science at UTFPR in Ponta Grossa. I build systems and APIs and explore algorithms.',
    availability: 'Open to internships and junior roles',
    demo: {
      title: 'A* pathfinding',
      description: 'A* explores a grid with obstacles to find a shortest path.',
      board: 'Search grid with a start, goal, obstacles and path.',
      start: 'Start',
      goal: 'Goal',
      explored: 'Explored',
      wall: 'Obstacles',
      path: 'Path',
      cost: 'Steps',
      running: 'Exploring the grid.',
      complete: 'Path found.',
      replay: 'Replay search',
      lab: 'Open laboratory',
    },
    projectsIntro:
      'Systems, data and algorithms with source code and project evidence.',
    games: 'Game development',
    featured: 'Featured project',
    studies: 'Case studies',
    originalDiagram: 'View original diagram',
    gameCapture: {
      arena: {
        alt: 'A triangular ship firing at enemies in a dark arena.',
        caption: 'Screenshot of Space Arena running in SFML.',
      },
      dungeon: {
        alt: 'A dungeon with grid walls, yellow coins and geometric characters.',
        caption:
          'Screenshot of the SFML game running with a demonstration map and sprites.',
      },
    },
    architecture: {
      reservation: ['Swing client', 'TCP server', 'MySQL'],
      pipeline: ['ANS PDFs', 'Tabula + Pandas', 'CSV'],
      operator: ['Operator CSV', 'FastAPI', 'Vue'],
      operatorLabel: 'Operator search path',
      classes: ['Class group', 'Activity'],
      classCaption:
        'Simplified UML diagram. Class groups and activities have a many-to-many relationship.',
      reservationLabel: 'Simplified reservation flow',
      pipelineLabel: 'Pipeline and API stages',
    },
    engineering: 'Laboratory',
    labIntro:
      'Edit the grid and see how new obstacles change the route and the nodes explored.',
    diagram: 'Explore the reservation architecture',
    researchIntro:
      'My undergraduate research covers text similarity, NLP, embeddings and information retrieval. The outreach project focuses on plagiarism prevention and academic integrity.',
    publications: 'Browse academic publications',
    applications: 'Applications and evidence',
    technology: 'Technology',
    reported: 'Reported experience',
    academic: 'Academic knowledge',
    learning: 'Ongoing study',
    contact:
      'Connect on LinkedIn or explore my work and academic background through my public profiles.',
  },
} as const;
