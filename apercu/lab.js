/* =========================================================
   Labo de cassage de mots de passe (pédagogique, 100 % local).
   Le mot de passe testé ne quitte jamais la page : aucune requête réseau.
   Étapes : 1) liste des mots de passe courants, 2) dictionnaire + règles
   de transformation, 3) force brute dans un budget limité.
   ========================================================= */
{
const {$, esc, head, svgi, store} = CY;
const L = () => CY.LANG;
const nf = n => Math.round(n).toLocaleString(L() === 'en' ? 'en-GB' : 'fr-FR');
/* Same version as this script (?v=… in index.html), so a new lab.js never runs with an old worker from the cache. */
const VER = (() => { try { return new URL(document.currentScript.src).search; } catch(e){ return ''; } })();

/* Mots de passe parmi les plus courants (listes publiques de fuites, top connu) */
const TOP = ('123456 123456789 12345678 password motdepasse azerty azertyuiop qwerty qwertyuiop 111111 000000 123123 1234567 1234567890 12345 1234 abc123 admin administrateur ' +
 'password1 password123 iloveyou jetaime bonjour soleil marseille loulou doudou chouchou nicolas camille football foot 654321 666666 777777 121212 112233 123321 ' +
 '159753 147258369 987654321 qwerty123 1q2w3e4r 1q2w3e azerty123 aaaaaa sunshine princess welcome letmein monkey dragon master shadow superman batman michael ' +
 'login passw0rd starwars hello hello123 freedom whatever trustno1 baseball charlie donald qazwsx zaq12wsx ashley bailey 123qwe 1qaz2wsx test test123 ' +
 'maroc morocco casablanca marrakech rabat agadir tanger fes raja wydad atlas allah bismillah mohamed mohammed ahmed youssef fatima amine salma 2024 2025 2026 ' +
 'changeme secret secret123 root toor user guest default motdepasse1 azerty1 soleil123 bonjour123 loveyou chocolat pokemon naruto minecraft').split(' ');
window.LAB_LIST = TOP;
/* Dictionnaire de base : mots courants FR/EN, prénoms, villes, mois, sport, clavier */
/* lot 0 : les mots de TOP sont bien ajoutés (avant, new Set ne lisait que son premier argument : « sunshine » manquait au dictionnaire) */
const DICT = [...new Set([...(
 'amour bonheur chocolat cheval chien chat lapin tigre lion soleil lune etoile ciel mer plage ete hiver printemps automne maison voiture moto ' +
 'paris lyon marseille lille nice nantes toulouse bordeaux casablanca marrakech rabat fes tanger agadir meknes oujda tetouan maroc france espagne london ' +
 'janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre lundi mardi mercredi jeudi vendredi samedi dimanche ' +
 'january february march april may june july august september october november december monday friday summer winter ' +
 'love lovely angel baby honey sugar happy smile dream music guitar piano rock metal party money gold silver diamond star moon sun sky ocean ' +
 'football soccer basket tennis rugby barca madrid real raja wydad juventus milan chelsea arsenal liverpool messi ronaldo zidane neymar mbappe ' +
 'mohamed ahmed youssef amine omar ali hassan karim mehdi said rachid hamza ayoub anas ilyas adam yassine fatima khadija salma sara sarah imane ' +
 'nadia leila yasmine meryem aya hiba nour lina ines jean pierre marie sophie julie thomas nicolas julien camille lucas emma louis hugo lea ' +
 'michael jessica jennifer daniel david robert james john ashley charlie thomas jordan hunter ranger killer master dragon shadow monkey tiger ' +
 'admin root user guest login welcome hello secret pass password motdepasse azerty qwerty clavier ordinateur internet google facebook instagram ' +
 'iloveyou jetaime bisous coeur ange princesse prince roi reine famille maman papa bebe enfant ecole travail bureau projet ' +
 'cyber hacker security securite reseau wifi linux windows apple samsung iphone android pokemon naruto goku minecraft fortnite zelda mario').split(' '), ...TOP.filter(w => /^[a-z]+$/.test(w))])];
const LEET = {a:'@', e:'3', i:'1', o:'0', s:'$', t:'7'};
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
const leet = w => w.replace(/[aeiost]/g, c => LEET[c]);
const YEAR = new Date().getFullYear();
const q = x => CY.LANG === 'en' ? `“${x}”` : `« ${x} »`;

const S = {
 fr: {
  K:'Boîte à outils', T:'Labo de cassage de mots de passe', Lead:'Voyez, pas à pas, comment un attaquant devine un mot de passe volé : d’abord les plus courants, puis un dictionnaire avec des règles de transformation, enfin la force brute. Tout se passe dans votre navigateur, rien n’est envoyé.',
  warn:'Par précaution, testez un mot de passe qui ressemble au vôtre plutôt que le vrai. Ce labo ne vise aucun site ni aucun compte : il ne fait que comparer des essais à ce que vous tapez.',
  label:'Mot de passe à tester', show:'Afficher', run:'Lancer l’attaque', stop:'Arrêter',
  stages:[['Liste des mots de passe courants','Les attaquants commencent toujours par les mots de passe les plus répandus dans les fuites publiques.'],
          ['Dictionnaire + règles','Des mots courants (prénoms, villes, clubs, mois…) transformés : majuscule, chiffres en fin, année, « leet speak » (a → @, e → 3…), point d’exclamation.'],
          ['Force brute (budget limité)','Toutes les combinaisons possibles, des plus courtes aux plus longues. Ici, la démonstration s’arrête à 100 millions d’essais.']],
  wait:'en attente', running:'en cours…', found:'trouvé', notFound:'pas trouvé', skipped:'non lancé', tries:'essais',
  resFound:(st, rule, n, s) => `Trouvé à l’étape « ${st} »${rule ? `, avec la règle : ${rule}` : ''}, après ${n} essais en ${s} dans votre navigateur.`,
  resSafe:n => `Pas trouvé après ${n} essais. Bon signe : ce mot de passe ne figure dans aucune des listes et règles testées, et il dépasse le budget de force brute de la démonstration.`,
  speed:'Vitesse de votre navigateur', perSec:'essais par seconde',
  estT:'Et avec du vrai matériel ?', estL:'Ordres de grandeur pour un attaquant équipé d’une carte graphique haut de gamme récente, selon la façon dont le site stocke les mots de passe. Plus l’algorithme est lent, mieux vous êtes protégé.',
  estCols:['Stockage du mot de passe','Vitesse approximative','Temps pour le trouver'],
  estNote:g => `Calcul fait pour ${g} essais nécessaires (${'{basis}'}). Chiffres arrondis, à prendre comme des ordres de grandeur.`,
  basisFound:'le nombre d’essais réellement utilisés ci-dessus', basisEnt:'la moitié de toutes les combinaisons possibles pour sa longueur et ses types de caractères : hypothèse de force brute pure, sans dictionnaire, donc un maximum ; l’outil Mot de passe, qui tient compte des motifs repérés, peut donner bien moins',
  estWait:'Lancez l’attaque : ce tableau calculera le temps à partir du nombre d’essais réellement nécessaires. Compter d’avance toutes les combinaisons possibles (force brute pure) donnerait un temps trompeur pour un mot courant suivi d’une année, qu’un dictionnaire trouve en quelques milliers d’essais.',
  hashT:'Ce qu’un site stocke', hashL:'Un site sérieux ne garde pas votre mot de passe, mais son empreinte, calculée par une fonction à sens unique. Voici l’empreinte SHA-256 de ce que vous avez tapé :',
  hashNote:'Sans « sel » (une valeur aléatoire propre à chaque compte), deux personnes ayant le même mot de passe ont la même empreinte, et les attaquants utilisent des tables précalculées. D’où les algorithmes lents et salés : bcrypt, scrypt ou Argon2.',
  lessons:'À retenir', lessonsL:['Un mot connu + des chiffres + « ! » tombe en quelques secondes, même avec une majuscule.','Chaque caractère ajouté multiplie le travail de force brute.','Quatre ou cinq mots tirés au hasard battent un mot « compliqué » de 8 caractères.','La double authentification rend un mot de passe volé beaucoup moins utile.'],
  rule:{plain:'mot tel quel', cap:'majuscule au début', up:'tout en majuscules', leet:'leet speak', capleet:'majuscule + leet speak', rev:'mot à l’envers', combo:'deux mots collés'},
  suf:'suffixe', empty:'Tapez un mot de passe pour lancer le test.', back:'← Tous les outils', std:'Voir ce que disent les normes',
  pTries:'Essais', pTime:'Temps écoulé', pStrat:'Stratégie en cours', stopped:'arrêté',
  resStop:(n, t) => `Attaque arrêtée après ${n} essais en ${t}. Le mot de passe n’avait pas été trouvé jusque-là.`,
  slowT:'Hachage rapide ou lent : mesurez-le ici', slowL:'Votre navigateur sait calculer une empreinte rapide (SHA-256) et une empreinte volontairement lente (PBKDF2, 600 000 itérations, le réglage recommandé par l’OWASP). Le test utilise un texte d’exemple et un sel tiré au hasard, pas votre mot de passe, et ne garde rien. Il prend environ une seconde.',
  slowRun:'Mesurer dans mon navigateur', slowBusy:'Mesure en cours…', slowNo:'Votre navigateur ne propose pas le module de calcul cryptographique nécessaire (Web Crypto) : la mesure n’est pas possible ici.', slowErr:'La mesure a échoué. Réessayez.',
  slowCols:['Empreinte','Dans votre navigateur','Avec une carte graphique haut de gamme'],
  slowFast:'SHA-256 (rapide, un seul calcul)', slowSlow:n => `PBKDF2-HMAC-SHA256, ${n} itérations (lent, salé)`,
  slowPer:(t, r) => `${t} par essai, soit environ ${r} essais par seconde`,
  slowGpu:r => `environ ${r} essais par seconde`,
  slowRatio:x => `Ici, l’empreinte lente coûte environ ${x} fois plus cher que la rapide. Pour vous, à la connexion, c’est une fraction de seconde ; pour un attaquant qui essaie des milliards de mots de passe, c’est la différence entre quelques minutes et des années.`,
  slowPw:(a, b) => `Pour le mot de passe testé plus haut : environ ${a} avec SHA-256, ${b} avec PBKDF2 à 600 000 itérations.`,
  slowNote:'Chiffres de la carte graphique : SHA-256 mesuré sur une RTX 4090 (forum hashcat, décembre 2022) ; PBKDF2 estimé à partir de cette mesure (chaque itération coûte deux calculs SHA-256), ce n’est pas une mesure. La mesure dans votre navigateur compte aussi le coût de chaque appel : elle sous-estime l’écart réel. bcrypt, scrypt et Argon2id ne sont pas disponibles dans Web Crypto ; Argon2id (19 Mio, 2 itérations) est le premier choix de l’OWASP, PBKDF2 le choix quand une conformité FIPS 140 est exigée.'
 },
 en: {
  K:'Toolbox', T:'Password cracking lab', Lead:'See, step by step, how an attacker guesses a stolen password: first the most common ones, then a dictionary with transformation rules, and finally brute force. Everything runs in your browser; nothing is sent.',
  warn:'To be safe, test a password that looks like yours rather than the real one. This lab targets no site or account: it only compares guesses with what you type.',
  label:'Password to test', show:'Show', run:'Start the attack', stop:'Stop',
  stages:[['Common password list','Attackers always start with the passwords that appear most often in public leaks.'],
          ['Dictionary + rules','Common words (first names, cities, clubs, months…) transformed: capital letter, digits at the end, a year, “leet speak” (a → @, e → 3…), an exclamation mark.'],
          ['Brute force (limited budget)','Every possible combination, from the shortest to the longest. Here the demo stops at 100 million guesses.']],
  wait:'waiting', running:'running…', found:'found', notFound:'not found', skipped:'not run', tries:'guesses',
  resFound:(st, rule, n, s) => `Found at the “${st}” step${rule ? `, with the rule: ${rule}` : ''}, after ${n} guesses in ${s} in your browser.`,
  resSafe:n => `Not found after ${n} guesses. Good sign: this password is not in any of the lists and rules tested, and it goes beyond the demo’s brute-force budget.`,
  speed:'Your browser’s speed', perSec:'guesses per second',
  estT:'And with real hardware?', estL:'Orders of magnitude for an attacker with a recent high-end graphics card, depending on how the site stores passwords. The slower the algorithm, the better you are protected.',
  estCols:['How the password is stored','Approximate speed','Time to find it'],
  estNote:g => `Calculated for ${g} guesses needed ({basis}). Rounded figures, to read as orders of magnitude.`,
  basisFound:'the number of guesses actually used above', basisEnt:'half of all possible combinations for its length and character types: a pure brute-force assumption, with no dictionary, so a maximum; the Password tool, which accounts for the patterns it finds, can give far less',
  estWait:'Start the attack: this table will then work out the time from the number of guesses actually needed. Counting every possible combination in advance (pure brute force) would give a misleading time for a common word followed by a year, which a dictionary finds in a few thousand guesses.',
  hashT:'What a site stores', hashL:'A serious site does not keep your password, only its fingerprint, computed by a one-way function. Here is the SHA-256 fingerprint of what you typed:',
  hashNote:'Without a “salt” (a random value unique to each account), two people with the same password get the same fingerprint, and attackers use precomputed tables. Hence slow, salted algorithms: bcrypt, scrypt or Argon2.',
  lessons:'Key points', lessonsL:['A known word + digits + “!” falls in seconds, even with a capital letter.','Every extra character multiplies the brute-force work.','Four or five randomly chosen words beat a “complicated” 8-character word.','Two-factor authentication makes a stolen password far less useful.'],
  rule:{plain:'word as is', cap:'capital first letter', up:'all capitals', leet:'leet speak', capleet:'capital + leet speak', rev:'word reversed', combo:'two words joined'},
  suf:'suffix', empty:'Type a password to start the test.', back:'← All tools', std:'See what the standards say',
  pTries:'Guesses', pTime:'Elapsed time', pStrat:'Current strategy', stopped:'stopped',
  resStop:(n, t) => `Attack stopped after ${n} guesses in ${t}. The password had not been found by then.`,
  slowT:'Fast or slow hashing: measure it here', slowL:'Your browser can compute a fast fingerprint (SHA-256) and a deliberately slow one (PBKDF2, 600,000 iterations, the setting recommended by OWASP). The test uses a sample text and a random salt, not your password, and keeps nothing. It takes about a second.',
  slowRun:'Measure in my browser', slowBusy:'Measuring…', slowNo:'Your browser does not offer the cryptography module needed (Web Crypto): the measurement is not possible here.', slowErr:'The measurement failed. Try again.',
  slowCols:['Fingerprint','In your browser','With a high-end graphics card'],
  slowFast:'SHA-256 (fast, a single computation)', slowSlow:n => `PBKDF2-HMAC-SHA256, ${n} iterations (slow, salted)`,
  slowPer:(t, r) => `${t} per guess, about ${r} guesses per second`,
  slowGpu:r => `about ${r} guesses per second`,
  slowRatio:x => `Here, the slow fingerprint costs about ${x} times more than the fast one. For you, at sign-in, it is a fraction of a second; for an attacker trying billions of passwords, it is the difference between minutes and years.`,
  slowPw:(a, b) => `For the password tested above: about ${a} with SHA-256, ${b} with PBKDF2 at 600,000 iterations.`,
  slowNote:'Graphics card figures: SHA-256 measured on an RTX 4090 (hashcat forum, December 2022); PBKDF2 estimated from that measurement (each iteration costs two SHA-256 computations), it is not a measurement. The in-browser measurement also counts the cost of each call, so it understates the real gap. bcrypt, scrypt and Argon2id are not available in Web Crypto; Argon2id (19 MiB, 2 iterations) is OWASP’s first choice, PBKDF2 the choice when FIPS 140 compliance is required.'
 }
};
const s = k => S[L()][k];

function secs(x){
  const w = CY.t('dur');
  if (x < 1) return w.lt1;
  if (x > 31557600 * 1.38e10) return w.univ;
  const u = [31557600e9, 31557600e6, 31557600, 86400, 3600, 60, 1];
  const k = u.findIndex(d => x >= d);
  return CY.fmt(Math.round(x / u[k] * 10) / 10) + ' ' + w.u[k];
}
const ms = x => x < 1000 ? nf(x) + ' ms' : CY.fmt(Math.round(x / 100) / 10) + ' s';

/* lot F6 : gabarit unique (v2/outil.js) : saisie, verdict (mot + icône) puis déroulé de l'attaque, explications ; calculs inchangés */
const F6 = {
 fr: {fW: 'Trouvé', nW: 'Pas trouvé', stW: 'Attaque arrêtée', runW: 'Attaque en cours…',
  todo: [['Choisissez une phrase de passe de 5 ou 6 mots tirés au hasard, ou laissez un gestionnaire créer le mot de passe.', '#fiche-mots-de-passe', 'Fiche mémo : mots de passe et gestionnaire'],
   ['Activez la double authentification : même un mot de passe deviné ne suffit plus.', '#fiche-double-authentification', 'Fiche mémo : double authentification'],
   ['Mesurez l’entropie et comparez aux recommandations publiées.', '#outil-mdp', 'Force d’un mot de passe']]},
 en: {fW: 'Found', nW: 'Not found', stW: 'Attack stopped', runW: 'Attack running…',
  todo: [['Choose a passphrase of 5 or 6 randomly picked words, or let a password manager create the password.', '#fiche-mots-de-passe', 'Cheat sheet: passwords and managers'],
   ['Turn on two-step verification: even a guessed password is no longer enough.', '#fiche-double-authentification', 'Cheat sheet: two-step verification'],
   ['Measure the entropy and compare with published recommendations.', '#outil-mdp', 'Password strength']]}
};
const f6 = k => F6[L() === 'en' ? 'en' : 'fr'][k];
function view(){
  return CY.tpage('outil-labo', s('T'), s('Lead'), [
  '',
  `<div class="panelbox"><label>${s('label')}<input id="lb-pw" type="password" autocomplete="off" spellcheck="false" value="${L() === 'en' ? 'sunshine2026!' : 'soleil2026!'}"></label>
   <label class="chk"><input type="checkbox" id="lb-show"> ${s('show')}</label>
   <div class="btns"><button type="button" class="glowb" id="lb-run" data-t6-main>${s('run')}</button><button type="button" class="alt" id="lb-stop" disabled>${s('stop')}</button></div>
   <p class="note">${s('warn')}</p></div>`,
  `<dl class="lab-prog" id="lb-prog"><div><dt>${s('pTries')}</dt><dd id="lb-pn">0</dd></div><div><dt>${s('pTime')}</dt><dd id="lb-pt">0 ms</dd></div><div><dt>${s('pStrat')}</dt><dd id="lb-ps">—</dd></div></dl>
   <div class="panelbox"><ol class="lab-steps" id="lb-steps">${s('stages').map(([n, d], i) => `<li data-i="${i}"><div class="ls-h"><b>0${i + 1} · ${n}</b><span class="pill c0" id="lb-st${i}">${s('wait')}</span></div><p>${d}</p><div class="ls-bar"><i id="lb-bar${i}"></i></div><span class="mono note" id="lb-n${i}">0 ${s('tries')}</span></li>`).join('')}</ol></div>`,
  `<div class="result lab-res" id="lb-res"><p>${s('empty')}</p></div>`,
  `<h3>${s('estT')}</h3><p>${s('estL')}</p><div id="lb-est"></div>
  <h3 id="lb-slow-h">${s('slowT')}</h3><p>${s('slowL')}</p>
  <div class="btns"><button type="button" class="alt" id="lb-slow">${s('slowRun')}</button></div>
  <div id="lb-slow-out" aria-live="polite"></div>
  <h3>${s('hashT')}</h3><p>${s('hashL')}</p><pre class="hash mono" id="lb-hash">…</pre><p class="note">${s('hashNote')}</p>
  <div class="box"><span class="kicker">${s('lessons')}</span><ul>${s('lessonsL').map(x => `<li>${x}</li>`).join('')}</ul></div>`], {todo: f6('todo')});
}

/* ---------- candidate generators (each yields [candidate, ruleLabel]) ---------- */
function* genList(){ for (const w of TOP) yield [w, '']; }
function suffixes(){
  const out = ['', '!', '1', '12', '123', '1234', '12345', '?', '.', '@', '*', '01', '007', '!!', '123!'];
  for (let y = 1950; y <= YEAR + 5; y++){ out.push(String(y)); out.push(y + '!'); out.push(String(y).slice(2)); }
  for (let n = 0; n <= 99; n++){ out.push(String(n)); out.push(String(n).padStart(2, '0')); out.push(n + '!'); }
  return [...new Set(out)];
}
const forms = (w, R) => { const f = [[w, R.plain], [cap(w), R.cap], [w.toUpperCase(), R.up], [leet(w), R.leet], [cap(leet(w)), R.capleet], [[...w].reverse().join(''), R.rev]]; const seen = new Set(); return f.filter(([x]) => !seen.has(x) && seen.add(x)); };
function combos(R){ const top = DICT.slice(0, 60), out = []; for (const a of top) for (const b of top) if (a !== b) out.push([a + b, R.combo], [cap(a) + cap(b), R.combo + ' + ' + R.cap]); return out; }
const CSUF = ['', '1', '123', '!'];
const dictLabel = (r, x) => x ? `${r} + ${s('suf')} ${q(x)}` : r;
const comboLabel = (r, y) => y ? `${r} + ${s('suf')} ${y}` : r;
function* genDict(){
  const SUF = suffixes(), R = s('rule');
  for (const w of DICT) for (const [b, r] of forms(w, R)) for (const x of SUF) yield [b + x, dictLabel(r, x)];
  for (const [x, r] of combos(R)) for (const y of CSUF) yield [x + y, comboLabel(r, y)];
}
const SETS = [['0123456789', 'd'], ['abcdefghijklmnopqrstuvwxyz', 'l'], ['abcdefghijklmnopqrstuvwxyz0123456789', 'ld'],
  ['abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 'uld'], [Array.from({length: 94}, (_, i) => String.fromCharCode(33 + i)).join(''), 'all']];
const BUDGET = 1e8;
const bruteLabel = m => `${m.n} × [${{d: '0-9', l: 'a-z', ld: 'a-z 0-9', uld: 'a-z A-Z 0-9', all: '94'}[m.id]}]`;
function masks(){
  const m = [];
  SETS.forEach(([cs, id]) => { for (let n = 1; n <= 10; n++){ const size = Math.pow(cs.length, n); if (size <= BUDGET * 2) m.push({cs, n, size, id}); } });
  return m.sort((a, b) => a.size - b.size);
}

let RUN = null;
function start(){
  const pw = $('#lb-pw').value;
  if (!pw){ $('#lb-res').innerHTML = `<p>${s('empty')}</p>`; CY.tstate('vide'); return; }
  stopRun(false);
  const R = RUN = {pw, stop: false, total: 0, shown: 0, t0: performance.now(), stage: 0, found: null, box: $('#lb-steps')};
  [0, 1, 2].forEach(i => { $('#lb-st' + i).textContent = s('wait'); $('#lb-st' + i).className = 'pill c0'; $('#lb-bar' + i).style.width = '0'; $('#lb-n' + i).textContent = '0 ' + s('tries'); });
  $('#lb-run').disabled = true; $('#lb-stop').disabled = false;
  $('#lb-res').innerHTML = `<p>${s('running')}</p>`; CY.tverdict('vide', f6('runW'), '');
  hash(pw);
  /* a main-thread ticker: it keeps counting while the work runs elsewhere, so the page stays visibly alive */
  R.timer = setInterval(() => prog(R), 100); prog(R);
  if (!runWorker(R)) runLocal(R);
}
/* fallback when Web Workers are unavailable: the original main-thread code, in small slices */
function runLocal(R){ runGen(R, 0, genList(), TOP.length, () => runGen(R, 1, genDict(), estDict(), () => runBrute(R))); }
function prog(R){
  if (!document.body.contains(R.box)) return;
  $('#lb-pn').textContent = nf(R.shown); $('#lb-pt').textContent = ms(performance.now() - R.t0); $('#lb-ps').textContent = s('stages')[R.stage][0];
}
/* Heavy work in lab-worker.js (same-origin file, allowed by the CSP). The candidates are prepared here, in the same
   order as the generators above, so the worker finds the same password after the same number of guesses. */
function runWorker(R){
  if (typeof Worker !== 'function') return false;
  let w; try { w = new Worker('lab-worker.js' + VER); } catch(e){ return false; }
  const Rl = s('rule'), bases = DICT.flatMap(x => forms(x, Rl)), co = combos(Rl), suf = suffixes(), M = masks();
  const size = [TOP.length, bases.length * suf.length + co.length * CSUF.length, BUDGET];
  R.worker = w;
  w.onmessage = e => {
    const m = e.data; if (RUN !== R) return;
    R.heard = true; R.stage = m.stage; R.shown = m.total;
    if (m.t === 'p'){
      if (R.marked !== m.stage){ R.marked = m.stage; mark(m.stage, 'c2', s('running')); }
      $('#lb-n' + m.stage).textContent = nf(m.n) + ' ' + s('tries'); $('#lb-bar' + m.stage).style.width = Math.min(99, m.n / size[m.stage] * 100) + '%';
    } else if (m.t === 's') finishStage(R, m.stage, m.n, false);
    else if (m.t === 'd'){
      R.total = m.total; finishStage(R, m.stage, m.n, !!m.hit);
      const h = m.hit;
      if (!h) return done(R, -1);
      done(R, m.stage, h.k === 'l' ? '' : h.k === 'd' ? dictLabel(bases[h.b][1], suf[h.x]) : h.k === 'c' ? comboLabel(co[h.c][1], CSUF[h.y]) : bruteLabel(M[h.m]));
    }
  };
  w.onerror = e => {
    if (e.preventDefault) e.preventDefault();
    w.terminate(); R.worker = null;
    if (RUN === R){ R.total = 0; R.shown = 0; runLocal(R); }
  };
  w.postMessage({pw: R.pw, top: TOP, bases: bases.map(b => b[0]), suf, combos: co.map(c => c[0]), csuf: CSUF, masks: M.map(x => ({cs: x.cs, n: x.n})), budget: BUDGET});
  return true;
}
/* Stop: terminate the worker (or end the main-thread slices) and say where the attack stood. */
function stopRun(ui){
  const R = RUN; if (!R) return;
  R.stop = true; RUN = null; clearInterval(R.timer);
  if (R.worker){ R.worker.terminate(); R.worker = null; }
  if (!ui || !document.body.contains(R.box)) return;
  prog(R); mark(R.stage, 'c0', s('stopped'));
  $('#lb-run').disabled = false; $('#lb-stop').disabled = true; $('#lb-run').focus();
  $('#lb-res').innerHTML = `<p>${s('resStop')(nf(R.shown), ms(performance.now() - R.t0))}</p>`; CY.tverdict('info', f6('stW'), s('resStop')(nf(R.shown), ms(performance.now() - R.t0)));
}
function estDict(){ return DICT.length * 6 * suffixes().length * 0.85 + 60 * 59 * 8; }
function mark(i, cls, txt){ const p = $('#lb-st' + i); if (p){ p.className = 'pill ' + cls; p.textContent = txt; } }
function runGen(R, i, it, approx, next){
  let n = 0; mark(i, 'c2', s('running')); R.stage = i;
  const step = () => {
    if (R.stop || !document.body.contains($('#lb-steps'))) return;
    const end = performance.now() + 30;
    while (performance.now() < end){
      for (let k = 0; k < 2000; k++){
        const r = it.next(); if (r.done){ finishStage(R, i, n, false); return next(); }
        n++; R.total++;
        if (r.value[0] === R.pw){ finishStage(R, i, n, true); return done(R, i, r.value[1]); }
      }
    }
    $('#lb-n' + i).textContent = nf(n) + ' ' + s('tries'); $('#lb-bar' + i).style.width = Math.min(99, n / approx * 100) + '%'; R.shown = R.total;
    setTimeout(step, 0);
  };
  step();
}
function finishStage(R, i, n, ok){ $('#lb-n' + i).textContent = nf(n) + ' ' + s('tries'); $('#lb-bar' + i).style.width = '100%'; mark(i, ok ? 'c4' : 'c1', ok ? s('found') : s('notFound')); }
function runBrute(R){
  const M = masks(), i = 2; let mi = 0, n = 0, idx = null, cur = null;
  mark(i, 'c2', s('running')); R.stage = i;
  const target = R.pw;
  const step = () => {
    if (R.stop || !document.body.contains($('#lb-steps'))) return;
    const end = performance.now() + 40;
    while (performance.now() < end){
      if (!cur){
        if (mi >= M.length || n >= BUDGET){ finishStage(R, i, n, false); return done(R, -1); }
        cur = M[mi++]; idx = new Array(cur.n - 1).fill(0);
      }
      const cs = cur.cs, L1 = cs.length;
      for (let rep = 0; rep < 200; rep++){
        let prefix = ''; for (let k = 0; k < idx.length; k++) prefix += cs[idx[k]];
        for (let c = 0; c < L1; c++){ n++; if (prefix + cs[c] === target){ R.total += n; finishStage(R, i, n, true); return done(R, i, bruteLabel(cur)); } }
        let k = idx.length - 1; while (k >= 0 && ++idx[k] === L1){ idx[k] = 0; k--; }
        if (k < 0){ cur = null; break; }
        if (n >= BUDGET) break;
      }
      if (n >= BUDGET){ finishStage(R, i, n, false); R.total += n; return done(R, -1); }
    }
    $('#lb-n' + i).textContent = nf(n) + ' ' + s('tries'); $('#lb-bar' + i).style.width = Math.min(99, n / BUDGET * 100) + '%'; R.shown = R.total + n;
    setTimeout(step, 0);
  };
  step();
}
function entropyGuesses(pw){
  let pool = 0; if (/[a-z]/.test(pw)) pool += 26; if (/[A-Z]/.test(pw)) pool += 26; if (/[0-9]/.test(pw)) pool += 10; if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  return Math.pow(pool || 1, [...pw].length) / 2;
}
function done(R, i, rule){
  RUN = null; $('#lb-run').disabled = false; $('#lb-stop').disabled = true;
  if (R.timer){ clearInterval(R.timer); R.shown = R.total; prog(R); }
  if (R.worker){ R.worker.terminate(); R.worker = null; }
  const el = performance.now() - R.t0, sp = R.total / Math.max(el / 1000, 0.001);
  for (let k = i + 1; k < 3 && i >= 0; k++) mark(k, 'c0', s('skipped'));
  const found = i >= 0;
  $('#lb-res').innerHTML = `<span class="pill ${found ? 'c4' : 'c1'}" style="font-size:16px;padding:6px 14px">${found ? s('found') : s('notFound')}</span><p style="margin:0;flex:1;min-width:240px">${found ? s('resFound')(s('stages')[i][0], rule, nf(R.total), ms(el)) : s('resSafe')(nf(R.total))}</p>${R.total > 20000 && el > 50 ? `<div><div class="big">${nf(sp)}</div><div class="note">${s('perSec')}</div></div>` : ''}`;
  /* lot 0 : avant toute attaque (i = -2), pas de temps calculé sur toutes les combinaisons : il contredirait l’outil Mot de passe */
  if (i !== -2) CY.tverdict(found ? 'bad' : 'ok', found ? f6('fW') : f6('nW'), found ? s('resFound')(s('stages')[i][0], rule, nf(R.total), ms(el)) : s('resSafe')(nf(R.total)));
  if (i === -2){ lastG = 0; $('#lb-est').innerHTML = `<p class="note">${s('estWait')}</p>`; return; }
  const G = found ? R.total : entropyGuesses(R.pw);
  lastG = G;
  const cols = s('estCols');
  $('#lb-est').innerHTML = `<table class="stack"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${CY.t('crack').map(([k, n, lbl]) => { const v = CY.CRACK[k], x = G / v; return `<tr><td>${n}</td><td class="mono">${lbl}</td><td><span class="pill ${x < 3600 ? 'c4' : x < 31557600 ? 'c3' : x < 31557600e3 ? 'c2' : 'c1'}">${secs(x)}</span></td></tr>`; }).join('')}</tbody></table><p class="note">${CY.t('crackSrc')}</p><p class="note">${s('estNote')(G > 1e15 ? '≈ 10^' + Math.round(Math.log10(G)) : nf(G)).replace('{basis}', found ? s('basisFound') : s('basisEnt'))}</p>`;
}
/* ---------- mesure en direct : empreinte rapide (SHA-256) contre empreinte lente (PBKDF2), Web Crypto natif ---------- */
let lastG = 0, slowBusy = false;
const dur = x => x < 1 ? CY.fmt(Math.round(x * 1000 * 10) / 10) + ' µs' : x < 1000 ? CY.fmt(Math.round(x * 10) / 10) + ' ms' : CY.fmt(Math.round(x / 100) / 10) + ' s';
async function measureSlow(iter){
  const sub = window.crypto && crypto.subtle;
  if (!sub || !window.TextEncoder || !crypto.getRandomValues) return null;
  const data = new TextEncoder().encode('exemple-de-mot-de-passe');
  /* rapide : autant de SHA-256 que possible en 150 ms (au plus 20 000) */
  let n = 0; const t0 = performance.now();
  while (n < 20000 && performance.now() - t0 < 150){ await sub.digest('SHA-256', data); n++; }
  const fast = (performance.now() - t0) / n;
  /* lent : une dérivation PBKDF2-HMAC-SHA256, sel aléatoire de 16 octets ; on garde le meilleur de deux essais */
  const key = await sub.importKey('raw', data, 'PBKDF2', false, ['deriveBits']);
  let slow = Infinity;
  for (let k = 0; k < 2; k++){
    const salt = crypto.getRandomValues(new Uint8Array(16)), t1 = performance.now();
    await sub.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter}, key, 256);
    slow = Math.min(slow, performance.now() - t1);
  }
  return {fast, slow};
}
function runSlow(){
  const out = $('#lb-slow-out'), b = $('#lb-slow'); if (!out || slowBusy) return;
  const iter = CY.CRACK.pbkdf2Iter || 600000;
  slowBusy = true; b.disabled = true; b.textContent = s('slowBusy'); out.innerHTML = '';
  const end = () => { slowBusy = false; if (document.body.contains(b)){ b.disabled = false; b.textContent = s('slowRun'); } };
  measureSlow(iter).then(m => {
    end(); if (!document.body.contains(out)) return;
    if (!m){ out.innerHTML = `<p class="note">${s('slowNo')}</p>`; return; }
    const C = CY.CRACK, cols = s('slowCols'), G = lastG;
    const rows = [[s('slowFast'), m.fast, C.sha256], [s('slowSlow')(nf(iter)), m.slow, C.pbkdf2]];
    out.innerHTML = `<table class="stack"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(([n, ms1, gpu]) => `<tr><td>${n}</td><td>${s('slowPer')(dur(ms1), nf(1000 / ms1))}</td><td>${s('slowGpu')(nf(gpu))}</td></tr>`).join('')}</tbody></table>
    <p>${s('slowRatio')(nf(m.slow / m.fast))}</p>${G ? `<p>${s('slowPw')(secs(G / C.sha256), secs(G / C.pbkdf2))}</p>` : ''}<p class="note">${s('slowNote')}</p>`;
  }, () => { end(); if (document.body.contains(out)) out.innerHTML = `<p class="note">${s('slowErr')}</p>`; });
}
function hash(pw){
  const el = $('#lb-hash'); if (!el) return;
  if (!(window.crypto && crypto.subtle && window.TextEncoder)){ el.textContent = '—'; return; }
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw)).then(b => { if (document.body.contains(el)) el.textContent = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }).catch(() => { el.textContent = '—'; });
}
function init(){
  $('#lb-run').addEventListener('click', start);
  $('#lb-slow').addEventListener('click', runSlow);
  stopRun(false);
  $('#lb-stop').addEventListener('click', () => { if (RUN) stopRun(true); else { $('#lb-run').disabled = false; $('#lb-stop').disabled = true; } });
  $('#lb-show').addEventListener('change', e => { $('#lb-pw').type = e.target.checked ? 'text' : 'password'; });
  $('#lb-pw').addEventListener('keydown', e => { if (e.key === 'Enter') start(); });
  hash($('#lb-pw').value);
  done({total: 0, t0: performance.now(), pw: $('#lb-pw').value}, -2);
  $('#lb-res').innerHTML = `<p>${s('empty')}</p>`;
}
CY.route('outil-labo', view, init);
CY.hooks.push(h => { if (RUN && (h !== 'outil-labo' || !document.body.contains(RUN.box))) stopRun(false); });
}
