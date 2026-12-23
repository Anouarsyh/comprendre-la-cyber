/* Outil Mot de passe (#outil-mdp), sorti d'app.js au lot R8 tel quel, sur le gabarit commun (outil.js). */
(() => {
if (!window.CY) return;
/* textes de l'outil (lot R8 : déplacés tels quels d'ui-text.js et d'app.js, chargés avec l'outil seulement) */
Object.assign(CY.UI.fr, {
  labLink:'Tester la résistance de ce mot de passe au labo',
  pCmp:'Comparaison',
  pCommon:'Ce mot de passe figure parmi les plus courants : il serait deviné immédiatement.',
  pHyp:'Hypothèse : la base du site a été volée et l’attaquant teste les combinaisons hors ligne avec une seule carte graphique haut de gamme (mêmes vitesses que le labo, mesures publiques hashcat de décembre 2022). Le temps dépend surtout de la façon dont le site stocke les mots de passe. C’est un temps moyen (la moitié des combinaisons) et la formule suppose un tirage au hasard : un mot de passe inventé par un humain est souvent bien plus faible. L’estimation retire donc ce que valent les motifs repérés (mot courant, année…), comme un attaquant avec un dictionnaire ; le labo montre ces étapes.',
  pInfo:(l,p)=>`${l} caractères, alphabet de ${p} symboles`,
  pLabel:'Mot de passe à tester',
  pPattern:'Mot suivi de chiffres et d’un symbole : un schéma très prévisible.',
  pReadMore:'Lire l’explication',
  pShow:'Afficher',
  pType:'Tapez un mot de passe.',
  pYou:'Votre mot de passe',
  pf:{
    commonSub:w => `C’est « ${w} », un mot de passe très courant, à peine déguisé par des substitutions : les outils de cassage testent ces variantes en premier.`,
    word:w => `Contient « ${w} », un mot très courant : les dictionnaires des attaquants l’essaient en premier.`,
    site:w => `Contient « ${w} », un mot lié à ce site ou à son sujet : c’est l’un des premiers essais d’un attaquant qui vise un site précis.`,
    leetWord:w => `« ${w} » ressemble à un mot ordinaire déguisé : les outils de cassage disposent de dictionnaires de centaines de milliers de mots et appliquent ces substitutions automatiquement.`,
    subs:l => `Substitutions courantes (${l}) : elles font partie des règles de base de tout outil de cassage et n’ajoutent presque rien.`,
    walk:w => `« ${w} » suit les touches du clavier (AZERTY ou QWERTY) : ces suites sont dans toutes les listes.`,
    repeat:w => `« ${w} » répète le même caractère ou le même bloc : c’est presque gratuit à deviner.`,
    seq:w => `« ${w} » est une suite (alphabet ou chiffres, à l’endroit ou à l’envers).`,
    year:w => `« ${w} » ressemble à une année (naissance, mariage, année en cours) : il n’y en a qu’une centaine à essayer.`,
    date:w => `« ${w} » ressemble à une date : quelques dizaines de milliers de possibilités, et souvent une date facile à trouver sur vous.`,
    digits:'Des lettres puis des chiffres à la fin : un schéma très prévisible.',
    phrase:n => `Structure de phrase de passe (${n} mots) : si les mots sont tirés au hasard, chacun ajoute environ 13 bits. L’estimation retient ce cas, plus prudent que le simple comptage des caractères.`
  },
  pfNone:'Aucun motif courant repéré. La liste intégrée reste courte : un vrai outil de cassage en compte des millions.',
  pfRaw:b => `sans les motifs : ${b} bits`,
  pfSev:{high:'Élevée', med:'Moyenne', low:'Faible', ok:'Bon point'},
  pfSevLbl:'Gravité',
  pfT:'Ce que l’analyse a repéré',
  pVd:'Verdict', pVdL:['Très faible','Faible','Moyen','Bon','Très bon'],
  pfTip:'Plutôt qu’un mot déguisé, choisissez une phrase de passe : 5 ou 6 mots tirés au hasard (avec des dés ou un gestionnaire de mots de passe), sans citation ni paroles de chanson, séparés par des espaces ou des tirets. Elle est longue, facile à retenir, et un gestionnaire peut s’occuper de tous les autres comptes.',
  refs:['8 caractères aléatoires','12 minuscules aléatoires','4 mots Diceware','6 mots Diceware','16 caractères aléatoires'],
  stdCols:['Référentiel','Exigence','Votre mot de passe'],
  stdKo:'non conforme',
  stdL:'Les exigences de longueur et de contenu viennent de référentiels publics. Voici où se situe le mot de passe saisi.',
  stdNotes:[
    '<strong>NIST SP 800-63B</strong> (États-Unis) : ne plus imposer de mélange de types de caractères, ne plus forcer un changement périodique sans raison, accepter au moins 64 caractères et vérifier chaque nouveau mot de passe contre une liste de mots de passe compromis.',
    '<strong>OWASP ASVS 5.0</strong> (mai 2025) : le standard de vérification des applications web, utilisé pour auditer un formulaire de connexion. Il reprend la logique du NIST : la longueur avant la complexité, aucune règle de composition imposée, au moins 64 caractères acceptés, pas de changement périodique forcé, et un contrôle contre les mots de passe divulgués.',
    '<strong>PCI DSS v4.0.1</strong> (révision limitée de juin 2024, qui remplace la v4.0 retirée fin 2024) : obligatoire pour qui traite des cartes bancaires. Quand le mot de passe est le seul facteur d’authentification, il faut le changer au moins tous les 90 jours, ou analyser en continu la sécurité du compte pour décider des accès (exigence 8.3.9).',
    '<strong>ISO/IEC 27002:2022</strong> (mesure 5.17) et <strong>ANSSI</strong> (France) : pas de longueur imposée dans la norme ISO, mais une politique de gestion des secrets ; l’ANSSI raisonne en entropie et recommande la double authentification.'
  ],
  stdOk:'conforme',
  stdRows:[
    ['NIST SP 800-63B (rév. 4)','Au moins 15 caractères si le mot de passe est le seul facteur','len15'],
    ['NIST SP 800-63B (rév. 4)','Au moins 8 caractères s’il est combiné à une double authentification','len8'],
    ['NIST SP 800-63B (rév. 4)','Absent des listes de mots de passe courants ou déjà divulgués','nolist'],
    ['OWASP ASVS 5.0.0 (V6.2.1, mai 2025)','Au moins 8 caractères (15 fortement recommandés)','len8'],
    ['PCI DSS v4.0.1 (exigence 8.3.6, juin 2024)','Au moins 12 caractères, avec des lettres et des chiffres','pci']
  ],
  stdT:'Ce que disent les normes'
});
Object.assign(CY.UI.en, {
  labLink:'Test this password in the cracking lab',
  pCmp:'Comparison',
  pCommon:'This password is among the most common: it would be guessed instantly.',
  pHyp:'Assumption: the site’s database was stolen and the attacker tests combinations offline with a single high-end graphics card (same speeds as the lab, public hashcat measurements from December 2022). The time depends mostly on how the site stores passwords. It is an average time (half of all combinations), and the formula assumes a random draw: a password invented by a human is often much weaker. So the estimate removes what the patterns found are worth (common word, year…), as an attacker with a dictionary would; the lab shows these steps.',
  pInfo:(l,p)=>`${l} characters, alphabet of ${p} symbols`,
  pLabel:'Password to test',
  pPattern:'A word followed by digits and a symbol: a very predictable pattern.',
  pReadMore:'Read the explanation',
  pShow:'Show',
  pType:'Type a password.',
  pYou:'Your password',
  pf:{
    commonSub:w => `This is “${w}”, a very common password, barely disguised by substitutions: cracking tools try these variants first.`,
    word:w => `Contains “${w}”, a very common word: attackers’ dictionaries try it first.`,
    site:w => `Contains “${w}”, a word linked to this site or its topic: one of the first guesses of an attacker targeting a specific site.`,
    leetWord:w => `“${w}” looks like an ordinary word in disguise: cracking tools have dictionaries of hundreds of thousands of words and apply these substitutions automatically.`,
    subs:l => `Common substitutions (${l}): they are among the basic rules of every cracking tool and add almost nothing.`,
    walk:w => `“${w}” follows the keys of the keyboard (AZERTY or QWERTY): such runs are on every list.`,
    repeat:w => `“${w}” repeats the same character or block: it is almost free to guess.`,
    seq:w => `“${w}” is a sequence (letters or digits, forwards or backwards).`,
    year:w => `“${w}” looks like a year (birth, wedding, current year): there are only about a hundred to try.`,
    date:w => `“${w}” looks like a date: a few tens of thousands of possibilities, and often a date that is easy to find about you.`,
    digits:'Letters then digits at the end: a very predictable pattern.',
    phrase:n => `Passphrase structure (${n} words): if the words are picked at random, each one adds about 13 bits. The estimate uses this case, which is more cautious than simply counting characters.`
  },
  pfNone:'No common pattern found. The built-in list is short: a real cracking tool has millions of entries.',
  pfRaw:b => `without patterns: ${b} bits`,
  pfSev:{high:'High', med:'Medium', low:'Low', ok:'Good sign'},
  pfSevLbl:'Severity',
  pfT:'What the analysis found',
  pVd:'Verdict', pVdL:['Very weak','Weak','Fair','Good','Very good'],
  pfTip:'Rather than a disguised word, choose a passphrase: 5 or 6 words picked at random (with dice or a password manager), no quotes or song lyrics, separated by spaces or hyphens. It is long and easy to remember, and a password manager can take care of all your other accounts.',
  refs:['8 random characters','12 random lowercase letters','4 Diceware words','6 Diceware words','16 random characters'],
  stdCols:['Framework','Requirement','Your password'],
  stdKo:'falls short',
  stdL:'Length and content requirements come from public frameworks. Here is where the password you typed stands.',
  stdNotes:[
    '<strong>NIST SP 800-63B</strong> (United States): stop imposing character-type mixes, stop forcing periodic changes without a reason, accept at least 64 characters and check every new password against a list of compromised passwords.',
    '<strong>OWASP ASVS 5.0</strong> (May 2025): the web application verification standard, used to audit a login form. It follows NIST’s logic: length before complexity, no composition rules, at least 64 characters accepted, no forced periodic change, and a check against leaked passwords.',
    '<strong>PCI DSS v4.0.1</strong> (limited revision of June 2024, replacing v4.0, retired at the end of 2024): mandatory for anyone handling payment cards. When the password is the only authentication factor, it must be changed at least every 90 days, or the account’s security posture must be analysed continuously to decide on access (requirement 8.3.9).',
    '<strong>ISO/IEC 27002:2022</strong> (control 5.17) and <strong>ANSSI</strong> (France): the ISO standard sets no length, but asks for a policy on managing secrets; ANSSI reasons in entropy and recommends two-factor authentication.'
  ],
  stdOk:'meets it',
  stdRows:[
    ['NIST SP 800-63B (rev. 4)','At least 15 characters when the password is the only factor','len15'],
    ['NIST SP 800-63B (rev. 4)','At least 8 characters when combined with two-factor authentication','len8'],
    ['NIST SP 800-63B (rev. 4)','Not on lists of common or already leaked passwords','nolist'],
    ['OWASP ASVS 5.0.0 (V6.2.1, May 2025)','At least 8 characters (15 strongly recommended)','len8'],
    ['PCI DSS v4.0.1 (requirement 8.3.6, June 2024)','At least 12 characters, with letters and digits','pci']
  ],
  stdT:'What the standards say'
});
const {$, esc, t, svgi, COMMON, CRACK, dur, pwFold} = CY;

const REFBITS = [8 * Math.log2(94), 12 * Math.log2(26), 4 * Math.log2(7776), 6 * Math.log2(7776), 16 * Math.log2(94)];
/* Local pattern detection: nothing leaves the page. Each match stands for the characters it covers at a much smaller
   guessing cost, in bits; the cheapest cover of the whole password gives the estimate (a simplified form of what
   serious estimators do). The built-in lists are deliberately short. */
const PW_WORDS = ('motdepasse azerty soleil bonjour password iloveyou admin welcome football jetaime chouchou doudou loulou amour coucou bisous ' +
 'chocolat princesse princess bienvenue nicolas camille marseille paris france maroc casablanca marrakech liverpool chelsea arsenal barcelona ' +
 'dragon monkey master shadow sunshine letmein superman batman starwars pokemon naruto minecraft freedom whatever hello secret summer winter ' +
 'love angel baby flower cheval chien lapin tigre maison famille bonheur liberte sophie thomas michael jordan hunter charlie internet ' +
 'ordinateur utilisateur user root guest login test changeme default').split(' ');
const PW_SUB = {'@':'a', '4':'a', '0':'o', '1':'il', '3':'e', '5':'s', '$':'s', '7':'t'};
const PW_KEYS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'azertyuiop', 'qsdfghjklm', 'wxcvbn', '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p', '1aqw2zsx3edc4rfv5tgb6yhn7uj8ik9ol0pm'];
const PW_YEAR = /^(19[4-9]\d|20[0-3]\d)$/;
function pwAnalyse(v){
  const ch = [...v].slice(0, 128), n = ch.length, lc = ch.map(c => pwFold(c)[0]), low = lc.join('');
  let pool = 0;
  if (/[a-z]/.test(v)) pool += 26;
  if (/[A-Z]/.test(v)) pool += 26;
  if (/[0-9]/.test(v)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(v)) pool += 33;
  const cb = pool ? Math.log2(pool) : 0, raw = [...v].length * cb;
  const lists = [...COMMON, ...(window.LAB_LIST || []), ...PW_WORDS];
  const common = new Set(lists), words = [...new Set(lists.filter(w => /^[a-z]{4,}$/.test(w)))], wb = Math.log2(words.length);
  const site = [...new Set(['cyber', 'securite', 'security', 'hacker', 'hacking', ...[SITE.nomSite, SITE.nomSite_en].join(' ').split(/\s+/).map(w => pwFold(w).replace(/[^a-z]/g, '')).filter(w => w.length >= 4)])];
  const M = [], up = k => ch[k] !== ch[k].toLowerCase();
  const add = (i, j, cost, kind, w, sev, subs) => M.push({i, j, cost, kind, w, sev, subs: subs || []});
  const caps = (i, j) => { let u = 0; for (let k = i; k < j; k++) if (up(k)) u++; return !u ? 0 : u === j - i || (u === 1 && up(i)) ? 1 : u; };
  /* a word, letter by letter, allowing the usual substitutions; returns the substitutions used, or null */
  const at = (w, i) => { if (i + w.length > n) return null; const subs = []; for (let k = 0; k < w.length; k++){ const c = lc[i + k]; if (c === w[k]) continue; if (PW_SUB[c] && PW_SUB[c].includes(w[k])) subs.push(ch[i + k] + '→' + w[k]); else return null; } return subs; };
  const cls = c => /[0-9]/.test(c) ? 1 : /[a-z]/.test(c) ? 2 : 0;
  for (let i = 0; i < n; i++){
    for (const w of words){ const sb = at(w, i); if (sb) add(i, i + w.length, wb + sb.length + caps(i, i + w.length), 'word', w, 'high', sb); }
    for (const w of site){ const sb = at(w, i); if (sb) add(i, i + w.length, 3 + sb.length + caps(i, i + w.length), 'site', w, 'high', sb); }
    for (let j = i + 4; j <= n; j++){ const x = low.slice(i, j); if (/[a-z]/.test(x) && PW_KEYS.some(r => r.includes(x) || [...r].reverse().join('').includes(x))) add(i, j, 5 + (j - i - 4) / 2, 'walk', ch.slice(i, j).join(''), 'high'); }
    let j = i + 1; while (j < n && lc[j] === lc[i]) j++;
    if (j - i >= 3) add(i, j, cb + Math.log2(j - i), 'repeat', ch.slice(i, j).join(''), 'med');
    for (let b = 2; b <= 8 && i + 2 * b <= n; b++){ const blk = low.slice(i, i + b); let k = 1; while (low.slice(i + k * b, i + (k + 1) * b) === blk) k++; if (k >= 2 && !/^(.)\1+$/.test(blk)) add(i, i + k * b, b * cb + Math.log2(k) + 1, 'repeat', ch.slice(i, i + k * b).join(''), 'med'); }
    if (i + 2 < n && cls(lc[i]) && cls(lc[i]) === cls(lc[i + 1])){
      const d = lc[i + 1].charCodeAt(0) - lc[i].charCodeAt(0);
      if (d === 1 || d === -1){ let e = i + 1; while (e + 1 < n && cls(lc[e + 1]) === cls(lc[i]) && lc[e + 1].charCodeAt(0) - lc[e].charCodeAt(0) === d) e++; if (e - i >= 2) add(i, e + 1, 4 + Math.log2(e - i + 1), 'seq', ch.slice(i, e + 1).join(''), 'med'); }
    }
    if (PW_YEAR.test(low.slice(i, i + 4))) add(i, i + 4, Math.log2(100), 'year', low.slice(i, i + 4), 'med');
  }
  /* dates: 12/05/1998, 12-05-98, 120598, 12051998, 19980512 */
  const okD = (d, m) => d >= 1 && d <= 31 && m >= 1 && m <= 12, okY = y => y.length === 2 || PW_YEAR.test(y);
  [[/(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4}|\d{2})(?!\d)/y, 0], [/(\d{2})(\d{2})(\d{4}|\d{2})/y, 0], [/(\d{4})(\d{2})(\d{2})/y, 1]].forEach(([re, ymd]) => {
    for (let i = 0; i < n; i++){
      re.lastIndex = i; const m = re.exec(low); if (!m) continue;
      const [a, b, c] = [m[1], m[2], m[3]];
      if (ymd ? okY(a) && (okD(+c, +b) || okD(+b, +c)) : okY(c) && (okD(+a, +b) || okD(+b, +a))) add(i, i + m[0].length, Math.log2(31 * 12 * 100), 'date', m[0], 'high');
    }
  });
  /* a word missing from the short list but shaped like one, disguised by substitutions (Tr0ub4dor) */
  const wl = k => /[a-z]/.test(lc[k]) || (PW_SUB[lc[k]] && !/[0-9]/.test(lc[k + 1] || '') && !/[0-9]/.test(lc[k - 1] || ''));
  for (let i = 0; i < n; i++){
    if (!wl(i) || (i > 0 && wl(i - 1))) continue;
    let j = i; while (j < n && wl(j)) j++;
    const subs = [], plain = lc.slice(i, j).map((c, k) => { if (/[a-z]/.test(c)) return c; subs.push(ch[i + k] + '→' + PW_SUB[c][0]); return PW_SUB[c][0]; }).join('');
    const vw = (plain.match(/[aeiouy]/g) || []).length / plain.length;
    if (subs.length && plain.length >= 5 && vw >= .25 && vw <= .65 && !/[^aeiouy]{4}/.test(plain)) add(i, j, 17 + subs.length + caps(i, j), 'leetWord', plain, 'med', subs);
  }
  /* cheapest cover of the password, then the matches it used */
  const best = [0], from = [null];
  for (let j = 1; j <= n; j++){
    best[j] = best[j - 1] + cb; from[j] = null;
    for (const m of M) if (m.j === j && best[m.i] + m.cost < best[j]){ best[j] = best[m.i] + m.cost; from[j] = m; }
  }
  const used = []; for (let j = n; j > 0;){ const m = from[j]; if (m){ used.unshift(m); j = m.i; } else j--; }
  const exact = common.has(v.toLowerCase());
  let bits = Math.min(raw, best[n]), listed = exact, disguised = '';
  const F = [], pf = t('pf'), push = (sev, x) => { if (!F.some(f => f.x === x)) F.push({sev, x}); }, subs = [];
  if (listed){ bits = Math.min(bits, 10); push('high', t('pCommon')); }
  else for (const w of common){ const sb = w.length === n ? at(w, 0) : null; if (sb && sb.length){ listed = true; disguised = w; subs.push(...sb); bits = Math.min(bits, 10 + sb.length + caps(0, n)); push('high', pf.commonSub(w)); break; } }
  /* phrases de passe : calc-mdp.js (Lot 0-bis) compte par mots et repère phrases qui ont un sens et citations ; ancien calcul si absent */
  const P = window.CYPass, ph = P ? P.phrase(v, cb) : null, PT = P && P.TXT[CY.LANG === 'en' ? 'en' : 'fr'];
  const tok = v.trim().split(/[\s\-_.]+/), phrase = ph ? ph.kind === 'random' && ph.words >= 4 : tok.length >= 4 && tok.every(w => /^\p{L}{3,}$/u.test(w)), inPh = ph ? ph.kind !== 'none' : phrase;
  if (ph && inPh) bits = Math.min(bits, ph.bits); else if (phrase) bits = Math.min(bits, tok.length * Math.log2(7776));
  if (ph && ph.kind === 'quote'){ listed = true; push('high', PT.quote(esc(ph.quote))); }
  else if (ph && ph.kind === 'sense') push('high', PT.sense);
  else if (ph && ph.kind === 'random' && ph.words < 4) push('med', PT.short(ph.words));
  used.forEach(m => { subs.push(...m.subs); if (!(inPh && m.kind === 'word') && m.w !== disguised && !(exact && m.kind === 'word' && m.j - m.i === n)) push(m.sev, pf[m.kind](esc(m.w))); });
  /* lot 0 : mot courant, mot du site ou suite du clavier repérés = dans les listes (NIST) ; whole : le mot de passe entier y est */
  const whole = listed;
  if (!inPh && used.some(m => m.kind === 'word' || m.kind === 'site' || m.kind === 'walk')) listed = true;
  if (/^[A-Za-z]+[0-9]+[^A-Za-z0-9]$/.test(v)) push('med', t('pPattern'));
  else if (/^[A-Za-z]+[0-9]+$/.test(v)) push('med', pf.digits);
  if (subs.length) push('low', pf.subs(esc([...new Set(subs)].join(', '))));
  if (phrase) push('ok', pf.phrase(ph ? ph.words : tok.length));
  const rank = {high:0, med:1, low:2, ok:3};
  F.sort((a, b) => rank[a.sev] - rank[b.sev]);
  return {bits, raw, pool, listed, inList: whole, finds: F, level: pwLevel(bits, whole, F)};
}
/* lot 0 : verdict sur 5 niveaux d’après les bits ; liste → Très faible, motif grave → Faible au plus */
function pwLevel(bits, whole, F){
  let k = bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  if (whole) k = 0; else if (F.some(f => f.sev === 'high')) k = Math.min(k, 1);
  return k;
}
function viewPwd(){
  return CY.tpage('outil-mdp', t('pT'), t('pL'), [
  `<p>${t('pHyp')}</p><p class="note">${t('crackSrc')}</p><p><a href="#article-mots-de-passe-longs">${t('pReadMore')}</a></p>`,
  `<div class="panelbox"><label>${t('pLabel')}<input id="pw" type="password" autocomplete="off" spellcheck="false" value="${CY.LANG === 'en' ? 'sunshine2026!' : 'soleil2026!'}"></label><label class="chk"><input type="checkbox" id="pw-show"> ${t('pShow')}</label></div>`,
  `<div class="pw-finds" id="pw-finds"></div><h3>${t('pCmp')}</h3><div class="bars" id="pw-bars"></div>`,
  `<div class="result" id="pw-res" role="status" aria-live="polite"></div>`,
  `<h3>${svgi('norme')} ${t('stdT')}</h3><p>${t('stdL')}</p><div id="pw-std" data-dyn></div><div class="std-notes">${t('stdNotes').map(n => `<p>${n}</p>`).join('')}</div>`,
  `<p class="pw-tip">${t('pfTip')}</p><div class="btns"><a class="btn glow" href="#outil-labo">${t('labLink')} <span class="arrow">→</span></a></div>`]);
}
function drawPwd(){
  const v = $('#pw').value, len = [...v].length;
  const {bits, raw, pool, listed, finds, level} = pwAnalyse(v);
  const c = bits < 40 ? 'c4' : bits < 60 ? 'c3' : bits < 80 ? 'c2' : 'c1';
  CY.tstate(len ? 'ok' : 'vide');
  $('#pw-res').innerHTML = len ? `<div><p class="pw-vd">${t('pVd')}${t('sep')}<span class="pill ${['c4', 'c4', 'c3', 'c2', 'c1'][level]}">${t('pVdL')[level]}</span></p><div class="big">${Math.round(bits)} bits</div><div class="note">${t('pInfo')(len, pool)}${Math.round(raw) > Math.round(bits) ? ' · ' + t('pfRaw')(Math.round(raw)) : ''}</div></div><div class="pw-times"><p>${t('pTime')}</p><ul>${t('crack').map(([k, n]) => { const x = Math.pow(2, bits - 1) / CRACK[k]; return `<li><span>${n}</span><span class="pill ${x < 3600 ? 'c4' : x < 31557600 ? 'c3' : x < 31557600e3 ? 'c2' : 'c1'}">${dur(bits, CRACK[k])}</span></li>`; }).join('')}</ul></div>` : `<div class="empty"><b>${t('pType')}</b></div>`;
  const sevC = {high:'c4', med:'c3', low:'c2', ok:'c1'};
  $('#pw-finds').innerHTML = len ? `<h3>${t('pfT')}</h3>${finds.length ? `<ul>${finds.map(f => `<li><span class="pill ${sevC[f.sev]}"><span class="vp-sr">${t('pfSevLbl')}${t('sep')}</span>${t('pfSev')[f.sev]}</span><span>${f.x}</span></li>`).join('')}</ul>` : `<p class="note">${t('pfNone')}</p>`}` : '';
  const all = [...t('refs').map((n, k) => [n, REFBITS[k]]), [t('pYou'), bits]];
  const ok = {len15: len >= 15, len8: len >= 8, nolist: len > 0 && !listed, pci: len >= 12 && /[a-z]/i.test(v) && /[0-9]/.test(v)};
  const cols = t('stdCols');
  if ($('#pw-std')) $('#pw-std').innerHTML = `<table class="stack std"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t('stdRows').map(([n, r, k]) => `<tr><td><strong>${n}</strong></td><td>${r}</td><td><span class="pill ${ok[k] ? 'c1' : 'c4'}">${ok[k] ? '✓ ' + t('stdOk') : '✗ ' + t('stdKo')}</span></td></tr>`).join('')}</tbody></table>`;
  $('#pw-bars').innerHTML = all.map(([n, b], k) => `<div class="bar${k === all.length - 1 ? ' you' : ''}"><span>${n}</span><div class="tr"><div class="fill" style="width:${Math.min(100, b / 128 * 100)}%"></div></div><span>${Math.round(b)} bits</span></div>`).join('');
}
function initPwd(){
  $('#pw').addEventListener('input', drawPwd);
  $('#pw-show').addEventListener('change', e => { $('#pw').type = e.target.checked ? 'text' : 'password'; });
  drawPwd();
}

CY.pwAnalyse = pwAnalyse;
CY.route('outil-mdp', viewPwd, initPwd);
})();
