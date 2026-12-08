-- ==================================================================
-- SSD Sirius — CRM : prospection quotidienne importée depuis Claude Desktop
--
-- - Chaque prospect peut avoir SA séquence (5 e-mails rédigés pour lui),
--   stockée dans enrollment_steps ; enrollments.sequence_id devient facultatif.
-- - Canal à privilégier (e-mail / téléphone), score, raison, liens sociaux
--   et médias, script d'appel.
-- - Étape « Sans réponse » : posée automatiquement après la dernière relance.
--
-- Rejouable : chaque instruction est idempotente.
-- ==================================================================

-- ------------------------------------------------------------------
-- Prospects : informations issues de la recherche
-- ------------------------------------------------------------------
alter table public.prospects
  add column if not exists channel      text not null default 'email',
  add column if not exists score        int,
  add column if not exists reason       text,           -- pourquoi ce prospect, signal repéré
  add column if not exists links        jsonb not null default '{}'::jsonb,  -- linkedin, facebook, instagram, youtube, tiktok, autres
  add column if not exists media        text,           -- audience, médias, chaîne…
  add column if not exists call_script  text,
  add column if not exists import_batch text;           -- ex. « 2026-12-08 »

alter table public.prospects drop constraint if exists prospects_channel_check;
alter table public.prospects add constraint prospects_channel_check
  check (channel in ('email', 'telephone', 'les_deux'));

alter table public.prospects drop constraint if exists prospects_score_check;
alter table public.prospects add constraint prospects_score_check
  check (score is null or score between 1 and 10);

-- Nouvelle étape « Sans réponse »
alter table public.prospects drop constraint if exists prospects_stage_check;
alter table public.prospects add constraint prospects_stage_check
  check (stage in ('a_contacter', 'contacte', 'en_discussion', 'rdv', 'proposition', 'gagne', 'perdu', 'sans_reponse'));

create index if not exists prospects_channel_idx on public.prospects (channel);

-- Une demande via le site réactive aussi un prospect « Sans réponse ».
create or replace function public.crm_lead_to_prospect()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pid uuid;
begin
  select id into pid from public.prospects where lower(email) = lower(new.email) limit 1;

  if pid is null then
    insert into public.prospects (name, email, phone, company, source, stage, lead_id, last_reply_at)
    values (new.name, new.email, new.phone, new.company, 'site', 'en_discussion', new.id, new.created_at)
    returning id into pid;
  else
    update public.prospects
       set lead_id = new.id,
           last_reply_at = new.created_at,
           phone = coalesce(phone, new.phone),
           company = coalesce(company, new.company),
           stage = case when stage in ('a_contacter', 'contacte', 'perdu', 'sans_reponse') then 'en_discussion' else stage end
     where id = pid;
    update public.enrollments set status = 'repondu', next_send_at = null
     where prospect_id = pid and status = 'active';
  end if;

  insert into public.activities (prospect_id, type, subject, body, meta, author_id, occurred_at)
  values (pid, 'formulaire', 'Demande via le formulaire du site', new.message,
          jsonb_build_object('lead_id', new.id, 'source', new.source), null, new.created_at);

  return new;
end;
$$;

-- ------------------------------------------------------------------
-- Séquences propres à un prospect
-- ------------------------------------------------------------------
alter table public.enrollments alter column sequence_id drop not null;

create table if not exists public.enrollment_steps (
  id             uuid primary key default gen_random_uuid(),
  enrollment_id  uuid not null references public.enrollments (id) on delete cascade,
  position       int not null check (position between 1 and 10),
  delay_days     int not null default 0 check (delay_days between 0 and 90),
  subject        text not null,
  body           text not null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (enrollment_id, position)
);

drop trigger if exists enrollment_steps_set_updated_at on public.enrollment_steps;
create trigger enrollment_steps_set_updated_at
  before update on public.enrollment_steps
  for each row execute function public.set_updated_at();

alter table public.enrollment_steps enable row level security;
drop policy if exists "enrollment_steps_admin_all" on public.enrollment_steps;
create policy "enrollment_steps_admin_all" on public.enrollment_steps
  for all using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.enrollment_steps to authenticated, service_role;
