/* =========================================================
   Glossaire de la cyber (#glossaire).
   - une page qui explique en une ou deux phrases les mots de la cybersécurité,
     avec un filtre, un index A–Z et des liens vers les articles, outils et jeux du site ;
   - dans les articles, la première apparition de chaque terme devient un bouton discret :
     un clic affiche la définition dans une petite bulle, sans quitter la lecture.
   Rien n’est envoyé ni enregistré : tout se passe dans la page.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, head, ICONS, svgi} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';

Object.assign(ICONS, {
  glossaire: '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5z"/><path d="M4.5 20.5A2.5 2.5 0 0 0 7 23h12.5v-5"/><path d="M9 8h6.5M9 11.5h4.5"/>'
});

/* ---------- textes de l’interface ---------- */
const TX = {
 fr: {
  k: 'Lexique', t: 'Glossaire de la cyber',
  l: 'Les mots de la cybersécurité expliqués simplement, en une ou deux phrases, avec un lien vers l’article, l’outil ou le jeu qui va plus loin.',
  filter: 'Chercher un terme', filterPh: 'Ex. : MFA, phishing, sauvegarde…', idx: 'Index alphabétique',
  count: n => n === 1 ? '1 terme' : `${n} termes`, none: 'Aucun terme ne correspond. Essayez un autre mot, ou un sigle comme MFA ou CVE.',
  also: 'Aussi appelé :', more: 'Pour aller plus loin :', see: 'Voir dans le glossaire', close: 'Fermer la définition',
  def: 'Définition', band: 'Un mot vous échappe pendant la lecture ? Les termes soulignés en pointillés s’expliquent d’un clic, et le glossaire les rassemble tous.',
  bandGo: 'Ouvrir le glossaire', navGl: 'Glossaire',
  note: 'Les définitions sont volontairement courtes. Elles donnent l’idée générale ; les articles et les sources citées précisent le détail.'
 },
 en: {
  k: 'Lexicon', t: 'Cyber glossary',
  l: 'Cybersecurity words explained simply, in one or two sentences, with a link to the article, tool or game that goes further.',
  filter: 'Find a term', filterPh: 'E.g. MFA, phishing, backup…', idx: 'Alphabetical index',
  count: n => n === 1 ? '1 term' : `${n} terms`, none: 'No term matches. Try another word, or an acronym such as MFA or CVE.',
  also: 'Also called:', more: 'Go further:', see: 'See in the glossary', close: 'Close the definition',
  def: 'Definition', band: 'Stuck on a word while reading? Terms with a dotted underline explain themselves in one click, and the glossary gathers them all.',
  bandGo: 'Open the glossary', navGl: 'Glossary',
  note: 'The definitions are short on purpose. They give the general idea; the articles and the sources they cite give the detail.'
 }
};
/* typographie française : espace insécable avant « : », espace fine avant « ; ! ? », espaces insécables dans les guillemets */
const typo = v => L() !== 'fr' || typeof v !== 'string' ? v : v.replace(/ :/g, () => '\u00a0:').replace(/ ([;!?])/g, (m, c) => '\u202f' + c).replace(/« /g, () => '«\u00a0').replace(/ »/g, () => '\u00a0»');
const tx = k => typo(TX[L()][k]);

/* ---------- termes ----------
   [id, liens, fr:[nom, autres noms (aussi repérés dans les articles), définition], en:[…], options]
   options : n = pas de repérage automatique dans les articles (mot trop courant) */
