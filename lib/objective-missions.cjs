// A partir da Aula 3, as atividades que dependiam de texto livre avaliado pelo professor
// passam a ser de múltipla escolha, corrigidas na hora. Identificadores e XP continuam os mesmos,
// para preservar o histórico de entregas já feitas.
const OBJECTIVE_MISSIONS = {
  'l3-bonus': {
    title: 'Revisão em dupla',
    prompt:
      'Um colega escreveu um comunicado e pediu sua revisão. Qual ajuste deixa o texto mais claro e acessível para todos?',
    options: [
      'Escrever tudo em letras maiúsculas e vermelhas para chamar atenção.',
      'Usar fonte decorativa em tamanho 8 para caber em uma página.',
      'Usar um título claro, frases curtas e uma lista com as orientações principais.',
      'Retirar o título para economizar espaço.'
    ],
    answer: 2,
    explain:
      'Título claro, frases curtas e listas ajudam qualquer pessoa a encontrar a informação. Letras maiúsculas e fontes pequenas ou decorativas dificultam a leitura.',
    hint: 'Pense em quem vai ler o comunicado rapidamente, inclusive no celular.'
  },
  'l4-bonus': {
    title: 'Uma célula que muda tudo',
    prompt:
      'No orçamento, B2 tem a quantidade, C2 o preço unitário e D2 contém =B2*C2. O que acontece quando você muda B2 de 3 para 5?',
    options: [
      'D2 recalcula sozinho e passa a mostrar 5 vezes o preço unitário.',
      'D2 continua igual até você digitar a fórmula de novo.',
      'A fórmula de D2 é apagada.',
      'C2 também muda para 5.'
    ],
    answer: 0,
    explain:
      'Fórmulas com referências de células são recalculadas automaticamente: mudou a quantidade, o total acompanha.',
    hint: 'A fórmula usa o endereço da célula, não o número que estava nela.'
  },
  'l5-bonus': {
    title: 'Auditoria de uma busca',
    prompt:
      'Um colega usou =PROCV("P02";A2:C10;3) sem o último argumento e recebeu um preço errado. Qual fórmula garante a busca exata?',
    options: [
      '=PROCV("P02";A2:C10;3;VERDADEIRO)',
      '=SOMA(A2:C10)',
      '=PROCV("P02";A2:C10;1;FALSO)',
      '=PROCV("P02";A2:C10;3;FALSO)'
    ],
    answer: 3,
    explain:
      'FALSO no último argumento pede correspondência exata. Sem ele (ou com VERDADEIRO), a busca pode ser aproximada e trazer a linha errada. A coluna 3 é a do preço.',
    hint: 'O último argumento define se a busca é exata ou aproximada.'
  },
  'l6-bonus': {
    title: 'Seu plano de macro',
    prompt: 'Você vai criar uma macro que formata e limpa o relatório semanal. Qual plano é o mais seguro?',
    options: [
      'Executar a macro direto no arquivo original e conferir depois.',
      'Salvar uma cópia, testar a macro na cópia, conferir o resultado e só então usar no arquivo real.',
      'Desativar a segurança de macros do Excel para não aparecer aviso.',
      'Salvar a pasta de trabalho como .xlsx para guardar a macro.'
    ],
    answer: 1,
    explain:
      'Macros alteram muitos dados de uma vez e nem sempre é possível desfazer. Testar em uma cópia protege o original. Macros precisam do formato .xlsm.',
    hint: 'O que acontece com o original se a macro tiver um erro?'
  },
  'l7-bonus': {
    title: 'Roteiro de vídeo',
    prompt:
      'Você vai usar um vídeo curto para ensinar um procedimento na apresentação. O que deve estar no seu planejamento?',
    options: [
      'Somente o link do vídeo.',
      'Um vídeo longo, de 30 minutos, para garantir que nada fique de fora.',
      'Música alta durante a fala para chamar atenção.',
      'O objetivo do vídeo, o que o público deve observar e uma alternativa caso o vídeo não abra.'
    ],
    answer: 3,
    explain:
      'Um vídeo ensina quando tem propósito claro e o público sabe o que observar. Ter uma alternativa (imagens ou uma demonstração) evita depender da internet.',
    hint: 'Pense no que fazer se o vídeo não carregar na hora.'
  },
  'l8-plan': {
    title: 'Planeje antes de apresentar',
    prompt: 'Antes de montar os slides, o que precisa estar definido no planejamento da apresentação?',
    options: [
      'Tema, público, objetivo, roteiro e fontes.',
      'Somente as cores e as animações.',
      'Apenas a quantidade de slides.',
      'O tamanho da fonte e o modelo de fundo.'
    ],
    answer: 0,
    explain:
      'Saber o tema, para quem você fala e o que quer alcançar orienta o roteiro. As fontes dão credibilidade. Cores e animações vêm depois.',
    hint: 'Os slides apoiam uma mensagem: o que é preciso decidir antes deles?'
  },
  'l8-rehearse': {
    title: 'Ensaio com evidências',
    prompt:
      'No ensaio cronometrado, sua apresentação durou 15 minutos, mas o tempo disponível é de 10. Qual é a melhor decisão?',
    options: [
      'Falar mais rápido no dia da apresentação.',
      'Ignorar o tempo, porque o conteúdo é importante.',
      'Cortar ou resumir as partes menos importantes e ensaiar de novo cronometrando.',
      'Acrescentar mais slides para organizar melhor.'
    ],
    answer: 2,
    explain:
      'O ensaio serve para ajustar: priorize o essencial, resuma o restante e confirme o novo tempo com outro ensaio.',
    hint: 'Falar mais rápido prejudica a compreensão do público.'
  },
  'l8-bonus': {
    title: 'Perguntas do público',
    prompt:
      'Durante a apresentação, alguém faz uma pergunta e você não sabe a resposta. Qual atitude é a mais adequada?',
    options: [
      'Inventar uma resposta para não parecer inseguro.',
      'Dizer que não sabe agora, anotar a pergunta e combinar de pesquisar em uma fonte confiável.',
      'Ignorar a pergunta e passar para o próximo slide.',
      'Encerrar a apresentação.'
    ],
    answer: 1,
    explain:
      'Reconhecer o limite e se comprometer a pesquisar mostra responsabilidade. Inventar respostas prejudica a confiança no que você apresentou.',
    hint: 'Qual atitude preserva a confiança do público?'
  },
  'l9-bonus': {
    title: 'Relacione cadastros',
    prompt:
      'Um banco tem as tabelas leitores e emprestimos. Qual estrutura evita repetir os dados do leitor em cada empréstimo?',
    options: [
      'Repetir nome, telefone e endereço do leitor em cada empréstimo.',
      'Criar uma tabela de empréstimos para cada leitor.',
      'Guardar todos os dados em uma única coluna de texto.',
      'Guardar leitor_id em emprestimos, como chave estrangeira que aponta para o id da tabela leitores.'
    ],
    answer: 3,
    explain:
      'A chave estrangeira liga as tabelas: o empréstimo guarda só o identificador do leitor, e os dados do leitor ficam em um único lugar.',
    hint: 'A chave primária de uma tabela pode aparecer em outra para ligar os registros.'
  },
  'l10-integrated': {
    title: 'Organize seu projeto digital',
    prompt:
      'Você vai organizar um projeto de estudo ou de trabalho no computador. Qual combinação usa cada ferramenta para o que ela faz melhor?',
    options: [
      'Pastas para organizar os arquivos, documento para o texto, planilha para os cálculos e banco de dados para os cadastros.',
      'Planilha para escrever o relatório e banco de dados para os slides.',
      'Tudo dentro de um único documento de texto.',
      'Banco de dados para guardar fotos e documento de texto para fazer cálculos.'
    ],
    answer: 0,
    explain:
      'Cada ferramenta tem um papel: pastas organizam, o editor produz texto, a planilha calcula e o banco de dados guarda registros que podem ser consultados.',
    hint: 'Lembre-se do que você praticou em cada aula.'
  },
  'l10-bonus': {
    title: 'Dica para o próximo aluno',
    prompt: 'Qual dica dá mais segurança para alguém que está começando a usar o computador?',
    options: [
      'Nunca salvar os arquivos, para não ocupar espaço.',
      'Clicar em todos os links que chegarem, para aprender mais rápido.',
      'Salvar com frequência, usar nomes claros e fazer cópias dos arquivos importantes.',
      'Compartilhar a senha com os colegas para ajudar.'
    ],
    answer: 2,
    explain:
      'Salvar com frequência evita perdas, nomes claros facilitam encontrar e cópias de segurança protegem contra falhas. Senhas são pessoais.',
    hint: 'Pense no que evita perder o trabalho e o acesso às contas.'
  }
};

