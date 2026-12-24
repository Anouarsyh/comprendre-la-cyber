/* =========================================================
   Jeu pédagogique : trouvez l'erreur de configuration.
   Huit configurations fictives, une ligne dangereuse dans
   chacune. Tout reste dans le navigateur (record local).
   ========================================================= */
{
const {$, esc, store, head} = CY;
const L = () => CY.LANG;
const BK = 'cyber-config-record';
const WARN = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>';

/* Each round: file name, scenario, context, lines, index of the dangerous line, why it is risky, the safe setting. All names and addresses are fictional. */
const ROUNDS = {
 fr: [
  {f:'perimetre.regles', t:'Pare-feu d’une petite entreprise', c:'Les règles sont lues de haut en bas ; la dernière refuse tout le reste.', l:[
    '10  autoriser  tcp/443   tout → 10.0.1.20',
    '20  autoriser  tcp/22    10.0.9.0/24 → 10.0.1.0/24',
    '30  autoriser  tcp/3389  tout → 10.0.2.15',
    '40  autoriser  udp/53    10.0.0.0/16 → 10.0.0.53',
    '99  refuser    tout      tout → tout'], k:2,
   why:'La règle 30 ouvre le bureau à distance d’un poste interne à tout Internet. Des robots essaient des mots de passe sur ce type d’accès jour et nuit, et c’est une porte d’entrée classique des rançongiciels.',
   fix:'Fermer cet accès depuis Internet et passer par un VPN ou une passerelle avec double authentification, réservée aux adresses d’administration.'},
  {f:'partage-compta.cfg', t:'Partage d’un dossier dans un stockage en ligne', c:'Le dossier contient les pièces comptables de l’année.', l:[
    'dossier          : compta-2026/',
    'propriétaire     : finance@example.com',
    'chiffrement      : activé (au repos)',
    'partage          : lien public, sans connexion',
    'droits du lien   : lecture seule',
    'journal d’accès  : activé'], k:3,
   why:'Un lien public sans connexion fonctionne pour toute personne qui le récupère : un email transféré ou un message mal adressé suffit pour exposer toute la comptabilité. Le chiffrement au repos ne protège pas contre ce risque.',
   fix:'Partager seulement avec des personnes nommées, connexion obligatoire, et fixer une date d’expiration au partage.'},
  {f:'politique-mdp.cfg', t:'Politique de mots de passe', c:'Elle s’applique à tous les comptes du personnel.', l:[
    'longueur minimale        : 14 caractères',
    'mot de passe initial     : Bienvenue2026! (le même pour tous)',
    'listes compromises       : refusées',
    'double authentification  : obligatoire',
    'tentatives avant pause   : 10'], k:1,
   why:'Un mot de passe initial identique pour tous finit vite par circuler, dans les emails d’accueil par exemple. Quiconque le connaît peut ouvrir les comptes qui n’ont pas encore été activés.',
   fix:'Un lien d’activation ou un mot de passe initial aléatoire, unique par personne, valable peu de temps et à changer à la première connexion.'},
  {f:'routeur-bureau.cfg', t:'Routeur Wi-Fi du bureau', c:'Le routeur relie le bureau à Internet.', l:[
    'nom du réseau          : Bureau-Demo',
    'sécurité Wi-Fi         : WPA3',
    'réseau invités         : séparé du réseau interne',
    'administration à distance : activée depuis Internet',
    'compte admin           : renommé, mot de passe unique',
    'mises à jour           : automatiques'], k:3,
   why:'Une page d’administration joignable depuis Internet est scannée en permanence. Une faille ou un mot de passe deviné suffit alors pour prendre la main sur tout le réseau, par exemple pour détourner le trafic.',
   fix:'N’autoriser l’administration que depuis le réseau local, idéalement depuis un poste dédié.'},
  {f:'sauvegardes.plan', t:'Plan de sauvegarde', c:'Il protège le serveur de fichiers et la base clients.', l:[
    'copies       : une seule, sur le NAS du bureau, toujours connecté',
    'fréquence    : chaque nuit à 02:00',
    'contenu      : serveur de fichiers + base clients',
    'rétention    : 30 jours',
    'chiffrement  : activé',
    'restauration : testée chaque trimestre'], k:0,
   why:'Une copie unique, sur un disque branché en permanence au même réseau, sera chiffrée par un rançongiciel en même temps que les originaux. Un incendie ou un vol emporte aussi tout d’un coup.',
   fix:'Appliquer la règle 3-2-1 : trois copies, sur deux supports, dont une hors site, et au moins une copie hors ligne ou non modifiable.'},
  {f:'depart-c.durand.txt', t:'Droits d’accès après un départ', c:'Une salariée a quitté l’entreprise le 31 octobre.', l:[
    'statut RH             : départ le 31/10',
    'messagerie            : désactivée le 31/10',
    'accès VPN             : révoqué',
    'badge                 : restitué',
    'compte admin du logiciel de gestion : actif, sans date de fin',
    'ordinateur portable   : récupéré et effacé'], k:4,
   why:'Un compte à privilèges oublié après un départ reste une porte ouverte que personne ne surveille. L’ancienne salariée, ou toute personne qui a récupéré ce mot de passe, garde un accès complet.',
   fix:'Une procédure de départ unique qui ferme tous les comptes le jour même, et une revue régulière des comptes à privilèges.'},
  {f:'zone-example.com', t:'Réglages email du domaine example.com', c:'Ces enregistrements indiquent qui a le droit d’envoyer des emails au nom du domaine.', l:[
    'MX     example.com → mail.example.com',
    'SPF    v=spf1 +all',
    'DKIM   clé publiée, 2048 bits',
    'DMARC  p=reject ; rapports vers dmarc@example.com'], k:1,
   why:'La mention « +all » déclare que n’importe quel serveur au monde peut envoyer des emails au nom du domaine. Les usurpateurs passent alors ce contrôle sans effort, et les faux emails paraissent plus crédibles.',
   fix:'Lister seulement les serveurs d’envoi autorisés et terminer par « -all », avec DMARC en mode quarantaine ou rejet.'},
  {f:'acces-distant.cfg', t:'Accès à distance au réseau', c:'Le personnel en télétravail se connecte par cette passerelle.', l:[
    'passerelle               : vpn.example.com',
    'chiffrement              : TLS 1.3',
    'double authentification  : obligatoire, sauf comptes admin',
    'journalisation           : toutes les connexions',
    'inactivité               : déconnexion après 30 min',
    'correctifs               : appliqués sous 7 jours'], k:2,
   why:'Les comptes administrateurs sont précisément ceux que visent les attaquants. Les dispenser de double authentification laisse l’accès le plus précieux protégé par un seul mot de passe.',
   fix:'Double authentification pour tous, et une méthode plus forte encore pour les comptes à privilèges, une clé physique par exemple.'}
 ],
 en: [
  {f:'perimeter.rules', t:'A small business firewall', c:'Rules are read from top to bottom; the last one denies everything else.', l:[
    '10  allow  tcp/443   any → 10.0.1.20',
    '20  allow  tcp/22    10.0.9.0/24 → 10.0.1.0/24',
    '30  allow  tcp/3389  any → 10.0.2.15',
    '40  allow  udp/53    10.0.0.0/16 → 10.0.0.53',
    '99  deny   any       any → any'], k:2,
   why:'Rule 30 opens remote desktop on an internal machine to the whole Internet. Bots try passwords on this kind of access day and night, and it is a classic way in for ransomware.',
   fix:'Close this access from the Internet and go through a VPN or a gateway with two-factor authentication, limited to admin addresses.'},
  {f:'accounts-share.cfg', t:'Sharing a folder in online storage', c:'The folder holds this year’s accounting documents.', l:[
    'folder          : accounts-2026/',
    'owner           : finance@example.com',
    'encryption      : on (at rest)',
    'sharing         : public link, no sign-in',
    'link rights     : read only',
    'access log      : on'], k:3,
   why:'A public link with no sign-in works for anyone who gets hold of it: one forwarded email or misaddressed message exposes all the accounts. Encryption at rest does not protect against this.',
   fix:'Share only with named people, sign-in required, and set an expiry date on the share.'},
  {f:'password-policy.cfg', t:'Password policy', c:'It applies to every staff account.', l:[
    'minimum length        : 14 characters',
    'initial password      : Welcome2026! (same for everyone)',
    'compromised lists     : rejected',
    'two-factor auth       : required',
    'attempts before pause : 10'], k:1,
   why:'An initial password shared by everyone soon gets around, in welcome emails for example. Anyone who knows it can open the accounts that have not been activated yet.',
   fix:'An activation link, or a random initial password unique to each person, valid for a short time and changed at first sign-in.'},
  {f:'office-router.cfg', t:'Office Wi-Fi router', c:'The router connects the office to the Internet.', l:[
    'network name     : Office-Demo',
    'Wi-Fi security   : WPA3',
    'guest network    : separate from the internal network',
    'remote admin     : enabled from the Internet',
    'admin account    : renamed, unique password',
    'updates          : automatic'], k:3,
   why:'An admin page reachable from the Internet is scanned constantly. One flaw or one guessed password is then enough to take over the whole network, for example to redirect traffic.',
   fix:'Allow administration only from the local network, ideally from a dedicated machine.'},
  {f:'backup.plan', t:'Backup plan', c:'It protects the file server and the customer database.', l:[
    'copies     : just one, on the office NAS, always connected',
    'schedule   : every night at 02:00',
    'content    : file server + customer database',
    'retention  : 30 days',
    'encryption : on',
    'restore    : tested every quarter'], k:0,
   why:'A single copy on a disk permanently connected to the same network will be encrypted by ransomware along with the originals. A fire or a theft also takes everything at once.',
   fix:'Follow the 3-2-1 rule: three copies, on two kinds of media, one off site, and at least one copy offline or immutable.'},
  {f:'leaver-c.durand.txt', t:'Access rights after someone leaves', c:'An employee left the company on 31 October.', l:[
    'HR status          : left on 31/10',
    'email              : disabled on 31/10',
    'VPN access         : revoked',
    'building badge     : returned',
    'admin account in the business software : active, no end date',
    'laptop             : collected and wiped'], k:4,
   why:'A privileged account forgotten after a departure is an open door that nobody watches. The former employee, or anyone who obtained that password, keeps full access.',
   fix:'One leaver procedure that closes every account on the same day, and a regular review of privileged accounts.'},
  {f:'zone-example.com', t:'Email settings for example.com', c:'These records say who may send email on behalf of the domain.', l:[
    'MX     example.com → mail.example.com',
    'SPF    v=spf1 +all',
    'DKIM   key published, 2048 bits',
    'DMARC  p=reject; reports to dmarc@example.com'], k:1,
   why:'“+all” declares that any server in the world may send email on behalf of the domain. Spoofers pass this check effortlessly, and fake emails look more credible.',
   fix:'List only the authorised sending servers and end with “-all”, with DMARC set to quarantine or reject.'},
  {f:'remote-access.cfg', t:'Remote access to the network', c:'Staff working from home connect through this gateway.', l:[
    'gateway          : vpn.example.com',
    'encryption       : TLS 1.3',
    'two-factor auth  : required, except admin accounts',
    'logging          : every connection',
    'idle timeout     : sign-out after 30 min',
    'patches          : applied within 7 days'], k:2,
   why:'Admin accounts are exactly what attackers go after. Exempting them from two-factor authentication leaves the most valuable access protected by a single password.',
   fix:'Two-factor authentication for everyone, and an even stronger method for privileged accounts, such as a physical key.'}
 ]
};

const T = {
 fr: {
  kick:'Jeu pédagogique', title:'Trouvez l’erreur de configuration', lead:'Huit configurations fictives, une seule ligne dangereuse dans chacune. Choisissez-la : chaque réponse est expliquée, avec le bon réglage.',
  of:(a, b, s) => `Configuration ${a} sur ${b} · score ${s}`, best:'Record', none:'aucun',
  ask:'Quelle ligne est dangereuse ? Cliquez dessus, ou utilisez Tab puis Entrée.', linesLbl:'Lignes de la configuration', line:n => `Ligne ${n}`,
  right:'Bien vu.', wrong:n => `Pas tout à fait : la ligne dangereuse était la ligne ${n}.`, faulty:'Ligne dangereuse', yours:'Votre choix', safe:'Réglage sûr :',
  next:'Configuration suivante', end:'Voir le bilan',
  perfect:'Sans faute : vous avez l’œil d’un auditeur.', good:'Très bien. Relisez les configurations manquées ci-dessous.', low:'Ces erreurs sont fréquentes dans la vraie vie : relisez les explications et rejouez.',
  newBest:'Nouveau record !', sumT:'Le bilan, configuration par configuration', okL:'trouvée', koL:'manquée',
  again:'Rejouer', more:'Lire l’article sur la GRC', fict:'Configurations, noms et adresses fictifs, pour l’exercice.'
 },
 en: {
  kick:'Educational game', title:'Spot the misconfiguration', lead:'Eight fictional configurations, only one dangerous line in each. Pick it: every answer is explained, with the safe setting.',
  of:(a, b, s) => `Configuration ${a} of ${b} · score ${s}`, best:'Best', none:'none',
  ask:'Which line is dangerous? Click it, or use Tab then Enter.', linesLbl:'Configuration lines', line:n => `Line ${n}`,
  right:'Well spotted.', wrong:n => `Not quite: the dangerous line was line ${n}.`, faulty:'Dangerous line', yours:'Your pick', safe:'Safe setting:',
  next:'Next configuration', end:'See the result',
  perfect:'Flawless: you have an auditor’s eye.', good:'Very good. Reread the configurations you missed below.', low:'These mistakes are common in real life: reread the explanations and play again.',
  newBest:'New best score!', sumT:'Your result, configuration by configuration', okL:'spotted', koL:'missed',
  again:'Play again', more:'Read the GRC article', fict:'Fictional configurations, names and addresses, for practice.'
 }
};
const g = k => T[L()][k];
const R = () => ROUNDS[L()];
const sep = () => L() === 'fr' ? '\u00a0: ' : ': ';
let idx = 0, picks = [], newBest = false;

function view(){
  return head(g('kick'), g('title'), g('lead'), 'jeu-config') + `<div class="wrap game-wrap" style="padding-bottom:56px"><div id="cfg" class="cfg-game"></div><p class="note">${g('fict')}</p></div>`;
}
/* Lot 0-bis : record lu dans le navigateur validé avant affichage */
const best = () => { const v = store.get(BK, null); return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 1e6 ? v : null; };
function draw(focus){
  const box = $('#cfg'); if (!box) return;
  const Rs = R(), n = Rs.length, score = picks.filter((p, i) => p === Rs[i].k).length, b = best();
  if (idx >= n){
    const m = score === n ? g('perfect') : score >= 6 ? g('good') : g('low');
    box.innerHTML = `<div class="result"><div class="big">${score} / ${n}</div><div>${m}${newBest ? `<br><strong>${g('newBest')}</strong>` : ''}<br><span class="muted small">${g('best')}${sep()}${b == null ? '–' : b} / ${n}</span></div></div>
    <h2 class="cfg-sum-h" id="cfg-sum" tabindex="-1">${g('sumT')}</h2>
    <ol class="cfg-sum">${Rs.map((r, i) => { const ok = picks[i] === r.k; return `<li class="${ok ? 'ok' : 'ko'}"><span class="cfg-st">${ok ? '✓' : '✗'} ${ok ? g('okL') : g('koL')}</span><b>${esc(r.t)}</b><code>${esc(r.l[r.k].replace(/\s{2,}/g, ' '))}</code><span class="small muted">${esc(r.fix)}</span></li>`; }).join('')}</ol>
    <div class="btns" style="margin-top:16px"><button type="button" id="cfg-again">${g('again')}</button><a class="btn alt" href="#article-grc-en-5-minutes">${g('more')}</a></div>`;
    if (focus) $('#cfg-sum').focus();
    return;
  }
  const r = Rs[idx], done = picks.length > idx, pick = picks[idx];
  box.innerHTML = `<p class="small muted">${g('of')(idx + 1, n, score)} · ${g('best')}${sep()}${b == null ? g('none') : b + ' / ' + n}</p><div class="prog"><div style="width:${idx / n * 100}%"></div></div>
  <div class="cfg-card"><div class="cfg-top"><i></i><i></i><i></i><span>${esc(r.f)}</span></div>
   <div class="cfg-body"><h2 class="cfg-t" id="cfg-t" tabindex="-1">${esc(r.t)}</h2><p class="muted">${esc(r.c)}</p>
   ${done ? '' : `<p class="cfg-ask" id="cfg-ask">${g('ask')}</p>`}
   <ol class="cfg-lines" aria-label="${g('linesLbl')}">${r.l.map((x, k) => {
     const st = !done ? '' : k === r.k ? ' bad' : k === pick ? ' picked' : '';
     const tag = !done ? '' : k === r.k ? g('faulty') : k === pick ? g('yours') : '';
     return `<li><button type="button" class="cfg-line${st}" data-k="${k}"${done ? ' disabled' : ' aria-describedby="cfg-ask"'}><span class="cfg-n" aria-hidden="true">${String(k + 1).padStart(2, '0')}</span><span class="cfg-vh">${g('line')(k + 1)}${sep()}</span><code>${esc(x)}</code>${tag ? `<span class="cfg-tag">${k === r.k ? WARN : ''}${tag}</span>` : ''}</button></li>`;
   }).join('')}</ol></div></div>
  <div id="cfg-fb" aria-live="polite">${done ? feedback(r, pick) : ''}</div>`;
  if (focus === 'next') $('#cfg-next').focus();
  else if (focus) $('#cfg-t').focus();
}
/* Lot 0-bis (accessibilité) : la zone #cfg-fb est redessinée avec son contenu ; le bouton « Suivant », qui reçoit le focus, lit donc lui-même le verdict (aria-describedby) */
function feedback(r, pick){
  const good = pick === r.k, last = idx + 1 >= R().length;
  return `<div class="fb${good ? '' : ' bad'}"><strong id="cfg-fb-v">${good ? g('right') : g('wrong')(r.k + 1)}</strong><p style="margin:8px 0" id="cfg-fb-w">${esc(r.why)}</p><p style="margin:0 0 12px"><strong>${g('safe')}</strong> ${esc(r.fix)}</p><button type="button" id="cfg-next" aria-describedby="cfg-fb-v cfg-fb-w">${last ? g('end') : g('next')}</button></div>`;
}
/* the router re-renders the page when the language changes: the game in progress is kept and redrawn in the new language */
let prevRoute = '';
CY.hooks.push(h => { prevRoute = h; });
function init(){
  if (prevRoute !== 'jeu-config'){ idx = 0; picks = []; newBest = false; }
  const box = $('#cfg');
  box.addEventListener('click', e => {
    if (e.target.closest('#cfg-again')){ idx = 0; picks = []; newBest = false; draw(true); return; }
    if (e.target.closest('#cfg-next')){
      idx++;
      if (idx >= R().length){ const s = picks.filter((p, i) => p === R()[i].k).length, b = best(); newBest = b != null && s > b; if (b == null || s > b) store.set(BK, s); }
      draw(true); return;
    }
    const b = e.target.closest('.cfg-line'); if (!b || b.disabled || picks.length > idx) return;
    picks.push(+b.dataset.k); draw('next');
  });
  /* arrow keys move between lines, like a list */
  box.addEventListener('keydown', e => {
    const b = e.target.closest && e.target.closest('.cfg-line'); if (!b) return;
    const all = [...box.querySelectorAll('.cfg-line:not(:disabled)')], i = all.indexOf(b);
    const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : null;
    if (to == null || !all.length) return;
    e.preventDefault(); all[(to + all.length) % all.length].focus();
  });
  draw(false);
}
CY.route('jeu-config', view, init);
}