const A = s => 'article-' + s;
const TERMS = [
 ['mfa', [A('passkeys-mfa'), A('compte-pirate-premiere-heure')],
  ['Authentification multifacteur (MFA)', ['MFA', 'double authentification', 'authentification à deux facteurs', 'authentification multifacteur', '2FA'], 'Se connecter avec au moins deux preuves de nature différente : ce que l’on sait (un mot de passe), ce que l’on possède (un téléphone, une clé) ou ce que l’on est (une empreinte). Un mot de passe volé ne suffit plus à entrer.'],
  ['Multi-factor authentication (MFA)', ['MFA', 'two-factor authentication', 'multi-factor authentication', '2FA'], 'Signing in with at least two proofs of different kinds: something you know (a password), something you have (a phone, a key) or something you are (a fingerprint). A stolen password is no longer enough to get in.']],
 ['passkey', [A('passkeys-mfa')],
  ['Clé d’accès (passkey)', ['passkey', 'passkeys', 'clé d’accès', 'clés d’accès'], 'Une façon de se connecter sans mot de passe : l’appareil garde une clé secrète et prouve son identité au site, après un déverrouillage par code, empreinte ou visage. Comme la clé est liée au vrai site, elle ne fonctionne pas sur une fausse page.'],
  ['Passkey', ['passkey', 'passkeys'], 'A way to sign in without a password: your device keeps a secret key and proves who you are to the site after you unlock it with a PIN, fingerprint or face. Because the key is tied to the real site, it does not work on a fake page.']],
 ['otp', [A('passkeys-mfa')],
  ['Code à usage unique', ['code à usage unique', 'codes à usage unique', 'OTP'], 'Un code de quelques chiffres valable une seule fois et peu de temps, reçu par SMS ou affiché par une application. Il sert de deuxième preuve à la connexion ; personne de sérieux ne vous le demandera par téléphone.'],
  ['One-time code', ['one-time code', 'one-time codes', 'one-time password', 'OTP'], 'A short code that works once and for a short time, sent by text or shown by an app. It acts as a second proof when you sign in; no genuine organisation will ask you for it over the phone.']],
 ['gestionnaire', [A('mots-de-passe-longs'), 'outil-mdp'],
  ['Gestionnaire de mots de passe', ['gestionnaire de mots de passe', 'gestionnaires de mots de passe'], 'Une application qui crée et retient, dans un espace chiffré, un mot de passe différent et solide pour chaque site. Vous n’avez plus qu’un seul mot de passe à retenir : celui de l’application.'],
  ['Password manager', ['password manager', 'password managers'], 'An encrypted vault that creates and remembers a different, strong password for each site. You only need to remember one password: the vault’s.']],
 ['phrase-passe', [A('mots-de-passe-longs'), 'outil-mdp'],
  ['Phrase de passe', ['phrase de passe', 'phrases de passe'], 'Un mot de passe fait de plusieurs mots choisis au hasard. La longueur la rend difficile à deviner tout en restant facile à retenir.'],
  ['Passphrase', ['passphrase', 'passphrases'], 'A password made of several randomly chosen words. Its length makes it hard to guess while staying easy to remember.']],
 ['entropie', ['outil-mdp', A('mots-de-passe-longs')],
  ['Entropie', ['entropie'], 'Une mesure, en bits, du nombre d’essais qu’il faudrait pour deviner un secret. Chaque bit en plus double ce nombre : la longueur compte plus que les symboles.'],
  ['Entropy', ['entropy'], 'A measure, in bits, of how many guesses it would take to find a secret. Each extra bit doubles that number: length matters more than symbols.']],
 ['force-brute', ['outil-mdp', A('mots-de-passe-longs')],
  ['Attaque par force brute', ['force brute', 'attaque par force brute', 'attaques par force brute'], 'Essayer toutes les combinaisons possibles jusqu’à trouver la bonne. Plus le secret est long, plus le temps nécessaire explose.'],
  ['Brute-force attack', ['brute force', 'brute-force', 'brute-force attack'], 'Trying every possible combination until the right one turns up. The longer the secret, the more the time needed explodes.']],
 ['dictionnaire', ['outil-mdp'],
  ['Attaque par dictionnaire', ['attaque par dictionnaire', 'attaques par dictionnaire'], 'Essayer d’abord les mots de passe les plus courants et leurs variantes (« Soleil2024! »). C’est pourquoi un mot de passe « original » mais prévisible tombe vite.'],
  ['Dictionary attack', ['dictionary attack', 'dictionary attacks'], 'Trying the most common passwords and their variants first (“Summer2024!”). That is why a password that feels original but is predictable falls quickly.']],
 ['bourrage', [A('compte-pirate-premiere-heure'), A('mots-de-passe-longs')],
  ['Bourrage d’identifiants', ['bourrage d’identifiants', 'credential stuffing'], 'Réessayer sur d’autres sites des couples email et mot de passe volés lors d’une fuite. Cela marche dès qu’un même mot de passe sert à plusieurs endroits.'],
  ['Credential stuffing', ['credential stuffing'], 'Replaying email and password pairs stolen in a breach on other sites. It works whenever the same password is used in more than one place.']],
 ['phishing', [A('reperer-phishing'), 'jeu-phishing', 'outil-radiographie', 'outil-email'],
  ['Hameçonnage (phishing)', ['phishing', 'hameçonnage'], 'Un faux message (email, SMS, appel) qui imite une source de confiance pour vous faire cliquer, donner un mot de passe ou payer. L’urgence et l’émotion sont ses leviers habituels.'],
  ['Phishing', ['phishing'], 'A fake message (email, text, call) that imitates a trusted source to make you click, hand over a password or pay. Urgency and emotion are its usual levers.']],
 ['harponnage', [A('reperer-phishing'), A('fraude-president-deepfake')],
  ['Harponnage (spear phishing)', ['harponnage', 'spear phishing', 'spear-phishing'], 'Un hameçonnage préparé pour une personne précise, avec des détails réels (nom d’un collègue, projet en cours) qui le rendent crédible.'],
  ['Spear phishing', ['spear phishing', 'spear-phishing'], 'Phishing prepared for one specific person, with real details (a colleague’s name, a current project) that make it believable.']],
 ['smishing', [A('reperer-phishing')],
  ['Smishing', ['smishing'], 'L’hameçonnage par SMS : faux colis en attente, fausse amende, faux conseiller bancaire. Le lien mène à une page qui imite le vrai site.'],
  ['Smishing', ['smishing'], 'Phishing by text message: fake parcel waiting, fake fine, fake bank adviser. The link leads to a page that imitates the real site.']],
 ['ingenierie-sociale', [A('fraude-president-deepfake'), A('reperer-phishing')],
  ['Ingénierie sociale', ['ingénierie sociale'], 'Manipuler une personne plutôt qu’une machine : se faire passer pour quelqu’un, créer l’urgence, flatter ou faire peur pour obtenir un accès ou un paiement.'],
  ['Social engineering', ['social engineering'], 'Manipulating a person rather than a machine: posing as someone else, creating urgency, flattering or scaring them to get access or a payment.']],
 ['fraude-president', [A('fraude-president-deepfake'), 'jeu-verifier'],
  ['Fraude au président', ['fraude au président', 'faux virement'], 'Un escroc se fait passer pour un dirigeant ou un fournisseur et demande un virement urgent et confidentiel. La parade : vérifier par un autre canal connu avant de payer.'],
  ['CEO fraud', ['CEO fraud', 'business email compromise', 'BEC'], 'A fraudster poses as a manager or a supplier and asks for an urgent, confidential transfer. The defence: check through another known channel before paying.']],
 ['deepfake', [A('fraude-president-deepfake'), 'jeu-verifier'],
  ['Hypertrucage (deepfake)', ['deepfake', 'deepfakes', 'hypertrucage'], 'Une voix ou une vidéo fabriquée par une IA pour imiter une personne réelle. Une demande inhabituelle reste suspecte, même si la voix semble la bonne.'],
  ['Deepfake', ['deepfake', 'deepfakes'], 'A voice or video made by AI to imitate a real person. An unusual request is still suspicious, even when the voice sounds right.']],
 ['usurpation', ['outil-radiographie', 'outil-email', A('reperer-phishing'), A('faux-conseiller-bancaire')],
  ['Usurpation (spoofing)', ['usurpation', 'usurpation d’identité', 'spoofing'], 'Se faire passer pour une autre personne ou une autre organisation : son nom, son adresse email, son numéro ou son domaine. Pour les emails, SPF, DKIM et DMARC aident les messageries à repérer ces faux.'],
  ['Spoofing', ['spoofing', 'spoofed', 'impersonation'], 'Passing yourself off as another person or organisation: their name, email address, phone number or domain. For email, SPF, DKIM and DMARC help mail services spot these fakes.']],
 ['spf', ['outil-email'],
  ['SPF', ['SPF'], 'Une liste publiée par un domaine qui indique quels serveurs ont le droit d’envoyer ses emails. Un message envoyé d’ailleurs peut être signalé comme suspect.'],
  ['SPF', ['SPF'], 'A list published by a domain that says which servers may send its email. A message sent from anywhere else can be flagged as suspicious.']],
 ['dkim', ['outil-email'],
  ['DKIM', ['DKIM'], 'Une signature cryptographique ajoutée à chaque email par le domaine expéditeur. Elle prouve que le message n’a pas été modifié en route.'],
  ['DKIM', ['DKIM'], 'A cryptographic signature added to each email by the sending domain. It proves the message was not changed on the way.']],
 ['dmarc', ['outil-email', 'outil-radiographie'],
  ['DMARC', ['DMARC'], 'La règle qu’un domaine publie pour dire quoi faire d’un email qui échoue aux contrôles SPF et DKIM : le laisser passer, le mettre en indésirables ou le rejeter.'],
  ['DMARC', ['DMARC'], 'The rule a domain publishes to say what to do with an email that fails the SPF and DKIM checks: let it through, send it to spam or reject it.']],
 ['malware', [A('sauvegarde-rancongiciel')],
  ['Logiciel malveillant', ['logiciel malveillant', 'logiciels malveillants', 'malware', 'maliciel'], 'Tout programme conçu pour nuire : voler des données, espionner, chiffrer des fichiers ou prendre le contrôle d’une machine.'],
  ['Malware', ['malware', 'malicious software'], 'Any program designed to cause harm: stealing data, spying, encrypting files or taking control of a machine.']],
 ['troie', [],
  ['Cheval de Troie', ['cheval de Troie', 'chevaux de Troie'], 'Un logiciel malveillant caché dans un programme qui semble utile (jeu gratuit, faux correctif). Une fois lancé, il ouvre la porte à l’attaquant.'],
  ['Trojan horse', ['Trojan horse', 'trojan', 'trojans'], 'Malware hidden inside a program that looks useful (a free game, a fake update). Once launched, it opens the door to the attacker.']],
 ['rancongiciel', [A('sauvegarde-rancongiciel'), 'outil-plan'],
  ['Rançongiciel (ransomware)', ['rançongiciel', 'rançongiciels', 'ransomware'], 'Un logiciel malveillant qui chiffre vos fichiers puis réclame une rançon pour les rendre. Souvent, les données sont aussi volées pour faire pression.'],
  ['Ransomware', ['ransomware'], 'Malware that encrypts your files and then demands a ransom to give them back. Often the data is also stolen to add pressure.']],
 ['regle-321', [A('sauvegarde-rancongiciel')],
  ['Règle de sauvegarde 3-2-1', ['3-2-1', 'règle 3-2-1'], 'Garder trois copies de ses données, sur deux supports différents, dont une à l’écart : hors de chez vous, et si possible débranchée. Une copie restée branchée ou synchronisée peut être chiffrée elle aussi par un rançongiciel.'],
  ['3-2-1 backup rule', ['3-2-1', '3-2-1 rule'], 'Keep three copies of your data, on two different media, with one kept apart: away from home, and unplugged if possible. A copy that stays connected or synced can be encrypted by ransomware too.']],
 ['botnet', [],
  ['Réseau de machines zombies (botnet)', ['botnet', 'botnets', 'machines zombies'], 'Des milliers d’appareils infectés (ordinateurs, caméras, box) pilotés à distance, souvent à l’insu de leurs propriétaires, pour envoyer du spam ou saturer un site.'],
  ['Botnet', ['botnet', 'botnets'], 'Thousands of infected devices (computers, cameras, routers) controlled remotely, often without their owners knowing, to send spam or flood a site.']],
 ['ddos', [],
  ['Déni de service distribué (DDoS)', ['DDoS', 'déni de service'], 'Saturer un site ou un réseau avec un flot de requêtes venues de nombreuses machines, pour le rendre inaccessible. Rien n’est volé, mais le service s’arrête.'],
  ['Distributed denial of service (DDoS)', ['DDoS', 'denial of service', 'denial-of-service'], 'Flooding a site or network with requests from many machines so that it becomes unreachable. Nothing is stolen, but the service stops.']],
 ['vuln', [A('cycle-vulnerabilites'), 'outil-vulns'],
  ['Vulnérabilité', ['vulnérabilité', 'vulnérabilités', 'faille', 'failles'], 'Une faiblesse dans un logiciel, un matériel ou une configuration qu’un attaquant peut utiliser. Elle se corrige par un correctif ou un changement de réglage.'],
  ['Vulnerability', ['vulnerability', 'vulnerabilities', 'flaw', 'flaws'], 'A weakness in software, hardware or a configuration that an attacker can use. It is fixed with a patch or a change of setting.']],
 ['cve', [A('cycle-vulnerabilites'), 'outil-vulns'],
  ['CVE', ['CVE'], 'L’identifiant public d’une vulnérabilité connue, du type CVE-2024-12345. Il permet à tout le monde de parler de la même faille.'],
  ['CVE', ['CVE'], 'The public identifier of a known vulnerability, such as CVE-2024-12345. It lets everyone talk about the same flaw.']],
 ['cvss', [A('cycle-vulnerabilites'), 'outil-vulns'],
  ['CVSS', ['CVSS'], 'Une note de 0 à 10 qui décrit la gravité technique d’une vulnérabilité. Elle ne dit pas si la faille est réellement exploitée, ni si elle vous concerne.'],
  ['CVSS', ['CVSS'], 'A score from 0 to 10 that describes the technical severity of a vulnerability. It does not say whether the flaw is actually being exploited, or whether it affects you.']],
 ['epss', [A('cycle-vulnerabilites'), 'outil-vulns'],
  ['EPSS', ['EPSS'], 'Une estimation de la probabilité qu’une vulnérabilité soit exploitée dans les 30 prochains jours. Elle complète le CVSS pour choisir quoi corriger d’abord.'],
  ['EPSS', ['EPSS'], 'An estimate of how likely a vulnerability is to be exploited in the next 30 days. It complements CVSS when choosing what to fix first.']],
 ['kev', [A('cycle-vulnerabilites'), 'outil-vulns'],
  ['Catalogue KEV', ['KEV'], 'La liste, tenue par l’agence américaine CISA, des vulnérabilités dont l’exploitation réelle est confirmée. Une faille de cette liste passe en tête des priorités.'],
  ['KEV catalog', ['KEV'], 'The list, kept by the US agency CISA, of vulnerabilities confirmed to be exploited in the wild. A flaw on this list goes to the top of the queue.']],
 ['correctif', [A('cycle-vulnerabilites'), 'outil-vulns', A('mettre-a-jour-ses-appareils')],
  ['Correctif (patch)', ['correctif', 'correctifs', 'mise à jour de sécurité', 'mises à jour de sécurité'], 'Une mise à jour qui corrige une vulnérabilité. L’appliquer vite reste l’une des protections les plus efficaces.'],
  ['Patch', ['patch', 'patches', 'security update', 'security updates'], 'An update that fixes a vulnerability. Applying it quickly remains one of the most effective protections.']],
 ['zero-day', [A('cycle-vulnerabilites')],
  ['Faille zero-day', ['zero-day', 'zero day', 'jour zéro'], 'Une vulnérabilité exploitée avant que l’éditeur ne la connaisse ou ne publie de correctif. Les défenses en couches limitent alors les dégâts.'],
  ['Zero-day', ['zero-day', 'zero day'], 'A vulnerability exploited before the vendor knows about it or has released a patch. Layered defences then limit the damage.']],
 ['exploit', [A('cycle-vulnerabilites')],
  ['Exploit', ['exploit', 'exploits'], 'Le code ou la technique qui tire parti d’une vulnérabilité. Quand un exploit est public, le risque d’attaque augmente nettement.'],
  ['Exploit', ['exploit code'], 'The code or technique that takes advantage of a vulnerability. Once an exploit is public, the risk of attack rises sharply.'], 'n'],
 ['surface', [A('cycle-vulnerabilites'), 'outil-diagnostic'],
  ['Surface d’attaque', ['surface d’attaque'], 'L’ensemble des points par lesquels on peut tenter d’entrer : comptes, services exposés sur Internet, appareils, fournisseurs. La réduire, c’est fermer ce qui ne sert pas.'],
  ['Attack surface', ['attack surface'], 'All the points through which someone can try to get in: accounts, services exposed on the Internet, devices, suppliers. Reducing it means closing what is not used.']],
 ['mauvaise-config', ['jeu-config', 'outil-entetes'],
  ['Mauvaise configuration', ['mauvaise configuration', 'mauvaises configurations'], 'Un réglage oublié ou trop permissif : mot de passe par défaut, partage ouvert à tous, option de débogage laissée active. Une cause d’incident aussi fréquente que les failles logicielles.'],
  ['Misconfiguration', ['misconfiguration', 'misconfigurations', 'misconfigured'], 'A forgotten or overly permissive setting: a default password, a share open to everyone, a debug option left on. As common a cause of incidents as software flaws.']],
 ['pare-feu', ['jeu-config'],
  ['Pare-feu', ['pare-feu', 'pare-feux'], 'Un filtre qui autorise ou bloque les connexions selon des règles. Il réduit ce qui est exposé, mais ne protège pas contre un clic sur un faux lien.'],
  ['Firewall', ['firewall', 'firewalls'], 'A filter that allows or blocks connections according to rules. It reduces what is exposed, but does not protect against a click on a fake link.']],
 ['vpn', [A('wifi-public-vpn')],
  ['VPN', ['VPN'], 'Un tunnel chiffré entre votre appareil et un serveur. Utile sur un Wi-Fi public ou pour joindre le réseau d’une organisation ; il ne rend pas anonyme et ne bloque pas l’hameçonnage.'],
  ['VPN', ['VPN'], 'An encrypted tunnel between your device and a server. Useful on public Wi-Fi or to reach an organisation’s network; it does not make you anonymous and does not stop phishing.']],
 ['chiffrement', [A('histoire-chiffrement'), 'jeu-cesar'],
  ['Chiffrement', ['chiffrement', 'chiffrements'], 'Transformer des données pour qu’elles soient illisibles sans la bonne clé. Il protège ce qui circule (HTTPS) et ce qui est stocké (disque, sauvegarde).'],
  ['Encryption', ['encryption', 'encrypted'], 'Transforming data so it cannot be read without the right key. It protects what travels (HTTPS) and what is stored (disk, backup).']],
 ['bout-en-bout', [A('histoire-chiffrement')],
  ['Chiffrement de bout en bout', ['de bout en bout'], 'Seuls l’expéditeur et le destinataire peuvent lire le message ; même le service qui le transporte n’a pas la clé.'],
  ['End-to-end encryption', ['end-to-end'], 'Only the sender and the recipient can read the message; even the service carrying it does not have the key.']],
 ['tls', ['outil-entetes', A('histoire-chiffrement'), A('wifi-public-vpn')],
  ['HTTPS et TLS', ['HTTPS', 'TLS'], 'Le « https » au début de l’adresse (certains navigateurs n’affichent plus de cadenas) : la connexion au site est chiffrée et le site a prouvé son nom. Attention, un site d’hameçonnage peut aussi être en https.'],
  ['HTTPS and TLS', ['HTTPS', 'TLS'], 'The “https” at the start of the address (some browsers no longer show a padlock): the connection to the site is encrypted and the site has proved its name. Beware: a phishing site can use https too.']],
 ['hachage', [A('mots-de-passe-longs'), A('histoire-chiffrement')],
  ['Hachage', ['hachage', 'haché', 'hachés', 'empreinte cryptographique'], 'Calculer une empreinte courte et unique à partir d’une donnée, sans pouvoir revenir en arrière. Les sites sérieux stockent l’empreinte de votre mot de passe, jamais le mot de passe lui-même.'],
  ['Hashing', ['hashing', 'hashed', 'hash'], 'Computing a short, unique fingerprint from some data, with no way back. Serious sites store the hash of your password, never the password itself.']],
 ['cesar', ['jeu-cesar', A('histoire-chiffrement')],
  ['Chiffre de César', ['chiffre de César', 'code de César'], 'L’un des plus anciens chiffrements : chaque lettre est décalée d’un nombre fixe de rangs dans l’alphabet. Il se casse en quelques secondes, mais il montre l’idée de clé.'],
  ['Caesar cipher', ['Caesar cipher', 'Caesar shift'], 'One of the oldest ciphers: each letter is shifted a fixed number of places in the alphabet. It breaks in seconds, but it shows the idea of a key.']],
 ['en-tetes', ['outil-entetes'],
  ['En-têtes de sécurité', ['en-têtes de sécurité', 'en-têtes HTTP'], 'Des consignes qu’un site envoie au navigateur avec chaque page : n’utiliser que HTTPS, ne charger que certains scripts, refuser d’être affiché dans un cadre. Ils se vérifient en quelques secondes.'],
  ['Security headers', ['security headers', 'HTTP headers'], 'Instructions a site sends to the browser with each page: use HTTPS only, load only certain scripts, refuse to be shown inside a frame. They can be checked in seconds.']],
 ['csp', ['outil-entetes'],
  ['CSP (politique de sécurité du contenu)', ['CSP', 'politique de sécurité du contenu'], 'Un en-tête qui dit au navigateur de quelles sources une page a le droit de charger scripts, images ou styles. Il limite fortement les injections de code.'],
  ['CSP (Content Security Policy)', ['CSP', 'Content Security Policy'], 'A header that tells the browser which sources a page may load scripts, images or styles from. It greatly limits code injection.']],
 ['hsts', ['outil-entetes'],
  ['HSTS', ['HSTS'], 'Un en-tête qui oblige le navigateur à toujours utiliser HTTPS pour un site, même si l’on tape ensuite l’adresse sans « https ».'],
  ['HSTS', ['HSTS'], 'A header that forces the browser to always use HTTPS for a site, even when the address is later typed without “https”.']],
 ['cookie', ['outil-entetes'],
  ['Cookie', ['cookie', 'cookies'], 'Un petit fichier qu’un site dépose dans le navigateur, par exemple pour garder une session ouverte. Volé, un cookie de session peut permettre d’entrer sans mot de passe.'],
  ['Cookie', ['cookie', 'cookies'], 'A small file a site stores in the browser, for example to keep you signed in. If stolen, a session cookie can let someone in without the password.'], 'n'],
 ['injection-prompt', [A('prompt-injection-ia'), 'jeu-ia'],
  ['Injection de prompt', ['injection de prompt', 'injections de prompt', 'prompt injection'], 'Glisser des instructions cachées dans un texte, une page ou un fichier qu’une IA va lire, pour lui faire faire autre chose que ce que l’utilisateur a demandé.'],
  ['Prompt injection', ['prompt injection', 'prompt injections'], 'Slipping hidden instructions into a text, page or file that an AI will read, to make it do something other than what the user asked.']],
 ['grc', [A('grc-en-5-minutes')],
  ['GRC', ['GRC'], 'Gouvernance, risques et conformité : décider qui est responsable de quoi, choisir les risques à traiter en priorité et prouver que les règles sont suivies.'],
  ['GRC', ['GRC'], 'Governance, risk and compliance: deciding who is responsible for what, choosing which risks to handle first and showing that the rules are followed.']],
 ['risque', [A('risque-incertitude'), 'outil-risques'],
  ['Risque', ['risque'], 'Ce qui pourrait arriver, avec sa probabilité et son impact. En cyber, on ne supprime pas tous les risques : on choisit lesquels réduire, transférer, éviter ou accepter.'],
  ['Risk', ['risk'], 'What could happen, with its likelihood and its impact. In cyber you do not remove every risk: you choose which ones to reduce, transfer, avoid or accept.'], 'n'],
 ['registre', ['outil-risques', A('grc-en-5-minutes')],
  ['Registre des risques', ['registre des risques'], 'Le tableau qui liste les risques, leur note, leur responsable et ce qui est prévu pour chacun. C’est la mémoire des décisions de sécurité.'],
  ['Risk register', ['risk register'], 'The table that lists the risks, their score, their owner and what is planned for each one. It is the memory of security decisions.']],
 ['iso27001', [A('grc-en-5-minutes')],
  ['ISO/IEC 27001', ['ISO 27001', 'ISO/IEC 27001'], 'Une norme internationale qui décrit comment organiser la sécurité de l’information : analyser les risques, choisir des mesures, les suivre et s’améliorer.'],
  ['ISO/IEC 27001', ['ISO 27001', 'ISO/IEC 27001'], 'An international standard that describes how to organise information security: assess risks, choose controls, track them and keep improving.']],
 ['nist-csf', [A('grc-en-5-minutes')],
  ['NIST CSF', ['NIST CSF'], 'Un cadre publié par l’agence américaine NIST, qui range la sécurité en six fonctions : gouverner, identifier, protéger, détecter, répondre et rétablir.'],
  ['NIST CSF', ['NIST CSF'], 'A framework published by the US agency NIST that sorts security into six functions: govern, identify, protect, detect, respond and recover.']],
 ['rgpd', [],
  ['RGPD', ['RGPD'], 'Le règlement européen sur la protection des données personnelles. Il fixe des droits pour les personnes et des obligations pour ceux qui traitent leurs données, dont la sécurité.'],
  ['GDPR', ['GDPR'], 'The European regulation on personal data protection. It sets rights for individuals and duties for whoever processes their data, including keeping it secure.']],
 ['incident', ['outil-plan', A('compte-pirate-premiere-heure')],
  ['Incident de sécurité', ['incident de sécurité', 'incidents de sécurité'], 'Un événement qui menace ou atteint la confidentialité, l’intégrité ou la disponibilité de données ou de systèmes : compte piraté, fuite, rançongiciel, panne provoquée.'],
  ['Security incident', ['security incident', 'security incidents'], 'An event that threatens or harms the confidentiality, integrity or availability of data or systems: a hacked account, a leak, ransomware, a deliberate outage.']],
 ['plan-reponse', ['outil-plan', A('compte-pirate-premiere-heure')],
  ['Plan de réponse à incident', ['plan de réponse', 'réponse à incident'], 'Ce qu’on décide à l’avance pour le jour où ça arrive : qui prévenir, quoi couper, comment restaurer, quoi noter. On l’écrit à froid pour ne pas improviser à chaud.'],
  ['Incident response plan', ['incident response plan', 'incident response'], 'What you decide in advance for the day it happens: who to alert, what to cut off, how to restore, what to record. You write it calmly so you do not improvise under pressure.']],
 ['moindre-privilege', [A('qui-garde-les-gardiens')],
  ['Moindre privilège', ['moindre privilège', 'moindres privilèges'], 'Donner à chaque compte et à chaque programme seulement les droits dont il a besoin. Si l’un est piraté, l’attaquant reste limité.'],
  ['Least privilege', ['least privilege'], 'Giving each account and each program only the rights it needs. If one is hacked, the attacker stays limited.']],
 ['admin', [A('qui-garde-les-gardiens')],
  ['Compte administrateur', ['compte administrateur', 'comptes administrateurs', 'compte à privilèges', 'comptes à privilèges'], 'Un compte qui peut tout changer sur un système. Il mérite une protection renforcée et ne doit pas servir à lire ses emails ou à naviguer.'],
  ['Administrator account', ['administrator account', 'admin account', 'privileged account', 'privileged accounts'], 'An account that can change everything on a system. It deserves stronger protection and should not be used to read email or browse the web.']],
 ['defense-profondeur', ['jeu-attaque'],
  ['Défense en profondeur', ['défense en profondeur'], 'Empiler plusieurs protections indépendantes pour qu’une seule défaillance ne suffise pas : MFA, correctifs, sauvegardes, surveillance, sensibilisation.'],
  ['Defence in depth', ['defence in depth', 'defense in depth'], 'Stacking several independent protections so that one failure is not enough: MFA, patches, backups, monitoring, awareness.']],
 ['chaine-attaque', ['jeu-attaque'],
  ['Chaîne d’attaque', ['chaîne d’attaque', 'kill chain'], 'Les étapes successives d’une attaque, de la reconnaissance à l’objectif final. Casser un seul maillon suffit souvent à l’arrêter.'],
  ['Attack chain', ['attack chain', 'kill chain'], 'The successive steps of an attack, from reconnaissance to the final goal. Breaking a single link is often enough to stop it.']],
 ['soc', [],
  ['SOC', ['SOC'], 'Le centre des opérations de sécurité : l’équipe qui surveille les alertes, enquête sur ce qui paraît anormal et déclenche la réponse.'],
  ['SOC', ['SOC'], 'The security operations centre: the team that watches alerts, investigates anything that looks abnormal and triggers the response.']],
 ['journalisation', ['outil-plan'],
  ['Journalisation', ['journalisation', 'journaux d’événements'], 'Garder la trace de ce qui se passe (connexions, changements, erreurs). Sans journaux, il est presque impossible de comprendre un incident après coup.'],
  ['Logging', ['logging', 'event logs', 'audit logs'], 'Keeping a record of what happens (sign-ins, changes, errors). Without logs it is almost impossible to understand an incident afterwards.']],
 ['sensibilisation', [A('reperer-phishing'), 'jeu-phishing'],
  ['Sensibilisation', ['sensibilisation'], 'Aider chacun à reconnaître les pièges courants et à savoir quoi faire. Elle marche mieux par la pratique et les exemples que par les règles à apprendre par cœur.'],
  ['Security awareness', ['security awareness', 'awareness training'], 'Helping everyone recognise common traps and know what to do. It works better through practice and examples than through rules learned by heart.']],
 ['questionnaire', [A('questionnaire-securite-client-assureur')],
  ['Questionnaire de sécurité', ['questionnaire de sécurité', 'questionnaires de sécurité'], 'La liste de questions qu’un client, un partenaire ou un assureur envoie pour savoir comment vous protégez ses données. Mieux vaut répondre honnêtement, preuves à l’appui.'],
  ['Security questionnaire', ['security questionnaire', 'security questionnaires'], 'The list of questions a customer, partner or insurer sends to learn how you protect their data. It is better to answer honestly, with evidence.']],
 ['tiers', [A('questionnaire-securite-client-assureur'), A('grc-en-5-minutes')],
  ['Risque fournisseur', ['risque fournisseur', 'risque tiers', 'risques fournisseurs'], 'Le risque qui vient de ceux avec qui l’on travaille : un prestataire informatique piraté peut ouvrir la porte à tous ses clients.'],
  ['Third-party risk', ['third-party risk', 'supply chain attack', 'supplier risk'], 'The risk that comes from the people you work with: a hacked IT provider can open the door to all of its customers.']],
 ['shadow-ia', [A('prompt-injection-ia'), 'jeu-ia'],
  ['Fuite de données vers une IA', ['shadow IA', 'IA fantôme'], 'Coller un document interne ou des données personnelles dans un assistant IA public, c’est les confier à un tiers. Mieux vaut savoir ce que l’outil garde et à qui il le montre.'],
  ['Data leaks to AI tools', ['shadow AI'], 'Pasting an internal document or personal data into a public AI assistant hands it to a third party. It is worth knowing what the tool keeps and who can see it.'], 'n']
];

