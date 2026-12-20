-- Demo company "Alvorada Verde Incorporações" (fictional real-estate developer) with one
-- account per role. Run in the Supabase SQL editor, in two parts.
--
-- PART 1 can run any time: company, departments, library and procedures.
-- PART 2 runs after the three logins exist in Authentication > Users
-- (created by hand with "Auto Confirm User", so the passwords never pass through code):
--   proprietario@alvoradaverde.demo  -> admin        (Helena Prado, Diretoria)
--   gestor@alvoradaverde.demo        -> gestor       (Rafael Moura, Comercial)
--   colaborador@alvoradaverde.demo   -> colaborador  (Lívia Santos, Atendimento ao Cliente)

-- ============================== PART 1 ==============================

create or replace function pg_temp.st(variadic t text[]) returns jsonb language sql as $f$
  select coalesce(jsonb_agg(jsonb_build_object('id', 's' || i, 'text', x) order by i), '[]'::jsonb)
  from unnest(t) with ordinality as u(x, i)
$f$;

do $$
declare
  c uuid;
  f1 uuid;
  f2 uuid;
  f3 uuid;
begin
  if exists (select 1 from public.companies where name = 'Alvorada Verde Incorporações') then
    raise exception 'Alvorada Verde already exists, nothing to do.';
  end if;

  insert into public.companies (name, created_by, onboarding_dismissed)
  values ('Alvorada Verde Incorporações', null, true)
  returning id into c;

  -- trg_seed_default_departments adds generic departments on insert; swap them for this business's own
  delete from public.departments where company_id = c;
  insert into public.departments (company_id, name) values
    (c, 'Diretoria'), (c, 'Comercial'), (c, 'Engenharia'), (c, 'Atendimento ao Cliente'), (c, 'Financeiro');

  insert into public.library_folders (company_id, name) values (c, 'Manuais') returning id into f1;
  insert into public.library_folders (company_id, name) values (c, 'Comercial') returning id into f2;
  insert into public.library_folders (company_id, name) values (c, 'Engenharia') returning id into f3;

  insert into public.library_documents (company_id, folder_id, title, type, author) values
    (c, f1, 'Manual do proprietário - Residencial Mirante', 'pdf', 'Helena Prado'),
    (c, f1, 'Política de garantia e assistência técnica', 'pdf', 'Helena Prado'),
    (c, f1, 'Como abrir um chamado de assistência', 'video', 'Lívia Santos'),
    (c, f2, 'Tabela de preços - dezembro 2026', 'sheet', 'Rafael Moura'),
    (c, f2, 'Roteiro de visita ao decorado', 'doc', 'Rafael Moura'),
    (c, f3, 'Cronograma de obras - Residencial Mirante', 'sheet', 'Helena Prado');

  insert into public.procedures (company_id, title, department, responsible, status, estimated_minutes, author, steps) values
    (c, 'Vistoria de entrega de chaves', 'Atendimento ao Cliente', 'Equipe de Atendimento', 'publicado', 45, 'Helena Prado',
      pg_temp.st('Agendar a vistoria com o cliente e confirmar 48 horas antes',
                 'Conferir a unidade com o checklist de acabamentos',
                 'Registrar pendências com foto no termo de vistoria',
                 'Entregar o manual do proprietário e as chaves',
                 'Colher a assinatura do termo de entrega')),
    (c, 'Atendimento de assistência técnica', 'Atendimento ao Cliente', 'Equipe de Atendimento', 'publicado', 30, 'Helena Prado',
      pg_temp.st('Registrar o chamado com unidade, descrição e fotos',
                 'Verificar se o item está dentro do prazo de garantia',
                 'Agendar a visita técnica com a Engenharia',
                 'Informar ao cliente a data e a janela de horário',
                 'Encerrar o chamado com o aceite do cliente')),
    (c, 'Atendimento no plantão de vendas', 'Comercial', 'Equipe Comercial', 'publicado', 20, 'Rafael Moura',
      pg_temp.st('Receber o visitante e registrar o contato',
                 'Apresentar a maquete e o apartamento decorado',
                 'Simular as condições de pagamento com a tabela vigente',
                 'Agendar o retorno em até 48 horas')),
    (c, 'Medição mensal de obra', 'Engenharia', 'Engenharia de obras', 'publicado', 60, 'Helena Prado',
      pg_temp.st('Levantar o avanço físico de cada etapa',
                 'Comparar com o cronograma da obra',
                 'Registrar fotos datadas dos serviços medidos',
                 'Enviar o relatório ao Financeiro até o dia 5')),
    (c, 'Aprovação de distrato', 'Financeiro', 'Equipe Financeira', 'rascunho', 25, 'Helena Prado',
      pg_temp.st('Receber o pedido formal do cliente',
                 'Calcular os valores conforme o contrato',
                 'Aprovar com a Diretoria antes de responder'));
end $$;

-- ============================== PART 2 ==============================
-- Links the three logins to the company and adds a few notices between them.

do $$
declare
  c uuid := (select id from public.companies where name = 'Alvorada Verde Incorporações');
  owner_id uuid := (select id from auth.users where email = 'proprietario@alvoradaverde.demo');
  manager_id uuid := (select id from auth.users where email = 'gestor@alvoradaverde.demo');
  staff_id uuid := (select id from auth.users where email = 'colaborador@alvoradaverde.demo');
