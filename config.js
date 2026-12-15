/* =========================================================
   Configuration de la base de données (facultative).
   Le site fonctionne sans : images dans le dossier images/,
   records des jeux gardés dans le navigateur.

   Pour brancher Supabase (gratuit) :
   1. Créer un compte et un projet sur supabase.com.
   2. Dans le projet : SQL Editor > coller le fichier supabase/schema.sql > Run.
   3. Project Settings > API : copier « Project URL » et la clé « anon public ».
   4. Les coller ci-dessous puis enregistrer. C'est tout.

   La clé « anon public » est faite pour être visible dans un site :
   ce sont les règles de sécurité (RLS) du fichier schema.sql qui protègent
   les données. Ne jamais mettre ici la clé « service_role ».
   ========================================================= */
window.CYBER_DB = {
  url: '',      // ex. 'https://abcdefgh.supabase.co'
  anonKey: ''   // ex. 'eyJhbGciOi...'
};
