const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');

test('schema de instalação limpa cria tabelas referenciadas antes das dependentes', () => {
  const sql = fs.readFileSync('database/schema.sql', 'utf8');
  const students = sql.indexOf('create table if not exists public.interface_students');
  const attempts = sql.indexOf('create table if not exists public.interface_simulation_attempts');
  const championships = sql.indexOf('create table if not exists public.interface_championships');
  assert.ok(students > 0);
  assert.ok(students < attempts);
  assert.ok(students < championships);
  assert.match(sql, /add column if not exists duration_seconds/);
  assert.match(sql, /add column if not exists system_key/);
  assert.match(sql, /interface_questions add column if not exists difficulty/);
  assert.match(sql, /interface_simulations add column if not exists kind/);
  assert.match(sql, /interface_submissions add column if not exists wrong_attempts/);
  assert.match(sql, /status in \('pending','approved','revision','retry'\)/);
  assert.match(
    fs.readFileSync('database/verify-after-schema.sql', 'utf8'),
    /'interface_questions','difficulty'/
  );
});
