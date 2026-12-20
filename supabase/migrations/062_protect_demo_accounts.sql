-- The three public demo accounts (@alvoradaverde.demo) sign in with one click, so anyone can be Helena,
-- Rafael or Lívia, and they work on the real database. This keeps a visitor from breaking the demo for
-- everyone who comes next: no deleting or deactivating the demo people, no changing their role,
-- department or company, and no deleting, renaming or deactivating the demo company.
--
-- Everything else stays open (creating and editing documents, procedures, notices, even changing the
-- module permissions), since that is what the demo is for, and the seed in supabase/seed can put it back.
-- Calls that are not from a signed-in user (SQL editor, service role) are never blocked, so the seed and
-- the maintenance work keep working.

create or replace function public.is_demo_email(email text)
returns boolean
language sql
immutable
as $$
  select lower(coalesce(email, '')) like '%@alvoradaverde.demo'
$$;

create or replace function public.guard_demo_profiles()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then
    return coalesce(new, old);
  end if;

  if tg_op = 'DELETE' then
    if public.is_demo_email(old.email) then
      raise exception 'Esta é uma conta de demonstração e não pode ser removida.';
    end if;
    return old;
  end if;

  if public.is_demo_email(old.email)
     and (new.role is distinct from old.role
          or new.status is distinct from old.status
          or new.department is distinct from old.department
          or new.company_id is distinct from old.company_id
          or new.email is distinct from old.email) then
    raise exception 'Esta é uma conta de demonstração: cargo, setor e status não podem ser alterados.';
  end if;
  return new;
end;
$$;

create trigger trg_guard_demo_profiles
  before update or delete on public.profiles
  for each row execute function public.guard_demo_profiles();

create or replace function public.guard_demo_company()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then
    return coalesce(new, old);
  end if;
  if not exists (select 1 from public.profiles p where p.company_id = old.id and public.is_demo_email(p.email)) then
    return coalesce(new, old);
  end if;

  if tg_op = 'DELETE' then
    raise exception 'Esta é a empresa de demonstração e não pode ser excluída.';
  end if;
  if new.name is distinct from old.name or new.status is distinct from old.status then
    raise exception 'Esta é a empresa de demonstração: nome e status não podem ser alterados.';
  end if;
  return new;
end;
$$;

create trigger trg_guard_demo_company
  before update or delete on public.companies
  for each row execute function public.guard_demo_company();
