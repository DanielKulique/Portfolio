export const demos = {
  'pt-BR': {
    pause: 'Pausar demonstração',
    play: 'Continuar demonstração',
    restart: 'Reiniciar demonstração',
    next: 'Próxima etapa',
    grayscale: 'Tons de cinza',
    example: 'Exemplo ilustrativo',
    courses: {
      alt: 'O aluno se matricula pela interface. A API registra o progresso no MySQL, libera o teste final com 80% do conteúdo concluído e emite o certificado após uma nota de pelo menos 75%.',
      steps: [
        'Matrícula na turma',
        '80% do conteúdo concluído',
        'Teste final · nota ≥ 75%',
        'Emissão do certificado',
      ],
    },
    colors: {
      alt: 'Adaptação da primeira fase. O triângulo listrado é vermelho, o quadrado pontilhado é amarelo e o losango quadriculado é azul. O X indica a opção que não é uma cor primária.',
      steps: [
        'Identifique as primárias',
        'Vermelho · triângulo',
        'Amarelo · quadrado',
        'Azul · losango',
      ],
    },
    colony: {
      alt: 'Simulação de agentes que partem de A rumo a B. Traços mais espessos e brilhantes indicam maior concentração de feromônio. As rotas de menor custo recebem mais reforço.',
      steps: [
        'Exploração de caminhos',
        'Depósito de feromônio',
        'Melhor rota observada',
      ],
    },
    education: {
      alt: 'Um professor pode gerenciar várias turmas e registrar várias avaliações. Uma atividade pode ser usada em várias turmas e cada turma pode ter várias atividades. Cada avaliação corresponde a uma atividade.',
      steps: [
        'Professor gerencia turmas',
        'Turmas compartilham atividades',
        'Avaliação da atividade',
        'Professor registra a avaliação',
      ],
    },
    reservations: {
      alt: 'Dois clientes disputam a mesma sala e horário. A transação de A bloqueia a escrita e grava a reserva. Após a confirmação, o pedido de B encontra um conflito.',
      steps: [
        'Dois pedidos simultâneos',
        'A grava enquanto B aguarda',
        'A recebe a confirmação',
        'B recebe o aviso de conflito',
      ],
    },
    arena: {
      alt: 'A simulação abre caminhos conectados a partir do centro da arena. A nave enfrenta alienígenas e evita asteroides até a abertura do portal para a próxima rodada.',
      steps: [
        'Geração dos caminhos',
        'Alienígenas e asteroides',
        'Portal para a próxima rodada',
      ],
    },
  },
  en: {
    pause: 'Pause demo',
    play: 'Resume demo',
    restart: 'Restart demo',
    next: 'Next step',
    grayscale: 'Grayscale',
    example: 'Illustrative example',
    courses: {
      alt: 'The student enrolls through the interface. The API records progress in MySQL, unlocks the final test at 80% completion and issues the certificate for a score of at least 75%.',
      steps: [
        'Class enrollment',
        '80% of content complete',
        'Final test · score ≥ 75%',
        'Certificate issued',
      ],
    },
    colors: {
      alt: 'Adaptation of stage one. The striped triangle is red, the dotted square is yellow and the checked diamond is blue. An X marks the option that is not a primary color.',
      steps: [
        'Identify the primaries',
        'Red · triangle',
        'Yellow · square',
        'Blue · diamond',
      ],
    },
    colony: {
      alt: 'Simulated agents travel from A to B. Brighter, thicker edges show higher pheromone concentration. Lower-cost routes receive more reinforcement.',
      steps: ['Path exploration', 'Pheromone deposit', 'Best route found'],
    },
    education: {
      alt: 'One teacher can manage several classes and record several assessments. Classes can share activities and each class can have several activities. Each assessment refers to one activity.',
      steps: [
        'Teacher manages classes',
        'Classes share activities',
        'Activity assessment',
        'Teacher records assessment',
      ],
    },
    reservations: {
      alt: 'Two clients request the same room and time. A’s transaction locks writes and saves the booking. Once confirmed, the server detects a conflict for B.',
      steps: [
        'Two concurrent requests',
        'A writes while B waits',
        'A receives confirmation',
        'B receives a conflict notice',
      ],
    },
    arena: {
      alt: 'The simulation carves connected paths from the center of the arena. The ship fights aliens and avoids asteroids until the next round’s portal opens.',
      steps: [
        'Carving paths',
        'Aliens and asteroids',
        'Portal to the next round',
      ],
    },
  },
} as const;