/* ---------- utilitaires ---------- */
const strip = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const letter = n => { const c = strip(n).replace(/^[^a-z0-9]+/, '').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '0-9'; };
const norm = v => strip(v).split(/[^a-z0-9]+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/[sx]$/, '') : w).join(' ');
/* formes grammaticales repérées dans les articles mais inutiles à afficher comme « autre nom » */
const FORMS = new Set(['chevaux de troie', 'hache', 'haches', 'hashed', 'encrypted', 'misconfigured', 'spoofed', 'patches', 'vulnerabilities', 'exploit code']);
const key = c => c === '0-9' ? 'num' : c.toLowerCase();
const items = () => TERMS.map(([id, links, fr, en, opt]) => { const x = L() === 'en' ? en : fr; return {id, links, name: x[0], alias: x[1], def: typo(x[2]), auto: opt !== 'n'}; })
  .sort((a, b) => strip(a.name).localeCompare(strip(b.name)));
const byId = id => items().find(x => x.id === id);
/* titre d’un article, d’un outil ou d’un jeu du site (le lien est ignoré si la page n’existe pas) */
function title(id){
  if (id.startsWith('article-')){ const a = CY.D().ARTICLES.find(x => x.slug === id.slice(8)); return a ? a.titre : ''; }
  if (!CY.ROUTES[id]) return '';
  const x = [...CY.t('tools'), ...CY.t('games'), ...(CY.t('fun') || [])].find(y => y[0] === id);
  return x ? x[1] : '';
}
const linksHtml = ids => { const l = ids.map(id => [id, title(id)]).filter(x => x[1]); return l.length ? `<p class="gl-more"><span>${tx('more')}</span> ${l.map(([id, tt]) => `<a href="#${id}">${esc(tt)}</a>`).join('<span aria-hidden="true"> · </span>')}</p>` : ''; };

