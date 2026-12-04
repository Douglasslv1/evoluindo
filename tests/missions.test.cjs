const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');
const { course, publicLesson } = require('../lib/course.cjs');
const { xpAfterMistakes, penalizes } = require('../lib/grader.cjs');
const { createService } = require('../lib/service.cjs');

test('a partir da Aula 3 não há atividade de texto livre: tudo é corrigido na hora', () => {
  const manual = course
    .filter(lesson => lesson.id >= 3)
    .flatMap(lesson => lesson.tasks)
    .filter(task => ['review', 'project'].includes(task.type));
  assert.deepEqual(
    manual.map(task => task.id),
    []
  );
  const converted = course
    .flatMap(lesson => lesson.tasks)
    .filter(task => /^l(3|4|5|6|7|8|9|10)-/.test(task.id));
  for (const task of converted.filter(task => task.type === 'choice')) {
    assert.ok(task.options.length >= 3 && task.options.length <= 5, task.id);
    assert.ok(
      Number.isInteger(task.answer) && task.answer >= 0 && task.answer < task.options.length,
      task.id
    );
    assert.ok(task.explain && task.hint, task.id);
  }
  assert.equal(
    course.flatMap(lesson => lesson.tasks).reduce((sum, task) => sum + task.xp, 0),
    4500,
    '4.400 XP das 40 missões originais + 2 desafios de 50 XP na Aula 3.'
  );
  // Os desafios de comandos básicos entram na Aula 3, antes do bônus.
  assert.deepEqual(
    course[2].tasks.map(task => task.id),
    ['l3-editor', 'l3-revision', 'l3-format', 'l3-shortcuts', 'l3-keys', 'l3-bonus']
  );
  assert.equal(publicLesson(course[7]).tasks.find(task => task.id === 'l8-plan').answer, undefined);
});

test('cada tentativa errada tira 20% do XP da missão, até o mínimo de 20%', () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 9].map(wrong => xpAfterMistakes(100, wrong)),
    [100, 80, 60, 40, 20, 20, 20]
  );
  assert.equal(xpAfterMistakes(180, 1), 144);
  assert.equal(penalizes({ type: 'choice' }), true);
  assert.equal(penalizes({ type: 'formula' }), true);
  assert.equal(penalizes({ type: 'editor' }), false, 'Laboratório de construção não perde XP.');
  assert.equal(penalizes({ type: 'review' }), false);
});

test('missão perde XP a cada erro, não conta envio vazio e preserva entrega escrita antiga', async () => {
  const base = path.resolve(__dirname, '..', 'test-output');
  fs.mkdirSync(base, { recursive: true });
  const directory = fs.mkdtempSync(path.join(base, 'evoluindo-missions-'));
  try {
    const service = createService({ file: path.join(directory, 'data.json') }),
      teacher = await service.session(
        (await service.execute('setup', { password: 'senha-de-teste-forte' })).token
      ),
      classroom = (await service.execute('create-class', { name: 'Turma missões' }, teacher)).classroom;
    await service.execute('release', { classId: classroom.id, lessons: [3] }, teacher);
    const student = await service.session(
      (await service.execute('register', { classCode: classroom.code, name: 'Aluno missões', pin: '314159' }))
        .token
    );
    const submit = (taskId, payload) => service.execute('submit', { taskId, payload }, student);

    // l3-bonus virou múltipla escolha (resposta correta: alternativa 2, vale 80 XP).
    let response = await submit('l3-bonus', {});
    assert.equal(response.result.status, 'retry');
    assert.equal(response.result.wrong_attempts, undefined, 'Enviar sem escolher não conta como erro.');
    response = await submit('l3-bonus', { option: 0 });
    assert.equal(response.result.wrong_attempts, 1);
    assert.equal(response.result.available_xp, 64);
    assert.match(response.result.feedback, /agora vale 64 de 80 XP/);
    response = await submit('l3-bonus', { option: 1 });
    assert.equal(response.result.available_xp, 48);
    let record = response.progress.find(item => item.task_id === 'l3-bonus');
    assert.deepEqual(
      { status: record.status, wrong: record.wrong_attempts, worth: record.available_xp },
      { status: 'retry', wrong: 2, worth: 48 }
    );
    response = await submit('l3-bonus', { option: 2 });
    assert.equal(response.result.status, 'approved');
    assert.equal(response.result.xp, 48);
    // Depois de aprovada, novas tentativas não mudam o XP.
    response = await submit('l3-bonus', { option: 0 });
    assert.equal(response.progress.find(item => item.task_id === 'l3-bonus').xp, 48);

    // Acertar de primeira vale o XP inteiro.
    response = await submit('l3-revision', { text: 'Os alunos precisam de orientação para a atividade.' });
    assert.equal(response.result.status, 'approved');
    assert.equal(response.result.xp, 100);

    // Laboratório de construção (editor) pode ser refeito sem perder XP.
    response = await submit('l3-editor', { title: 'Oi', body: 'curto' });
    assert.equal(response.result.status, 'retry');
    assert.equal(response.result.wrong_attempts, undefined);

    // Uma entrega escrita enviada antes da mudança continua podendo ser avaliada pelo professor.
    const legacy = {
      id: crypto.randomUUID(),
      student_id: student.id,
      class_id: classroom.id,
      task_id: 'l4-bonus',
      lesson_id: 4,
      payload: { text: 'Resposta escrita antiga.' },
      status: 'pending',
      xp: 0,
      feedback: 'Recebido.',
      updated_at: new Date().toISOString()
    };
    await service.store.insert('submissions', legacy);
    const reviewed = await service.execute(
      'review',
      { id: legacy.id, status: 'approved', feedback: 'Boa explicação.' },
      teacher
    );
    assert.equal(reviewed.submission.status, 'approved');
    assert.equal(reviewed.submission.xp, 80);
  } finally {
    if (path.dirname(path.resolve(directory)) !== base) throw Error('Diretório de teste inválido.');
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
