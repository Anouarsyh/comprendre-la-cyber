-- =========================================================
-- Nettoyage de la base (à lancer dans Supabase > SQL Editor).
-- Lance une seule requête à la fois : sélectionne-la puis « Run ».
-- =========================================================

-- 1. Voir la place utilisée par la base (offre gratuite : 500 Mo).
select pg_size_pretty(pg_database_size(current_database())) as taille_base,
       (select count(*) from public.scores) as nombre_de_scores;

-- 2. Supprimer tous les scores d'un pseudo (remplace « Toto »).
delete from public.scores where pseudo = 'Toto';

-- 3. Supprimer les scores de plus de 90 jours.
delete from public.scores where created_at < now() - interval '90 days';

-- 4. Ne garder que les 20 meilleurs scores de chaque jeu.
--    Serpent : plus c'est haut, mieux c'est. Casse-code et mémoire : plus c'est bas, mieux c'est.
delete from public.scores s
using (
  select id, row_number() over (
    partition by jeu
    order by case when jeu = 'serpent' then -score else score end, created_at
  ) as rang
  from public.scores
) r
where s.id = r.id and r.rang > 20;

-- 5. (Facultatif) Faire le nettoyage 4 automatiquement chaque nuit à 3 h.
--    Plus simple : le fichier protection.sql programme déjà un nettoyage chaque nuit
--    (90 jours, 100 meilleurs par jeu) sous le même nom, qui remplace celui-ci.
--    Il faut d'abord activer l'extension pg_cron : Database > Extensions > pg_cron.
-- select cron.schedule('nettoyage-scores', '0 3 * * *', $$
--   delete from public.scores s using (
--     select id, row_number() over (partition by jeu order by case when jeu = 'serpent' then -score else score end, created_at) as rang
--     from public.scores) r
--   where s.id = r.id and r.rang > 20
-- $$);
-- Pour l'arrêter : select cron.unschedule('nettoyage-scores');
