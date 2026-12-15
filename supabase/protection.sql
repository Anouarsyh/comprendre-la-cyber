-- =========================================================
-- Comprendre la cyber : protection de la table des scores
-- À coller en entier dans Supabase > SQL Editor > New query, puis « Run ».
-- Le script peut être relancé sans risque : il remplace ce qu'il a déjà créé.
-- Il ne supprime aucun score au moment où tu le lances.
--
-- Ce qu'il ajoute :
--   1. des contrôles : pseudo propre (lettres, chiffres, espace, _ . ' -),
--      pas de lien, et un score possible pour chaque jeu ;
--   2. une limite de rythme : 2 scores par minute pour un même pseudo
--      dans un même jeu, et 20 scores par minute pour tout le site ;
--   3. un nettoyage automatique chaque nuit : scores de plus de 90 jours
--      supprimés, puis seulement les 100 meilleurs gardés par jeu.
--
-- Le site n'a rien à changer : il continue d'envoyer ses scores comme avant.
-- Un score refusé affiche un message clair dans le jeu (pseudo refusé, ou trop d'envois).
-- =========================================================


-- ---------------------------------------------------------
-- 1. Contrôles sur les nouveaux scores
--    « not valid » : les scores déjà présents ne sont pas vérifiés,
--    seuls les nouveaux le sont. Rien n'est donc refusé au lancement.
-- ---------------------------------------------------------

-- Un score possible pour chaque jeu :
--   serpent   : 0 à 400 paquets (la grille fait 20 x 20 cases)
--   cassecode : 1 à 8 essais (le jeu en donne 8)
--   memoire   : 8 à 300 coups (8 paires, donc au moins 8 coups)
alter table public.scores drop constraint if exists scores_plage;
alter table public.scores add constraint scores_plage check (
  (jeu = 'serpent'   and score between 0 and 400) or
  (jeu = 'cassecode' and score between 1 and 8) or
  (jeu = 'memoire'   and score between 8 and 300)
) not valid;

-- Pseudo : 1 à 20 caractères, lettres (accents compris), chiffres, espace, _ . ' -
alter table public.scores drop constraint if exists scores_pseudo_propre;
alter table public.scores add constraint scores_pseudo_propre check (
  pseudo ~ '^[A-Za-z0-9À-ÖØ-öø-ÿ _.''-]{1,20}$'
) not valid;

-- Index pour compter vite les scores récents (limite de rythme).
create index if not exists scores_created_idx on public.scores (created_at);


-- ---------------------------------------------------------
-- 2. Garde-fou avant chaque ajout : nettoyage du pseudo,
--    refus des liens et limite de rythme
-- ---------------------------------------------------------
create or replace function public.scores_garde()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Espaces en trop retirés, et la date est toujours celle du serveur
  -- (un visiteur ne peut pas antidater un score).
  new.pseudo := btrim(regexp_replace(new.pseudo, '\s+', ' ', 'g'));
  new.created_at := now();

  -- Pas d'adresse de site dans un pseudo (ex. « www », « exemple.com »).
  if new.pseudo ~* '(www|https?|[a-z0-9]\.[a-z]{2,})' then
    raise exception 'Pseudo refusé : pas de lien dans un pseudo.'
      using errcode = '22023';
  end if;

  -- Limite de rythme pour un même pseudo dans un même jeu.
  if (select count(*) from public.scores
      where jeu = new.jeu and pseudo = new.pseudo
        and created_at > now() - interval '1 minute') >= 2 then
    raise exception 'Trop de scores pour ce pseudo : réessaie dans une minute.'
      using errcode = 'PT429';  -- renvoyé au site comme « trop de requêtes » (code 429)
  end if;

  -- Limite de rythme pour tout le site.
  if (select count(*) from public.scores
      where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Trop de scores en ce moment : réessaie dans une minute.'
      using errcode = 'PT429';  -- renvoyé au site comme « trop de requêtes » (code 429)
  end if;

  return new;
end;
$$;

drop trigger if exists scores_garde on public.scores;
create trigger scores_garde
  before insert on public.scores
  for each row execute function public.scores_garde();

-- Les visiteurs ne peuvent pas appeler cette fonction directement.
revoke execute on function public.scores_garde() from public, anon, authenticated;


-- ---------------------------------------------------------
-- 3. Nettoyage automatique (chaque nuit à 3 h 15, heure UTC)
-- ---------------------------------------------------------
create or replace function public.scores_purge()
returns void
language sql
set search_path = ''
as $$
  -- a. Scores de plus de 90 jours.
  delete from public.scores
  where created_at < now() - interval '90 days';

  -- b. Seulement les 100 meilleurs par jeu.
  --    Serpent : plus c'est haut, mieux c'est. Casse-code et mémoire : plus c'est bas, mieux c'est.
  delete from public.scores s
  using (
    select id, row_number() over (
      partition by jeu
      order by case when jeu = 'serpent' then -score else score end, created_at
    ) as rang
    from public.scores
  ) r
  where s.id = r.id and r.rang > 100;
$$;

-- Seul toi (depuis Supabase) peux lancer le nettoyage, pas les visiteurs du site.
revoke execute on function public.scores_purge() from public, anon, authenticated;

-- Programmation, si l'extension pg_cron est activée
-- (Database > Extensions > pg_cron). Sinon, un message le signale et rien ne casse.
-- Le nom « nettoyage-scores » remplace l'ancienne tâche du fichier nettoyage.sql, s'il y en a une.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('nettoyage-scores', '15 3 * * *', 'select public.scores_purge()');
    raise notice 'Nettoyage automatique programmé chaque nuit à 3 h 15 (UTC).';
  else
    raise notice 'pg_cron n''est pas activé : le nettoyage automatique n''est pas programmé. Active-le dans Database > Extensions, puis relance ce script.';
  end if;
end;
$$;


-- ---------------------------------------------------------
-- 4. Vérifications (résultat affiché en bas de l'éditeur)
-- ---------------------------------------------------------
select
  (select count(*) from pg_constraint where conname in ('scores_plage', 'scores_pseudo_propre')) as controles_installes,   -- attendu : 2
  (select count(*) from pg_trigger where tgname = 'scores_garde') as garde_fou_installe,                                     -- attendu : 1
  (select count(*) from public.scores) as scores_actuels;


-- ---------------------------------------------------------
-- Pour tout annuler (sélectionne ces lignes, retire les « -- » puis « Run ») :
-- ---------------------------------------------------------
-- drop trigger if exists scores_garde on public.scores;
-- drop function if exists public.scores_garde();
-- alter table public.scores drop constraint if exists scores_plage;
-- alter table public.scores drop constraint if exists scores_pseudo_propre;
-- select cron.unschedule('nettoyage-scores');
-- drop function if exists public.scores_purge();
