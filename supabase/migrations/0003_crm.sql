-- ==================================================================
-- SSD Sirius — CRM commercial (prospects, pipeline, séquences, RDV)
--
-- Tables accessibles uniquement aux comptes admin/editor (public.is_admin()).
-- Les routes serveur automatiques (cron d'envoi, lecture IMAP) passent par
-- la clé service_role ; la désinscription publique passe par une fonction
-- security definer qui ne touche qu'un prospect, identifié par son jeton.
--
-- Rejouable : chaque instruction est idempotente.
-- ==================================================================

-- ------------------------------------------------------------------
-- Profils : nom affiché et e-mail, pour attribuer les prospects
-- ------------------------------------------------------------------
alter table public.profiles
  add column if not exists display_name text,
  add column if not exists email        text;

-- ------------------------------------------------------------------
-- Prospects
-- ------------------------------------------------------------------
create table if not exists public.prospects (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null check (char_length(name) between 1 and 160),
  email              text,
  phone              text,
  company            text,
  job_title          text,
  website            text,
  city               text,
  country            text default 'Mali',
  sector             text,
  source             text not null default 'manuel'
                     check (source in ('site', 'manuel', 'import', 'dm', 'recommandation', 'salon', 'autre')),
  stage              text not null default 'a_contacter'
                     check (stage in ('a_contacter', 'contacte', 'en_discussion', 'rdv', 'proposition', 'gagne', 'perdu')),
  owner_id           uuid references auth.users (id) on delete set null,
  estimated_value    numeric(14, 2),
  next_action        text,
  next_action_at     timestamptz,
  lost_reason        text,
  tags               text[] not null default '{}',
  notes              text,
  lead_id            uuid references public.leads (id) on delete set null,
  last_contacted_at  timestamptz,
  last_reply_at      timestamptz,
  unsubscribed_at    timestamptz,
  unsubscribe_token  uuid not null default gen_random_uuid() unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create unique index if not exists prospects_email_unique
  on public.prospects (lower(email)) where email is not null and email <> '';
create index if not exists prospects_stage_idx on public.prospects (stage);
create index if not exists prospects_owner_idx on public.prospects (owner_id);
create index if not exists prospects_next_action_idx on public.prospects (next_action_at);

drop trigger if exists prospects_set_updated_at on public.prospects;
create trigger prospects_set_updated_at
  before update on public.prospects
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------
-- Historique des échanges
-- ------------------------------------------------------------------
create table if not exists public.activities (
  id           uuid primary key default gen_random_uuid(),
  prospect_id  uuid not null references public.prospects (id) on delete cascade,
  type         text not null
               check (type in ('note', 'email_out', 'email_in', 'appel', 'objection', 'relance', 'rdv', 'statut', 'formulaire', 'desinscription')),
  category     text,             -- objection : prix, timing, deja_prestataire…
  subject      text,
  body         text,
  meta         jsonb not null default '{}'::jsonb,
  author_id    uuid references auth.users (id) on delete set null default auth.uid(),
  occurred_at  timestamptz not null default now(),
  created_at   timestamptz not null default now()
);

create index if not exists activities_prospect_idx on public.activities (prospect_id, occurred_at desc);
create index if not exists activities_type_idx on public.activities (type, occurred_at desc);
create unique index if not exists activities_message_id_unique
  on public.activities ((meta ->> 'message_id')) where meta ? 'message_id';

-- ------------------------------------------------------------------
-- Séquences d'e-mails automatiques
-- ------------------------------------------------------------------
create table if not exists public.sequences (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists sequences_set_updated_at on public.sequences;
create trigger sequences_set_updated_at
  before update on public.sequences
  for each row execute function public.set_updated_at();

create table if not exists public.sequence_steps (
  id           uuid primary key default gen_random_uuid(),
  sequence_id  uuid not null references public.sequences (id) on delete cascade,
  position     int not null check (position >= 1),
  delay_days   int not null default 0 check (delay_days between 0 and 90),
  subject      text not null,
  body         text not null,
  created_at   timestamptz not null default now(),
  unique (sequence_id, position)
);

create table if not exists public.enrollments (
  id            uuid primary key default gen_random_uuid(),
  sequence_id   uuid not null references public.sequences (id) on delete cascade,
  prospect_id   uuid not null references public.prospects (id) on delete cascade,
  status        text not null default 'active'
                check (status in ('active', 'terminee', 'arretee', 'repondu', 'erreur')),
  steps_sent    int not null default 0,
  next_send_at  timestamptz,
  last_error    text,
  enrolled_by   uuid references auth.users (id) on delete set null default auth.uid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (sequence_id, prospect_id)
);

create index if not exists enrollments_due_idx on public.enrollments (status, next_send_at);

drop trigger if exists enrollments_set_updated_at on public.enrollments;
create trigger enrollments_set_updated_at
  before update on public.enrollments
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------
-- Rendez-vous visio
-- ------------------------------------------------------------------
create table if not exists public.meetings (
  id            uuid primary key default gen_random_uuid(),
  prospect_id   uuid not null references public.prospects (id) on delete cascade,
  starts_at     timestamptz not null,
  duration_min  int not null default 30 check (duration_min between 5 and 480),
  location_url  text,
  status        text not null default 'prevu' check (status in ('prevu', 'fait', 'annule', 'absent')),
  agenda        text,
  outcome       text,
  created_by    uuid references auth.users (id) on delete set null default auth.uid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists meetings_starts_idx on public.meetings (starts_at);

drop trigger if exists meetings_set_updated_at on public.meetings;
create trigger meetings_set_updated_at
  before update on public.meetings
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------
-- État technique du CRM (dernier UID IMAP lu…)
-- ------------------------------------------------------------------
create table if not exists public.crm_state (
  key         text primary key,
  value       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- RLS : réservé aux admins
-- ------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['prospects', 'activities', 'sequences', 'sequence_steps', 'enrollments', 'meetings', 'crm_state']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s_admin_all" on public.%I', t, t);
    execute format(
      'create policy "%s_admin_all" on public.%I for all using (public.is_admin()) with check (public.is_admin())',
      t, t
    );
  end loop;
end $$;

-- ------------------------------------------------------------------
-- Droits d'accès à l'API (Data API)
-- Les projets Supabase récents n'accordent plus ces droits par défaut :
-- on les déclare explicitement. Le RLS reste le vrai garde-fou.
-- Sans effet sur une base où ils existent déjà.
-- ------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete
  on public.prospects, public.activities, public.sequences, public.sequence_steps,
     public.enrollments, public.meetings, public.crm_state
  to authenticated, service_role;

-- Tables du site (0001) : mêmes droits que ceux d'un projet Supabase classique.
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
grant select on public.projects, public.project_images, public.settings to anon, authenticated;
grant insert, update, delete on public.projects, public.project_images, public.settings to authenticated;
grant all on public.projects, public.project_images, public.settings to service_role;
grant insert on public.leads to anon, authenticated;
grant select, update on public.leads to authenticated;
grant all on public.leads to service_role;

-- Les admins voient les profils de leurs associés (attribution des prospects)
-- : déjà couvert par profiles_self_read (… or public.is_admin()).
-- Chacun peut changer son nom affiché, sans pouvoir toucher à son rôle
-- (pas de politique UPDATE sur profiles : on passe par cette fonction).
create or replace function public.set_my_display_name(p_name text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles
     set display_name = nullif(left(trim(p_name), 60), '')
   where user_id = auth.uid();
$$;

revoke all on function public.set_my_display_name(text) from public;
grant execute on function public.set_my_display_name(text) to authenticated;

-- ------------------------------------------------------------------
-- Formulaire de contact -> prospect
-- Chaque demande insérée dans leads crée (ou réactive) le prospect
-- correspondant et ajoute la demande à son historique.
-- ------------------------------------------------------------------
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
           stage = case when stage in ('a_contacter', 'contacte', 'perdu') then 'en_discussion' else stage end
     where id = pid;
    -- Un prospect qui écrit de lui-même sort de ses séquences automatiques.
    update public.enrollments set status = 'repondu', next_send_at = null
     where prospect_id = pid and status = 'active';
  end if;

  insert into public.activities (prospect_id, type, subject, body, meta, author_id, occurred_at)
  values (pid, 'formulaire', 'Demande via le formulaire du site', new.message,
          jsonb_build_object('lead_id', new.id, 'source', new.source), null, new.created_at);

  return new;
end;
$$;

drop trigger if exists leads_to_prospect on public.leads;
create trigger leads_to_prospect
  after insert on public.leads
  for each row execute function public.crm_lead_to_prospect();

-- ------------------------------------------------------------------
-- Désinscription publique (lien en pied de chaque e-mail)
-- ------------------------------------------------------------------
create or replace function public.crm_unsubscribe(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  pid uuid;
begin
  select id into pid from public.prospects where unsubscribe_token = p_token;
  if pid is null then
    return false;
  end if;

  update public.prospects set unsubscribed_at = coalesce(unsubscribed_at, now()) where id = pid;
  update public.enrollments set status = 'arretee', next_send_at = null
   where prospect_id = pid and status = 'active';
  insert into public.activities (prospect_id, type, subject, author_id)
  select pid, 'desinscription', 'Désinscription via le lien de l''e-mail', null
   where not exists (select 1 from public.activities where prospect_id = pid and type = 'desinscription');
  return true;
end;
$$;

revoke all on function public.crm_unsubscribe(uuid) from public;
grant execute on function public.crm_unsubscribe(uuid) to anon, authenticated;

-- ------------------------------------------------------------------
-- Temps réel : les deux associés voient le pipeline bouger en direct
-- ------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['prospects', 'activities', 'meetings', 'enrollments']
  loop
    if not exists (
      select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ------------------------------------------------------------------
-- Séquence de départ (modifiable dans /admin/crm/sequences)
-- ------------------------------------------------------------------
insert into public.sequences (id, name, description)
values ('00000000-0000-4000-8000-000000000001', 'Premier contact — application ou site',
        'Trois e-mails courts sur 10 jours. S''arrête dès que le prospect répond.')
on conflict (id) do nothing;

insert into public.sequence_steps (sequence_id, position, delay_days, subject, body) values
  ('00000000-0000-4000-8000-000000000001', 1, 0,
   '{{entreprise}} : une question rapide',
   E'Bonjour {{prenom}},\n\nJe suis {{expediteur}}, de Sirius, une équipe de développeurs à Bamako. Nous concevons des sites, des applications mobiles et des logiciels sur mesure pour les entreprises maliennes.\n\nEn regardant {{entreprise}}, je me suis demandé si un outil numérique pourrait vous faire gagner du temps ou des clients : prise de commande, paiement mobile money, suivi interne…\n\nSeriez-vous ouvert à un échange de 20 minutes en visio ? Vous pouvez choisir un créneau ici : {{lien_rdv}}\n\nBien à vous,\n{{expediteur}}'),
  ('00000000-0000-4000-8000-000000000001', 2, 3,
   'Re: {{entreprise}} : une question rapide',
   E'Bonjour {{prenom}},\n\nJe me permets de remonter mon message. Pour vous donner une idée concrète, nous avons notamment réalisé Flash Market, notre propre application de commerce, avec paiement par carte et mobile money.\n\nSi le sujet ne vous concerne pas, dites-le-moi simplement et je ne vous relancerai pas.\n\n{{expediteur}}'),
  ('00000000-0000-4000-8000-000000000001', 3, 7,
   'Dernier message de ma part',
   E'Bonjour {{prenom}},\n\nJe ne veux pas encombrer votre boîte : ce sera mon dernier message. Si un projet de site, d''application ou d''outil interne se présente un jour pour {{entreprise}}, vous pouvez me répondre directement ou réserver un créneau : {{lien_rdv}}\n\nBelle continuation,\n{{expediteur}}')
on conflict (sequence_id, position) do nothing;