begin
  if c is null or owner_id is null or manager_id is null or staff_id is null then
    raise exception 'Run part 1 and create the three logins first.';
  end if;

  insert into public.profiles (id, company_id, name, email, role, department) values
    (owner_id, c, 'Helena Prado', 'proprietario@alvoradaverde.demo', 'admin', 'Diretoria'),
    (manager_id, c, 'Rafael Moura', 'gestor@alvoradaverde.demo', 'gestor', 'Comercial'),
    (staff_id, c, 'Lívia Santos', 'colaborador@alvoradaverde.demo', 'colaborador', 'Atendimento ao Cliente')
  on conflict (id) do nothing;

  update public.companies set created_by = owner_id where id = c;

  insert into public.notices (company_id, procedure_id, procedure_title, description, author_id, author_name,
                              recipient_type, recipient_id, recipient_label, read, created_at, reply, replied_at)
  select c, p.id::text, p.title, n.description, n.author_id, n.author_name,
         n.recipient_type, n.recipient_id, n.recipient_label, n.read, now() - n.age, n.reply,
         case when n.reply is null then null else now() - n.age + interval '2 hours' end
  from (values
    ('Atendimento de assistência técnica',
     'Cliente do apto 1204 do Mirante relatou infiltração no banheiro. O chamado está aberto, falta agendar a visita técnica.',
     manager_id, 'Rafael Moura', 'user', staff_id::text, 'Lívia Santos', false, interval '3 hours', null::text),
    ('Vistoria de entrega de chaves',
     'As entregas do bloco B começam na segunda. Revisem o checklist de acabamentos antes da primeira vistoria.',
     owner_id, 'Helena Prado', 'department', 'Atendimento ao Cliente', 'Atendimento ao Cliente', false, interval '1 day', null::text),
    ('Atendimento no plantão de vendas',
     'O visitante de sábado pediu uma nova simulação com entrada menor. Contato registrado, retorno combinado até terça.',
     staff_id, 'Lívia Santos', 'user', manager_id::text, 'Rafael Moura', true, interval '2 days',
     'Combinado, faço a simulação amanhã cedo e te aviso.')
  ) as n(procedure_title, description, author_id, author_name, recipient_type, recipient_id, recipient_label, read, age, reply)
  join public.procedures p on p.company_id = c and p.title = n.procedure_title;
end $$;

-- Support login (created by hand in Authentication > Users) joins the maintenance list, protected as seed:
-- insert into public.maintenance_accounts (email, added_by) values ('suporte@praxis.demo', 'seed') on conflict (email) do nothing;

-- ============================== PART 3 ==============================
-- The seed rows were inserted with no signed-in user, so the audit trail showed "Sistema" for
-- everything at the same instant. This attributes each row to its author and spreads the dates,
-- so the Atividade screen reads like a company in use. Run once, after part 2.

with c as (select id from public.companies where name = 'Alvorada Verde Incorporações'),
who as (select p.id, p.name from public.profiles p join c on p.company_id = c.id),
src as (
  select 'document' as t, d.title as label, d.author as person from public.library_documents d join c on d.company_id = c.id
  union all select 'procedure', p.title, p.author from public.procedures p join c on p.company_id = c.id
  union all select 'notice', n.procedure_title, n.author_name from public.notices n join c on n.company_id = c.id
),
ranked as (
  select a.id, s.person, row_number() over (order by a.created_at, a.entity_label) as rn
  from public.audit_log a join c on a.company_id = c.id
  left join src s on s.t = a.entity_type and s.label = a.entity_label
)
update public.audit_log a
set actor_name = coalesce(r.person, a.actor_name),
    actor_id = (select w.id from who w where w.name = r.person),
    created_at = now() - (((select count(*) from ranked) - r.rn) * interval '9 hours')
from ranked r where a.id = r.id;

-- notice rows use the notice text as their label, so they need their own match
update public.audit_log a
set actor_name = n.author_name,
    actor_id = (select p.id from public.profiles p where p.company_id = n.company_id and p.name = n.author_name)
from public.notices n
where a.company_id = n.company_id and a.entity_type = 'notice' and a.actor_name = 'Sistema'
  and (a.entity_label = n.description or n.description like a.entity_label || '%' or a.entity_label like n.description || '%');

-- ============================== PART 4 ==============================
-- Feeds hide what happened before someone joined (057), and a draft with no author is visible
-- to everyone (030). The seed creates profiles after its notices and inserts procedures without
-- a signed-in user, so: date the three demo members back to the start of the month and give each
-- procedure its author.
with c as (select id from public.companies where name = 'Alvorada Verde Incorporações')
update public.profiles p set created_at = timestamptz '2026-12-01 09:00-03' from c where p.company_id = c.id;
with c as (select id from public.companies where name = 'Alvorada Verde Incorporações')
update public.procedures pr
set created_by = (select p.id from public.profiles p where p.company_id = pr.company_id and p.name = pr.author)
from c where pr.company_id = c.id and pr.created_by is null;