/* ---------- page #glossaire ---------- */
function view(){
  const all = items(), groups = new Map();
  all.forEach(x => { const c = letter(x.name); if (!groups.has(c)) groups.set(c, []); groups.get(c).push(x); });
  const letters = [...groups.keys()];
  return head(tx('k'), tx('t'), tx('l'), 'glossaire') +
  `<div class="wrap gl-page">
   <div class="gl-tools">
    <label class="gl-search"><span>${tx('filter')}</span><input type="search" id="gl-q" placeholder="${esc(tx('filterPh'))}" autocomplete="off" spellcheck="false"></label>
    <p class="gl-count" id="gl-count" role="status" aria-live="polite">${tx('count')(all.length)}</p>
   </div>
   <nav class="gl-idx" aria-label="${tx('idx')}"><ul>${letters.map(c => `<li><a href="#gl-l-${key(c)}" data-gl-l="${key(c)}">${c}</a></li>`).join('')}</ul></nav>
   <p class="gl-none" id="gl-none" hidden>${tx('none')}</p>
   ${letters.map(c => `<section class="gl-g" id="gl-l-${key(c)}" aria-labelledby="gl-h-${key(c)}"><h2 id="gl-h-${key(c)}" class="gl-letter">${c}</h2><dl>${groups.get(c).map(x => {
      /* autres noms vraiment différents (pas un simple pluriel ni un nom déjà dans le titre) */
      const nm = norm(x.name), seen = new Set(), also = x.alias.filter(a => { const k = norm(a); if (!k || seen.has(k) || FORMS.has(strip(a)) || (' ' + nm + ' ').includes(' ' + k + ' ')) return false; seen.add(k); return true; });
      return `<div class="gl-e" id="gl-${x.id}" data-k="${esc(strip([x.name, ...x.alias].join(' ')))}"><dt>${esc(x.name)}</dt><dd><p>${esc(x.def)}</p>${also.length ? `<p class="gl-also"><span>${tx('also')}</span> ${also.map(esc).join(', ')}</p>` : ''}${linksHtml(x.links)}</dd></div>`; }).join('')}</dl></section>`).join('')}
   <p class="note gl-note">${tx('note')}</p>
  </div>`;
}
let pending = '';
function init(){
  const main = document.querySelector('#main'), q = main.querySelector('#gl-q');
  const entries = [...main.querySelectorAll('.gl-e')], groups = [...main.querySelectorAll('.gl-g')];
  const idx = [...main.querySelectorAll('.gl-idx a')], count = main.querySelector('#gl-count'), none = main.querySelector('#gl-none');
  const apply = () => {
    const v = strip(q.value.trim());
    let n = 0;
    entries.forEach(e => { const ok = !v || e.dataset.k.includes(v); e.hidden = !ok; if (ok) n++; });
    groups.forEach(g => { g.hidden = !g.querySelector('.gl-e:not([hidden])'); });
    idx.forEach(a => { const g = main.querySelector('#gl-l-' + a.dataset.glL); const off = !g || g.hidden; a.classList.toggle('off', off); off ? a.setAttribute('aria-disabled', 'true') : a.removeAttribute('aria-disabled'); });
    count.textContent = tx('count')(n);
    none.hidden = n > 0;
  };
  q.addEventListener('input', apply);
  /* le routeur utilise le # : les lettres de l’index font défiler la page sans changer d’adresse */
  idx.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const g = main.querySelector('#gl-l-' + a.dataset.glL); if (!g || g.hidden) return;
    const h = g.querySelector('h2'); h.tabIndex = -1;
    g.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    h.focus({preventScroll: true});
  }));
  if (pending){
    const id = pending; pending = '';
    setTimeout(() => {
      const e = main.querySelector('#gl-' + CSS.escape(id)); if (!e) return;
      e.classList.add('gl-hit'); e.tabIndex = -1;
      e.scrollIntoView({block: 'center'}); e.focus({preventScroll: true});
      setTimeout(() => e.classList.remove('gl-hit'), 2400);
    }, 60);
  }
}
CY.route('glossaire', view, init);

