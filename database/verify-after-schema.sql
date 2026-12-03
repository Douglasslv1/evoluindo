-- Execute no SQL Editor do Supabase depois de database/schema.sql.
-- Esta verificação é somente leitura e não exibe dados de alunos.
with expected(name) as (values
  ('interface_settings'),('interface_classes'),('interface_students'),('interface_subjects'),('interface_lessons'),('interface_class_lessons'),
  ('interface_class_subjects'),('interface_question_banks'),('interface_questions'),
  ('interface_simulations'),('interface_simulation_attempts'),('interface_xp_events'),
  ('interface_championships'),('interface_championship_participants'),('interface_duel_matches'),
  ('interface_duel_attempts'),('interface_focus_events'),('interface_submissions'),
  ('interface_limits'),('interface_schema_migrations')
)
select e.name as missing_table
from expected e
left join information_schema.tables t on t.table_schema='public' and t.table_name=e.name
where t.table_name is null;

select tablename, rowsecurity
from pg_tables
where schemaname='public' and tablename like 'interface_%'
order by tablename;

select id, applied_at
from public.interface_schema_migrations
order by applied_at;

with expected(table_name, column_name) as (values
  ('interface_subjects','system_key'),
  ('interface_questions','difficulty'),
  ('interface_simulations','kind'),
  ('interface_simulations','question_seconds'),
  ('interface_simulation_attempts','current_started_at'),
  ('interface_submissions','wrong_attempts')
)
select e.table_name || '.' || e.column_name as missing_column
from expected e
where not exists (
  select 1 from information_schema.columns c
  where c.table_schema='public' and c.table_name=e.table_name and c.column_name=e.column_name
);
