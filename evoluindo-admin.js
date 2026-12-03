(() => {
  const escapeHtml = value =>
    String(value ?? '').replace(
      /[&<>"']/g,
      char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
    );
  let rendering = false;
  // Dificuldade das perguntas: rótulos e resumo por banco (contagens vêm do servidor em difficulty_counts).
  const difficultyLabels = { easy: 'Fácil', medium: 'Média', hard: 'Difícil' };
  // 90 → "1:30"
  const clockText = seconds =>
    `${Math.floor(seconds / 60)}:${String(Math.max(0, seconds) % 60).padStart(2, '0')}`;
  const difficultyMix = bank => {
    const counts = bank.difficulty_counts || { easy: 0, medium: bank.question_count || 0, hard: 0 };
    return `${counts.easy} ${counts.easy === 1 ? 'fácil' : 'fáceis'} · ${counts.medium} ${counts.medium === 1 ? 'média' : 'médias'} · ${counts.hard} ${counts.hard === 1 ? 'difícil' : 'difíceis'}`;
  };
  if (typeof xp === 'function' && !xp.evoluindo) {
    const activityXp = xp;
    // Missões aprovadas (state.progress, atualizado a cada entrega) + simulados e duelos (state.xpEvents).
    // É a mesma soma do extrato do servidor, mas acompanha a entrega na hora, sem esperar a próxima atualização.
    xp = function () {
      return (
        activityXp() + (state?.xpEvents || []).reduce((total, event) => total + Number(event.xp || 0), 0)
      );
    };
    xp.evoluindo = true;
  }

  function subjectPanel() {
    if (typeof state === 'undefined' || state?.role !== 'teacher' || typeof teacher === 'undefined') return;
    const screen = document.getElementById('screen'),
      anchor = screen?.querySelector('.class-toolbar');
    if (!anchor || screen.querySelector('#evoluindo-subject-manager')) return;
    const subjects = Array.isArray(teacher.subjects) ? teacher.subjects : [];
    const links = Array.isArray(teacher.classSubjects) ? teacher.classSubjects : [];
    const assigned = new Set(
      selectedClass ? links.filter(link => link.class_id === selectedClass).map(link => link.subject_id) : []
    );
    const section = document.createElement('section');
    section.id = 'evoluindo-subject-manager';
    section.className = 'evoluindo-subjects';
    section.innerHTML = `
      <div class="subject-heading">
        <div><div class="eyebrow">ORGANIZAÇÃO PEDAGÓGICA</div><h2>Disciplinas</h2><p>Cadastre uma vez e use a disciplina em quantas turmas precisar.</p></div>
        <button type="button" class="primary" id="new-subject">+ Nova disciplina</button>
      </div>
      ${selectedClass ? `<div class="subject-assignment"><strong>Disciplinas desta turma</strong><p class="muted small">Marque as disciplinas que os alunos desta turma poderão acessar.</p><div class="subject-options">${subjects.map(subject => `<label class="subject-option ${assigned.has(subject.id) ? 'assigned' : ''}"><input type="checkbox" data-subject-id="${escapeHtml(subject.id)}" ${assigned.has(subject.id) ? 'checked' : ''}><span><b>${escapeHtml(subject.name)}</b>${subject.description ? `<small>${escapeHtml(subject.description)}</small>` : ''}</span></label>`).join('') || '<div class="empty compact">Cadastre a primeira disciplina para organizar os conteúdos e campeonatos.</div>'}</div></div>` : '<div class="empty compact">Crie ou selecione uma turma para associar disciplinas.</div>'}
      ${selectedClass ? teacherLessons(assigned) : ''}
      ${
        subjects.length
          ? `<div class="bank-catalog"><strong>Bancos de perguntas</strong><p class="muted small">Organize as perguntas que serão reutilizadas em simulados e campeonatos.</p><div class="bank-subject-grid">${subjects
              .map(subject => {
                const banks = (teacher.banks || []).filter(bank => bank.subject_id === subject.id),
                  count = banks.reduce((total, bank) => total + bank.question_count, 0);
                return `<article><div><b>${escapeHtml(subject.name)}</b><small>${banks.length} banco${banks.length === 1 ? '' : 's'} · ${count} pergunta${count === 1 ? '' : 's'}</small></div><button type="button" class="ghost" data-manage-banks="${escapeHtml(subject.id)}">Gerenciar</button></article>`;
              })
              .join('')}</div></div>`
          : ''
      }
      ${selectedClass ? teacherSimulations(assigned) : ''}
      ${selectedClass ? teacherChampionships(assigned) : ''}
      ${subjects.length ? `<div class="subject-catalog"><span>${subjects.length} disciplina${subjects.length === 1 ? '' : 's'} no catálogo</span></div>` : ''}`;
    anchor.insertAdjacentElement('afterend', section);
    section.querySelector('#new-subject').onclick = openSubjectForm;
    section
      .querySelectorAll('[data-manage-banks]')
      .forEach(button => (button.onclick = () => openSubjectBanks(button.dataset.manageBanks)));
    section.querySelector('#new-simulation')?.addEventListener('click', openSimulationForm);
    section.querySelector('#new-championship')?.addEventListener('click', openChampionshipForm);
    section
      .querySelectorAll('[data-new-lesson]')
      .forEach(button => (button.onclick = () => openLessonForm(button.dataset.newLesson)));
    section
      .querySelectorAll('[data-open-lesson]')
      .forEach(button => (button.onclick = () => openTeacherLesson(button.dataset.openLesson)));
    section
      .querySelectorAll('[data-edit-lesson]')
      .forEach(
        button =>
          (button.onclick = () => openLessonForm(button.dataset.lessonSubject, button.dataset.editLesson))
      );
    section.querySelectorAll('[data-publish-lesson]').forEach(
      input =>
        (input.onchange = async () => {
          input.disabled = true;
          try {
            await api('set-class-lesson', {
              classId: selectedClass,
              lessonId: input.dataset.publishLesson,
              published: input.checked
            });
            teacher = await api('teacher-state');
            teacherPage();
            toast(
              input.checked ? 'Aula publicada para a turma.' : 'Aula recolhida. O progresso foi preservado.'
            );
          } catch (error) {
            input.checked = !input.checked;
            input.disabled = false;
            toast(error.message);
          }
        })
    );
    section.querySelectorAll('[data-delete-lesson]').forEach(
      button =>
        (button.onclick = async () => {
          if (!confirm('Arquivar esta aula? Ela deixará de aparecer nas turmas.')) return;
          button.disabled = true;
          try {
            await api('delete-lesson', { id: button.dataset.deleteLesson });
            teacher = await api('teacher-state');
            teacherPage();
            toast('Aula arquivada.');
          } catch (error) {
            toast(error.message);
            button.disabled = false;
          }
        })
    );
    section
      .querySelectorAll('[data-simulation-report]')
      .forEach(button => (button.onclick = () => openSimulationReport(button.dataset.simulationReport)));
    section.querySelectorAll('[data-simulation-status]').forEach(
      button =>
        (button.onclick = async () => {
          button.disabled = true;
          try {
            await api('set-simulation-status', {
              id: button.dataset.simulationStatus,
              status: button.dataset.nextStatus
            });
            await teacherHome();
            toast(
              button.dataset.nextStatus === 'open' ? 'Simulado aberto para a turma.' : 'Simulado encerrado.'
            );
          } catch (error) {
            toast(error.message);
            button.disabled = false;
          }
        })
    );
    section.querySelectorAll('[data-start-championship]').forEach(
      button =>
        (button.onclick = async () => {
          if (!confirm('Encerrar as inscrições e iniciar o nivelamento?')) return;
          button.disabled = true;
          try {
            await api('start-championship', { id: button.dataset.startChampionship });
            await teacherHome();
            toast('Nivelamento iniciado para os participantes.');
          } catch (error) {
            toast(error.message);
            button.disabled = false;
          }
        })
    );
    section.querySelectorAll('[data-seed-demo]').forEach(
      button =>
        (button.onclick = async () => {
          const count = Number(
            prompt('Quantos alunos fictícios deseja adicionar? Escolha entre 4 e 64.', '8')
          );
          if (!Number.isInteger(count) || count < 4 || count > 64) {
            if (!Number.isNaN(count)) toast('Escolha uma quantidade entre 4 e 64.');
            return;
          }
          if (
            !confirm(
              `Adicionar ${count} alunos fictícios nesta turma? Use este recurso somente em uma turma criada para testes.`
            )
          )
            return;
          button.disabled = true;
          try {
            const result = await api('seed-demo-students', { id: button.dataset.seedDemo, count });
            modal(
              `<div class="eyebrow">MODO DEMONSTRAÇÃO</div><h2>${count} alunos fictícios adicionados.</h2><p>Todos foram inscritos neste campeonato. Se quiser entrar manualmente em uma conta, use o PIN <b>123456</b>.</p><div class="demo-credentials">${result.students.map(student => `<article><b>${escapeHtml(student.name)}</b><code>${escapeHtml(student.access_code)}</code></article>`).join('')}</div><button type="button" class="primary full" id="close-demo-credentials">Continuar no painel</button>`
            );
            document.getElementById('close-demo-credentials').onclick = async () => {
              document.getElementById('modal').close();
              await teacherHome();
            };
            toast('Alunos de demonstração inscritos.');
          } catch (error) {
            toast(error.message);
            button.disabled = false;
          }
        })
    );
    section.querySelectorAll('[data-advance-demo]').forEach(
      button =>
        (button.onclick = async () => {
          button.disabled = true;
          try {
            const result = await api('advance-demo-championship', { id: button.dataset.advanceDemo });
            toast(
              result.stage === 'leveling'
                ? 'Respostas do nivelamento simuladas. Confira o ranking.'
                : 'Rodada simulada. A árvore foi atualizada.'
            );
            setTimeout(() => (button.disabled = false), 1200);
          } catch (error) {
            toast(error.message);
            button.disabled = false;
          }
        })
    );
    section.querySelectorAll('[data-subject-id]').forEach(
      input =>
        (input.onchange = async () => {
          input.disabled = true;
          const option = input.closest('.subject-option');
          try {
            const result = await api('set-class-subject', {
              classId: selectedClass,
              subjectId: input.dataset.subjectId,
              assigned: input.checked
            });
            if (input.checked && result.link)
              teacher.classSubjects = [
                ...(teacher.classSubjects || []).filter(
                  link => !(link.class_id === selectedClass && link.subject_id === input.dataset.subjectId)
                ),
                result.link
              ];
            if (!input.checked)
              teacher.classSubjects = (teacher.classSubjects || []).filter(
                link => !(link.class_id === selectedClass && link.subject_id === input.dataset.subjectId)
              );
            const scrollTop = window.scrollY;
            option.classList.toggle('assigned', input.checked);
            input.disabled = false;
            teacherPage();
            requestAnimationFrame(() => window.scrollTo({ top: scrollTop, left: 0, behavior: 'auto' }));
            toast(input.checked ? 'Disciplina adicionada à turma.' : 'Disciplina removida da turma.');
          } catch (error) {
            input.checked = !input.checked;
            input.disabled = false;
            toast(error.message);
          }
        })
    );
  }

  function teacherLessons(assigned) {
    const subjects = (teacher.subjects || []).filter(subject => assigned.has(subject.id)),
      links = teacher.classLessons || [],
      lessons = (teacher.lessons || []).filter(lesson => assigned.has(lesson.subject_id));
    return `<div class="lesson-manager"><div class="subject-heading"><div><strong>Aulas e conteúdos</strong><p class="muted small">Crie aulas na disciplina e publique apenas nas turmas desejadas.</p></div></div><div class="lesson-subjects">${
      subjects
        .map(subject => {
          const items = lessons
            .filter(lesson => lesson.subject_id === subject.id)
            .sort((a, b) => a.position - b.position);
          return `<section><div class="lesson-subject-heading"><div><b>${escapeHtml(subject.name)}</b><small>${items.length} aula${items.length === 1 ? '' : 's'} no catálogo</small></div><button type="button" class="ghost" data-new-lesson="${escapeHtml(subject.id)}">+ Nova aula</button></div><div class="lesson-catalog">${
            items
              .map(lesson => {
                const published = links.some(
                  link => link.class_id === selectedClass && link.lesson_id === lesson.id && link.published
                );
                return `<article><label class="lesson-publish"><input type="checkbox" data-publish-lesson="${escapeHtml(lesson.id)}" ${published ? 'checked' : ''}><span>${published ? 'Publicada' : 'Não publicada'}</span></label><div><b>${escapeHtml(lesson.title)}</b><small>${lesson.minutes} min · ${lesson.legacy_lesson_id ? 'Aula interativa Evoluindo' : 'Conteúdo personalizado'}</small></div><div class="lesson-actions"><button type="button" class="primary small-btn" data-open-lesson="${escapeHtml(lesson.id)}">Abrir aula ↗</button>${lesson.legacy_lesson_id ? '<span class="system-content">CONTEÚDO BASE</span>' : `<button type="button" class="text-btn" data-edit-lesson="${escapeHtml(lesson.id)}" data-lesson-subject="${escapeHtml(subject.id)}">Editar</button><button type="button" class="text-btn danger" data-delete-lesson="${escapeHtml(lesson.id)}">Arquivar</button>`}</div></article>`;
              })
              .join('') || '<div class="empty compact">Nenhuma aula cadastrada nesta disciplina.</div>'
          }</div></section>`;
        })
        .join('') ||
      '<div class="empty compact">Associe uma disciplina à turma para organizar suas aulas.</div>'
    }</div></div>`;
  }

  // Professor abre qualquer aula da disciplina para apresentar à turma, publicada ou não.
  // Aulas base (1 a 10): modo demonstração com estações, laboratórios e missões, sem registrar XP.
  // Aulas personalizadas: o conteúdo cadastrado, com botão para voltar ao painel.
  function openTeacherLesson(id) {
    const lesson = (teacher.lessons || []).find(item => item.id === id);
    if (!lesson) return toast('Aula não encontrada.');
    if (lesson.legacy_lesson_id) return teacherPreview(lesson.legacy_lesson_id);
    activeLesson = { ...lesson, kind: 'content', tasks: [] };
    lessonPage();
    const back = document.getElementById('back-map');
    if (back) {
      back.textContent = '← Voltar ao painel';
      back.onclick = teacherHome;
    }
    document
      .getElementById('screen')
      .insertAdjacentHTML(
        'afterbegin',
        '<div class="preview-banner">MODO PROFESSOR · Visualização do conteúdo para apresentar à turma.</div>'
      );
    window.scrollTo(0, 0);
  }

  function openLessonForm(subjectId, id = null) {
    const lesson = id ? (teacher.lessons || []).find(item => item.id === id) : null,
      subject = (teacher.subjects || []).find(item => item.id === subjectId);
    modal(
      `<div class="eyebrow">${lesson ? 'EDITAR AULA' : 'NOVA AULA'}</div><h2>${escapeHtml(subject?.name || 'Conteúdo')}</h2><p>Este conteúdo poderá ser publicado de forma independente em cada turma.</p><form id="lesson-form"><label>Título<input name="title" minlength="3" maxlength="120" required value="${escapeHtml(lesson?.title || '')}"></label><label>Descrição curta<input name="subtitle" maxlength="300" value="${escapeHtml(lesson?.subtitle || '')}"></label><div class="form-columns"><label>Duração em minutos<input name="minutes" type="number" min="5" max="600" required value="${lesson?.minutes || 50}"></label><label>Tópicos <span class="muted">(separados por vírgula)</span><input name="topics" maxlength="500" value="${escapeHtml((lesson?.topics || []).join(', '))}"></label></div><label>Conteúdo da aula<textarea name="content" minlength="20" maxlength="12000" rows="12" required placeholder="Organize explicações, orientações e atividades da aula.">${escapeHtml(lesson?.content || '')}</textarea></label><p id="lesson-error" class="form-error" role="alert"></p><button type="submit" class="primary">${lesson ? 'Salvar alterações' : 'Cadastrar aula'}</button></form>`
    );
    document.getElementById('lesson-form').onsubmit = async event => {
      event.preventDefault();
      event.submitter.disabled = true;
      const values = Object.fromEntries(new FormData(event.currentTarget));
      try {
        await api('save-lesson', { id: lesson?.id, subjectId, ...values, minutes: Number(values.minutes) });
        document.getElementById('modal').close();
        teacher = await api('teacher-state');
        teacherPage();
        toast(lesson ? 'Aula atualizada.' : 'Aula cadastrada no catálogo.');
      } catch (error) {
        document.getElementById('lesson-error').textContent = error.message;
        event.submitter.disabled = false;
      }
    };
  }

  function teacherSimulations(assigned) {
    const simulations = (teacher.simulations || []).filter(item => item.class_id === selectedClass),
      availableSubjects = teacher.subjects.filter(subject => assigned.has(subject.id));
    return `<div class="simulation-manager"><div class="subject-heading"><div><strong>Simulados da turma</strong><p class="muted small">Use uma cópia congelada das perguntas e conceda XP pela pontuação.</p></div><button type="button" class="primary" id="new-simulation" ${availableSubjects.length ? '' : 'disabled'}>+ Criar simulado</button></div><div class="simulation-grid">${simulations.map(item => `<article><span class="simulation-status ${item.status}">${item.status === 'draft' ? 'Rascunho' : item.status === 'open' ? 'Aberto' : 'Encerrado'}</span>${item.kind === 'diagnostic' ? '<span class="kind-pill">Diagnóstico</span>' : ''}<h3>${escapeHtml(item.title)}</h3><p>${item.question_count} perguntas · ${item.kind === 'diagnostic' ? `${item.max_xp} XP por participação` : `até ${item.max_xp} XP`}${item.question_seconds ? ` · ⏱ ${clockText(item.question_seconds)} por pergunta` : ''}</p><small>${item.attempt_count} conclusão${item.attempt_count === 1 ? '' : 'ões'} · banco rev. ${item.bank_revision}</small>${item.status !== 'draft' ? `<button type="button" class="ghost" data-simulation-report="${escapeHtml(item.id)}">${item.kind === 'diagnostic' ? 'Ver níveis da turma' : 'Ver resultado'}</button>` : ''}${item.status !== 'closed' ? `<button type="button" class="${item.status === 'draft' ? 'primary' : 'ghost'}" data-simulation-status="${escapeHtml(item.id)}" data-next-status="${item.status === 'draft' ? 'open' : 'closed'}">${item.status === 'draft' ? 'Abrir para a turma' : 'Encerrar simulado'}</button>` : ''}</article>`).join('') || '<div class="empty compact">Nenhum simulado criado para esta turma.</div>'}</div></div>`;
  }

  function openSimulationForm() {
    const assigned = new Set(
        (teacher.classSubjects || [])
          .filter(link => link.class_id === selectedClass)
          .map(link => link.subject_id)
      ),
      subjects = teacher.subjects.filter(subject => assigned.has(subject.id)),
      banks = (teacher.banks || []).filter(bank => assigned.has(bank.subject_id) && bank.question_count > 0);
    const levelInputs = Object.entries(difficultyLabels)
      .map(
        ([key, label]) =>
          `<label>${label}<input name="dist-${key}" type="number" min="0" max="50" value="0"><small class="muted" data-available="${key}"></small></label>`
      )
      .join('');
    modal(
      `<div class="eyebrow">NOVO SIMULADO</div><h2 id="simulation-heading">Prática com XP.</h2><p id="simulation-intro">As perguntas sorteadas ficarão congeladas nesta versão do simulado.</p><form id="simulation-form"><label>Tipo<select name="kind" id="simulation-kind"><option value="practice">Simulado de prática · XP pela pontuação</option><option value="diagnostic">Diagnóstico de nível · XP por participação</option></select></label><label>Título<input name="title" minlength="3" maxlength="100" required placeholder="Ex.: Revisão da Unidade 1"></label><label>Disciplina<select name="subjectId" id="simulation-subject" required>${subjects.map(subject => `<option value="${escapeHtml(subject.id)}">${escapeHtml(subject.name)}</option>`).join('')}</select></label><label>Banco de perguntas<select name="bankId" id="simulation-bank" required></select></label><div class="form-columns"><label>Quantidade de perguntas<input name="questionCount" type="number" min="1" max="50" required value="${Math.min(10, banks[0]?.question_count || 1)}"></label><label><span id="simulation-xp-label">XP máximo</span><input name="maxXp" type="number" min="0" max="1000" required value="100"></label></div><fieldset class="distribution"><legend>Perguntas por dificuldade</legend><label class="inline"><input type="radio" name="distributionMode" value="auto" checked> Equilibrar automaticamente</label><label class="inline"><input type="radio" name="distributionMode" value="custom"> Escolher quantas de cada nível</label><div class="form-columns distribution-levels" hidden>${levelInputs}</div><p class="muted small" id="distribution-sum"></p></fieldset><fieldset class="distribution"><legend>Temporizador</legend><label class="inline"><input type="checkbox" name="useTimer" id="simulation-timer"> Adicionar temporizador em cada pergunta</label><div class="timer-settings" hidden><label>Tempo por pergunta (segundos)<input name="questionSeconds" type="number" min="10" max="600" step="5" value="90"></label><p class="muted small" id="timer-preview"></p></div></fieldset><p class="muted small">O simulado nasce como rascunho. Confira os dados antes de abri-lo para a turma.</p><p id="simulation-error" class="form-error" role="alert"></p><button type="submit" class="primary">Criar rascunho</button></form>`
    );
    const form = document.getElementById('simulation-form'),
      subjectSelect = document.getElementById('simulation-subject'),
      bankSelect = document.getElementById('simulation-bank'),
      kindSelect = document.getElementById('simulation-kind'),
      countInput = form.elements.questionCount,
      levels = form.querySelector('.distribution-levels'),
      sumText = document.getElementById('distribution-sum'),
      selectedBank = () => banks.find(bank => bank.id === bankSelect.value),
      custom = () => form.elements.distributionMode.value === 'custom';
    // Diagnóstico: textos e sugestões próprios (20 perguntas, XP fixo de participação).
    const updateKind = () => {
      const diagnostic = kindSelect.value === 'diagnostic';
      document.getElementById('simulation-heading').textContent = diagnostic
        ? 'Diagnóstico de nível.'
        : 'Prática com XP.';
      document.getElementById('simulation-intro').textContent = diagnostic
        ? 'Use no início da disciplina para conhecer o ponto de partida de cada aluno. Todos respondem às mesmas perguntas; o aluno não vê o gabarito e recebe o XP só por participar. Você verá o nível de cada um (Iniciante, Intermediário ou Avançado).'
        : 'As perguntas sorteadas ficarão congeladas nesta versão do simulado.';
      document.getElementById('simulation-xp-label').textContent = diagnostic
        ? 'XP por participação'
        : 'XP máximo';
      if (diagnostic) {
        if (!form.elements.title.value) form.elements.title.value = 'Diagnóstico inicial';
        countInput.value = Math.min(20, Number(countInput.max) || 20);
        form.elements.maxXp.value = 50;
      }
      updateSum();
    };
    const updateBanks = () => {
      const filtered = banks.filter(bank => bank.subject_id === subjectSelect.value);
      bankSelect.innerHTML = filtered
        .map(
          bank =>
            `<option value="${escapeHtml(bank.id)}" data-count="${bank.question_count}">${escapeHtml(bank.name)} · ${bank.question_count} perguntas (${difficultyMix(bank)})</option>`
        )
        .join('');
      bankSelect.disabled = !filtered.length;
      updateCount();
    };
    const updateCount = () => {
      const count = Number(bankSelect.selectedOptions[0]?.dataset.count || 0),
        counts = selectedBank()?.difficulty_counts || { easy: 0, medium: count, hard: 0 };
      countInput.max = count || 1;
      countInput.value = Math.min(Number(countInput.value) || 10, count || 1);
      for (const [key, available] of Object.entries(counts)) {
        form.elements['dist-' + key].max = available;
        form.querySelector(`[data-available="${key}"]`).textContent = `${available} no banco`;
      }
      updateSum();
    };
    // Mostra a soma da distribuição em tempo real; ao ativar, sugere uma divisão em partes iguais.
    const updateSum = () => {
      levels.hidden = !custom();
      if (!custom()) {
        sumText.textContent =
          'Fácil, média e difícil se alternam e as perguntas vão da mais fácil à mais difícil.';
        return;
      }
      const sum = ['easy', 'medium', 'hard'].reduce(
        (total, key) => total + (Number(form.elements['dist-' + key].value) || 0),
        0
      );
      sumText.textContent = `Soma: ${sum} de ${countInput.value} perguntas${sum === Number(countInput.value) ? ' ✓' : ''}.`;
    };
    const suggestSplit = () => {
      const total = Number(countInput.value) || 0,
        counts = selectedBank()?.difficulty_counts || { easy: 0, medium: total, hard: 0 },
        split = { easy: 0, medium: 0, hard: 0 };
      // Distribui uma a uma entre os níveis que ainda têm perguntas, como o sorteio automático.
      for (let placed = 0; placed < total; ) {
        let progressed = false;
        for (const key of ['easy', 'medium', 'hard'])
          if (placed < total && split[key] < counts[key]) {
            split[key]++;
            placed++;
            progressed = true;
          }
        if (!progressed) break;
      }
      for (const key of Object.keys(split)) form.elements['dist-' + key].value = split[key];
    };
    // Temporizador: mostra o tempo em minutos (90 s → 1:30) e o total aproximado do questionário.
    const timerToggle = document.getElementById('simulation-timer'),
      updateTimer = () => {
        form.querySelector('.timer-settings').hidden = !timerToggle.checked;
        const seconds = Number(form.elements.questionSeconds.value) || 0,
          total = seconds * (Number(countInput.value) || 0);
        document.getElementById('timer-preview').textContent =
          seconds >= 10
            ? `${clockText(seconds)} por pergunta · até ${Math.ceil(total / 60)} minutos no total. Se o tempo acabar, a pergunta conta como errada e o aluno segue para a próxima.`
            : 'Use pelo menos 10 segundos.';
      };
    form.oninput = () => {
      updateSum();
      updateTimer();
    };
    timerToggle.onchange = updateTimer;
    updateTimer();
    form.querySelectorAll('[name=distributionMode]').forEach(
      radio =>
        (radio.onchange = () => {
          if (custom()) suggestSplit();
          updateSum();
        })
    );
    kindSelect.onchange = updateKind;
    subjectSelect.onchange = updateBanks;
    bankSelect.onchange = updateCount;
    updateBanks();
    form.onsubmit = async event => {
      event.preventDefault();
      event.submitter.disabled = true;
      const values = Object.fromEntries(new FormData(event.currentTarget));
      try {
        await api('create-simulation', {
          classId: selectedClass,
          kind: values.kind,
          title: values.title,
          subjectId: values.subjectId,
          bankId: values.bankId,
          questionCount: Number(values.questionCount),
          maxXp: Number(values.maxXp),
          questionSeconds: timerToggle.checked ? Number(values.questionSeconds) : null,
          distribution: custom()
            ? {
                easy: Number(values['dist-easy']),
                medium: Number(values['dist-medium']),
                hard: Number(values['dist-hard'])
              }
            : undefined
        });
        document.getElementById('modal').close();
        await teacherHome();
        toast(
          values.kind === 'diagnostic'
            ? 'Diagnóstico criado como rascunho.'
            : 'Simulado criado como rascunho.'
        );
      } catch (error) {
        document.getElementById('simulation-error').textContent = error.message;
        event.submitter.disabled = false;
      }
    };
  }

  // Resultado de um simulado. No diagnóstico, mostra o nível de cada aluno para planejar as próximas aulas.
  async function openSimulationReport(id) {
    try {
      const report = await api('simulation-report', { id }),
        diagnostic = report.simulation.kind === 'diagnostic',
        done = report.students.filter(row => row.status === 'completed'),
        waiting = report.students.filter(row => row.status !== 'completed'),
        cell = (row, key) => {
          const value = row.by_level?.[key];
          return value?.total ? `${value.correct}/${value.total}` : '—';
        },
        ordered = done.slice().sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name, 'pt-BR')),
        levelBars = report.levels
          .map(
            level =>
              `<div class="level-${level.key}"><small>${level.label}</small><b>${level.count}</b><span style="--share:${done.length ? Math.round((level.count / done.length) * 100) : 0}%"></span></div>`
          )
          .join('');
      modal(
        `<div class="eyebrow">${diagnostic ? 'DIAGNÓSTICO DE NÍVEL' : 'RESULTADO DO SIMULADO'} / ${report.simulation.question_count} PERGUNTAS</div><h2>${escapeHtml(report.simulation.title)}</h2><p>${done.length} de ${report.students.length} aluno${report.students.length === 1 ? '' : 's'} responderam. Perguntas: ${report.question_mix.easy} fáceis, ${report.question_mix.medium} médias e ${report.question_mix.hard} difíceis.</p>${diagnostic ? `<div class="level-summary">${levelBars}</div><p class="muted small">Nível pelo aproveitamento ponderado: acerto em fácil vale 1, em média 2 e em difícil 3. Iniciante abaixo de 40%, Intermediário de 40% a 74% e Avançado a partir de 75%.</p>` : ''}<div class="table-scroll"><table class="report-table"><thead><tr><th>Aluno</th><th>Fáceis</th><th>Médias</th><th>Difíceis</th><th>Acertos</th>${diagnostic ? '<th>Aproveitamento</th><th>Nível</th>' : ''}</tr></thead><tbody>${ordered.map(row => `<tr><td><b>${escapeHtml(row.name)}</b></td><td>${cell(row, 'easy')}</td><td>${cell(row, 'medium')}</td><td>${cell(row, 'hard')}</td><td>${row.score}/${row.total}</td>${diagnostic ? `<td>${row.percent}%</td><td><span class="level-pill level-${row.level}">${escapeHtml(row.level_label)}</span></td>` : ''}</tr>`).join('') || `<tr><td colspan="${diagnostic ? 7 : 5}" class="muted">Ninguém concluiu ainda.</td></tr>`}</tbody></table></div>${waiting.length ? `<p class="muted small"><b>Ainda não responderam (${waiting.length}):</b> ${waiting.map(row => escapeHtml(row.name) + (row.status === 'started' ? ' (começou)' : '')).join(', ')}</p>` : ''}${
          done.length
            ? `<h3>Perguntas com mais erros</h3><ol class="error-ranking">${
                report.questions
                  .filter(question => question.wrong)
                  .slice(0, 8)
                  .map(
                    question =>
                      `<li><span class="difficulty-pill ${question.difficulty}">${difficultyLabels[question.difficulty]}</span> ${escapeHtml(question.statement)} <small>${question.wrong} de ${question.answered} erraram (${question.error_rate}%)</small></li>`
                  )
                  .join('') || '<li class="muted">Nenhuma pergunta teve erro.</li>'
              }</ol>`
            : ''
        }<div class="button-row"><button type="button" class="primary" id="simulation-report-csv" ${done.length ? '' : 'disabled'}>Baixar CSV ↓</button><button type="button" class="ghost" id="simulation-report-close">Fechar</button></div>`
      );
      document.getElementById('simulation-report-close').onclick = () =>
        document.getElementById('modal').close();
      document.getElementById('simulation-report-csv').onclick = () => {
        const csv = value =>
            '"' +
            String(value ?? '')
              .replace(/^[=+@-]/, "'$&")
              .replace(/"/g, '""') +
            '"',
          header = [
            'Aluno',
            'Código pessoal',
            'Situação',
            'Fáceis',
            'Médias',
            'Difíceis',
            'Acertos',
            'Aproveitamento (%)',
            'Nível'
          ],
          // "3 de 7" em vez de "3/7": o Excel transformaria a barra em data.
          ratio = (row, key) => {
            const value = row.by_level?.[key];
            return value?.total ? `${value.correct} de ${value.total}` : '';
          },
          lines = report.students.map(row => [
            row.name,
            row.access_code,
            row.status === 'completed' ? 'Concluído' : row.status === 'started' ? 'Começou' : 'Não respondeu',
            ratio(row, 'easy'),
            ratio(row, 'medium'),
            ratio(row, 'hard'),
            row.status === 'completed' ? `${row.score} de ${row.total}` : '',
            row.status === 'completed' ? row.percent : '',
            diagnostic ? row.level_label || '' : ''
          ]),
          slug = report.simulation.title
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
        downloadText(
          `${slug || 'simulado'}-resultado.csv`,
          '﻿' + [header, ...lines].map(line => line.map(csv).join(';')).join('\r\n')
        );
      };
    } catch (error) {
      toast(error.message);
    }
  }

  function teacherChampionships(assigned) {
    const championships = (teacher.championships || []).filter(item => item.class_id === selectedClass),
      available = teacher.subjects.some(
        subject =>
          assigned.has(subject.id) &&
          (teacher.banks || []).some(bank => bank.subject_id === subject.id && bank.question_count)
      );
    return `<div class="championship-manager"><div class="subject-heading"><div><strong>Campeonatos e duelos</strong><p class="muted small">Abra somente o campeonato que deseja acompanhar.</p></div><button type="button" class="primary" id="new-championship" ${available ? '' : 'disabled'}>+ Criar campeonato</button></div><div class="championship-grid">${championships.map(item => `<article class="teacher-championship-card" data-championship-id="${escapeHtml(item.id)}" data-championship-status="${item.status}"><details class="championship-disclosure"><summary><span class="simulation-status ${['leveling', 'active'].includes(item.status) ? 'open' : item.status === 'finished' ? 'closed' : ''}">${item.status === 'registration' ? 'Inscrições' : item.status === 'leveling' ? 'Nivelamento' : item.status === 'active' ? 'Mata-mata' : 'Finalizado'}</span><div><h3>${escapeHtml(item.title)}</h3><p>${item.podium?.champion ? `🏆 ${escapeHtml(item.podium.champion)} · ` : ''}${item.participant_count} participante${item.participant_count === 1 ? '' : 's'} · ${item.leveling_question_count || item.question_count} perguntas no nivelamento · ${item.question_count} por duelo</p></div><span class="championship-chevron" aria-hidden="true">⌄</span></summary><div class="championship-disclosure-body"><small>${item.duel_xp} XP por duelo · +${item.winner_bonus} XP ao vencedor</small>${item.status === 'registration' ? `<div class="demo-actions"><button type="button" class="ghost" data-seed-demo="${escapeHtml(item.id)}">+ Alunos de demonstração</button><button type="button" class="primary" data-start-championship="${escapeHtml(item.id)}" ${item.participant_count < 2 ? 'disabled' : ''}>Iniciar nivelamento</button></div>` : `<div class="demo-actions"><button type="button" class="primary" data-projector="${escapeHtml(item.id)}">⛶ Modo telão</button>${item.status === 'finished' ? '' : `<button type="button" class="ghost demo-advance" data-advance-demo="${escapeHtml(item.id)}">Simular próxima etapa dos alunos demo</button>`}</div><div class="teacher-live-bracket" data-live-bracket="${escapeHtml(item.id)}"><span class="muted small">Abra o campeonato para carregar a árvore…</span></div>`}</div></details></article>`).join('') || '<div class="empty compact">Nenhum campeonato criado para esta turma.</div>'}</div>${championshipHistory(championships)}</div>`;
  }

  // Histórico da turma: campeonatos encerrados, do mais recente ao mais antigo, com o pódio.
  function championshipHistory(championships) {
    const finished = championships
      .filter(item => item.status === 'finished')
      .sort((a, b) =>
        String(b.finished_at || b.created_at || '').localeCompare(String(a.finished_at || a.created_at || ''))
      );
    if (!finished.length) return '';
    const date = value => (value ? new Date(value).toLocaleDateString('pt-BR') : '—'),
      name = value => escapeHtml(value || '—');
    return `<div class="championship-history"><strong>Histórico da turma</strong><p class="muted small">Campeonatos encerrados e seus pódios.</p><div class="table-scroll"><table><thead><tr><th>Campeonato</th><th>Encerrado em</th><th>🥇 Campeão</th><th>🥈 Vice</th><th>🥉 Terceiro</th><th>Participantes</th></tr></thead><tbody>${finished
      .map(
        item =>
          `<tr><td><b>${escapeHtml(item.title)}</b></td><td>${date(item.finished_at)}</td><td>${name(item.podium?.champion)}</td><td>${name(item.podium?.runner_up)}</td><td>${name(item.podium?.third)}</td><td>${item.participant_count}</td></tr>`
      )
      .join('')}</tbody></table></div></div>`;
  }

  function openChampionshipForm() {
    const assigned = new Set(
        (teacher.classSubjects || [])
          .filter(link => link.class_id === selectedClass)
          .map(link => link.subject_id)
      ),
      subjects = teacher.subjects.filter(subject => assigned.has(subject.id)),
      banks = (teacher.banks || []).filter(bank => assigned.has(bank.subject_id) && bank.question_count > 0);
    modal(
      `<div class="eyebrow">NOVO CAMPEONATO</div><h2>Prepare os duelos da turma.</h2><p>Os alunos se inscrevem com a conta que já utilizam na turma.</p><form id="championship-form"><label>Nome do campeonato<input name="title" minlength="3" maxlength="100" required placeholder="Ex.: Copa do Conhecimento"></label><label>Disciplina<select name="subjectId" id="championship-subject" required>${subjects.map(subject => `<option value="${escapeHtml(subject.id)}">${escapeHtml(subject.name)}</option>`).join('')}</select></label><label>Banco de perguntas<select name="bankId" id="championship-bank" required></select></label><div class="form-columns"><label>Perguntas por duelo<input name="questionCount" type="number" min="1" max="20" required value="${Math.min(10, banks[0]?.question_count || 1)}"></label><label>XP por participação<input name="duelXp" type="number" min="0" max="500" required value="40"></label><label>Bônus do vencedor<input name="winnerBonus" type="number" min="0" max="500" required value="20"></label></div><p id="championship-error" class="form-error" role="alert"></p><button type="submit" class="primary">Abrir inscrições</button></form>`
    );
    const subjectSelect = document.getElementById('championship-subject'),
      bankSelect = document.getElementById('championship-bank'),
      countInput = document.querySelector('#championship-form [name=questionCount]');
    const updateBanks = () => {
      const filtered = banks.filter(bank => bank.subject_id === subjectSelect.value);
      bankSelect.innerHTML = filtered
        .map(
          bank =>
            `<option value="${escapeHtml(bank.id)}" data-count="${bank.question_count}">${escapeHtml(bank.name)} · ${bank.question_count} perguntas (${difficultyMix(bank)})</option>`
        )
        .join('');
      bankSelect.disabled = !filtered.length;
      updateCount();
    };
    const updateCount = () => {
      const count = Number(bankSelect.selectedOptions[0]?.dataset.count || 0);
      countInput.max = Math.min(20, count || 1);
      countInput.value = Math.min(Number(countInput.value) || 10, count || 1, 20);
    };
    subjectSelect.onchange = updateBanks;
    bankSelect.onchange = updateCount;
    updateBanks();
    document.getElementById('championship-form').onsubmit = async event => {
      event.preventDefault();
      event.submitter.disabled = true;
      const values = Object.fromEntries(new FormData(event.currentTarget));
      try {
        await api('create-championship', {
          classId: selectedClass,
          ...values,
          questionCount: Number(values.questionCount),
          duelXp: Number(values.duelXp),
          winnerBonus: Number(values.winnerBonus)
        });
        document.getElementById('modal').close();
        await teacherHome();
        toast('Campeonato criado. Inscrições abertas.');
      } catch (error) {
        document.getElementById('championship-error').textContent = error.message;
        event.submitter.disabled = false;
      }
    };
  }

  function openSubjectForm() {
    modal(
      `<div class="eyebrow">NOVA DISCIPLINA</div><h2>Organize uma nova jornada.</h2><p>Depois de cadastrar, você poderá associar esta disciplina a qualquer turma.</p><form id="subject-form"><label>Nome da disciplina<input name="name" minlength="2" maxlength="80" required placeholder="Ex.: Matemática aplicada"></label><label>Descrição curta <span class="muted">(opcional)</span><textarea name="description" maxlength="500" rows="3" placeholder="Explique o foco da disciplina."></textarea></label><p id="subject-error" class="form-error" role="alert"></p><button class="primary" type="submit">Cadastrar disciplina</button></form>`
    );
    document.getElementById('subject-form').onsubmit = async event => {
      event.preventDefault();
      event.submitter.disabled = true;
      try {
        const values = Object.fromEntries(new FormData(event.currentTarget));
        const result = await api('create-subject', { ...values, classId: selectedClass || undefined });
        teacher.subjects = [...(teacher.subjects || []), result.subject];
        if (result.classSubject)
          teacher.classSubjects = [...(teacher.classSubjects || []), result.classSubject];
        document.getElementById('modal').close();
        teacherPage();
        toast(selectedClass ? 'Disciplina cadastrada e adicionada à turma.' : 'Disciplina cadastrada.');
      } catch (error) {
        document.getElementById('subject-error').textContent = error.message;
        event.submitter.disabled = false;
      }
    };
  }

  function openSubjectBanks(subjectId) {
    const subject = teacher.subjects.find(item => item.id === subjectId),
      banks = (teacher.banks || []).filter(bank => bank.subject_id === subjectId);
    if (!subject) return toast('Disciplina não encontrada.');
    modal(
      `<div class="eyebrow">${escapeHtml(subject.name)} / CONTEÚDO AVALIATIVO</div><h2>Bancos de perguntas</h2><p>Separe as perguntas por tema, unidade ou finalidade.</p><div class="bank-list">${banks.map(bank => `<article><div><b>${escapeHtml(bank.name)}</b><p>${escapeHtml(bank.description || 'Sem descrição')}</p><small>${bank.question_count} pergunta${bank.question_count === 1 ? '' : 's'} · revisão ${bank.revision}${bank.question_count ? ` · ${difficultyMix(bank)}` : ''}</small></div><button type="button" class="ghost" data-open-bank="${escapeHtml(bank.id)}">Abrir banco</button></article>`).join('') || '<div class="empty compact">Esta disciplina ainda não tem bancos de perguntas.</div>'}</div><form id="bank-form" class="compact-form"><h3>Criar novo banco</h3><label>Nome<input name="name" minlength="2" maxlength="100" required placeholder="Ex.: Unidade 1 · Fundamentos"></label><label>Descrição<input name="description" maxlength="500" placeholder="Como este banco será utilizado?"></label><p id="bank-error" class="form-error" role="alert"></p><button type="submit" class="primary">Criar banco</button></form>`
    );
    document
      .querySelectorAll('[data-open-bank]')
      .forEach(button => (button.onclick = () => openQuestionBank(button.dataset.openBank)));
    document.getElementById('bank-form').onsubmit = async event => {
      event.preventDefault();
      event.submitter.disabled = true;
      try {
        await api('create-question-bank', {
          subjectId,
          ...Object.fromEntries(new FormData(event.currentTarget))
        });
        teacher = await api('teacher-state');
        openSubjectBanks(subjectId);
        toast('Banco de perguntas criado.');
      } catch (error) {
        document.getElementById('bank-error').textContent = error.message;
        event.submitter.disabled = false;
      }
    };
  }

  // Usada também pela importação de JSON (question-import.js), que fica em outro arquivo.
  window.openQuestionBank = bankId => openQuestionBank(bankId);

  async function openQuestionBank(bankId) {
    try {
      const data = await api('bank-questions', { bankId }),
        bank = data.bank,
        questions = data.questions;
      // Organizado por dificuldade: fáceis, médias e difíceis, cada grupo com título e contagem.
      // Dentro do grupo, a ordem de cadastro (ou do arquivo importado) vem do servidor.
      const plural = {
          easy: ['fácil', 'fáceis'],
          medium: ['média', 'médias'],
          hard: ['difícil', 'difíceis']
        },
        groups = ['easy', 'medium', 'hard']
          .map(level => ({
            level,
            items: questions.filter(question => (question.difficulty || 'medium') === level)
          }))
          .filter(group => group.items.length),
        summary = groups
          .map(group => `${group.items.length} ${plural[group.level][group.items.length === 1 ? 0 : 1]}`)
          .join(' · '),
        row = (question, number) =>
          `<article><span>${String(number).padStart(2, '0')}</span><div><b>${escapeHtml(question.statement)}</b><small>${question.options.length} alternativas · resposta: ${escapeHtml(question.options[question.correct])}</small></div><div><button type="button" class="text-btn" data-edit-question="${escapeHtml(question.id)}">Editar</button><button type="button" class="text-btn danger" data-delete-question="${escapeHtml(question.id)}">Excluir</button></div></article>`;
      modal(
        `<div class="eyebrow">BANCO DE PERGUNTAS / REVISÃO ${bank.revision}</div><div class="subject-heading"><div><h2>${escapeHtml(bank.name)}</h2><p>${escapeHtml(bank.description || 'Cadastre perguntas para utilizar este banco.')}</p>${summary ? `<p class="muted small">${questions.length} pergunta${questions.length === 1 ? '' : 's'}: ${summary}</p>` : ''}</div><button type="button" class="primary" id="new-question">+ Nova pergunta</button></div><div class="question-list">${
          groups
            .map(
              group =>
                `<section class="question-group"><h3><span class="difficulty-pill ${group.level}">${difficultyLabels[group.level]}</span> ${group.items.length} pergunta${group.items.length === 1 ? '' : 's'}</h3>${group.items.map((question, index) => row(question, index + 1)).join('')}</section>`
            )
            .join('') || '<div class="empty compact">Nenhuma pergunta cadastrada neste banco.</div>'
        }</div><button type="button" class="ghost" id="back-to-banks">← Voltar aos bancos</button>`
      );
      document.getElementById('new-question').onclick = () => questionForm(bank, null);
      document.getElementById('back-to-banks').onclick = async () => {
        teacher = await api('teacher-state');
        openSubjectBanks(bank.subject_id);
      };
      document.querySelectorAll('[data-edit-question]').forEach(
        button =>
          (button.onclick = () =>
            questionForm(
              bank,
              questions.find(question => question.id === button.dataset.editQuestion)
            ))
      );
      document.querySelectorAll('[data-delete-question]').forEach(
        button =>
          (button.onclick = async () => {
            if (!confirm('Excluir esta pergunta do banco?')) return;
            button.disabled = true;
            try {
              await api('delete-question', { id: button.dataset.deleteQuestion });
              await openQuestionBank(bank.id);
              toast('Pergunta excluída.');
            } catch (error) {
              toast(error.message);
              button.disabled = false;
            }
          })
      );
    } catch (error) {
      toast(error.message);
    }
  }

  function questionForm(bank, question) {
    const options = question?.options || ['', '', '', ''];
    modal(
      `<div class="eyebrow">${escapeHtml(bank.name)} / ${question ? 'EDITAR' : 'NOVA'} PERGUNTA</div><h2>${question ? 'Revise a pergunta.' : 'Cadastre uma pergunta.'}</h2><form id="question-form"><label>Enunciado<textarea name="statement" minlength="5" maxlength="1000" rows="4" required placeholder="Escreva uma pergunta clara e completa.">${escapeHtml(question?.statement || '')}</textarea></label><fieldset class="answer-options"><legend>Alternativas e gabarito</legend>${options.map((option, index) => `<label><input type="radio" name="correct" value="${index}" ${Number(question?.correct ?? 0) === index ? 'checked' : ''} required><span>${String.fromCharCode(65 + index)}</span><input name="option${index}" maxlength="300" required value="${escapeHtml(option)}" placeholder="Alternativa ${String.fromCharCode(65 + index)}"></label>`).join('')}</fieldset><label>Dificuldade<select name="difficulty">${Object.entries(
        difficultyLabels
      )
        .map(
          ([value, label]) =>
            `<option value="${value}" ${(question?.difficulty || 'medium') === value ? 'selected' : ''}>${label}</option>`
        )
        .join(
          ''
        )}</select><small class="muted">Simulados, nivelamentos e duelos alternam os níveis e começam pelas mais fáceis.</small></label><label>Explicação após a resposta <span class="muted">(opcional)</span><textarea name="explanation" maxlength="1500" rows="3" placeholder="Explique por que essa resposta está correta.">${escapeHtml(question?.explanation || '')}</textarea></label><p id="question-error" class="form-error" role="alert"></p><div class="button-row"><button type="submit" class="primary">Salvar pergunta</button><button type="button" class="ghost" id="cancel-question">Cancelar</button></div></form>`
    );
    document.getElementById('cancel-question').onclick = () => openQuestionBank(bank.id);
    document.getElementById('question-form').onsubmit = async event => {
      event.preventDefault();
      event.submitter.disabled = true;
      const form = new FormData(event.currentTarget),
        payload = {
          bankId: bank.id,
          id: question?.id,
          statement: form.get('statement'),
          correct: Number(form.get('correct')),
          options: options.map((_, index) => form.get('option' + index)),
          explanation: form.get('explanation'),
          difficulty: form.get('difficulty')
        };
      try {
        await api('save-question', payload);
        await openQuestionBank(bank.id);
        toast(question ? 'Pergunta atualizada.' : 'Pergunta cadastrada.');
      } catch (error) {
        document.getElementById('question-error').textContent = error.message;
        event.submitter.disabled = false;
      }
    };
  }

  function studentSubjects() {
    if (typeof state === 'undefined' || state?.role !== 'student') return;
    const screen = document.getElementById('screen');
    if (!screen || screen.querySelector('#student-subjects')) return;
    const lessonGrid = screen.querySelector('.lesson-grid');
    if (!lessonGrid) return;
    const subjects = Array.isArray(state.subjects) ? state.subjects : [];
    const section = document.createElement('section');
    section.id = 'student-subjects';
    section.className = 'student-subjects';
    section.innerHTML = `<div class="eyebrow">SUA TURMA</div><div class="subject-heading"><div><h2>Disciplinas</h2><p>${subjects.length ? 'Conteúdos disponíveis na sua jornada.' : 'O professor ainda não associou disciplinas a esta turma.'}</p></div></div>${subjects.length ? `<div class="subject-chips">${subjects.map(subject => `<span class="subject-chip"><img src="owl.svg" alt="">${escapeHtml(subject.name)}</span>`).join('')}</div>` : ''}`;
    lessonGrid.parentElement.insertBefore(section, lessonGrid);
  }

  function studentSimulations() {
    if (typeof state === 'undefined' || state?.role !== 'student') return;
    const screen = document.getElementById('screen');
    if (!screen || screen.querySelector('#student-simulations')) return;
    const lessonGrid = screen.querySelector('.lesson-grid');
    if (!lessonGrid) return;
    const simulations = Array.isArray(state.simulations) ? state.simulations : [],
      attempts = Array.isArray(state.simulationAttempts) ? state.simulationAttempts : [];
    if (!simulations.length) return;
    const section = document.createElement('section');
    section.id = 'student-simulations';
    section.className = 'student-simulations';
    section.innerHTML = `<div class="eyebrow">PRÁTICA AVALIATIVA</div><div class="subject-heading"><div><h2>Simulados da turma</h2><p>Responda com atenção. O XP é concedido uma única vez.</p></div></div><div class="simulation-grid">${simulations
      .map(item => {
        const attempt = attempts.find(value => value.simulation_id === item.id),
          done = attempt?.status === 'completed';
        const diagnostic = item.kind === 'diagnostic';
        return `<article><span class="simulation-status ${item.status}">${done ? 'Concluído' : item.status === 'open' ? 'Disponível' : 'Encerrado'}</span>${diagnostic ? '<span class="kind-pill">Diagnóstico</span>' : ''}<h3>${escapeHtml(item.title)}</h3><p>${item.question_count} perguntas · ${diagnostic ? `+${item.max_xp} XP por participar` : `até ${item.max_xp} XP`}${item.question_seconds ? ` · ⏱ ${clockText(item.question_seconds)} por pergunta` : ''}</p>${done ? `<strong>${diagnostic ? 'Respondido' : `${attempt.score} / ${item.question_count}`} · +${attempt.xp} XP</strong>` : item.status === 'open' ? `<button type="button" class="primary" data-start-simulation="${escapeHtml(item.id)}">${attempt ? 'Continuar' : 'Começar'}</button>` : '<small>Este simulado foi encerrado.</small>'}</article>`;
      })
      .join('')}</div>`;
    lessonGrid.parentElement.insertBefore(section, lessonGrid);
    section
      .querySelectorAll('[data-start-simulation]')
      .forEach(button => (button.onclick = () => startSimulation(button.dataset.startSimulation)));
  }

  // Questionário uma pergunta por vez: responde, vê a correção (na prática) e segue para a próxima.
  // O servidor só envia a pergunta atual e grava cada resposta antes de revelar a correta.
  let questionTimer = null;
  function stopQuestionTimer() {
    if (questionTimer) clearInterval(questionTimer);
    questionTimer = null;
  }

  function startSimulation(id) {
    const info = (state.simulations || []).find(item => item.id === id),
      resumed = (state.simulationAttempts || []).some(item => item.simulation_id === id);
    if (!info || resumed) return loadQuestion(id);
    const diagnostic = info.kind === 'diagnostic';
    // Tela de abertura antes do primeiro relógio começar.
    modal(
      `<div class="eyebrow">${diagnostic ? 'DIAGNÓSTICO' : 'SIMULADO'} / ${info.question_count} PERGUNTAS</div><h2>${escapeHtml(info.title)}</h2>${diagnostic ? `<div class="callout"><b>Não vale nota.</b> Este questionário serve para o professor conhecer o seu ponto de partida e ajustar as aulas. Responda sozinho e sem consultar: se não souber, marque a alternativa que achar mais provável. Você recebe ${info.max_xp} XP por participar, independentemente dos acertos.</div>` : ''}<ul class="quiz-rules"><li>Uma pergunta por vez. Depois de confirmar, a resposta não pode ser alterada.</li>${diagnostic ? '<li>As respostas corretas não são mostradas durante o diagnóstico.</li>' : '<li>Depois de cada resposta você vê se acertou e qual é a correta.</li>'}${info.question_seconds ? `<li>⏱ Você terá <b>${clockText(info.question_seconds)}</b> para cada pergunta. Se o tempo acabar, ela conta como errada e você segue para a próxima.</li>` : ''}<li>Se fechar a janela, você continua de onde parou${info.question_seconds ? ', mas o tempo da pergunta continua correndo' : ''}.</li></ul><button type="button" class="primary full" id="quiz-begin">Começar</button>`
    );
    document.getElementById('quiz-begin').onclick = () => loadQuestion(id);
  }

  async function loadQuestion(id) {
    try {
      const data = await api('simulation-start', { id });
      if (!data.question) return toast('Não há mais perguntas neste simulado.');
      renderQuestion(id, data.simulation, data.question);
    } catch (error) {
      toast(error.message);
    }
  }

  function renderQuestion(id, simulation, question) {
    stopQuestionTimer();
    const diagnostic = simulation.kind === 'diagnostic',
      progress = Math.round((question.index / question.total) * 100);
    modal(
      `<div class="quiz-head"><div class="eyebrow">${diagnostic ? 'DIAGNÓSTICO' : 'SIMULADO'} · PERGUNTA ${question.index + 1} DE ${question.total}</div>${question.remaining_ms !== null ? '<div class="duel-clock quiz-clock" role="timer" aria-live="off"></div>' : ''}</div><div class="quiz-progress" aria-hidden="true"><span style="width:${progress}%"></span></div><form id="quiz-form"><fieldset class="quiz-question"><legend>${escapeHtml(question.statement)}</legend>${question.options.map((option, optionIndex) => `<label data-option="${optionIndex}"><input type="radio" name="answer" value="${optionIndex}"><span>${String.fromCharCode(65 + optionIndex)}</span>${escapeHtml(option)}</label>`).join('')}</fieldset><div id="quiz-feedback" class="quiz-feedback" role="status" aria-live="polite"></div><p id="quiz-error" class="form-error" role="alert"></p><button type="submit" class="primary full" id="quiz-confirm" disabled>Confirmar resposta</button></form>`
    );
    const form = document.getElementById('quiz-form'),
      confirmButton = document.getElementById('quiz-confirm'),
      clock = document.querySelector('.quiz-clock');
    let sent = false;
    form.onchange = () => (confirmButton.disabled = sent || !form.elements.answer.value);

    const send = async (answer, auto = false) => {
      if (sent) return;
      sent = true;
      stopQuestionTimer();
      confirmButton.disabled = true;
      form.querySelectorAll('input').forEach(input => (input.disabled = true));
      try {
        const response = await api('simulation-answer', { id, index: question.index, answer });
        showFeedback(id, simulation, question, form, response);
      } catch (error) {
        // Se o tempo acabou na tela um instante antes do servidor, tenta de novo em seguida.
        if (auto && answer === -1 && error.status === 400) {
          sent = false;
          return setTimeout(() => send(-1, true), 1500);
        }
        document.getElementById('quiz-error').textContent = error.message;
        if (error.status === 409) return setTimeout(() => loadQuestion(id), 1200);
        sent = false;
        form.querySelectorAll('input').forEach(input => (input.disabled = false));
        confirmButton.disabled = !form.elements.answer.value;
      }
    };
    form.onsubmit = event => {
      event.preventDefault();
      if (form.elements.answer.value !== '') send(Number(form.elements.answer.value));
    };

    if (clock) {
      // Contagem a partir do tempo restante informado pelo servidor.
      const deadline = Date.now() + question.remaining_ms,
        tick = () => {
          if (!document.getElementById('modal')?.open || !document.body.contains(clock))
            return stopQuestionTimer();
          const remaining = Math.max(0, deadline - Date.now()),
            seconds = Math.ceil(remaining / 1000);
          clock.textContent = `⏱ ${clockText(seconds)}`;
          clock.classList.toggle('urgent', seconds <= 15);
          if (remaining <= 0) {
            stopQuestionTimer();
            // Tempo esgotado: envia a alternativa marcada (se houver) ou "sem resposta".
            const chosen = form.elements.answer.value;
            send(chosen === '' ? -1 : Number(chosen), true);
          }
        };
      tick();
      questionTimer = setInterval(tick, 250);
    }
  }

  function showFeedback(id, simulation, question, form, response) {
    const feedback = response.feedback,
      box = document.getElementById('quiz-feedback'),
      button = document.getElementById('quiz-confirm'),
      label = index => form.querySelector(`[data-option="${index}"]`),
      letter = index => String.fromCharCode(65 + index),
      option = index => escapeHtml(question.options[index]);
    if (feedback.is_correct === undefined) {
      // Diagnóstico: só confirma o registro, sem revelar a resposta correta.
      box.className = 'quiz-feedback neutral';
      box.innerHTML = feedback.timed_out
        ? '<b>⏱ Tempo esgotado.</b> A pergunta foi registrada sem resposta.'
        : '<b>Resposta registrada.</b>';
    } else {
      if (feedback.chosen >= 0)
        label(feedback.chosen)?.classList.add(feedback.is_correct ? 'right' : 'wrong');
      label(feedback.correct)?.classList.add('right');
      box.className = 'quiz-feedback ' + (feedback.is_correct ? 'right' : 'wrong');
      box.innerHTML = `${
        feedback.is_correct
          ? '<b>✓ Você acertou!</b>'
          : feedback.timed_out
            ? `<b>⏱ Tempo esgotado.</b> A resposta correta é <b>${letter(feedback.correct)}) ${option(feedback.correct)}</b>.`
            : `<b>✗ Não foi dessa vez.</b> A resposta correta é <b>${letter(feedback.correct)}) ${option(feedback.correct)}</b>.`
      }${feedback.explanation ? `<p>${escapeHtml(feedback.explanation)}</p>` : ''}`;
    }
    button.disabled = false;
    if (response.result) {
      // Última pergunta: atualiza XP e o mapa por trás e oferece o resultado final.
      state = response.state;
      updateSidebar();
      map();
      button.textContent = 'Ver resultado';
      button.onclick = event => {
        event.preventDefault();
        showSimulationResult(response.result);
      };
    } else {
      button.textContent = 'Próxima pergunta →';
      button.onclick = event => {
        event.preventDefault();
        button.disabled = true;
        loadQuestion(id);
      };
    }
    button.focus();
  }

  function showSimulationResult(result) {
    if (result.kind === 'diagnostic') {
      // Sem gabarito no diagnóstico: o aluno vê só os acertos por dificuldade.
      const line = (key, label) => {
        const value = result.byLevel?.[key];
        return value?.total ? `<li><b>${label}:</b> ${value.correct} de ${value.total}</li>` : '';
      };
      modal(
        `<div class="eyebrow">DIAGNÓSTICO CONCLUÍDO</div><h2>Obrigado! Seu ponto de partida foi registrado.</h2><div class="simulation-xp">+${result.xp}<small>XP</small></div><p>Você acertou ${result.score} de ${result.total} perguntas:</p><ul class="diagnostic-summary">${line('easy', 'Fáceis')}${line('medium', 'Médias')}${line('hard', 'Difíceis')}</ul><p class="muted">O professor vai usar este resultado para ajustar o ritmo das aulas. As respostas corretas não são mostradas agora para que os colegas respondam sem influência.</p><button type="button" class="primary full" id="finish-simulation-result">Voltar para minha jornada</button>`
      );
      document.getElementById('finish-simulation-result').onclick = () =>
        document.getElementById('modal').close();
      return;
    }
    modal(
      `<div class="eyebrow">SIMULADO CONCLUÍDO</div><h2>${result.score} de ${result.total} respostas corretas</h2><div class="simulation-xp">+${result.xp}<small>XP</small></div><div class="simulation-review">${result.review.map((item, index) => `<details class="${item.answer === item.correct ? 'correct' : 'incorrect'}"><summary>${index + 1}. ${escapeHtml(item.statement)}</summary><p>Sua resposta: <b>${escapeHtml(item.options[item.answer])}</b></p><p>Resposta correta: <b>${escapeHtml(item.options[item.correct])}</b></p>${item.explanation ? `<p>${escapeHtml(item.explanation)}</p>` : ''}</details>`).join('')}</div><button type="button" class="primary full" id="finish-simulation-result">Voltar para minha jornada</button>`
    );
    document.getElementById('finish-simulation-result').onclick = () =>
      document.getElementById('modal').close();
  }

  function studentChampionships() {
    if (typeof state === 'undefined' || state?.role !== 'student') return;
    const screen = document.getElementById('screen');
    if (!screen || screen.querySelector('#student-championships')) return;
    const lessonGrid = screen.querySelector('.lesson-grid');
    if (!lessonGrid) return;
    const championships = Array.isArray(state.championships) ? state.championships : [];
    if (!championships.length) return;
    const section = document.createElement('section');
    section.id = 'student-championships';
    section.className = 'student-championships';
    section.innerHTML = `<div class="eyebrow">CAMPEONATOS DA TURMA</div><div class="subject-heading"><div><h2>Duelos de conhecimento</h2><p>Entre, faça o nivelamento e acompanhe seu caminho até a final.</p></div></div><div class="championship-grid">${championships.map(championship => championshipCard(championship)).join('')}</div>`;
    lessonGrid.parentElement.insertBefore(section, lessonGrid);
    section.querySelectorAll('[data-join-championship]').forEach(
      button =>
        (button.onclick = async () => {
          button.disabled = true;
          try {
            const response = await api('championship-join', { id: button.dataset.joinChampionship });
            state = response.state;
            map();
            toast('Inscrição confirmada no campeonato.');
          } catch (error) {
            toast(error.message);
            button.disabled = false;
          }
        })
    );
    section
      .querySelectorAll('[data-start-leveling]')
      .forEach(button => (button.onclick = () => startLeveling(button.dataset.startLeveling)));
    section
      .querySelectorAll('[data-play-duel]')
      .forEach(button => (button.onclick = () => startDuel(button.dataset.playDuel)));
  }

  // O extrato de XP e os totais por aluno agora vêm do servidor (xpStatement e summaries) e são desenhados em course-app.js.

  function coreCourseContext() {
    if (typeof state === 'undefined') return;
    const screen = document.getElementById('screen');
    if (!screen) return;
    if (state.role === 'teacher' && typeof teacher !== 'undefined' && selectedClass) {
      const grid = screen.querySelector('.release-grid');
      if (!grid) return;
      const heading = grid.previousElementSibling;
      heading?.remove();
      grid.remove();
      return;
    }
    if (state.role === 'student' && !state.courseSubject) {
      const grid = screen.querySelector('.lesson-grid');
      if (grid && !grid.dataset.unlinked) {
        grid.dataset.unlinked = 'true';
        grid.innerHTML =
          '<div class="empty course-unlinked"><h2>Nenhuma trilha de aulas vinculada.</h2><p>Quando o professor associar uma disciplina com aulas a esta turma, o conteúdo aparecerá aqui.</p></div>';
      }
    }
  }

  function championshipCard(championship) {
    const attempts = state.duelAttempts || [],
      me = championship.participants.find(item => item.student_id === state.student.id),
      myMatches = championship.matches.filter(match =>
        [match.player1_id, match.player2_id].includes(state.student.id)
      ),
      active = myMatches.find(match => match.status === 'open'),
      attempt = active && attempts.find(item => item.match_id === active.id),
      champion = championship.participants.find(item => item.student_id === championship.champion_id),
      runner = championship.participants.find(item => item.student_id === championship.runner_up_id),
      third = championship.participants.find(item => item.student_id === championship.third_id);
    return `<article class="championship-card"><span class="simulation-status ${['leveling', 'active'].includes(championship.status) ? 'open' : championship.status === 'finished' ? 'closed' : ''}">${championship.status === 'registration' ? 'Inscrições abertas' : championship.status === 'leveling' ? 'Nivelamento' : championship.status === 'active' ? 'Mata-mata' : 'Finalizado'}</span><h3>${escapeHtml(championship.title)}</h3><p>${championship.participant_count} participantes · ${championship.leveling_question_count || championship.question_count} perguntas no nivelamento · ${championship.question_count} por duelo</p>${championship.status === 'registration' ? (championship.joined ? '<strong>Inscrição confirmada</strong>' : `<button type="button" class="primary" data-join-championship="${escapeHtml(championship.id)}">Quero participar</button>`) : ''}${championship.status === 'leveling' && me ? (me.leveling_status === 'completed' ? `<strong>Nivelamento concluído · ${me.leveling_score} acertos</strong>` : `<button type="button" class="primary" data-start-leveling="${escapeHtml(championship.id)}">Responder nivelamento</button>`) : ''}${active ? (attempt?.status === 'completed' ? '<strong>Respostas enviadas · aguardando oponente</strong>' : `<button type="button" class="primary duel-action" data-play-duel="${escapeHtml(active.id)}">Responder meu duelo</button>`) : ''}${['active', 'finished'].includes(championship.status) ? `<div class="student-live-bracket" data-student-bracket="${escapeHtml(championship.id)}">${renderBracket(championship)}</div>` : ''}${championship.status === 'finished' ? `<div class="podium"><span><b>1º</b>${escapeHtml(champion?.name || '—')}</span><span><b>2º</b>${escapeHtml(runner?.name || '—')}</span>${third ? `<span><b>3º</b>${escapeHtml(third.name)}</span>` : ''}</div>` : ''}</article>`;
  }

  async function startLeveling(id) {
    try {
      const data = await api('leveling-start', { id });
      modal(
        `<div class="eyebrow">ETAPA DE NIVELAMENTO</div><h2>${escapeHtml(data.championship.title)}</h2><p>Todos recebem as mesmas perguntas. Acertos e tempo total definem o ranking.</p><form id="leveling-form"><div class="simulation-questions">${data.questions.map((question, index) => `<fieldset><legend><span>${String(index + 1).padStart(2, '0')}</span>${escapeHtml(question.statement)}</legend>${question.options.map((option, optionIndex) => `<label><input type="radio" name="answer${index}" value="${optionIndex}" required><span>${String.fromCharCode(65 + optionIndex)}</span>${escapeHtml(option)}</label>`).join('')}</fieldset>`).join('')}</div><p id="leveling-error" class="form-error" role="alert"></p><button type="submit" class="primary full">Concluir nivelamento</button></form>`
      );
      document.getElementById('leveling-form').onsubmit = async event => {
        event.preventDefault();
        event.submitter.disabled = true;
        const form = new FormData(event.currentTarget),
          answers = data.questions.map((_, index) => Number(form.get('answer' + index)));
        try {
          const response = await api('leveling-submit', { id, answers });
          state = response.state;
          updateSidebar();
          map();
          toast(`Nivelamento concluído: ${response.score} de ${response.total} acertos.`);
          document.getElementById('modal').close();
        } catch (error) {
          document.getElementById('leveling-error').textContent = error.message;
          event.submitter.disabled = false;
        }
      };
    } catch (error) {
      toast(error.message);
    }
  }

  function renderBracket(championship) {
    const rounds = [
      ...new Set(championship.matches.filter(match => match.kind === 'main').map(match => match.round))
    ].sort((a, b) => a - b);
    return `<div class="duel-bracket">${rounds
      .map(
        round =>
          `<div><small>Rodada ${round}</small>${championship.matches
            .filter(match => match.kind === 'main' && match.round === round)
            .map(
              match =>
                `<span class="duel-pair"><i class="${match.winner_id === match.player1_id ? 'winner' : ''}">${escapeHtml(match.player1_name || 'Avanço automático')}${match.player1_score !== null ? ' · ' + match.player1_score : ''}</i><i class="${match.winner_id === match.player2_id ? 'winner' : ''}">${escapeHtml(match.player2_name || 'Livre')}${match.player2_score !== null ? ' · ' + match.player2_score : ''}</i></span>`
            )
            .join('')}</div>`
      )
      .join('')}</div>`;
  }

  async function startDuel(matchId) {
    try {
      const data = await api('duel-start', { matchId });
      modal(
        `<div class="eyebrow">DUELO / RODADA ${data.match.round}</div><h2>${escapeHtml(data.championship.title)}</h2><p>Em empate por acertos, vence quem concluir em menos tempo.</p><form id="duel-form"><div class="simulation-questions">${data.questions.map((question, index) => `<fieldset><legend><span>${String(index + 1).padStart(2, '0')}</span>${escapeHtml(question.statement)}</legend>${question.options.map((option, optionIndex) => `<label><input type="radio" name="answer${index}" value="${optionIndex}" required><span>${String.fromCharCode(65 + optionIndex)}</span>${escapeHtml(option)}</label>`).join('')}</fieldset>`).join('')}</div><p id="duel-error" class="form-error" role="alert"></p><button type="submit" class="primary full">Enviar respostas do duelo</button></form>`
      );
      document.getElementById('duel-form').onsubmit = async event => {
        event.preventDefault();
        event.submitter.disabled = true;
        const form = new FormData(event.currentTarget),
          answers = data.questions.map((_, index) => Number(form.get('answer' + index)));
        try {
          const response = await api('duel-submit', { matchId, answers });
          state = response.state;
          updateSidebar();
          map();
          modal(
            `<div class="eyebrow">RESPOSTAS ENVIADAS</div><h2>${response.score} acertos</h2><p>${response.waiting ? 'Agora aguardamos o outro participante concluir.' : 'O confronto foi encerrado e a chave foi atualizada.'}</p><button type="button" class="primary full" id="close-duel-result">Voltar ao campeonato</button>`
          );
          document.getElementById('close-duel-result').onclick = () =>
            document.getElementById('modal').close();
        } catch (error) {
          document.getElementById('duel-error').textContent = error.message;
          event.submitter.disabled = false;
        }
      };
    } catch (error) {
      toast(error.message);
    }
  }

  function enhance() {
    if (rendering) return;
    rendering = true;
    try {
      subjectPanel();
      studentSubjects();
      studentSimulations();
      studentChampionships();
      coreCourseContext();
    } finally {
      rendering = false;
    }
  }
  new MutationObserver(enhance).observe(document.getElementById('app'), { childList: true, subtree: true });
  enhance();
})();
