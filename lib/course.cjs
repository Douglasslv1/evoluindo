const task = (id, title, type, xp, prompt, extra = {}) => ({ id, title, type, xp, prompt, ...extra });
const lesson = (id, title, subtitle, topics, concept, practice, stretch, tasks) => ({
  id,
  title,
  subtitle,
  topics,
  concept,
  practice,
  stretch,
  minutes: 180,
  tasks,
  agenda: [
    ['Aquecimento e diagnóstico', 15],
    ['Explicação com demonstração', 30],
    ['Missão guiada em duplas', 40],
    ['Intervalo', 10],
    ['Laboratório individual', 45],
    ['Missão bônus ou reforço', 25],
    ['Retomada e registro', 15]
  ]
});
const course = [
  lesson(
    1,
    'A máquina por dentro',
    'História da informática e fundamentos de hardware',
    ['Evolução dos computadores', 'Processadores', 'Memória', 'Periféricos'],
    [
      {
        title: 'Uma história de integração',
        text: 'Projetos mecânicos de Babbage no século XIX antecederam os computadores eletrônicos. O ENIAC foi apresentado em 1946. A invenção do transistor em 1947 e os circuitos integrados abriram caminho para sistemas menores. O microprocessador comercial Intel 4004 surgiu em 1971. Hoje, computadores também controlam máquinas CNC. As gerações são uma classificação didática: tecnologias coexistem.'
      },
      {
        title: 'O caminho da informação',
        text: 'Um periférico de entrada envia dados. A CPU executa instruções e faz cálculos. A RAM mantém programas e dados em uso e é volátil. Cache e registradores ficam mais próximos do processamento. SSD e HD guardam arquivos sem energia. Um periférico de saída apresenta resultados.'
      },
      {
        title: 'Desempenho com contexto',
        text: 'GHz mede bilhões de ciclos por segundo. Arquitetura, núcleos, software, memória e refrigeração influenciam o desempenho. Mais GHz ou mais núcleos, isoladamente, não garantem maior velocidade em todo programa.'
      }
    ],
    'Explore um conector por vez. Leia o nome do cabo, observe o formato e clique ou arraste até a porta correspondente. A posição das portas varia por computador.',
    'Explique por que USB-C descreve um formato de conector e não garante suporte a vídeo. Depois investigue qual componente limita um CAD em uso.',
    [
      task(
        'l1-cables',
        'Missão: ligue a estação',
        'cables',
        160,
        'Conecte os seis cabos ao painel traseiro do computador. Nenhum equipamento real precisa ser aberto.',
        {
          hint: 'Energia vai à fonte. A rede usa RJ-45. HDMI leva áudio e vídeo. Verde indica saída de áudio, rosa indica microfone neste modelo.',
          items: [
            ['power', 'Energia', 'Alimentação'],
            ['usb', 'Teclado USB-A', 'USB-A'],
            ['hdmi', 'Monitor HDMI', 'HDMI'],
            ['network', 'Rede Ethernet', 'RJ-45'],
            ['audio', 'Fones de ouvido', 'Áudio'],
            ['mic', 'Microfone', 'Microfone']
          ]
        }
      ),
      task('l1-order', 'Uma viagem no tempo', 'order', 100, 'Organize os marcos em ordem cronológica.', {
        items: [
          'Microprocessador comercial (1971)',
          'ENIAC apresentado (1946)',
          'Transistor inventado (1947)',
          'Circuitos integrados difundidos (anos 1960)'
        ],
        answer: [
          'ENIAC apresentado (1946)',
          'Transistor inventado (1947)',
          'Circuitos integrados difundidos (anos 1960)',
          'Microprocessador comercial (1971)'
        ],
        hint: 'Comece pelas válvulas. O transistor antecede os circuitos integrados.'
      }),
      task(
        'l1-memory',
        'O projeto desapareceu?',
        'choice',
        100,
        'O computador desligou antes de você salvar alterações no desenho. Qual explicação está correta?',
        {
          options: [
            'A RAM é volátil e as alterações podem ser perdidas.',
            'O SSD apaga todos os arquivos sempre que falta energia.',
            'A CPU guarda todo desenho permanentemente.'
          ],
          answer: 0,
          explain: 'A RAM mantém os dados em uso. Salvar grava uma cópia no armazenamento persistente.',
          hint: 'Pense na diferença entre a bancada de trabalho e o armário.'
        }
      ),
      task(
        'l1-bonus',
        'Diagnóstico de uma oficina',
        'review',
        80,
        'Um CAD fica lento com vários desenhos abertos. Escreva duas medições que faria e uma hipótese. Explique por que GHz sozinho não resolve o diagnóstico.',
        { bonus: true, min: 130, hint: 'Observe uso de RAM, CPU, disco e GPU no cenário real.' }
      )
    ]
  ),
  lesson(
    2,
    'Uma oficina organizada',
    'Sistema operacional Windows',
    [
      'Conceitos básicos',
      'Área de trabalho e Iniciar',
      'Janelas e acessórios',
      'Pastas e sistemas de arquivos'
    ],
    [
      {
        title: 'Quem organiza a máquina?',
        text: 'O sistema operacional gerencia recursos e oferece serviços aos aplicativos. Na área de trabalho, ícones representam arquivos, pastas ou atalhos. O menu Iniciar permite localizar aplicativos e opções do sistema. Um atalho aponta para um item, sem duplicar o programa.'
      },
      {
        title: 'Janelas e ferramentas',
        text: 'Minimizar mantém o aplicativo aberto na barra de tarefas. Maximizar amplia a janela. Fechar encerra aquela janela, podendo exigir salvar alterações. Calculadora, Bloco de Notas e ferramentas de captura ajudam em tarefas cotidianas. Os nomes e posições variam entre versões do Windows.'
      },
      {
        title: 'Arquivos com endereço',
        text: 'Pastas organizam arquivos. Nome e extensão ajudam a identificar o tipo, como .txt, .docx e .xlsx. Um caminho indica a localização. NTFS e exFAT são exemplos de sistemas de arquivos. Mover muda o local; copiar cria outra cópia. Excluir para a Lixeira pode permitir recuperação, mas nem toda exclusão passa por ela.'
      }
    ],
    'Use o explorador simulado. Selecione o arquivo, abra a pasta destino e use Mover. No Windows real, pratique criar pasta, renomear e localizar um arquivo.',
    'Explique a diferença entre arquivo, atalho, pasta e sistema de arquivos. Proponha uma estrutura que permita localizar projetos por cliente e ano.',
    [
      task(
        'l2-files',
        'Resgate os arquivos da oficina',
        'files',
        160,
        'Organize desenho.pdf em Projetos, medidas.xlsx em Planilhas e relato.docx em Relatórios.',
        { hint: 'Selecione um arquivo e depois clique na pasta de destino. Pode repetir até ficar correto.' }
      ),
      task(
        'l2-window',
        'Uma janela sumiu',
        'choice',
        100,
        'Você minimizou a Calculadora. Como voltar a ela?',
        {
          options: [
            'Reinstalando o aplicativo.',
            'Selecionando seu ícone na barra de tarefas ou usando Alt+Tab.',
            'Apagando a pasta do programa.'
          ],
          answer: 1,
          explain: 'Minimizar mantém o aplicativo em execução. Alt+Tab alterna entre janelas.',
          hint: 'Minimizar é diferente de fechar.'
        }
      ),
      task(
        'l2-path',
        'Localize o documento',
        'choice',
        100,
        'Em C:\\Oficina\\Clientes\\Ana\\peca.pdf, qual é o nome completo do arquivo?',
        {
          options: ['Clientes', 'Ana', 'peca.pdf'],
          answer: 2,
          explain: 'O último item do caminho é o arquivo; as pastas organizam seu endereço.',
          hint: 'Procure o item com a extensão .pdf.'
        }
      ),
      task(
        'l2-bonus',
        'Plano de organização',
        'review',
        80,
        'Proponha três pastas para a oficina, dê dois exemplos de nomes de arquivo claros e explique como evitar perder a única cópia de um projeto.',
        {
          bonus: true,
          min: 130,
          hint: 'Inclua cliente, data ou versão no nome e pense em cópia de segurança.'
        }
      )
    ]
  ),
  lesson(
    3,
    'Textos que trabalham',
    'Editor de texto',
    ['Principais funções', 'Edição de textos'],
    [
      {
        title: 'Um documento legível',
        text: 'Editores de texto permitem escrever, selecionar, copiar, colar e revisar conteúdo. Fonte, tamanho e alinhamento mudam a apresentação. Estilos de títulos organizam a hierarquia. Um documento profissional tem conteúdo claro e formatação consistente.'
      },
      {
        title: 'Editar antes de enfeitar',
        text: 'Revise ortografia e sentido, separe parágrafos, use listas e confira a impressão. Ctrl+Z desfaz uma ação e Ctrl+S costuma salvar. Exportar para PDF ajuda a compartilhar o resultado, enquanto o arquivo editável facilita futuras alterações.'
      }
    ],
    'Escreva uma ordem de serviço curta no editor do laboratório. Use o campo de título, liste os serviços e destaque uma orientação importante.',
    'Melhore a acessibilidade do documento: títulos claros, bom contraste, linguagem direta e descrição de imagens em um editor completo.',
    [
      task(
        'l3-editor',
        'Ordem de serviço profissional',
        'editor',
        180,
        'Crie uma ordem de serviço com título, cliente, descrição do serviço e orientação de segurança. Ative a lista e destaque a orientação.',
        {
          hint: 'Use “Cliente:”, “Serviço:” e “Segurança:” no texto. Escreva pelo menos 100 caracteres. Os controles de lista e destaque precisam estar ativos.'
        }
      ),
      task(
        'l3-revision',
        'Conserte a frase',
        'text',
        100,
        'Reescreva corretamente: “Os equipamento precisa de manutencao preventiva.”',
        {
          answer: 'os equipamentos precisam de manutenção preventiva',
          hint: 'Revise o plural de equipamento e a concordância do verbo. Acentue manutenção.'
        }
      ),
      task(
        'l3-format',
        'Uma edição reversível',
        'choice',
        80,
        'Você apagou um parágrafo por engano. Qual atalho normalmente desfaz a ação?',
        {
          options: ['Ctrl+Z', 'Ctrl+P', 'Alt+F4'],
          answer: 0,
          explain: 'Ctrl+Z desfaz a ação recente em muitos editores.',
          hint: 'A função se chama Desfazer.'
        }
      ),
      task(
        'l3-bonus',
        'Revisão em dupla',
        'review',
        80,
        'Reescreva um aviso de manutenção com pelo menos duas orientações claras. Explique uma decisão de formatação e uma melhoria de acessibilidade.',
        {
          bonus: true,
          min: 150,
          hint: 'Compare a hierarquia dos títulos, a legibilidade e a clareza das instruções.'
        }
      )
    ]
  ),
  lesson(
    4,
    'A oficina em números',
    'Planilha eletrônica: fundamentos',
    ['Criar planilhas', 'Editar planilhas', 'Quatro operações', 'SOMA e MÉDIA'],
    [
      {
        title: 'Coordenadas e fórmulas',
        text: 'Uma célula fica no encontro de coluna e linha: B2 é a coluna B e linha 2. Um intervalo como B2:B4 reúne várias células. Fórmulas começam com =. Use +, -, * e / para adição, subtração, multiplicação e divisão. Parênteses mudam a prioridade.'
      },
      {
        title: 'Somar e comparar',
        text: '=SOMA(B2:B4) soma o intervalo. =MÉDIA(B2:B4) calcula a média aritmética dos valores numéricos. Formate títulos e unidades, confira referências e teste os resultados com um cálculo simples. Arrastar uma fórmula pode alterar suas referências relativas.'
      }
    ],
    'A planilha simula horas de manutenção. Observe os endereços, escreva a fórmula no campo e confira o cálculo. Erros podem ser corrigidos sem perder XP.',
    'Calcule custo total combinando horas e valor por hora. Explique a diferença entre média de horas e soma de horas.',
    [
      task(
        'l4-operations',
        'O orçamento em quatro operações',
        'operations',
        140,
        'Calcule os quatro valores do orçamento: 120 + 80, 500 - 150, 4 * 75 e 360 / 6.',
        { hint: 'Resolva uma operação por campo. A multiplicação usa * na planilha.' }
      ),
      task(
        'l4-sum',
        'Some as horas',
        'formula',
        110,
        'Na planilha, calcule em B5 o total de B2:B4 usando SOMA.',
        {
          sheet: 'hours',
          target: 'B5',
          expected: 12,
          required: 'SOMA',
          hint: 'A fórmula começa com =SOMA e recebe o intervalo entre parênteses.'
        }
      ),
      task('l4-average', 'Encontre a média', 'formula', 110, 'Calcule em B6 a média de B2:B4 usando MÉDIA.', {
        sheet: 'hours',
        target: 'B6',
        expected: 4,
        required: 'MEDIA',
        hint: 'Use =MÉDIA(B2:B4). A média divide o total pela quantidade de valores.'
      }),
      task(
        'l4-bonus',
        'Uma célula que muda tudo',
        'review',
        80,
        'Explique como montaria uma planilha de orçamento com quantidade, preço unitário e total. Dê uma fórmula com referências de células e explique o efeito de alterar uma quantidade.',
        {
          bonus: true,
          min: 130,
          hint: 'Se B2 guarda a quantidade e C2 o preço, pense no que deve entrar em D2.'
        }
      )
    ]
  ),
  lesson(
    5,
    'Decisões automáticas',
    'Planilha eletrônica: funções',
    ['Função SE', 'Função SOMASE', 'Função PROCV'],
    [
      {
        title: 'SE: duas possibilidades',
        text: '=SE(B2>=7;"Aprovado";"Revisar") testa uma condição e retorna um resultado para verdadeiro e outro para falso. Textos ficam entre aspas. O separador pode variar conforme o idioma do programa; neste laboratório usamos ponto e vírgula.'
      },
      {
        title: 'SOMASE: somar com critério',
        text: '=SOMASE(A2:A4;"Mecânica";B2:B4) procura o critério na coluna A e soma os valores correspondentes da coluna B. O intervalo do critério e o intervalo da soma precisam ter dimensões compatíveis.'
      },
      {
        title: 'PROCV: buscar em uma tabela',
        text: '=PROCV("P02";A2:C4;3;FALSO) busca P02 na primeira coluna e retorna a terceira coluna da mesma linha. FALSO solicita correspondência exata. O laboratório trabalha apenas com busca exata, evitando resultados aproximados inesperados.'
      }
    ],
    'Leia a pergunta e a tabela antes de escrever a fórmula. Identifique o critério, o intervalo e o resultado esperado.',
    'Explique o que aconteceria se o código não existisse e por que referências fixas, como $A$2:$C$4, ajudam ao copiar fórmulas.',
    [
      task(
        'l5-if',
        'Controle de inspeção',
        'formula',
        120,
        'Em C2, use SE para retornar "Revisar" quando B2 for menor que 7 e "Aprovado" caso contrário.',
        {
          sheet: 'grades',
          target: 'C2',
          expected: 'Revisar',
          required: 'SE',
          hint: 'Estrutura: =SE(teste;resultado_se_verdadeiro;resultado_se_falso). Teste B2<7.'
        }
      ),
      task(
        'l5-sumif',
        'Horas da mecânica',
        'formula',
        120,
        'Use SOMASE para somar as horas da categoria "Mecânica" em A2:B4.',
        {
          sheet: 'categories',
          target: 'B5',
          expected: 8,
          required: 'SOMASE',
          hint: 'Critérios em A2:A4, texto "Mecânica" e valores em B2:B4.'
        }
      ),
      task(
        'l5-vlookup',
        'Encontre a peça P02',
        'formula',
        120,
        'Use PROCV para buscar o preço do código "P02" em A2:C4, com correspondência exata.',
        {
          sheet: 'parts',
          target: 'C5',
          expected: 80,
          required: 'PROCV',
          hint: 'Preço é a terceira coluna. Use FALSO no último argumento.'
        }
      ),
      task(
        'l5-bonus',
        'Auditoria de uma busca',
        'review',
        80,
        'Um colega omitiu o último argumento do PROCV e recebeu um preço errado. Explique a diferença entre busca aproximada e exata e como conferiria a tabela.',
        {
          bonus: true,
          min: 130,
          hint: 'Na busca exata, um código ausente deve ser identificado como ausente, sem escolher um vizinho.'
        }
      )
    ]
  ),
  lesson(
    6,
    'Pequenas automações',
    'Planilha eletrônica: macros',
    ['Conceitos de macro', 'Criação de macros'],
    [
      {
        title: 'Uma sequência que se repete',
        text: 'Macro é uma sequência de ações para automatizar uma tarefa. No Excel para desktop, o gravador pode registrar ações e gerar VBA. Planeje, grave uma sequência pequena, pare a gravação e teste em uma cópia. Arquivos .xlsm podem conter macros; .xlsx não preserva VBA.'
      },
      {
        title: 'Automação com verificação',
        text: 'Este laboratório simula blocos de uma macro, sem executar VBA. Uma macro real pode alterar muitos dados rapidamente. Revise o código e a origem antes de executar. Recursos de gravação e VBA variam por aplicativo; o Excel para a Web não executa VBA.'
      }
    ],
    'Ordene os blocos antes de executar a simulação. Observe o relatório antes e depois e identifique a ação repetitiva.',
    'Descreva quais referências devem ser relativas ou absolutas e como testaria a macro em uma planilha com mais linhas.',
    [
      task(
        'l6-macro',
        'Programe o fechamento do relatório',
        'macro',
        180,
        'Ordene os blocos para formatar o relatório e salvar uma cópia sem alterar o original.',
        {
          items: ['Salvar cópia', 'Aplicar cabeçalho', 'Abrir cópia de trabalho', 'Calcular total'],
          answer: ['Abrir cópia de trabalho', 'Aplicar cabeçalho', 'Calcular total', 'Salvar cópia'],
          hint: 'Comece por uma cópia. O total deve ser calculado antes de salvar o resultado.'
        }
      ),
      task(
        'l6-file',
        'Um formato que preserva VBA',
        'choice',
        100,
        'Qual formato de pasta de trabalho do Excel pode preservar macros VBA?',
        {
          options: ['.xlsx', '.xlsm', '.txt'],
          answer: 1,
          explain: '.xlsm é uma pasta de trabalho habilitada para macros. .xlsx não preserva VBA.',
          hint: 'A letra m indica macro.'
        }
      ),
      task(
        'l6-test',
        'Automação confiável',
        'choice',
        80,
        'Antes de executar uma macro nova em registros importantes, o que fazer?',
        {
          options: [
            'Executar no único original.',
            'Conferir a origem e testar em uma cópia.',
            'Desativar toda proteção permanentemente.'
          ],
          answer: 1,
          explain: 'Testes em cópias e revisão da origem ajudam a evitar alterações indesejadas.',
          hint: 'Pense no teste de uma máquina antes de colocá-la em produção.'
        }
      ),
      task(
        'l6-bonus',
        'Seu plano de macro',
        'review',
        80,
        'Descreva uma tarefa repetitiva da oficina e quatro passos de uma macro que a automatize. Inclua uma forma de conferir o resultado e um plano para recuperar o original.',
        {
          bonus: true,
          min: 160,
          hint: 'Exemplo: formatar relatórios semanais com cabeçalho, totais e cópia de saída.'
        }
      )
    ]
  ),
  lesson(
    7,
    'Ideias que aparecem',
    'Apresentações em slides',
    ['Criação de slides', 'Textos, imagens e vídeos'],
    [
      {
        title: 'Um slide, uma ideia',
        text: 'Uma apresentação precisa de abertura, desenvolvimento e fechamento. Títulos orientam o público. Texto curto, contraste e tamanho legível ajudam na projeção. Imagens precisam ter relação com o assunto e descrição quando necessário.'
      },
      {
        title: 'Mídia com propósito',
        text: 'Vídeos podem mostrar um processo difícil de explicar com texto. Verifique duração, áudio, conexão e permissões de uso. Em uma apresentação completa, teste os arquivos no computador da sala. Transições discretas ajudam a marcar mudanças sem competir com a explicação.'
      }
    ],
    'Monte três slides no laboratório, com título, texto e uma imagem escolhida. Na aula presencial, reproduza o resultado no PowerPoint ou editor disponível.',
    'Use a descrição da imagem para explicar uma informação que não aparece no texto. Planeje um vídeo curto, com pergunta de observação para a turma.',
    [
      task(
        'l7-slides',
        'Três slides sobre manutenção',
        'slides',
        180,
        'Crie abertura, desenvolvimento e conclusão. Inclua uma imagem com descrição e um link HTTPS de vídeo no slide de desenvolvimento.',
        {
          hint: 'Use títulos com pelo menos 4 caracteres e textos com pelo menos 25. Selecione uma imagem e escreva sua descrição. O vídeo será um link, sem reprodução automática.'
        }
      ),
      task(
        'l7-media',
        'Mídia que ensina',
        'choice',
        100,
        'Qual escolha ajuda o público a entender um procedimento?',
        {
          options: [
            'Um vídeo curto, testado antes, com uma pergunta de observação.',
            'Vídeo longo sem relação com a explicação.',
            'Texto pequeno para caber tudo no slide.'
          ],
          answer: 0,
          explain: 'A mídia deve servir à explicação, e precisa ser testada no ambiente de apresentação.',
          hint: 'Pense em uma instrução clara antes do vídeo.'
        }
      ),
      task('l7-sequence', 'Organize a narrativa', 'order', 80, 'Organize as partes da apresentação.', {
        items: ['Conclusão e orientação', 'Explicação do processo', 'Abertura e objetivo'],
        answer: ['Abertura e objetivo', 'Explicação do processo', 'Conclusão e orientação'],
        hint: 'Primeiro diga o objetivo. Termine com o que o público deve levar.'
      }),
      task(
        'l7-bonus',
        'Roteiro de vídeo',
        'review',
        80,
        'Escolha um processo de mecânica e descreva um vídeo curto que o ensine. Inclua o objetivo, o que os alunos devem observar e uma alternativa caso o vídeo não funcione.',
        {
          bonus: true,
          min: 140,
          hint: 'Uma sequência de fotos ou demonstração oral pode ser o plano alternativo.'
        }
      )
    ]
  ),
  lesson(
    8,
    'Sua ideia em cena',
    'Projeto de apresentação: tema livre',
    ['Planejar o tema', 'Construir a apresentação', 'Apresentar e revisar'],
    [
      {
        title: 'Um projeto com público',
        text: 'Escolha um tema que você conheça ou queira pesquisar. Defina para quem vai falar, o objetivo e uma pergunta principal. Separe o que você sabe do que precisa verificar. Registre as fontes de textos, imagens e dados.'
      },
      {
        title: 'Uma apresentação que pode melhorar',
        text: 'Ensaiar ajuda a ajustar tempo, clareza e transições. Peça ao colega um ponto claro e uma sugestão concreta. A avaliação considera organização, domínio do tema, legibilidade e uso responsável de fontes, com espaço para revisão.'
      }
    ],
    'Preencha o roteiro do projeto antes de montar os slides. Use as três partes de narrativa da aula anterior como ponto de partida.',
    'Antecipe duas perguntas do público e prepare uma explicação ou exemplo para respondê-las.',
    [
      task(
        'l8-plan',
        'Planeje antes de apresentar',
        'project',
        160,
        'Registre tema, público, objetivo, roteiro e fontes. Envie para avaliação do professor.',
        {
          review: true,
          hint: 'O roteiro deve ter começo, desenvolvimento e fechamento. Use ao menos uma fonte verificável.'
        }
      ),
      task(
        'l8-rehearse',
        'Ensaio com evidências',
        'review',
        120,
        'Registre o tempo do ensaio, uma dificuldade encontrada e duas alterações que fará na apresentação. Você pode incluir um link HTTPS de visualização do trabalho.',
        {
          min: 150,
          hint: 'Uma mudança deve melhorar o conteúdo e outra deve melhorar a leitura ou a apresentação.'
        }
      ),
      task(
        'l8-peer',
        'Feedback que ajuda',
        'choice',
        80,
        'Qual devolutiva permite ao colega melhorar o trabalho?',
        {
          options: [
            '“Ficou ruim.”',
            '“No slide 2, aumente a fonte e separe a explicação em duas etapas.”',
            '“Está tudo perfeito”, sem observar os slides.'
          ],
          answer: 1,
          explain: 'O feedback útil identifica um ponto e sugere uma mudança específica.',
          hint: 'Uma sugestão precisa indicar onde e como melhorar.'
        }
      ),
      task(
        'l8-bonus',
        'Perguntas do público',
        'review',
        80,
        'Escreva duas perguntas que alguém poderia fazer sobre sua apresentação e suas respostas. Explique em qual fonte ou exemplo você se apoiou.',
        { bonus: true, min: 160, hint: 'Inclua uma pergunta de comparação e outra de aplicação prática.' }
      )
    ]
  ),
  lesson(
    9,
    'Dados com endereço',
    'Fundamentos de bancos de dados',
    ['Conceitos básicos', 'Criação de banco de dados'],
    [
      {
        title: 'Uma tabela com estrutura',
        text: 'Um banco de dados organiza informações para consulta e atualização. Em tabelas relacionais, linhas representam registros e colunas representam atributos. Uma chave primária identifica cada registro. Tipos de dados, como INTEGER e TEXT, ajudam a manter consistência.'
      },
      {
        title: 'Relacionamentos e consultas',
        text: 'Uma tabela de serviços pode referenciar um cliente por uma chave estrangeira. Isso evita repetir todos os dados do cliente em cada serviço. SELECT consulta dados; WHERE filtra. Neste laboratório, comandos operam apenas em dados fictícios e a criação usa um construtor de tabela.'
      }
    ],
    'Monte a estrutura de uma tabela de peças. Defina uma chave primária e selecione tipos compatíveis. Depois consulte o estoque fictício.',
    'Modele clientes e ordens de serviço. Explique o que acontece quando o nome de um cliente muda e onde a atualização deveria ocorrer.',
    [
      task(
        'l9-schema',
        'Construa o catálogo de peças',
        'database',
        160,
        'Crie a tabela pecas com id INTEGER (chave primária), nome TEXT e estoque INTEGER. Depois confira os registros fictícios.',
        { hint: 'IDs devem ser únicos. Estoque deve permitir cálculo, portanto use um tipo numérico.' }
      ),
      task(
        'l9-query',
        'Quais peças estão acabando?',
        'sql',
        120,
        'Consulte todos os campos da tabela pecas onde estoque é menor que 5.',
        {
          hint: 'Estrutura: SELECT * FROM pecas WHERE estoque < 5; O simulador aceita apenas essa família de consulta, sem executar SQL no servidor.'
        }
      ),
      task(
        'l9-key',
        'Um código que identifica',
        'choice',
        80,
        'Qual campo é mais adequado como chave primária de uma tabela de peças?',
        {
          options: [
            'Um id único para cada peça.',
            'A cor, que pode se repetir.',
            'O nome do fabricante, que pode se repetir.'
          ],
          answer: 0,
          explain: 'A chave primária identifica cada registro sem repetição nem valor nulo.',
          hint: 'Duas peças podem ter a mesma cor ou fabricante.'
        }
      ),
      task(
        'l9-bonus',
        'Relacione clientes e serviços',
        'review',
        80,
        'Proponha campos para tabelas de clientes e de serviços. Identifique a chave primária de cada uma e a chave estrangeira que liga os registros. Explique por que evitar repetir o endereço em cada serviço.',
        {
          bonus: true,
          min: 160,
          hint: 'A ordem de serviço pode guardar cliente_id para apontar para o cliente.'
        }
      )
    ]
  ),
  lesson(
    10,
    'A missão de encerramento',
    'Revisão e avaliação final',
    ['Revisão integrada', 'Preparação para a prova', 'Registro da avaliação oficial'],
    [
      {
        title: 'Revisar com situações reais',
        text: 'Revise o caminho dos dados, organização de arquivos, documentos, fórmulas, automações, apresentações e bancos. Ao resolver uma questão, explique o raciocínio e confira as unidades e referências.'
      },
      {
        title: 'A avaliação da disciplina',
        text: 'Os desafios abaixo são uma revisão autoral, não a Prova Padrão Grau Técnico. O professor aplica a prova oficial conforme as regras da instituição e pode registrar o resultado no painel. XP representa participação e missões, sem substituir a nota da disciplina.'
      }
    ],
    'Responda sem pressa e retome as explicações quando necessário. As tentativas não retiram XP.',
    'Explique como uma ordem de serviço poderia passar por todos os aplicativos estudados sem perder organização e rastreabilidade.',
    [
      task(
        'l10-flow',
        'Do sensor ao relatório',
        'order',
        120,
        'Ordene o fluxo simplificado de aquisição de dados.',
        {
          items: ['Exibir o resultado', 'Ler o sensor', 'Processar o valor', 'Armazenar o registro'],
          answer: ['Ler o sensor', 'Processar o valor', 'Armazenar o registro', 'Exibir o resultado'],
          hint: 'Primeiro a informação entra. Depois é processada, registrada e exibida.'
        }
      ),
      task(
        'l10-formula',
        'Revisão de fórmulas',
        'choice',
        120,
        'B2, B3 e B4 contêm 2, 4 e 6. Qual fórmula retorna 4?',
        {
          options: ['=SOMA(B2:B4)', '=MÉDIA(B2:B4)', '=B2*B4'],
          answer: 1,
          explain: 'A média é (2 + 4 + 6) / 3 = 4.',
          hint: 'Some os valores e divida pela quantidade.'
        }
      ),
      task(
        'l10-integrated',
        'Explique sua oficina digital',
        'review',
        120,
        'Descreva como organizar uma ordem de serviço usando pastas, documento, planilha e banco de dados. Cite um cuidado com salvamento e explique a diferença entre XP e nota oficial.',
        { min: 180, hint: 'Pense no nome do arquivo, dados calculados, cliente e número único da ordem.' }
      ),
      task(
        'l10-bonus',
        'Carta para o próximo aluno',
        'review',
        80,
        'Escreva três dicas que dariam segurança a alguém que nunca usou computador. Conte também uma habilidade que deseja continuar praticando.',
        {
          bonus: true,
          min: 150,
          hint: 'Use exemplos concretos e acolhedores, sem supor conhecimento anterior.'
        }
      )
    ]
  )
];
const sheets = {
  hours: [
    ['Serviço', 'Horas'],
    ['Torno', 2],
    ['Fresa', 4],
    ['Inspeção', 6]
  ],
  grades: [
    ['Inspeção', 'Nota', 'Situação'],
    ['Peça A', 6, ''],
    ['Peça B', 8, ''],
    ['Peça C', 9, '']
  ],
  categories: [
    ['Área', 'Horas'],
    ['Mecânica', 3],
    ['Elétrica', 4],
    ['Mecânica', 5]
  ],
  parts: [
    ['Código', 'Peça', 'Preço'],
    ['P01', 'Rolamento', 50],
    ['P02', 'Correia', 80],
    ['P03', 'Eixo', 120]
  ]
};
require('./universal.cjs').universalize(course, sheets);
// A partir da Aula 3, atividades de texto livre viram múltipla escolha (sem correção manual).
require('./objective-missions.cjs').applyObjectiveMissions(course);
function publicLesson(l) {
  return { ...l, tasks: l.tasks.map(({ answer, expected, explain, ...t }) => t) };
}
module.exports = {
  course,
  sheets,
  publicLesson,
  findTask: id => course.flatMap(l => l.tasks.map(t => ({ ...t, lesson: l.id }))).find(t => t.id === id)
};
