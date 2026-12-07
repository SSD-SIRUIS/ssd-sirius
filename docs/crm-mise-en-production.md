# CRM Sirius — mise en production

À faire **dans cet ordre**. Tant que l'étape 1 n'est pas faite, ne poussez pas
sur `main` : le déploiement automatique publierait un CRM dont les tables
n'existent pas encore (le site public, lui, continue de fonctionner).

## 1. Appliquer la migration à la base de l'entreprise

Base : `kbvyzihoegjkwvuvtppp`. La migration `supabase/migrations/0003_crm.sql`
ne fait qu'ajouter des éléments : nouvelles tables, deux colonnes sur
`profiles`, un déclencheur sur `leads` et des droits d'accès. Elle ne supprime
aucune donnée et peut être rejouée sans risque.

Au choix :

- **SQL Editor** de Supabase : coller le contenu de `0003_crm.sql`, puis Run.
- **CLI** : `supabase login`, `supabase link --project-ref kbvyzihoegjkwvuvtppp`,
  puis `supabase db push`. Vérifiez d'abord que `0001` et `0002` sont bien
  marquées comme appliquées, sinon le CLI essaiera de les rejouer.

Vérification : dans Table Editor, les tables `prospects`, `activities`,
`sequences` (avec une séquence de départ en 3 étapes), `enrollments` et
`meetings` sont présentes.

## 2. Comptes des deux associés

1. Authentication > Users > Add user (e-mail et mot de passe), un compte par associé.
2. Dans SQL Editor, remplacer les valeurs entre chevrons :

```sql
insert into public.profiles (user_id, role, display_name, email)
values ('<uuid>', 'admin', '<Prénom>', '<prenom@sirius-mali.tech>')
on conflict (user_id) do update
  set role = 'admin', display_name = excluded.display_name, email = excluded.email;
```

Le `display_name` sert de signature (`{{expediteur}}`) dans les e-mails envoyés
à la main.

## 3. Boîte d'envoi Hostinger et DNS

- La boîte qui envoie et reçoit (par exemple `contact@sirius-mali.tech`) : son
  mot de passe sert pour le SMTP et pour l'IMAP.
- Dans la zone DNS de Hostinger : **SPF**, **DKIM** (activé depuis le panneau
  e-mail) et **DMARC** (`v=DMARC1; p=none; rua=mailto:contact@sirius-mali.tech`
  pour commencer).
- Montée en charge : gardez `CRM_DAILY_CAP=10` la première semaine, 20 la
  deuxième, puis 30. Vous envoyez depuis le domaine principal : n'allez pas
  au-delà de 40 par jour.

## 4. Variables et secrets sur Cloud Run

Le workflow GitHub ne met à jour que les variables Supabase
(`--update-env-vars`) : celles-ci, posées une fois sur le service, sont conservées
d'un déploiement à l'autre.

```powershell
# Secrets (une fois)
gcloud secrets create crm-smtp-pass --project sacred-epigram-507517-c3 --data-file=-
gcloud secrets create crm-cron-secret --project sacred-epigram-507517-c3 --data-file=-
```

(Pour chaque commande, collez la valeur, puis Entrée et Ctrl+Z, Entrée.
Pour le secret du déclencheur, utilisez une longue chaîne aléatoire.)

Le compte de service d'exécution de Cloud Run doit pouvoir lire ces secrets
(rôle *Secret Manager Secret Accessor*). Ensuite :

```powershell
gcloud run services update ssd-sirius --project sacred-epigram-507517-c3 --region europe-west1 --update-env-vars "SMTP_HOST=smtp.hostinger.com,SMTP_PORT=465,SMTP_USER=contact@sirius-mali.tech,MAIL_FROM=Sirius <contact@sirius-mali.tech>,MAIL_SENDER_NAME=<Prénom>,IMAP_HOST=imap.hostinger.com,IMAP_PORT=993,CRM_DAILY_CAP=10,CRM_BOOKING_URL=<votre lien Cal.com>" --update-secrets "SMTP_PASS=crm-smtp-pass:latest,CRON_SECRET=crm-cron-secret:latest"
```

> `CRM_BOOKING_URL` alimente `{{lien_rdv}}` dans les e-mails. Les boutons
> « Prendre rendez-vous » du site, eux, lisent `NEXT_PUBLIC_BOOKING_URL`, qui
> est figée au moment du build : pour les relier au même lien, ajoutez-la aux
> secrets GitHub et au build du workflow.

## 5. Déclencheur planifié (Cloud Scheduler)

Toutes les 15 minutes. Les envois ne partent que du lundi au vendredi, de 8 h à
18 h (heure de Bamako, c'est-à-dire UTC).

```powershell
gcloud scheduler jobs create http crm-cron --project sacred-epigram-507517-c3 --location europe-west1 --schedule "*/15 * * * *" --time-zone "Africa/Bamako" --uri "https://sirius-mali.tech/api/crm/cron" --http-method POST --headers "Authorization=Bearer <CRON_SECRET>"
```

## 6. Déployer et vérifier

1. `git push` sur `main` : GitHub Actions déploie.
2. Si rien ne change en ligne, vérifiez que le trafic suit bien la dernière
   révision (piège déjà rencontré).
3. Dans `/admin/crm`, la ligne d'état doit afficher « Envoi actif » et
   « Lecture des réponses active ».
4. Test : créez-vous comme prospect avec une adresse personnelle, inscrivez-vous
   à la séquence, cliquez sur « Lancer l'envoi », puis répondez à l'e-mail et
   relancez : votre réponse doit apparaître dans l'historique et la séquence
   doit passer à « A répondu ».
