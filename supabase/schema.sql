-- =========================================================
-- Comprendre la cyber : schéma de la base Supabase (gratuite)
-- À coller dans Supabase > SQL Editor, puis « Run ».
-- =========================================================

-- 1. Images des articles : une ligne par article (slug = identifiant de l'article).
create table if not exists public.article_images (
  slug       text primary key,
  image_url  text not null check (image_url ~ '^https://'),
  credit     text,
  updated_at timestamptz not null default now()
);

-- 2. Scores publiés depuis les jeux (serpent, casse-code, mémoire).
create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  jeu        text not null check (jeu in ('serpent', 'cassecode', 'memoire')),
  pseudo     text not null check (char_length(pseudo) between 1 and 20),
  score      integer not null check (score between 0 and 10000),
  created_at timestamptz not null default now()
);
create index if not exists scores_jeu_idx on public.scores (jeu, score);

-- 3. Sécurité : lecture publique, écriture très limitée.
alter table public.article_images enable row level security;
alter table public.scores enable row level security;

-- Tout le monde peut lire les images ; seul toi (depuis le tableau de bord Supabase) peut les modifier.
drop policy if exists "lecture images" on public.article_images;
create policy "lecture images" on public.article_images for select using (true);

-- Tout le monde peut lire les scores et en ajouter un ; personne ne peut en modifier ou en supprimer depuis le site.
drop policy if exists "lecture scores" on public.scores;
create policy "lecture scores" on public.scores for select using (true);
drop policy if exists "ajout scores" on public.scores;
create policy "ajout scores" on public.scores for insert with check (true);

-- 4. Stockage des images : un dossier public « images » (Storage > New bucket, coché Public),
--    puis copier l'URL publique de chaque image dans article_images.image_url.
--    Exemple :
-- insert into public.article_images (slug, image_url, credit)
-- values ('mots-de-passe-longs', 'https://TON-PROJET.supabase.co/storage/v1/object/public/images/mots-de-passe.jpg', 'Photo perso')
-- on conflict (slug) do update set image_url = excluded.image_url, credit = excluded.credit, updated_at = now();
