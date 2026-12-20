-- Fix: since 059, a published procedure can only be UPDATEd by its author or an admin/gestor, but
-- following a procedure is also an UPDATE on that same row (ticking a step writes
-- completed_step_ids, the walkthrough video writes video_watched, finishing writes completed,
-- completed_at and completed_by). A colaborador who isn't the author could no longer do the one
-- thing procedures exist for: every tick failed with "Não foi possível atualizar a etapa".
--
-- RLS can't limit an UPDATE to some columns, so this is done in two parts:
--   1. a second, permissive UPDATE policy: anyone who can SEE a published procedure (its
--      department, or an admin) may update it;
--   2. a trigger that, for people the 059 rule would NOT let edit it, rejects any change outside
--      the execution columns. Title, steps, department, status, links... stay author/gestor/admin only.

create policy "procedures_update_execution" on public.procedures
  for update using (
    company_id = public.current_company_id()
    and status = 'publicado'
    and (department = public.current_user_department() or public.current_user_role() = 'admin')
  );

create or replace function public.guard_procedure_content()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- SQL editor / service role: no signed-in user, nothing to guard
  if auth.uid() is null then
    return new;
  end if;
  -- the people 059 lets edit a published procedure keep full access
  if old.created_by = auth.uid()
     or old.created_by is null
     or public.current_user_role() in ('admin', 'gestor') then
    return new;
  end if;
  -- everyone else: only the execution state may change
  if (to_jsonb(new) - 'completed_step_ids' - 'completed' - 'completed_at' - 'completed_by' - 'video_watched' - 'updated_at')
     is distinct from
     (to_jsonb(old) - 'completed_step_ids' - 'completed' - 'completed_at' - 'completed_by' - 'video_watched' - 'updated_at') then
    raise exception 'Você só pode registrar o andamento deste procedimento.';
  end if;
  return new;
end;
$$;

create trigger trg_guard_procedure_content
  before update on public.procedures
  for each row execute function public.guard_procedure_content();
