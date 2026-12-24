/* articles/fr/sauvegarde-rancongiciel.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['sauvegarde-rancongiciel'] = `
<p>Un rançongiciel chiffre les fichiers et les serveurs, puis réclame une rançon pour les rendre. La plupart des groupes criminels pratiquent aussi la double extorsion : ils copient les données avant de les chiffrer et menacent de les publier. Surtout, avant de lancer le chiffrement, ils prennent le temps de chercher les sauvegardes pour les effacer ou les chiffrer elles aussi. Dans l’enquête annuelle de l’éditeur Sophos publiée en 2024, 94 % des organisations touchées rapportaient une tentative de compromission de leurs sauvegardes.</p>
<h2>Synchroniser n’est pas sauvegarder</h2>
<p>Première confusion à lever : un dossier synchronisé dans le cloud, ou deux disques en miroir, recopient tout, y compris les fichiers chiffrés par le rançongiciel. En quelques minutes, la « copie de secours » est aussi illisible que l’original. L’historique des versions aide, mais il disparaît si l’attaquant contrôle le compte. Une vraie sauvegarde est une copie indépendante, datée, que l’on peut restaurer à un instant choisi.</p>
<h2>La règle 3-2-1-1-0</h2>
<ol class="steps">
<li><div><strong>3 copies</strong> des données : l’original et deux sauvegardes.</div></li>
<li><div><strong>2 supports différents</strong> (disques, bandes, stockage dans le cloud), pour qu’une même panne n’emporte pas tout.</div></li>
<li><div><strong>1 copie hors site</strong>, loin du bâtiment, contre l’incendie, l’inondation ou le vol.</div></li>
<li><div><strong>1 copie hors ligne ou immuable</strong>, que personne ne peut modifier ni supprimer depuis le réseau, même avec un compte administrateur.</div></li>
<li><div><strong>0 erreur</strong> : des sauvegardes vérifiées automatiquement, et des restaurations réellement testées.</div></li>
</ol>
<h2>La copie que l’attaquant ne peut pas toucher</h2>
<p>Elle peut être <strong>hors ligne</strong> : une bande éjectée, un disque débranché et rangé à tour de rôle. Ou <strong>immuable</strong> : un stockage qui verrouille chaque sauvegarde jusqu’à une date fixée (on parle de WORM, pour <em>write once, read many</em>). Attention au réglage : certains modes de verrouillage peuvent être levés par un compte privilégié. Si l’attaquant obtient ce compte, il les lève aussi. On choisit le mode où personne, pas même l’administrateur, ne peut raccourcir la durée.</p>
<p>Gardez aussi des points de restauration sur plusieurs semaines : les attaquants restent souvent discrets un moment avant de chiffrer, et la sauvegarde d’hier contient peut-être déjà leur porte dérobée.</p>
<h2>Protéger la sauvegarde elle-même</h2>
<ul>
<li><strong>Des comptes à part.</strong> La console de sauvegarde n’utilise pas les comptes de l’annuaire principal (Active Directory) : si l’annuaire tombe aux mains de l’attaquant, la sauvegarde tient.</li>
<li><strong>Une MFA résistante au phishing</strong> sur la console et sur le compte du stockage cloud.</li>
<li><strong>Deux personnes pour détruire.</strong> Supprimer une sauvegarde ou réduire la durée de conservation demande une seconde validation, quand l’outil le permet.</li>
<li><strong>Un réseau isolé.</strong> Le serveur de sauvegarde vit dans un segment séparé, joignable seulement par les flux indispensables.</li>
<li><strong>Des alertes.</strong> Suppression en masse, tâche désactivée, durée de conservation modifiée : autant de signaux d’une attaque en préparation.</li>
</ul>
<h2>Tester la restauration, pas seulement la sauvegarde</h2>
<p>Une tâche « réussie » dans la console ne prouve pas qu’on saura redémarrer. Restaurez régulièrement un fichier, une base de données, puis un serveur entier. Au moins une fois par an, chronométrez une reprise complète : combien d’heures pour l’annuaire, la messagerie, l’application de facturation ? Comparez avec deux chiffres fixés à l’avance par la direction : la durée d’interruption acceptable et la quantité de données qu’on accepte de perdre. Notez l’ordre de redémarrage (identités et réseau d’abord, applications métier ensuite) et restaurez dans un environnement propre, vérifié avant remise en service, pour ne pas réinstaller l’attaquant avec les données.</p>
<h2>La première heure d’un incident</h2>
<ol class="steps">
<li><div><strong>Isoler sans éteindre.</strong> Débranchez du réseau les machines touchées (câble, Wi-Fi), mais laissez-les allumées : leur mémoire contient des traces utiles à l’enquête.</div></li>
<li><div><strong>Alerter par un canal sûr.</strong> Prévenez le responsable sécurité et la direction par téléphone ou par une messagerie de secours : l’attaquant lit peut-être les emails.</div></li>
<li><div><strong>Protéger les sauvegardes.</strong> Vérifiez que la copie hors ligne le reste, suspendez les tâches qui pourraient écraser de bonnes versions par des fichiers chiffrés, et changez les mots de passe des comptes de sauvegarde depuis un poste sain.</div></li>
<li><div><strong>Garder les preuves.</strong> Notez les heures, photographiez la demande de rançon, listez les machines touchées ; n’effacez rien.</div></li>
<li><div><strong>Appeler de l’aide.</strong> Prestataire de réponse à incident, assureur, plainte auprès de la police, autorité nationale de cybersécurité. Si des données personnelles sont touchées, le RGPD impose en Europe de prévenir l’autorité de protection des données dans les 72 heures après en avoir eu connaissance, sauf si la violation ne présente pas de risque pour les personnes.</div></li>
<li><div><strong>Ne pas payer dans la précipitation.</strong> Payer ne garantit ni le retour des données ni leur non-publication, et finance l’attaque suivante. Les autorités recommandent de ne pas payer.</div></li>
</ol>
<blockquote>Une sauvegarde n’existe vraiment que le jour où l’on a réussi à la restaurer.</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['sauvegarde-rancongiciel'] = {"pts":["Les attaquants cherchent les sauvegardes avant de chiffrer : il faut au moins une copie hors ligne ou immuable.","La règle 3-2-1-1-0 résume l’essentiel : trois copies, deux supports, une hors site, une intouchable, zéro erreur à la restauration.","Seule une restauration testée et chronométrée prouve qu’on saura redémarrer."],"src":["ANSSI et ministère de la Justice, « Attaques par rançongiciels, tous concernés : comment les anticiper et réagir en cas d’incident ? » (2020).","CISA et MS-ISAC, « #StopRansomware Guide » (mise à jour de 2023).","NIST IR 8374, « Ransomware Risk Management: A Cybersecurity Framework Profile » (2022).","Sophos, « The State of Ransomware 2024 » : enquête annuelle auprès d’organisations touchées."]};
