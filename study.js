'use strict';
let studyIndex = 0,
  studyRuntime = {},
  studyTimer = null,
  studySeconds = 600;
function studyKey(suffix) {
  return `interface-study:${state.student?.id || 'teacher'}:${activeLesson.legacy_lesson_id ?? activeLesson.id}:${suffix}`;
}
function readStudy() {
  try {
    let p = JSON.parse(localStorage.getItem(studyKey('path')) || '{}');
    return {
      last: Number.isInteger(p.last) ? p.last : 0,
      visited: Array.isArray(p.visited) ? p.visited.filter(Number.isInteger) : []
    };
  } catch {
    return { last: 0, visited: [] };
  }
}
function writeStudy(index) {
  let p = readStudy();
  p.last = index;
  if (!p.visited.includes(index)) p.visited.push(index);
  try {
    localStorage.setItem(studyKey('path'), JSON.stringify(p));
  } catch {}
}
function stopStudyTimer() {
  if (studyTimer) clearInterval(studyTimer);
  studyTimer = null;
}
function studyLanding() {
  stopStudyTimer();
  view = 'lesson';
  activeTask = null;
  const l = activeLesson,
    p = readStudy();
  if (!l.study) {
    $('#screen').innerHTML =
      '<section class="page"><h2>Atualize a aplicação para abrir o conteúdo ampliado.</h2><button class="text-btn" data-route="home">← Voltar</button></section>';
    return;
  }
  const count = l.study.blocks.length,
    resume = Math.min(count - 1, Math.max(0, p.last));
  $('#screen').innerHTML =
    `<section class="page learning-landing"><button class="text-btn" data-route="home">← Mapa do curso</button><div class="eyebrow">AULA ${String(lessonNumber(l)).padStart(2, '0')} / INFORMÁTICA PARA TODOS</div><div class="learning-hero"><div><h1>${e(l.title)}</h1><p class="lead">${e(l.subtitle)}</p><div class="button-row"><button class="primary" data-study="${resume}">${p.visited.length ? 'Continuar estudo' : 'Começar a aula'} ↗</button><button class="ghost" id="jump-missions">Ir para as missões com XP ↓</button></div></div><div class="learning-stamp"><strong>180<small>MINUTOS</small></strong><span>EXPLICAÇÃO + PRÁTICA</span><p>${count} estações de estudo<br>4 missões com XP</p></div></div><div class="learning-goals"><span class="eyebrow">O QUE VOCÊ VAI CONSEGUIR FAZER</span><ul>${l.study.objectives.map(o => `<li>${e(o)}</li>`).join('')}</ul></div><div class="lesson-tabs"><button class="mode-btn ${guide ? 'selected' : ''}" id="guided">◎ Modo guiado</button><button class="mode-btn ${!guide ? 'selected' : ''}" id="independent">↗ Explorar com autonomia</button><button class="text-btn" id="agenda">Roteiro dos 180 minutos ◷</button></div><div class="callout">${e(guide ? l.practice : l.stretch)}<p class="small">Os tempos incluem explicação, experimentos, discussão e prática individual. As estações são estudo livre; as recompensas ficam nas missões com XP.</p></div><div class="section-line"><div><div class="eyebrow">ESTUDAR, EXPERIMENTAR, EXPLICAR</div><h2>O percurso desta aula.</h2></div><span class="muted small">${p.visited.length} de ${count} estações exploradas neste navegador</span></div><div class="study-grid">${l.study.blocks.map((b, i) => `<button class="study-card ${b.pause ? 'break-card' : ''}" data-study="${i}"><span class="card-top"><span>${b.pause ? '◷ PAUSA' : 'ESTAÇÃO ' + String(i + 1).padStart(2, '0')}</span></span><h3>${e(b.title)}</h3><p>${e(b.text[0].slice(0, 130))}…</p><span class="card-bottom">${p.visited.includes(i) ? 'Explorar novamente ↗' : 'Abrir estação ↗'}${b.experiment ? '<span>LABORATÓRIO</span>' : ''}</span></button>`).join('')}</div><div class="section-line" id="lesson-missions"><div><div class="eyebrow">REGISTRE SUAS CONQUISTAS</div><h2>Missões com XP.</h2></div><span class="muted">${lessonProgress(l.id)} / ${l.tasks.length} aprovadas</span></div><div class="task-grid">${l.tasks
      .map((t, i) => {
        const p = progressFor(t.id);
        return `<button class="task-card ${t.bonus ? 'bonus' : ''}" data-task="${t.id}"><div class="card-top"><span>${t.bonus ? '✦ BÔNUS OPCIONAL' : 'MISSÃO 0' + (i + 1)}</span><span>${p?.status === 'approved' ? `+${p.xp} XP` : p?.wrong_attempts ? `${p.available_xp} de ${t.xp} XP` : `+${t.xp} XP`}</span></div><h3>${e(t.title)}</h3><p>${e(t.prompt)}</p><span class="task-state">${p ? labelStatus(p.status) : 'Começar missão ↗'}</span></button>`;
      })
      .join(
        ''
      )}</div><details class="quick-map"><summary>Mapa rápido dos conceitos</summary>${l.concept.map(c => `<h3>${e(c.title)}</h3><p>${e(c.text)}</p>`).join('')}</details><div class="discussion"><span>APRENDER EM RITMOS DIFERENTES</span><h3>Primeiro entenda. Depois explique.</h3><p>Quem está começando pode repetir os experimentos com apoio. Quem já domina o básico pode justificar decisões, testar outros casos e fazer o aprofundamento. Nas duplas, alternem quem opera e quem orienta.</p></div></section>`;
  $('#guided').onclick = () => {
    guide = true;
    studyLanding();
  };
  $('#independent').onclick = () => {
    guide = false;
    studyLanding();
  };
  $('#agenda').onclick = () => agenda(l);
  $('#jump-missions').onclick = () => $('#lesson-missions').scrollIntoView({ behavior: 'smooth' });
}
function studyBlock(index) {
  if (busy) return toast('Aguarde a confirmação da entrega.');
  if (!activeLesson?.study) return;
  stopStudyTimer();
  studyIndex = Math.max(0, Math.min(activeLesson.study.blocks.length - 1, index));
  writeStudy(studyIndex);
  studyRuntime = {};
  view = 'study';
  activeTask = null;
  const l = activeLesson,
    b = l.study.blocks[studyIndex];
  let note = '';
  try {
    note = localStorage.getItem(studyKey('note:' + b.id)) || '';
  } catch {}
  $('#screen').innerHTML =
    `<section class="page study-page"><div class="reader-top"><button class="text-btn" id="back-course">← Visão geral da Aula ${lessonNumber(l)}</button><span class="pill">ESTUDO LIVRE / SEM DESCONTO DE XP</span></div><nav class="reader-path" aria-label="Estações da aula">${l.study.blocks.map((s, i) => `<button class="${i === studyIndex ? 'selected' : ''}" data-study="${i}" aria-label="Estação ${i + 1}: ${e(s.title)}" ${i === studyIndex ? 'aria-current="step"' : ''}>${i + 1}</button>`).join('')}</nav><div class="eyebrow">ESTAÇÃO ${String(studyIndex + 1).padStart(2, '0')} / ESTUDO E PRÁTICA</div><h1>${e(b.title)}</h1><div class="reader-layout"><article class="reading-copy">${b.text.map(t => `<p>${e(t)}</p>`).join('')}${b.example ? `<div class="worked-example"><div class="eyebrow">EXEMPLO RESOLVIDO</div><h3>${e(b.example.title)}</h3><p>${e(b.example.text)}</p></div>` : ''}${b.table ? studyTable(b.table) : ''}</article><aside class="practice-rail"><span class="eyebrow">AGORA É COM VOCÊ</span><h3>Uma prática por vez.</h3>${b.steps ? `<ol>${b.steps.map(t => `<li>${e(t)}</li>`).join('')}</ol>` : '<p>Faça a pausa e retome na próxima estação.</p>'}${b.advanced ? `<details ${!guide ? 'open' : ''}><summary>↗ Para ir além</summary><p>${e(b.advanced)}</p></details>` : ''}</aside></div>${b.experiment ? `<div class="study-lab" id="experiment-${b.experiment}"></div>` : ''}${b.secondExperiment ? `<div class="study-lab" id="experiment-${b.secondExperiment}"></div>` : ''}${b.pause ? '<div class="break-timer"><span class="eyebrow">PAUSA DE 10 MINUTOS</span><strong id="study-time">10:00</strong><div class="button-row"><button class="primary" id="start-study-timer">Iniciar pausa</button><button class="ghost" id="reset-study-timer">Reiniciar</button></div><p class="muted small">O cronômetro não avança a aula automaticamente.</p></div>' : ''}${b.check ? `<div class="study-check"><div><span class="eyebrow">PARE E EXPLIQUE</span><h3>${e(b.check.question)}</h3></div><details><summary>Conferir o raciocínio</summary><p>${e(b.check.answer)}</p></details></div>` : ''}${
      b.missions?.length
        ? `<div class="related-missions"><div><span class="eyebrow">PRONTO PARA REGISTRAR?</span><h3>Conecte a prática às suas missões.</h3></div><div class="button-row">${b.missions
            .map(id => l.tasks.find(t => t.id === id))
            .filter(Boolean)
            .map(t => `<button class="ghost" data-task="${t.id}">${e(t.title)} · +${t.xp} XP ↗</button>`)
            .join('')}</div></div>`
        : ''
    }<details class="study-notebook"><summary>Meu caderno desta estação</summary><label>Registre uma descoberta, teste ou dúvida<textarea id="study-note" rows="4" maxlength="5000" placeholder="Minha previsão foi... Ao testar, percebi que...">${e(note)}</textarea></label><small>Anotações salvas somente neste navegador. Não são uma entrega ao professor.</small><button class="text-btn" id="download-notes">Baixar o caderno desta aula ↓</button></details><div class="reader-navigation"><button class="ghost" data-study="${studyIndex - 1}" ${studyIndex === 0 ? 'disabled' : ''}>← Estação anterior</button><span>${studyIndex + 1} de ${l.study.blocks.length}</span>${studyIndex === l.study.blocks.length - 1 ? '<button class="primary" id="finish-study">Voltar às missões ↗</button>' : `<button class="primary" data-study="${studyIndex + 1}">Próxima estação →</button>`}</div><details class="study-sources"><summary>Referências para continuar estudando</summary><a href="https://www.computerhistory.org/timeline/computers/" target="_blank" rel="noreferrer">Computer History Museum · Evolução dos computadores ↗</a><a href="https://pml.nist.gov/cuu/Units/binary.html" target="_blank" rel="noreferrer">NIST · Unidades decimais e binárias ↗</a><a href="https://support.microsoft.com/pt-br" target="_blank" rel="noreferrer">Microsoft · Recursos de Windows e aplicativos ↗</a></details></section>`;
  $('#back-course').onclick = lessonPage;
  if ($('#finish-study'))
    $('#finish-study').onclick = () => {
      lessonPage();
      $('#lesson-missions').scrollIntoView({ behavior: 'smooth' });
    };
  $('#study-note').oninput = ev => {
    try {
      localStorage.setItem(studyKey('note:' + b.id), ev.target.value);
    } catch {}
  };
  $('#download-notes').onclick = downloadStudyNotes;
  if (b.experiment) renderStudyExperiment(b.experiment);
  if (b.secondExperiment) renderStudyExperiment(b.secondExperiment);
  if (b.pause) breakTimer();
  window.scrollTo(0, 0);
  $('#screen').focus?.({ preventScroll: true });
}
function studyTable(t) {
  return `<div class="table-scroll study-table"><table><thead><tr>${t.headers.map(h => `<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function downloadStudyNotes() {
  let text = `INTERFACE — CADERNO DA AULA ${lessonNumber(activeLesson)}\n${activeLesson.title}\n\n`;
  for (const b of activeLesson.study.blocks) {
    let note = '';
    try {
      note = localStorage.getItem(studyKey('note:' + b.id)) || '';
    } catch {}
    text += b.title + '\n' + (note || 'Sem anotação.') + '\n\n';
  }
  downloadText('caderno-aula-' + lessonNumber(activeLesson) + '.txt', text);
}
function breakTimer() {
  studySeconds = 600;
  const display = () => {
    if ($('#study-time'))
      $('#study-time').textContent =
        String(Math.floor(studySeconds / 60)).padStart(2, '0') +
        ':' +
        String(studySeconds % 60).padStart(2, '0');
  };
  $('#start-study-timer').onclick = () => {
    if (studyTimer) {
      stopStudyTimer();
      $('#start-study-timer').textContent = 'Continuar pausa';
    } else {
      if (studySeconds === 0) studySeconds = 600;
      studyTimer = setInterval(() => {
        studySeconds = Math.max(0, studySeconds - 1);
        display();
        if (!studySeconds) {
          stopStudyTimer();
          if ($('#start-study-timer')) $('#start-study-timer').textContent = 'Pausa concluída';
          toast('Pausa concluída. Retome quando estiver pronto.');
        }
      }, 1000);
      $('#start-study-timer').textContent = 'Pausar cronômetro';
    }
  };
  $('#reset-study-timer').onclick = () => {
    stopStudyTimer();
    studySeconds = 600;
    display();
    $('#start-study-timer').textContent = 'Iniciar pausa';
  };
}
function labHeading(tag, title, text) {
  return `<div class="eyebrow">${tag} / LABORATÓRIO LIVRE</div><h2>${title}</h2><p class="muted">${text}</p>`;
}
function renderStudyExperiment(kind) {
  const host = $('#experiment-' + kind);
  if (!host) return;
  if (kind === 'timeline') {
    const events = [
      [
        '1820–1840',
        'Projetos e algoritmos',
        'Engrenagens, máquinas de cálculo e projetos programáveis antecederam a computação eletrônica. As notas de Ada Lovelace de 1843 discutem um algoritmo para a Máquina Analítica.',
        '⚙'
      ],
      [
        '1946',
        'Computação com válvulas',
        'O ENIAC foi apresentado publicamente em 1946. O tamanho e a forma de programar eram muito diferentes dos equipamentos pessoais atuais.',
        '▥'
      ],
      [
        '1947',
        'Transistor',
        'O transistor abriu caminho para substituir válvulas em muitos usos, favorecendo integração, menor consumo e novos projetos.',
        '⌁'
      ],
      [
        'Anos 1960',
        'Circuitos integrados',
        'Componentes reunidos em uma estrutura semicondutora permitiram aumentar a complexidade e reduzir montagens individuais.',
        '▦'
      ],
      [
        '1971',
        'Microprocessador',
        'O Intel 4004 é um marco comercial da integração de funções da CPU em um chip.',
        '▣'
      ],
      [
        'Depois',
        'Uso pessoal e conectividade',
        'Computadores pessoais, redes e dispositivos móveis ampliaram os contextos de uso. Nenhum único ano separa todos esses processos.',
        '◎'
      ]
    ];
    studyRuntime.timeline ??= 0;
    let a = events[studyRuntime.timeline];
    host.innerHTML =
      labHeading(
        'EXPLORADOR HISTÓRICO',
        'O que você levaria de uma época para outra?',
        'Escolha um marco e compare o que mudou na tecnologia e na experiência de uso.'
      ) +
      `<div class="history-buttons">${events.map((t, i) => `<button class="ghost ${i === studyRuntime.timeline ? 'selected' : ''}" data-era-study="${i}">${t[0]}</button>`).join('')}</div><div class="history-scene"><span>${a[3]}</span><div><small>${a[0]}</small><h3>${a[1]}</h3><p>${a[2]}</p></div></div>`;
    $$('[data-era-study]').forEach(
      b =>
        (b.onclick = () => {
          studyRuntime.timeline = +b.dataset.eraStudy;
          renderStudyExperiment(kind);
        })
    );
    return;
  }
  if (kind === 'components') {
    const components = [
      [
        'CPU',
        'Executa instruções e coordena operações junto aos demais recursos.',
        'Em uma fórmula, realiza operações para obter um resultado.'
      ],
      [
        'RAM',
        'Mantém programas e dados em uso; seu conteúdo usual é volátil.',
        'Permite trabalhar com o documento e várias tarefas abertas.'
      ],
      ['SSD / HD', 'Armazena dados de forma persistente.', 'Guarda a cópia salva para reabrir depois.'],
      [
        'Placa-mãe',
        'Interliga componentes por interfaces e padrões compatíveis.',
        'Permite comunicação entre CPU, RAM e dispositivos.'
      ],
      [
        'GPU',
        'Executa muitas operações em paralelo, incluindo tarefas gráficas compatíveis.',
        'Ajuda a compor imagens ou processar tarefas apropriadas.'
      ],
      [
        'Fonte',
        'Fornece energia adequada aos componentes.',
        'Alimenta a operação; não é um dispositivo de armazenamento.'
      ]
    ];
    studyRuntime.component ??= 0;
    let c = components[studyRuntime.component];
    host.innerHTML =
      labHeading(
        'MAPA DO EQUIPAMENTO',
        'Cada componente tem um papel.',
        'Escolha um elemento e relacione sua função a uma tarefa cotidiana.'
      ) +
      `<div class="component-study"><div class="component-tiles">${components.map((x, i) => `<button class="ghost ${i === studyRuntime.component ? 'selected' : ''}" data-component-study="${i}"><span>${['▣', '▥', '▤', '▦', '▧', '⏻'][i]}</span>${x[0]}</button>`).join('')}</div><div class="component-explanation"><h3>${c[0]}</h3><p>${c[1]}</p><div class="insight">${c[2]}</div></div></div>`;
    $$('[data-component-study]').forEach(
      b =>
        (b.onclick = () => {
          studyRuntime.component = +b.dataset.componentStudy;
          renderStudyExperiment(kind);
        })
    );
    return;
  }
  if (kind === 'cpu') {
    const stages = [
      [
        'Buscar',
        'A instrução de soma e os dados necessários ficam disponíveis para o processamento.',
        '12 + 8 = ?'
      ],
      [
        'Decodificar',
        'A unidade de controle identifica a operação solicitada pelo programa.',
        'OPERAÇÃO: SOMAR'
      ],
      ['Executar', 'A unidade aritmética realiza a operação com os valores 12 e 8.', '12 + 8 = 20'],
      [
        'Disponibilizar',
        'O resultado pode ser utilizado pela próxima instrução, mostrado ou gravado conforme o programa.',
        'RESULTADO: 20'
      ]
    ];
    studyRuntime.cpu ??= 0;
    let n = studyRuntime.cpu,
      s = stages[n];
    host.innerHTML =
      labHeading(
        'CICLO DE INSTRUÇÃO',
        'Uma soma não acontece por mágica.',
        'Este é um modelo simplificado: processadores reais podem sobrepor e paralelizar etapas.'
      ) +
      `<div class="cpu-steps">${stages.map((a, i) => `<button class="${n === i ? 'selected' : ''}" data-cpu-stage="${i}"><small>0${i + 1}</small>${a[0]}</button>`).join('')}</div><div class="cpu-screen"><small>${s[0].toUpperCase()}</small><strong>${s[2]}</strong><p>${s[1]}</p></div><div class="button-row"><button class="primary" id="cpu-next">${n === 3 ? 'Recomeçar a execução ↺' : 'Avançar um passo →'}</button></div>`;
    $('#cpu-next').onclick = () => {
      studyRuntime.cpu = (n + 1) % 4;
      renderStudyExperiment(kind);
    };
    $$('[data-cpu-stage]').forEach(
      b =>
        (b.onclick = () => {
          studyRuntime.cpu = +b.dataset.cpuStage;
          renderStudyExperiment(kind);
        })
    );
    return;
  }
  if (kind === 'memory') {
    studyRuntime.memory ??= {
      powered: true,
      edited: false,
      saved: false,
      version: 0,
      ramVersion: 0,
      savedVersion: 0
    };
    let m = studyRuntime.memory;
    host.innerHTML =
      labHeading(
        'EXPERIMENTO DE MEMÓRIA',
        'O que acontece se desligar agora?',
        'Faça uma previsão. Edite o documento, escolha se vai salvar e depois simule o desligamento.'
      ) +
      `<div class="memory-simulator"><div class="memory-unit ${m.powered && m.edited ? 'lit' : ''}"><span>▥</span><b>RAM</b><small>${m.powered ? (m.edited ? 'Versão ' + m.ramVersion + ' em uso' : 'Nenhuma alteração em uso') : 'Sem alimentação / conteúdo perdido'}</small></div><div class="memory-arrow">⇄</div><div class="memory-unit ${m.saved ? 'lit' : ''}"><span>▤</span><b>ARMAZENAMENTO</b><small>${m.saved ? 'Versão ' + m.savedVersion + ' salva e preservada' : 'Sem cópia das alterações'}</small></div></div><div class="button-row"><button class="primary" id="memory-edit">${m.powered ? 'Editar documento' : 'Ligar e editar'}</button><button class="ghost" id="memory-save" ${!m.powered || !m.edited ? 'disabled' : ''}>Salvar cópia</button><button class="ghost" id="memory-off" ${!m.powered ? 'disabled' : ''}>⏻ Desligar</button><button class="text-btn" id="memory-reset">Reiniciar experimento</button></div><p class="simulation-status" role="status">${e(m.message || 'Comece editando o documento. Antes de desligar, pense em qual unidade guardará as alterações.')}</p>`;
    $('#memory-edit').onclick = () => {
      m.powered = true;
      m.edited = true;
      m.ramVersion = ++m.version;
      m.message = 'O programa está usando a RAM. A cópia no armazenamento só muda quando você salva.';
      renderStudyExperiment(kind);
    };
    $('#memory-save').onclick = () => {
      m.saved = true;
      m.savedVersion = m.ramVersion;
      m.message = 'Uma cópia das alterações foi gravada no armazenamento persistente.';
      renderStudyExperiment(kind);
    };
    $('#memory-off').onclick = () => {
      const lost = m.ramVersion > m.savedVersion;
      m.powered = false;
      m.edited = false;
      m.ramVersion = 0;
      m.message = m.saved
        ? lost
          ? 'As últimas alterações não foram salvas e foram perdidas. A versão ' +
            m.savedVersion +
            ' salva anteriormente permanece.'
          : 'A RAM perdeu o conteúdo em uso, mas a versão ' +
            m.savedVersion +
            ' salva continua no armazenamento.'
        : 'As alterações em uso foram perdidas e não existe cópia salva neste experimento.';
      renderStudyExperiment(kind);
    };
    $('#memory-reset').onclick = () => {
      delete studyRuntime.memory;
      renderStudyExperiment(kind);
    };
    return;
  }
  if (kind === 'binary') {
    studyRuntime.binary ??= 0;
    const n = studyRuntime.binary;
    host.innerHTML =
      labHeading(
        'BANCADA BINÁRIA',
        'Oito bits, 256 combinações.',
        'Cada posição representa uma potência de dois. Clique nas posições e some os pesos ativos.'
      ) +
      `<div class="binary-bits">${Array.from({ length: 8 }, (_, i) => {
        const weight = 2 ** (7 - i),
          on = Boolean(n & weight);
        return `<button class="${on ? 'selected' : ''}" data-binary-weight="${weight}" aria-pressed="${on}" aria-label="Alternar bit de peso ${weight}"><small>${weight}</small><b>${on ? 1 : 0}</b></button>`;
      }).join('')}</div><div class="binary-total"><span>VALOR DECIMAL</span><strong>${n}</strong><small>${
        Array.from({ length: 8 }, (_, i) => 2 ** (7 - i))
          .filter(w => n & w)
          .join(' + ') || 'Nenhum peso ativo'
      } = ${n}</small></div><div class="button-row"><button class="ghost" id="binary-clear">Zerar</button><button class="ghost" id="binary-all">Todos em 1</button></div>`;
    $$('[data-binary-weight]').forEach(
      b =>
        (b.onclick = () => {
          studyRuntime.binary ^= +b.dataset.binaryWeight;
          renderStudyExperiment(kind);
        })
    );
    $('#binary-clear').onclick = () => {
      studyRuntime.binary = 0;
      renderStudyExperiment(kind);
    };
    $('#binary-all').onclick = () => {
      studyRuntime.binary = 255;
      renderStudyExperiment(kind);
    };
    return;
  }
  if (kind === 'devices') {
    const devices = [
      ['Teclado', 'Entrada', 'Envia caracteres e comandos ao computador.'],
      ['Monitor', 'Saída', 'Apresenta imagens produzidas pelo sistema.'],
      ['Tela sensível ao toque', 'Entrada e saída', 'Apresenta imagens e recebe os toques do usuário.'],
      ['Microfone', 'Entrada', 'Envia dados captados do som.'],
      ['Caixa de som', 'Saída', 'Converte dados recebidos em som.'],
      ['Scanner', 'Entrada', 'Digitaliza informações para o computador.'],
      ['Impressora multifuncional', 'Entrada e saída', 'O scanner faz entrada e a impressão faz saída.'],
      ['Interface de rede', 'Entrada e saída', 'Envia e recebe dados na comunicação.']
    ];
    studyRuntime.device ??= 0;
    let d = devices[studyRuntime.device],
      feedback = studyRuntime.deviceFeedback || '';
    host.innerHTML =
      labHeading(
        'CLASSIFICAÇÃO DE PERIFÉRICOS',
        'Em que direção a informação vai?',
        'Considere o computador como referência. Primeiro escolha e depois leia a explicação.'
      ) +
      `<div class="device-challenge"><small>DISPOSITIVO ${studyRuntime.device + 1} DE ${devices.length}</small><h3>${d[0]}</h3><div class="button-row">${['Entrada', 'Saída', 'Entrada e saída'].map(v => `<button class="ghost" data-device-type="${v}">${v}</button>`).join('')}</div><p class="simulation-status" role="status">${e(feedback || 'Escolha uma classificação.')}</p><button class="text-btn" id="device-next">Próximo dispositivo →</button></div>`;
    $$('[data-device-type]').forEach(
      b =>
        (b.onclick = () => {
          studyRuntime.deviceFeedback =
            (b.dataset.deviceType === d[1] ? '✓ Correto. ' : '↳ Reveja o fluxo. ') + d[2];
          renderStudyExperiment(kind);
        })
    );
    $('#device-next').onclick = () => {
      studyRuntime.device = (studyRuntime.device + 1) % devices.length;
      studyRuntime.deviceFeedback = '';
      renderStudyExperiment(kind);
    };
    return;
  }
  if (kind === 'sheetplay') {
    studyRuntime.budget ??= { quantity: 4, price: 25 };
    const b = studyRuntime.budget;
    host.innerHTML =
      labHeading(
        'PLANILHA VIVA',
        'Mude a entrada. Confira a fórmula.',
        'A quantidade e o preço são dados de entrada. O total é calculado por =B2*C2.'
      ) +
      `<div class="budget-controls"><label>Quantidade (B2)<input id="budget-quantity" type="number" min="0" max="10000" step="1" value="${b.quantity}"></label><label>Preço unitário (C2)<input id="budget-price" type="number" min="0" max="10000" step="0.01" value="${b.price}"></label><div class="budget-result"><small>TOTAL / D2 = B2*C2</small><strong id="budget-total">${(b.quantity * b.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></div></div>`;
    for (const [id, key] of [
      ['#budget-quantity', 'quantity'],
      ['#budget-price', 'price']
    ])
      $(id).oninput = ev => {
        b[key] = Math.max(0, Math.min(10000, Number(ev.target.value) || 0));
        $('#budget-total').textContent = (b.quantity * b.price).toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        });
      };
    return;
  }
  if (kind === 'ifplay') {
    studyRuntime.grade ??= 6;
    let n = studyRuntime.grade;
    host.innerHTML =
      labHeading(
        'TESTE DE CONDIÇÃO',
        'O limite também precisa ser testado.',
        'Regra didática: =SE(B2>=7;"Aprovado";"Revisar"). Ela não define a nota oficial da disciplina.'
      ) +
      `<div class="if-lab"><label>Nota em B2: <b id="if-value">${n}</b><input id="if-slider" type="range" min="0" max="10" step="0.5" value="${n}"></label><div class="if-result"><small id="if-test">${n} >= 7 é ${n >= 7 ? 'VERDADEIRO' : 'FALSO'}</small><strong id="if-result">${n >= 7 ? 'Aprovado' : 'Revisar'}</strong></div></div>`;
    $('#if-slider').oninput = ev => {
      studyRuntime.grade = +ev.target.value;
      let g = studyRuntime.grade;
      $('#if-value').textContent = g;
      $('#if-test').textContent = g + ' >= 7 é ' + (g >= 7 ? 'VERDADEIRO' : 'FALSO');
      $('#if-result').textContent = g >= 7 ? 'Aprovado' : 'Revisar';
    };
    return;
  }
}
document.addEventListener('click', ev => {
  const link = ev.target.closest('[data-study]');
  if (link && !link.disabled) studyBlock(Number(link.dataset.study));
});
// Interrompe o cronômetro ao sair do conteúdo, sem interferir nos acessos ou no XP.
const courseHomeWithStudy = home;
home = async function () {
  if (busy) return courseHomeWithStudy();
  stopStudyTimer();
  return courseHomeWithStudy();
};
const courseTaskWithStudy = openTask;
openTask = function (id) {
  if (busy) return courseTaskWithStudy(id);
  stopStudyTimer();
  return courseTaskWithStudy(id);
};

const coursePassportWithStudy = passport;
passport = function () {
  stopStudyTimer();
  return coursePassportWithStudy();
};
