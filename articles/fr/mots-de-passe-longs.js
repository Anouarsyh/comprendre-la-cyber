/* articles/fr/mots-de-passe-longs.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['mots-de-passe-longs'] = `
<p>On nous a longtemps imposé des mots de passe « compliqués », à changer tous les trois mois. Les recommandations actuelles disent presque l’inverse.</p>
<h2>L’entropie, en une formule</h2>
<p>Pour un mot de passe tiré <em>au hasard</em>, sa force se mesure en bits d’entropie : <strong>longueur × log₂(nombre de symboles possibles)</strong>. Chaque bit ajouté double le nombre d’essais nécessaires pour le deviner.</p>
<ul>
<li>8 caractères aléatoires parmi les 94 symboles du clavier : environ 52 bits.</li>
<li>12 lettres minuscules aléatoires : environ 56 bits, donc plus fort.</li>
<li>6 mots tirés au hasard dans une liste de 7 776 (méthode Diceware) : environ 78 bits.</li>
<li>16 caractères aléatoires du clavier : environ 105 bits.</li>
</ul>
<p>La longueur pèse plus que la variété : chaque caractère ajouté apporte de 4,7 à 6,6 bits, alors que passer de 26 à 94 symboles n’en ajoute qu’environ 1,9 par caractère.</p>
<h2>Le piège : les humains ne sont pas aléatoires</h2>
<p>La formule suppose un vrai tirage au sort. « P@ssw0rd! » contient majuscule, chiffre et symbole, mais suit des règles que les logiciels de cassage connaissent par cœur : un mot du dictionnaire, des substitutions évidentes, un symbole à la fin. Sa force réelle est bien inférieure à ce que la formule annonce.</p>
<h2>Ce que recommandent les spécialistes</h2>
<p>Le guide SP 800-63B du NIST américain, qui fait référence bien au-delà des États-Unis, demande depuis 2025 aux services en ligne : au moins 15 caractères pour un mot de passe seul (8 avec un second facteur), aucune règle de composition, aucun changement périodique forcé sans signe de compromission, le refus des mots de passe ayant fuité, et l’acceptation des gestionnaires.</p>
<h2>La méthode simple</h2>
<ol>
<li>Un gestionnaire de mots de passe pour générer et retenir un mot de passe unique par site.</li>
<li>Une phrase de passe longue, faite de mots tirés au hasard, pour le gestionnaire lui-même.</li>
<li>La double authentification partout où c’est possible (plutôt par application que par SMS), car même un bon mot de passe peut fuiter, et les clés d’accès (passkeys) quand un site les propose : elles résistent au phishing.</li>
</ol>
<blockquote>Long, aléatoire, unique, et confié à un gestionnaire : voilà un bon mot de passe.</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['mots-de-passe-longs'] = {"pts":["La longueur bat la complexité : chaque caractère ajouté multiplie l’effort de l’attaquant.","Une phrase de passe de plusieurs mots au hasard est à la fois solide et facile à retenir.","Un gestionnaire de mots de passe et la double authentification font plus que n’importe quelle règle de composition."],"src":["NIST SP 800-63B, révision 4 (2025) : recommandations sur l’authentification et le cycle de vie des mots de passe.","OWASP Application Security Verification Standard (ASVS), chapitre consacré à l’authentification.","ANSSI, recommandations relatives à l’authentification multifacteur et aux mots de passe (2021)."]};