/* ---------- définitions au clic dans les articles ---------- */
const SKIP = 'h1, h2, h3, h4, a, button, code, pre, kbd, figure, .meta, .crumbs, .sources, .kicker, .art-share, .gl-term, script, style';
const MAX = 12;
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, '[\'’]').replace(/\s+/g, '[\\s\\u00a0\\u202f]+').replace(/-/g, '[-\\u2011]');
function pattern(x){
  return x.alias.concat(x.name.replace(/\s*\(.*\)$/, '')).filter((v, i, a) => v && a.indexOf(v) === i)
    .sort((a, b) => b.length - a.length)
    .map(a => ({re: new RegExp('(?<![\\p{L}\\p{N}_-])' + rx(a) + '(?![\\p{L}\\p{N}_-])', /^[A-Z0-9/ -]+$/.test(a) && /[A-Z]{2}/.test(a) ? 'u' : 'iu')}));
}
function enhance(){
  const art = document.querySelector('#main article.art'); if (!art) return;
  const list = items().filter(x => x.auto).map(x => ({x, ps: pattern(x)}));
  const used = new Set(); let n = 0;
  const walker = document.createTreeWalker(art, NodeFilter.SHOW_TEXT, {acceptNode: t => t.nodeValue.trim().length > 2 && !t.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT});
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes){
    if (n >= MAX) break;
    let best = null;
    for (const {x, ps} of list){
      if (used.has(x.id)) continue;
      for (const {re} of ps){ const m = re.exec(node.nodeValue); if (m && (!best || m.index < best.i)) best = {i: m.index, len: m[0].length, x}; }
    }
    if (!best) continue;
    used.add(best.x.id); n++;
    const after = node.splitText(best.i); const rest = after.splitText(best.len);
    /* un <span role="button"> et non un <button> : un bouton reste un bloc insécable (inline-block) et
       repousse le terme à la ligne suivante, ce qui laissait des lignes très courtes sur mobile.
       Le span se coupe comme le texte ; clavier : Tab, Entrée et Espace (voir plus bas). */
    const b = document.createElement('span');
    b.className = 'gl-term'; b.dataset.gl = best.x.id;
    b.setAttribute('role', 'button'); b.tabIndex = 0;
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'dialog');
    b.textContent = after.nodeValue;
    after.replaceWith(b);
    nodes.splice(nodes.indexOf(node) + 1, 0, rest); /* le reste du texte peut contenir d’autres termes */
  }
}
let pop = null, opener = null;
function closePop(back){
  if (!pop) return;
  pop.remove(); pop = null;
  if (opener){ opener.setAttribute('aria-expanded', 'false'); if (back) opener.focus(); opener = null; }
}
function openPop(b){
  const x = byId(b.dataset.gl); if (!x) return;
  closePop(false);
  opener = b; b.setAttribute('aria-expanded', 'true');
  pop = document.createElement('div');
  pop.className = 'gl-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', tx('def') + ' : ' + x.name);
  pop.innerHTML = `<div class="gl-pop-h"><strong>${esc(x.name)}</strong><button type="button" class="gl-x" aria-label="${esc(tx('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><p>${esc(x.def)}</p><a class="link-arrow" href="#glossaire" data-gl-go="${x.id}">${tx('see')} <span class="arrow">→</span></a>`;
  document.body.appendChild(pop);
  const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 16;
  let left = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), innerWidth - w - m);
  let top = r.bottom + 8; if (top + h > innerHeight - m && r.top - h - 8 > m) top = r.top - h - 8;
  pop.style.left = (left + scrollX) + 'px'; pop.style.top = (top + scrollY) + 'px';
  pop.querySelector('.gl-x').addEventListener('click', () => closePop(true));
  pop.querySelector('[data-gl-go]').addEventListener('click', () => { pending = x.id; closePop(false); });
  pop.querySelector('.gl-x').focus();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.gl-term[data-gl]');
  if (b){ e.preventDefault(); b === opener ? closePop(true) : openPop(b); return; }
  if (pop && !pop.contains(e.target)) closePop(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && pop){ e.preventDefault(); closePop(true); return; }
  /* Entrée et Espace sur un terme : comme un clic (comportement d’un bouton) */
  const b = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.gl-term[data-gl]');
  if (b){ e.preventDefault(); b.click(); }
});
addEventListener('resize', () => closePop(false));

/* ---------- bandeau sous l’en-tête des articles ---------- */
function band(){
  const ph = document.querySelector('#main .page-h'); if (!ph || document.querySelector('#main .gl-band')) return;
  ph.insertAdjacentHTML('afterend', `<div class="wrap"><aside class="gl-band" aria-label="${esc(tx('navGl'))}"><span class="ico">${svgi('glossaire')}</span><p>${tx('band')}</p><a class="link-arrow" href="#glossaire">${tx('bandGo')} <span class="arrow">→</span></a></aside></div>`);
}

CY.hooks.push(h => {
  closePop(false);
  if (h.startsWith('article-')) enhance();
  else if (h === 'articles') band();
});

/* ---------- recherche du site ---------- */
CY.addPages(() => [['glossaire', tx('t'), tx('l'), items().map(x => x.name + ' ' + x.alias.join(' ') + ' ' + x.def).join(' ')]]);

CY.GLOSSARY = {label: () => tx('navGl'), count: () => TERMS.length};
})();
