/* articles/fr/wifi-public-vpn.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['wifi-public-vpn'] = `
<p>Un café, une gare, un hôtel : le réseau est gratuit, le mot de passe est affiché au comptoir. Faut-il s’en méfier ? La réponse a évolué. Les précautions restent utiles, mais la principale raison d’avoir peur hier s’est beaucoup affaiblie.</p>
<h2>Ce qui a changé : le chiffrement est partout</h2>
<p>Autrefois, beaucoup de sites envoyaient les informations en clair. Sur un réseau partagé, une personne bien équipée pouvait lire ce qui passait : identifiants, messages, parfois numéros de carte. Aujourd’hui, la plupart des sites et des applications chiffrent leurs échanges avec HTTPS et TLS. Le contenu voyage dans un tunnel que les autres utilisateurs du Wi-Fi, ou le gérant du réseau, ne peuvent pas lire.</p>
<p>C’est pourquoi l’autorité américaine de protection des consommateurs, la FTC, estime désormais qu’utiliser un Wi-Fi public est en général sûr, puisque la plupart des sites protègent vos données par le chiffrement. Le « https » au début de l’adresse en est le signe, y compris sur mobile. Certains navigateurs n’affichent plus de cadenas, mais ils signalent une page non chiffrée par la mention « Non sécurisé ».</p>
<h2>Ce que le cadenas ne garantit pas</h2>
<p>Le cadenas dit une seule chose : personne ne peut lire la conversation entre vous et ce site. Il ne dit pas que le site est honnête. Un faux site de banque peut très bien avoir son cadenas, comme le rappelle la FTC. Sur un Wi-Fi public comme à la maison, le danger principal reste le même : la page piégée sur laquelle vous tapez vous-même vos identifiants.</p>
<h2>Ce qui reste risqué sur un Wi-Fi public</h2>
<ul>
<li><strong>Le faux point d’accès.</strong> N’importe qui peut créer un réseau qui porte le nom de la gare ou du café d’en face. La CNIL conseille de demander le nom exact du réseau à l’établissement. Un réseau malveillant peut chercher à vous envoyer vers de fausses pages ou à observer ce qui circule sans chiffrement.</li>
<li><strong>Le portail de connexion trop curieux.</strong> Certains demandent une adresse email, un numéro de téléphone, parfois l’accord pour partager vos données avec des partenaires. Donnez le minimum, idéalement une adresse secondaire, et laissez cette case décochée.</li>
<li><strong>Les avertissements de certificat.</strong> Si le navigateur affiche une alerte de sécurité sur un site que vous connaissez bien, n’allez pas plus loin : c’est exactement ce qui peut se produire quand quelqu’un s’interpose. Ne cliquez pas sur « continuer quand même ».</li>
<li><strong>Un appareil pas à jour.</strong> Sur un réseau partagé, votre appareil est visible des autres. Un système à jour et le partage de fichiers désactivé limitent ce qu’ils peuvent tenter.</li>
<li><strong>La connexion automatique.</strong> Un téléphone qui se reconnecte tout seul aux réseaux déjà vus peut tomber sur un réseau qui en imite le nom. Désactivez la connexion automatique aux réseaux publics, et coupez le Wi-Fi et le Bluetooth quand vous ne vous en servez pas, comme le conseille Cybermalveillance.gouv.fr.</li>
</ul>
<h2>Le VPN : utile, pas magique</h2>
<p>Un VPN crée un tunnel chiffré entre votre appareil et un serveur, d’où vos échanges repartent ensuite vers internet. Sur un réseau dont vous ne savez rien, il ajoute une couche de protection : le réseau local ne voit plus vers quels sites vous allez, et les attaques menées depuis ce réseau ont moins de prise. Le NCSC britannique le présente comme un moyen de protéger les données qui traversent un réseau non fiable.</p>
<p>Il faut aussi savoir ce qu’il ne fait pas :</p>
<ul>
<li>il ne rend pas anonyme : le fournisseur du VPN voit à son tour ce que voyait le réseau, et c’est à lui que vous faites confiance ;</li>
<li>il ne protège ni d’un faux site, ni d’une pièce jointe piégée, ni d’un mot de passe réutilisé ;</li>
<li>un VPN gratuit doit bien se financer quelque part : la CNIL conseille de préférer un service payant ou un VPN que vous installez vous-même. Pour le travail, utilisez celui fourni par votre employeur.</li>
</ul>
<p>Pour un usage personnel sur des sites en HTTPS, le VPN n’est donc plus indispensable sur un Wi-Fi public. Il reste pertinent pour accéder aux outils de votre organisation : c’est alors votre employeur qui vous dit lequel utiliser.</p>
<h2>Le partage de connexion : souvent le meilleur choix</h2>
<p>Quand vous captez bien le réseau mobile, le plus simple est souvent d’utiliser votre propre téléphone comme point d’accès. La CNIL recommande d’ailleurs de privilégier le réseau mobile de votre opérateur plutôt qu’un Wi-Fi public pour transmettre des données personnelles. Quelques précautions suffisent :</p>
<ul>
<li>protégez le point d’accès par un mot de passe long, avec le chiffrement WPA2 ou WPA3 ;</li>
<li>donnez-lui un nom qui ne révèle ni votre identité ni votre modèle de téléphone ;</li>
<li>coupez-le dès que vous avez fini, pour économiser la batterie et ne pas laisser un réseau actif autour de vous.</li>
</ul>
<h2>Les bons réflexes, en résumé</h2>
<ol class="steps">
<li><div><strong>Vérifiez le nom du réseau</strong> auprès de l’établissement avant de vous connecter.</div></li>
<li><div><strong>Vérifiez l’adresse du site</strong> avant de taper un identifiant, et ne passez jamais outre un avertissement de certificat.</div></li>
<li><div><strong>Gardez les opérations sensibles</strong>, comme la banque ou les démarches administratives, pour le réseau mobile ou la maison si vous avez un doute.</div></li>
<li><div><strong>Activez la double authentification</strong> sur vos comptes importants : un mot de passe intercepté ne suffira pas.</div></li>
<li><div><strong>Désactivez la connexion automatique</strong>, et coupez le Wi-Fi en partant.</div></li>
</ol>
<blockquote>Sur un Wi-Fi public, le danger n’est plus tant qu’on lise vos échanges : c’est qu’on vous emmène, sans que vous le voyiez, sur la mauvaise page.</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['wifi-public-vpn'] = {"pts":["Avec HTTPS presque partout, un Wi-Fi public ne permet plus de lire facilement vos échanges : le risque principal est d’être mené vers une fausse page.","Vérifiez le nom du réseau, ne passez jamais outre un avertissement de certificat et coupez la connexion automatique.","Le VPN ajoute une couche sur un réseau inconnu, sans rendre anonyme ni protéger du phishing ; le partage de connexion de votre téléphone est souvent le choix le plus simple."],"src":["FTC (États-Unis), « Are Public Wi-Fi Networks Safe? What You Need To Know » (2026).","CNIL, « Utiliser un Wi-Fi public ? Voici 4 précautions à prendre… » (2017).","Cybermalveillance.gouv.fr, « Protéger ses appareils mobiles » (mise à jour du 18 mai 2026).","NCSC (Royaume-Uni), Device security guidance, « Virtual Private Networks (VPNs) »."]};
