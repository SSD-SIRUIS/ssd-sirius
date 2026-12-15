-- ==================================================================
-- SSD Sirius — CRM simplifié (2026-12-15)
--
-- Deux listes seulement :
-- - « e-mail »   : prospects suivis par le CRM (séquence automatique) ;
-- - « whatsapp » : prospects sans e-mail, contactés à la main par
--                  WhatsApp ou téléphone, avec un message prêt.
--
-- - canal : email | whatsapp (les anciens « telephone » et « les_deux »
--   sont convertis selon la présence d'une adresse e-mail) ;
-- - score sur 100 (les anciens scores sur 10 sont multipliés par 10) ;
-- - angle d'approche et message WhatsApp / appel par prospect.
--
-- Aucune table n'est supprimée. Rejouable.
-- ==================================================================

alter table public.prospects
  add column if not exists angle   text,   -- angle d'approche
  add column if not exists message text;   -- message WhatsApp / appel prêt à envoyer

-- Canal ------------------------------------------------------------
alter table public.prospects drop constraint if exists prospects_channel_check;

update public.prospects
   set channel = case
     when email is not null and email <> '' and channel in ('email', 'les_deux') then 'email'
     else 'whatsapp'
   end
 where channel not in ('email', 'whatsapp')
    or (channel = 'email' and (email is null or email = ''));

alter table public.prospects add constraint prospects_channel_check
  check (channel in ('email', 'whatsapp'));

-- Le script d'appel devient le message à envoyer.
update public.prospects set message = call_script
 where message is null and call_script is not null;

-- Score sur 100 ----------------------------------------------------
alter table public.prospects drop constraint if exists prospects_score_check;
-- Une seule fois, même si la migration est rejouée.
do $$
begin
  if not exists (select 1 from public.crm_state where key = 'score_sur_100') then
    update public.prospects set score = score * 10 where score between 1 and 10;
    insert into public.crm_state (key, value) values ('score_sur_100', '{"fait": true}'::jsonb);
  end if;
end $$;
alter table public.prospects add constraint prospects_score_check
  check (score is null or score between 0 and 100);