// Desafios novos, acrescentados às aulas (antes do bônus). Aula 3: revisão dos comandos básicos de teclado
// vistos na Aula 2. Valem 50 XP cada; com eles o curso passa a ter 42 missões e 4.500 XP.
const EXTRA_MISSIONS = {
  3: [
    {
      id: 'l3-shortcuts',
      title: 'Atalhos que economizam tempo',
      type: 'choice',
      xp: 50,
      prompt: 'Revisão da aula passada: o que fazem os atalhos Ctrl + C e Ctrl + F (no navegador)?',
      options: [
        'Ctrl + C apaga o que está selecionado; Ctrl + F fecha a janela.',
        'Ctrl + C copia o que está selecionado; Ctrl + F abre a busca para encontrar uma palavra na página.',
        'Ctrl + C cola o que foi copiado; Ctrl + F salva o arquivo.',
        'Ctrl + C cancela a última ação; Ctrl + F muda a fonte do texto.'
      ],
      answer: 1,
      explain:
        'Ctrl + C copia a seleção (para colar depois com Ctrl + V). Ctrl + F abre a busca no navegador, nas pastas do Windows e na maioria dos programas. No Word em português, a busca é Ctrl + L.',
      hint: 'C de copiar; F de "find", encontrar em inglês.'
    },
    {
      id: 'l3-keys',
      title: 'Teclas que mudam o texto',
      type: 'choice',
      xp: 50,
      prompt: 'Revisão da aula passada: o que fazem as teclas Backspace e Caps Lock?',
      options: [
        'Backspace apaga o caractere à direita do cursor; Caps Lock deixa o texto em negrito.',
        'Backspace volta para o início da linha; Caps Lock liga o teclado numérico.',
        'Backspace apaga o caractere à esquerda do cursor; Caps Lock liga e desliga as letras maiúsculas.',
        'Backspace salva o documento; Caps Lock trava o computador.'
      ],
      answer: 2,
      explain:
        'Backspace (a seta comprida acima do Enter) apaga o que está à esquerda do cursor; Delete apaga o que está à direita. Caps Lock fixa as letras maiúsculas até ser apertada de novo; a luz no teclado indica quando está ligada.',
      hint: 'Pense em qual lado do cursor o Backspace apaga e em quando a luz do Caps Lock acende.'
    }
  ]
};

function applyObjectiveMissions(course) {
  for (const lesson of course)
    for (const task of lesson.tasks) {
      const mission = OBJECTIVE_MISSIONS[task.id];
      if (!mission) continue;
      // Remove campos das atividades escritas (como o mínimo de caracteres) e mantém id, XP e bônus.
      delete task.min;
      delete task.placeholder;
      delete task.review;
      Object.assign(task, mission, { type: 'choice' });
    }
  for (const [lessonId, missions] of Object.entries(EXTRA_MISSIONS)) {
    const lesson = course.find(item => item.id === Number(lessonId));
    if (!lesson) continue;
    const bonusIndex = lesson.tasks.findIndex(task => task.bonus),
      fresh = missions.filter(mission => !lesson.tasks.some(task => task.id === mission.id));
    lesson.tasks.splice(bonusIndex < 0 ? lesson.tasks.length : bonusIndex, 0, ...fresh.map(m => ({ ...m })));
  }
}

module.exports = { OBJECTIVE_MISSIONS, EXTRA_MISSIONS, applyObjectiveMissions };
