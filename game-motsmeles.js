/* =========================================================
   Jeu de détente : mots mêlés cyber.
   Une grille de lettres cache 8, 10 ou 12 mots du glossaire du site.
   On choisit la première puis la dernière lettre d'un mot ; un mot trouvé
   affiche sa définition courte et un lien vers le glossaire.
   Au doigt : toucher le début, puis la fin. Au clavier : flèches pour se
   déplacer, Espace (ou Entrée) sur la première puis sur la dernière lettre.
   Une nouvelle grille à chaque partie ; record de temps gardé dans ce
   navigateur seulement. Rien n'est envoyé.
   ========================================================= */
{
const {$, esc, store, head} = CY;
const L = () => CY.LANG;
const BK = 'cyber-motsmeles';
/* tailles : côté de la grille, nombre de mots, directions permises (→, ↓, puis ↘, puis ↗) */
const SIZES = {8: {n: 8, dirs: [[0, 1], [1, 0]]}, 10: {n: 10, dirs: [[0, 1], [1, 0], [1, 1]]}, 12: {n: 12, dirs: [[0, 1], [1, 0], [1, 1], [-1, 1]]}};

/* Mots tirés du glossaire du site : [mot de la grille, identifiant de l'entrée du glossaire, définition courte].
   Lettres A à Z seulement (sans accent ni tiret), de 4 à 12 lettres. */
const WORDS = {
/*FR*/
 fr: [
  ['PAREFEU', 'pare-feu', 'Pare-feu : un filtre qui autorise ou bloque les connexions selon des règles.'],
  ['CHIFFREMENT', 'chiffrement', 'Chiffrement : rendre des données illisibles sans la bonne clé.'],
  ['HACHAGE', 'hachage', 'Hachage : une empreinte courte calculée à partir d’une donnée, sans retour possible.'],
  ['PHISHING', 'phishing', 'Phishing : un faux message qui imite une source de confiance pour voler des accès ou de l’argent.'],
  ['SMISHING', 'smishing', 'Smishing : le phishing par SMS, souvent avec un faux colis ou une fausse amende.'],
  ['MALWARE', 'malware', 'Malware : tout programme conçu pour nuire, espionner ou prendre le contrôle.'],
  ['BOTNET', 'botnet', 'Botnet : des milliers d’appareils infectés, pilotés à distance.'],
  ['RANCONGICIEL', 'rancongiciel', 'Rançongiciel : un programme qui chiffre les fichiers et réclame une rançon.'],
  ['CORRECTIF', 'correctif', 'Correctif : la mise à jour qui ferme une faille connue.'],
  ['EXPLOIT', 'exploit', 'Exploit : le code ou la technique qui tire parti d’une faille.'],
  ['DEEPFAKE', 'deepfake', 'Deepfake : une voix ou une vidéo fabriquée par IA pour imiter une vraie personne.'],
  ['PASSKEY', 'passkey', 'Passkey (clé d’accès) : se connecter sans mot de passe, avec une clé gardée par l’appareil.'],
  ['ENTROPIE', 'entropie', 'Entropie : la mesure, en bits, de la difficulté à deviner un secret.'],
  ['COOKIE', 'cookie', 'Cookie : un petit fichier gardé par le navigateur, par exemple pour rester connecté.'],
  ['DMARC', 'dmarc', 'DMARC : la règle d’un domaine pour les emails qui échouent aux contrôles SPF et DKIM.'],
  ['DKIM', 'dkim', 'DKIM : une signature ajoutée à chaque email par le domaine qui l’envoie.'],
  ['HSTS', 'hsts', 'HSTS : un en-tête qui oblige le navigateur à toujours passer en HTTPS.'],
  ['CVSS', 'cvss', 'CVSS : un score de 0 à 10 sur la gravité technique d’une faille.'],
  ['EPSS', 'epss', 'EPSS : la probabilité qu’une faille soit exploitée dans les 30 prochains jours.'],
  ['DDOS', 'ddos', 'DDoS : inonder un service de requêtes venues de nombreuses machines pour le rendre injoignable.'],
  ['RGPD', 'rgpd', 'RGPD : le règlement européen sur la protection des données personnelles.'],
  ['RISQUE', 'risque', 'Risque : ce qui peut mal tourner, avec sa probabilité et son impact.'],
  ['REGISTRE', 'registre', 'Registre des risques : la liste des risques suivis, avec leur responsable et leur traitement.'],
  ['INCIDENT', 'incident', 'Incident : un événement qui compromet ou menace la sécurité d’un système ou de données.'],
  ['ZERODAY', 'zero-day', 'Zero-day : une faille exploitée avant qu’un correctif existe.'],
  ['CESAR', 'cesar', 'Chiffre de César : décaler chaque lettre d’un même nombre de rangs dans l’alphabet.'],
  ['USURPATION', 'usurpation', 'Usurpation : se faire passer pour quelqu’un d’autre, par exemple avec une fausse adresse d’expéditeur.'],
  ['ATTAQUE', 'chaine-attaque', 'Chaîne d’attaque : les étapes d’une attaque, de la reconnaissance à l’objectif final.']
 ],
/*/FR*/
 en: [
  ['FIREWALL', 'pare-feu', 'Firewall: a filter that allows or blocks connections according to rules.'],
  ['ENCRYPTION', 'chiffrement', 'Encryption: making data unreadable without the right key.'],
  ['HASHING', 'hachage', 'Hashing: a short fingerprint computed from some data, with no way back.'],
  ['PHISHING', 'phishing', 'Phishing: a fake message posing as a trusted source to steal access or money.'],
  ['SMISHING', 'smishing', 'Smishing: phishing by text message, often with a fake parcel or fine.'],
  ['MALWARE', 'malware', 'Malware: any program designed to cause harm, spy or take control.'],
  ['BOTNET', 'botnet', 'Botnet: thousands of infected devices controlled remotely.'],
  ['RANSOMWARE', 'rancongiciel', 'Ransomware: a program that encrypts files and demands a ransom.'],
  ['PATCH', 'correctif', 'Patch: the update that closes a known flaw.'],
  ['EXPLOIT', 'exploit', 'Exploit: the code or technique that takes advantage of a flaw.'],
  ['DEEPFAKE', 'deepfake', 'Deepfake: a voice or video made by AI to imitate a real person.'],
  ['PASSKEY', 'passkey', 'Passkey: signing in without a password, with a key kept by your device.'],
  ['ENTROPY', 'entropie', 'Entropy: a measure, in bits, of how hard a secret is to guess.'],
  ['COOKIE', 'cookie', 'Cookie: a small file kept by the browser, for example to keep you signed in.'],
  ['DMARC', 'dmarc', 'DMARC: a domain’s rule for emails that fail the SPF and DKIM checks.'],
  ['DKIM', 'dkim', 'DKIM: a signature added to each email by the sending domain.'],
  ['HSTS', 'hsts', 'HSTS: a header that forces the browser to always use HTTPS.'],
  ['CVSS', 'cvss', 'CVSS: a 0 to 10 score of a flaw’s technical severity.'],
  ['EPSS', 'epss', 'EPSS: the likelihood that a flaw will be exploited in the next 30 days.'],
  ['DDOS', 'ddos', 'DDoS: flooding a service with requests from many machines to knock it offline.'],
  ['GDPR', 'rgpd', 'GDPR: the European regulation on personal data protection.'],
  ['RISK', 'risque', 'Risk: what could go wrong, with its likelihood and impact.'],
  ['REGISTER', 'registre', 'Risk register: the list of tracked risks, with their owner and treatment.'],
  ['INCIDENT', 'incident', 'Incident: an event that compromises or threatens the security of a system or data.'],
  ['ZERODAY', 'zero-day', 'Zero-day: a flaw exploited before a patch exists.'],
  ['CAESAR', 'cesar', 'Caesar cipher: shifting each letter by the same number of places in the alphabet.'],
  ['SPOOFING', 'usurpation', 'Spoofing: pretending to be someone else, for example with a fake sender address.'],
  ['KILLCHAIN', 'chaine-attaque', 'Kill chain: the steps of an attack, from reconnaissance to the final goal.']
 ]
};

const T = {
/*FR*/
 fr: {
  kick:'Jeu de détente', title:'Mots mêlés cyber',
  lead:'Des mots du glossaire se cachent dans la grille. Touchez la première lettre d’un mot, puis la dernière : chaque mot trouvé affiche sa définition.',
  size:'Taille de la grille', sizes:{8:'8 × 8', 10:'10 × 10', 12:'12 × 12'},
  sizeD:{8:'8 mots, de gauche à droite ou de haut en bas.', 10:'10 mots, aussi en diagonale vers le bas.', 12:'12 mots, aussi en diagonale vers le haut.'},
  grid:'Grille de lettres', found:'Mots trouvés', toFind:'Mots à trouver', time:'Temps', best:'Record', none:'aucun', fresh:'Nouvelle grille',
  keys:'Au clavier : flèches pour se déplacer, Espace sur la première lettre puis sur la dernière.',
  cell:(c, r, k) => `${c}, ligne ${r}, colonne ${k}`, cellFound:'trouvée', cellStart:'début choisi',
  start:(c, r, k) => `Début : ${c}, ligne ${r}, colonne ${k}. Choisissez la dernière lettre du mot.`,
  cancel:'Sélection annulée.', miss:w => `Pas de mot de la liste ici (${w}). Choisissez une nouvelle première lettre.`,
  line:'Choisissez une lettre sur la même ligne, la même colonne ou une diagonale.',
  hit:(w, d, n, t) => `Trouvé : ${w}. ${d} ${n} sur ${t}.`,
  defsT:'Définitions des mots trouvés', defsNone:'Les définitions s’affichent ici au fil des mots trouvés.', gl:'Voir dans le glossaire',
  win:(s, n) => `Bravo : les ${n} mots en ${s}.`, newBest:'Nouveau record pour cette taille !',
  sec:s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`,
  glAll:'Ouvrir le glossaire complet',
  note:'Les mots et leurs définitions viennent du glossaire du site. Le record reste dans votre navigateur.'
 },
/*/FR*/
 en: {
  kick:'Just for fun', title:'Cyber word search',
  lead:'Words from the glossary are hidden in the grid. Tap the first letter of a word, then the last: each word you find shows its definition.',
  size:'Grid size', sizes:{8:'8 × 8', 10:'10 × 10', 12:'12 × 12'},
  sizeD:{8:'8 words, left to right or top to bottom.', 10:'10 words, also diagonally downwards.', 12:'12 words, also diagonally upwards.'},
  grid:'Letter grid', found:'Words found', toFind:'Words to find', time:'Time', best:'Best', none:'none', fresh:'New grid',
  keys:'With the keyboard: arrow keys to move, Space on the first letter and then on the last.',
  cell:(c, r, k) => `${c}, row ${r}, column ${k}`, cellFound:'found', cellStart:'start chosen',
  start:(c, r, k) => `Start: ${c}, row ${r}, column ${k}. Now choose the last letter of the word.`,
  cancel:'Selection cancelled.', miss:w => `No word from the list here (${w}). Choose a new first letter.`,
  line:'Choose a letter on the same row, the same column or a diagonal.',
  hit:(w, d, n, t) => `Found: ${w}. ${d} ${n} of ${t}.`,
  defsT:'Definitions of the words found', defsNone:'Definitions appear here as you find the words.', gl:'See it in the glossary',
  win:(s, n) => `Well done: all ${n} words in ${s}.`, newBest:'New best time for this size!',
  sec:s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`,
  glAll:'Open the full glossary',
  note:'The words and their definitions come from the site’s glossary. Your best time stays in your browser.'
 }
};
const g = k => T[L()][k];
const sep = () => L() === 'fr' ? ' : ' : ': ';
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/* ---------- génération : chaque mot est posé dans une direction permise, les cases libres reçoivent des lettres au hasard ---------- */
function place(size){
  const {n, dirs} = SIZES[size];
  for (let attempt = 0; attempt < 60; attempt++){
    const grid = Array.from({length: size}, () => Array(size).fill('')), words = [];
    for (const [w, id, d] of shuffle(WORDS[L()].filter(x => x[0].length <= size).slice())){
      if (words.length >= n) break;
      let done = false;
      for (let k = 0; k < 120 && !done; k++){
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)], len = w.length;
        const r0 = dr < 0 ? len - 1 + Math.floor(Math.random() * (size - len + 1)) : Math.floor(Math.random() * (size - (dr ? len - 1 : 0)));
        const c0 = Math.floor(Math.random() * (size - (dc ? len - 1 : 0)));
        const cells = [...w].map((_, i) => [r0 + dr * i, c0 + dc * i]);
        if (cells.some(([r, c]) => r < 0 || r >= size || c < 0 || c >= size)) continue;
        if (cells.some(([r, c], i) => grid[r][c] && grid[r][c] !== w[i])) continue;
        /* pas deux mots exactement superposés */
        if (words.some(o => o.cells.length === cells.length && o.cells.every((p, i) => p[0] === cells[i][0] && p[1] === cells[i][1]))) continue;
        cells.forEach(([r, c], i) => { grid[r][c] = w[i]; });
        words.push({w, id, d, cells, found: false});
        done = true;
      }
    }
    if (words.length < n) continue;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = ABC[Math.floor(Math.random() * 26)];
    words.sort((a, b) => a.w.localeCompare(b.w));
    return {grid, words};
  }
  return null;
}

