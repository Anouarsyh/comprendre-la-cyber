/* =========================================================
   Configuration de la base de données (facultative).
   Le site fonctionne sans : images dans le dossier images/,
   records des jeux gardés dans le navigateur.

   Pour brancher Supabase (gratuit) :
   1. Créer un compte et un projet sur supabase.com.
   2. Dans le projet : SQL Editor > coller le fichier supabase/schema.sql > Run.
   3. Project Settings > API Keys : copier « Project URL » et la clé « publishable » (sb_publishable_…), ou l'ancienne clé « anon public ».
   4. Les coller ci-dessous puis enregistrer. C'est tout.

   La clé « publishable » (ou « anon public ») est faite pour être visible dans un site :
   ce sont les règles de sécurité (RLS) du fichier schema.sql qui protègent
   les données. Ne jamais mettre ici la clé secrète (sb_secret_… ou « service_role »), ni le mot de passe de la base.
   ========================================================= */
window.CYBER_DB = {
  url: 'https://loccxaatirqjedreyatp.supabase.co',
  anonKey: 'sb_publishable_A94J4TLMS9a-kG9-7r0LxQ__q3E1RFe'   // clé « publishable » (publique) ; jamais la clé secrète
};