/* ---------- état ---------- */
let size = 8, G = null, anchor = null, focus = [0, 0], t0 = 0, tEnd = 0, timer = 0, newBest = false, lang = '';
const records = () => { const r = store.get(BK, {}); return r && typeof r === 'object' ? r : {}; };
const best = () => { const b = +records()[size]; return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };
const nFound = () => G.words.filter(x => x.found).length;
const elapsed = () => t0 ? Math.round(((tEnd || Date.now()) - t0) / 1000) : 0;
function fresh(s){ if (s) size = s; G = place(size); anchor = null; focus = [0, 0]; t0 = 0; tEnd = 0; newBest = false; lang = L(); }

function view(){
  return head(g('kick'), g('title'), g('lead'), 'jeu-mots-meles') + `<div class="wrap game-wrap mm-game" style="padding-bottom:56px">
  <div class="mm-size" role="group" aria-label="${g('size')}">${Object.keys(SIZES).map(k => `<button type="button" class="alt" data-size="${k}" aria-pressed="${+k === size}">${g('sizes')[k]}</button>`).join('')}</div>
  <p class="note mm-size-d" id="mm-size-d">${g('sizeD')[size]}</p>
  <div class="tally mm-tally"><div><b id="mm-n">0 / 0</b><span>${g('found')}</span></div><div><b id="mm-tm">0 s</b><span>${g('time')}</span></div><div><b id="mm-best">–</b><span>${g('best')}</span></div><button type="button" class="alt" id="mm-new">${g('fresh')}</button></div>
  <div class="mm-layout"><div class="mm-board"><div class="mm-grid" id="mm-grid" role="grid" aria-label="${g('grid')}"></div><p class="mm-keys small muted">${g('keys')}</p></div>
  <div class="mm-side"><h2 class="mm-h">${g('toFind')}</h2><ul class="mm-words" id="mm-words"></ul>
  <h2 class="mm-h">${g('defsT')}</h2><ol class="mm-defs" id="mm-defs"></ol><p class="mm-msg" id="mm-msg" aria-live="polite"></p></div></div>
  <p class="sr" id="mm-live" aria-live="assertive" aria-atomic="true"></p>
  <div class="btns" style="margin-top:18px"><a class="btn alt" href="#glossaire">${g('glAll')}</a></div>
  <p class="note">${g('note')}</p></div>`;
}
function label(r, c){
  const ch = G.grid[r][c], on = G.words.some(x => x.found && x.cells.some(p => p[0] === r && p[1] === c));
  return g('cell')(ch, r + 1, c + 1) + (on ? ', ' + g('cellFound') : '') + (anchor && anchor[0] === r && anchor[1] === c ? ', ' + g('cellStart') : '');
}
function drawGrid(){
  const box = $('#mm-grid'); if (!box) return;
  const S = G.grid.length;
  box.className = 'mm-grid mm-g' + S;
  const hue = {}; G.words.forEach((x, i) => { if (x.found) x.cells.forEach(([r, c]) => { hue[r + ',' + c] = (hue[r + ',' + c] || []).concat(i % 6); }); });
  box.innerHTML = G.grid.map((row, r) => `<div role="row" class="mm-row">${row.map((ch, c) => {
    const h = hue[r + ',' + c], st = anchor && anchor[0] === r && anchor[1] === c;
    return `<span role="gridcell"><button type="button" class="mm-c${h ? ' on h' + h[h.length - 1] : ''}${st ? ' st' : ''}" data-r="${r}" data-c="${c}" tabindex="${focus[0] === r && focus[1] === c ? 0 : -1}" aria-label="${esc(label(r, c))}" aria-pressed="${st}">${ch}</button></span>`;
  }).join('')}</div>`).join('');
}
function drawSide(){
  const n = nFound(), tot = G.words.length;
  const wl = $('#mm-words'); if (wl) wl.innerHTML = G.words.map(x => `<li class="${x.found ? 'on' : ''}">${x.found ? `<s>${x.w}</s><span class="sr"> (${g('cellFound')})</span>` : x.w}</li>`).join('');
  const df = $('#mm-defs'); if (df){ const f = G.words.filter(x => x.found).sort((a, b) => a.at - b.at); df.innerHTML = f.length ? f.map(x => `<li><b>${x.w}</b><span>${esc(x.d)}</span> <a href="#glossaire/gl-${x.id}">${g('gl')}</a></li>`).join('') : `<li class="mm-none">${g('defsNone')}</li>`; }
  const nn = $('#mm-n'); if (nn) nn.textContent = `${n} / ${tot}`;
  const b = $('#mm-best'); if (b){ const v = best(); b.textContent = v ? g('sec')(v) : '–'; }
}
function tick(){
  const el = $('#mm-tm'); if (!el || !document.body.contains(el)){ timer = 0; return; }
  el.textContent = g('sec')(elapsed());
  timer = t0 && !tEnd ? setTimeout(tick, 500) : 0;
}
function say(x, polite){ const el = $(polite ? '#mm-msg' : '#mm-live'); if (el){ el.textContent = ''; setTimeout(() => { el.textContent = x; }, 30); } }
function focusCell(){ const b = document.querySelector(`.mm-c[data-r="${focus[0]}"][data-c="${focus[1]}"]`); if (b) b.focus(); }
/* cases d'un segment droit entre deux cases (ligne, colonne ou diagonale), sinon null */
function segment(a, b){
  const dr = b[0] - a[0], dc = b[1] - a[1];
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
  const n = Math.max(Math.abs(dr), Math.abs(dc)), sr = Math.sign(dr), sc = Math.sign(dc);
  return Array.from({length: n + 1}, (_, i) => [a[0] + sr * i, a[1] + sc * i]);
}
function pick(r, c){
  if (!G) return;
  focus = [r, c];
  if (!t0){ t0 = Date.now(); tick(); }
  if (!anchor){ anchor = [r, c]; drawGrid(); focusCell(); say(g('start')(G.grid[r][c], r + 1, c + 1)); return; }
  if (anchor[0] === r && anchor[1] === c){ anchor = null; drawGrid(); focusCell(); say(g('cancel')); return; }
  const seg = segment(anchor, [r, c]);
  if (!seg){ say(g('line')); return; }
  const txt = seg.map(([y, x]) => G.grid[y][x]).join('');
  const same = (x, cells) => x.cells.length === cells.length && x.cells.every((p, i) => p[0] === cells[i][0] && p[1] === cells[i][1]);
  const hit = G.words.find(x => !x.found && (same(x, seg) || same(x, seg.slice().reverse())));
  anchor = null;
  if (!hit){ drawGrid(); focusCell(); say(g('miss')(txt)); return; }
  hit.found = true; hit.at = Date.now();
  drawGrid(); drawSide(); focusCell();
  const n = nFound(), tot = G.words.length;
  if (n === tot){
    tEnd = Date.now(); const s = elapsed(), b = best();
    newBest = !b || s < b;
    if (newBest){ const rec = records(); rec[size] = s; store.set(BK, rec); }
    drawSide(); tick();
    const m = $('#mm-msg'); if (m) m.innerHTML = `<strong>${g('win')(g('sec')(s), tot)}</strong>${newBest ? ' ' + g('newBest') : ''}`;
    say(g('hit')(hit.w, hit.d, n, tot) + ' ' + g('win')(g('sec')(s), tot) + (newBest ? ' ' + g('newBest') : ''));
    return;
  }
  say(g('hit')(hit.w, hit.d, n, tot));
}
function renderAll(){
  drawGrid(); drawSide();
  const el = $('#mm-tm'); if (el) el.textContent = g('sec')(elapsed());
  if (t0 && !tEnd && !timer) tick();
  if (tEnd){ const m = $('#mm-msg'); if (m) m.innerHTML = `<strong>${g('win')(g('sec')(elapsed()), G.words.length)}</strong>${newBest ? ' ' + g('newBest') : ''}`; }
}
function setSize(s){
  if (!SIZES[s]) return;
  fresh(s);
  document.querySelectorAll('.mm-size [data-size]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.size === size)));
  const d = $('#mm-size-d'); if (d) d.textContent = g('sizeD')[size];
  const m = $('#mm-msg'); if (m) m.textContent = '';
  renderAll();
}
/* la grille en cours est gardée en revenant sur la page ; un changement de langue change la liste de mots, donc la grille */
let prevRoute = '';
CY.hooks.push(h => { prevRoute = h; });
function init(){
  if (prevRoute !== 'jeu-mots-meles' || !G || lang !== L()) fresh();
  $('.mm-size').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (b) setSize(+b.dataset.size); });
  $('#mm-new').addEventListener('click', () => setSize(size));
  const grid = $('#mm-grid');
  grid.addEventListener('click', e => { const b = e.target.closest('.mm-c'); if (b) pick(+b.dataset.r, +b.dataset.c); });
  grid.addEventListener('keydown', e => {
    const b = e.target.closest('.mm-c'); if (!b) return;
    const S = G.grid.length, r = +b.dataset.r, c = +b.dataset.c;
    const mv = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]}[e.key];
    let to = null;
    if (mv) to = [Math.min(S - 1, Math.max(0, r + mv[0])), Math.min(S - 1, Math.max(0, c + mv[1]))];
    else if (e.key === 'Home') to = [r, 0];
    else if (e.key === 'End') to = [r, S - 1];
    else if (e.key === 'Escape' && anchor){ e.preventDefault(); anchor = null; drawGrid(); focusCell(); say(g('cancel')); return; }
    if (!to) return;
    e.preventDefault();
    const old = document.querySelector('.mm-c[tabindex="0"]'); if (old) old.tabIndex = -1;
    focus = to; const nb = document.querySelector(`.mm-c[data-r="${to[0]}"][data-c="${to[1]}"]`); if (nb){ nb.tabIndex = 0; nb.focus(); }
  });
  renderAll();
}
CY.route('jeu-mots-meles', view, init);
/* les données des mots, pour les contrôles automatiques */
CY.WORDSEARCH = {WORDS, SIZES, place: s => place(s), segment, get grid(){ return G; }};
}
