/* =========================================================
   Jeu de détente « Pixels cachés » / "Hidden pixels" (route jeu-pixels, chargé à la demande).
   Un casse-tête logique sur une grille : les nombres de chaque ligne et de chaque colonne
   disent combien de cases noircir d’affilée, dans l’ordre. Une fois la grille résolue,
   elle révèle une icône de sécurité qui renvoie vers un article ou un outil du site.
   - 12 grilles dessinées à la main : 4 en 5 × 5, 4 en 8 × 8, 4 en 10 × 10 ;
   - chaque grille a une seule solution : le solveur ci-dessous le vérifie (tests/pixels.test.mjs),
     et la page refuse d’afficher une grille dont la solution ne serait pas unique ;
   - au doigt : toucher une case la noircit, un appui long y met une croix (ou l’outil « Croix ») ;
     à la souris : clic droit pour la croix ; au clavier : flèches, Espace (noircir), X (croix) ;
   - record de temps par grille gardé dans ce navigateur seulement (clé cyber-pixels). Rien n’est envoyé.
   Le nom générique « Pixels cachés » ne reprend aucune marque.
   ========================================================= */
(function(){
'use strict';

/* ---------- 1. Noyau (sans page ni CY : testé seul) ---------- */
/* indices d’une ligne : longueurs des blocs pleins, dans l’ordre ; [0] pour une ligne vide */
function clues(line){
  const out = []; let n = 0;
  for (const c of line){ if (c === 1){ n++; } else if (n){ out.push(n); n = 0; } }
  if (n) out.push(n);
  return out.length ? out : [0];
}
const toGrid = rows => rows.map(r => [...r].map(c => c === '#' ? 1 : 0));
const cluesOf = G => ({rows: G.map(clues), cols: G[0].map((_, c) => clues(G.map(r => r[c])))});
/* Placements possibles d’un indice sur une ligne, compatibles avec ce qu’on sait déjà
   (1 : pleine, -1 : vide, 0 : inconnue). Chaque placement est une ligne de 1 et de -1. */
function fits(clue, known){
  const n = known.length, bl = clue[0] === 0 ? [] : clue, out = [];
  const rec = (i, pos, line) => {
    if (i === bl.length){
      for (let k = pos; k < n; k++) if (known[k] === 1) return;
      const l = line.slice(); for (let k = pos; k < n; k++) l[k] = -1;
      out.push(l); return;
    }
    const rest = bl.slice(i + 1).reduce((a, b) => a + b + 1, 0);
    for (let s = pos; s + bl[i] + rest <= n; s++){
      if (s > pos && known[s - 1] === 1) break;                       // une case pleine laissée avant le bloc : impossible au-delà
      let ok = true;
      for (let k = s; k < s + bl[i]; k++) if (known[k] === -1){ ok = false; break; }
      if (!ok || (s + bl[i] < n && known[s + bl[i]] === 1)) continue;
      const l = line.slice();
      for (let k = pos; k < s; k++) l[k] = -1;
      for (let k = s; k < s + bl[i]; k++) l[k] = 1;
      if (s + bl[i] < n) l[s + bl[i]] = -1;
      rec(i + 1, s + bl[i] + 1, l);
    }
  };
  rec(0, 0, Array(n).fill(0));
  return out;
}
/* Déduction ligne par ligne et colonne par colonne jusqu’à ne plus rien apprendre ; false si contradiction */
function propagate(S, R, C){
  let changed = true;
  while (changed){
    changed = false;
    for (let pass = 0; pass < 2; pass++){
      const N = pass ? C.length : R.length;
      for (let i = 0; i < N; i++){
        const known = pass ? S.map(r => r[i]) : S[i];
        const P = fits(pass ? C[i] : R[i], known);
        if (!P.length) return false;
        for (let k = 0; k < known.length; k++){
          if (known[k]) continue;
          const v = P[0][k];
          if (P.every(p => p[k] === v)){ if (pass) S[k][i] = v; else S[i][k] = v; changed = true; }
        }
      }
    }
  }
  return true;
}
/* Nombre de solutions d’une grille d’indices (on s’arrête à max) : déduction, puis essai sur une case inconnue. */
function solve(R, C, max = 2, S0){
  const S = S0 || R.map(() => Array(C.length).fill(0));
  if (!propagate(S, R, C)) return {n: 0, sol: null};
  let at = null;
  for (let r = 0; r < S.length && !at; r++) for (let c = 0; c < S[r].length; c++) if (!S[r][c]){ at = [r, c]; break; }
  if (!at) return {n: 1, sol: S.map(r => r.map(v => v === 1 ? 1 : 0))};
  let n = 0, sol = null;
  for (const v of [1, -1]){
    const T = S.map(r => r.slice()); T[at[0]][at[1]] = v;
    const x = solve(R, C, max - n, T);
    n += x.n; if (x.sol && !sol) sol = x.sol;
    if (n >= max) break;
  }
  return {n, sol};
}
/* Une grille de joueur (1 pleine, autre valeur : non pleine) respecte-t-elle tous les indices ? */
function matches(G, R, C){
  const f = G.map(r => r.map(v => v === 1 ? 1 : 0));
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  return f.every((r, i) => same(clues(r), R[i])) && C.every((c, j) => same(clues(f.map(r => r[j])), c));
}

/* Les grilles : « # » pleine, « . » vide. Icône, phrase et lien sont dans les textes (section 2). */
const PUZZLES = [
  {id:'p5-cadenas', size:5, ic:'lock', href:'#outil-mdp', rows:['.###.', '.#.#.', '#####', '##.##', '#####']},
  {id:'p5-enveloppe', size:5, ic:'mail', href:'#outil-email', rows:['#####', '##.##', '#.#.#', '#...#', '#####']},
  {id:'p5-bouclier', size:5, ic:'shield', href:'#outil-diagnostic', rows:['#####', '#####', '.###.', '.###.', '..#..']},
  {id:'p5-coche', size:5, ic:'check', href:'#fiche-double-authentification', rows:['....#', '...##', '##.##', '.###.', '..#..']},
  {id:'p8-cadenas', size:8, ic:'lock', href:'#article-mots-de-passe-longs', rows:['..####..', '.#....#.', '.#....#.', '########', '###..###', '###..###', '########', '########']},
  {id:'p8-cle', size:8, ic:'key', href:'#article-passkeys-mfa', rows:['........', '.###....', '##.##...', '#...####', '##.##.##', '.###..#.', '........', '........']},
  {id:'p8-nuage', size:8, ic:'cloud', href:'#article-sauvegarde-rancongiciel', rows:['........', '..###...', '.#####..', '.######.', '########', '########', '.######.', '........']},
  {id:'p8-bouclier', size:8, ic:'shield', href:'#outil-entetes', rows:['.######.', '########', '########', '########', '.######.', '.######.', '..####..', '...##...']},
  {id:'p10-empreinte', size:10, ic:'print', href:'#article-passkeys-mfa', rows:['..######..', '.##....##.', '##..##..##', '#..#..#..#', '#.#.##.#.#', '#.#.#..#.#', '#.#.#.##.#', '..#.#.#..#', '.##.#.#.#.', '.#..#...#.']},
  {id:'p10-wifi', size:10, ic:'wifi', href:'#article-wifi-public-vpn', rows:['..######..', '##......##', '#..####..#', '.##....##.', '.#..##..#.', '..##..##..', '....##....', '...####...', '...####...', '..........']},
  {id:'p10-ordinateur', size:10, ic:'pc', href:'#article-mettre-a-jour-ses-appareils', rows:['##########', '#........#', '#...##...#', '#..#..#..#', '#..####..#', '#..####..#', '#........#', '##########', '....##....', '..######..']},
  {id:'p10-cadenas', size:10, ic:'lock', href:'#outil-labo', rows:['...####...', '..##..##..', '..#....#..', '..#....#..', '##########', '####..####', '####..####', '#####.####', '##########', '##########']}
];
const SIZES = [5, 8, 10];
const Core = {clues, toGrid, cluesOf, fits, propagate, solve, matches, PUZZLES, SIZES};
globalThis.PixelsCore = Core;

if (typeof window === 'undefined' || !window.CY) return;

/* ---------- 2. Textes ---------- */
const {$, esc, store, head} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const BK = 'cyber-pixels';
const T = {
/*FR*/
 fr: {
  title:'Pixels cachés',
  lead:'Les nombres de chaque ligne et de chaque colonne disent combien de cases noircir d’affilée, dans l’ordre. Une fois la grille résolue, une icône de sécurité apparaît.',
  size:'Taille de la grille', sizes:{5:'5 × 5', 8:'8 × 8', 10:'10 × 10'},
  sizeD:{5:'Pour découvrir la règle : quelques minutes.', 8:'Un peu plus de réflexion.', 10:'Pour les amateurs : jusqu’à une dizaine de minutes.'},
  pick:'Choisir une grille', gridN:n => `Grille ${n}`, solvedMark:'résolue',
  rule:'Exemple : « 3 1 » veut dire un bloc de 3 cases noires, au moins une case blanche, puis un bloc de 1. Mettez une croix sur les cases que vous savez blanches.',
  tool:'Outil', tFill:'Noircir', tCross:'Croix',
  keys:'Au clavier : flèches pour se déplacer, Espace pour noircir, X pour une croix. Au doigt : appui long pour une croix. À la souris : clic droit.',
  time:'Temps', best:'Record', none:'aucun', clear:'Effacer la grille', next:'Grille suivante',
  board:'Grille du casse-tête', colH:(c, k) => `Colonne ${c} : ${k}`, rowH:(r, k) => `Ligne ${r} : ${k}`,
  cell:(r, c, st) => `Ligne ${r}, colonne ${c} : ${st}`, st:['vide', 'noircie', 'croix'], done:'complète',
  cleared:'Grille effacée.', lineOk:(w, n) => `${w} ${n} complète.`, wRow:'Ligne', wCol:'Colonne',
  win:(nm, s) => `Bravo, grille résolue en ${s} : c’est ${nm}.`, newBest:'Nouveau record pour cette grille !',
  sec:s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`,
  reveal:'Ce que cache la grille',
  names:{lock:'un cadenas', mail:'une enveloppe', shield:'un bouclier', check:'une coche', key:'une clé', cloud:'un nuage', print:'une empreinte digitale', wifi:'le symbole du Wi-Fi', pc:'un ordinateur verrouillé'},
  about:{
   'p5-cadenas':['Un mot de passe long et unique pour chaque compte reste la première serrure.', 'Tester la force d’un mot de passe'],
   'p5-enveloppe':['SPF, DKIM et DMARC aident les serveurs à repérer un email qui usurpe votre domaine.', 'Vérifier SPF, DKIM et DMARC'],
   'p5-bouclier':['Un bon bouclier commence par savoir où l’on en est : l’auto-diagnostic fait le point en dix minutes.', 'Faire l’auto-diagnostic'],
   'p5-coche':['La double authentification ajoute une vérification en plus du mot de passe.', 'Lire la fiche double authentification'],
   'p8-cadenas':['Une phrase de passe longue résiste bien mieux qu’un mot court et compliqué.', 'Lire l’article sur les mots de passe longs'],
   'p8-cle':['Une clé d’accès (passkey) remplace le mot de passe et résiste au phishing.', 'Lire l’article passkeys et MFA'],
   'p8-nuage':['Une copie dans le nuage aide, mais gardez aussi une sauvegarde hors ligne, et testez la restauration.', 'Lire l’article sur les sauvegardes'],
   'p8-bouclier':['Quelques en-têtes HTTP demandent au navigateur de protéger les visiteurs d’un site.', 'Analyser des en-têtes de sécurité'],
   'p10-empreinte':['Sur votre téléphone, l’empreinte déverrouille la clé d’accès : elle ne quitte pas l’appareil.', 'Lire l’article passkeys et MFA'],
   'p10-wifi':['Sur un Wi-Fi public, préférez les sites en HTTPS et méfiez-vous des réseaux au nom trop accueillant.', 'Lire l’article Wi-Fi public et VPN'],
   'p10-ordinateur':['Un appareil à jour ferme les failles connues : activez les mises à jour automatiques.', 'Lire l’article sur les mises à jour'],
   'p10-cadenas':['Le labo montre combien de temps tient un mot de passe face à un ordinateur qui essaie tout.', 'Ouvrir le labo de cassage']
  },
  note:'Chaque grille a une seule solution, vérifiée par un solveur. Le record reste dans votre navigateur.'
 },
/*/FR*/
 en: {
  title:'Hidden pixels',
  lead:'The numbers on each row and column tell you how many squares to fill in a row, in order. Once the grid is solved, a security icon appears.',
  size:'Grid size', sizes:{5:'5 × 5', 8:'8 × 8', 10:'10 × 10'},
  sizeD:{5:'To learn the rule: a few minutes.', 8:'A little more thinking.', 10:'For keen players: up to ten minutes or so.'},
  pick:'Choose a grid', gridN:n => `Grid ${n}`, solvedMark:'solved',
  rule:'Example: “3 1” means a block of 3 filled squares, at least one blank square, then a block of 1. Put a cross on the squares you know are blank.',
  tool:'Tool', tFill:'Fill', tCross:'Cross',
  keys:'With the keyboard: arrow keys to move, Space to fill, X for a cross. On a touch screen: long press for a cross. With a mouse: right-click.',
  time:'Time', best:'Best', none:'none', clear:'Clear the grid', next:'Next grid',
  board:'Puzzle grid', colH:(c, k) => `Column ${c}: ${k}`, rowH:(r, k) => `Row ${r}: ${k}`,
  cell:(r, c, st) => `Row ${r}, column ${c}: ${st}`, st:['blank', 'filled', 'cross'], done:'complete',
  cleared:'Grid cleared.', lineOk:(w, n) => `${w} ${n} complete.`, wRow:'Row', wCol:'Column',
  win:(nm, s) => `Well done, grid solved in ${s}: it is ${nm}.`, newBest:'New best time for this grid!',
  sec:s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`,
  reveal:'What the grid was hiding',
  names:{lock:'a padlock', mail:'an envelope', shield:'a shield', check:'a tick', key:'a key', cloud:'a cloud', print:'a fingerprint', wifi:'the Wi-Fi symbol', pc:'a locked computer'},
  about:{
   'p5-cadenas':['A long, unique password for each account is still the first lock.', 'Test a password’s strength'],
   'p5-enveloppe':['SPF, DKIM and DMARC help mail servers spot an email that spoofs your domain.', 'Check SPF, DKIM and DMARC'],
   'p5-bouclier':['A good shield starts with knowing where you stand: the self-assessment takes about ten minutes.', 'Take the self-assessment'],
   'p5-coche':['Two-factor authentication adds a check on top of the password.', 'Read the two-factor authentication sheet'],
   'p8-cadenas':['A long passphrase holds up far better than a short, complicated word.', 'Read the article on long passwords'],
   'p8-cle':['A passkey replaces the password and resists phishing.', 'Read the passkeys and MFA article'],
   'p8-nuage':['A copy in the cloud helps, but keep an offline backup too, and test the restore.', 'Read the article on backups'],
   'p8-bouclier':['A few HTTP headers ask the browser to protect a website’s visitors.', 'Analyse security headers'],
   'p10-empreinte':['On your phone, your fingerprint unlocks the passkey: it never leaves the device.', 'Read the passkeys and MFA article'],
   'p10-wifi':['On public Wi-Fi, stick to HTTPS sites and be wary of networks with names that look too welcoming.', 'Read the public Wi-Fi and VPN article'],
   'p10-ordinateur':['An up-to-date device closes known flaws: turn on automatic updates.', 'Read the article on updates'],
   'p10-cadenas':['The lab shows how long a password holds out against a computer that tries everything.', 'Open the cracking lab']
  },
  note:'Each grid has a single solution, checked by a solver. Your best time stays in your browser.'
 }
};
const g = k => T[L()][k];

/* ---------- 3. État ---------- */
const OK = new Set(PUZZLES.filter(p => solve(...Object.values(cluesOf(toGrid(p.rows))), 2).n === 1).map(p => p.id));   // grilles à solution unique seulement
const list = s => PUZZLES.filter(p => p.size === s && OK.has(p.id));
let size = 5, P = null, R = null, C = null, G = null, focus = [0, 0], tool = 1, t0 = 0, tEnd = 0, timer = 0, newBest = false, won = false;
const records = () => { const r = store.get(BK, {}); return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; };
const bestOf = id => { const b = +records()[id]; return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };
const elapsed = () => t0 ? Math.round(((tEnd || Date.now()) - t0) / 1000) : 0;
function load(p){
  P = p; ({rows: R, cols: C} = cluesOf(toGrid(p.rows)));
  G = R.map(() => Array(C.length).fill(0)); focus = [0, 0]; t0 = 0; tEnd = 0; newBest = false; won = false;
}
const lineDone = (cells, clue) => { const c = clues(cells.map(v => v === 1 ? 1 : 0)); return c.length === clue.length && c.every((x, i) => x === clue[i]); };

/* ---------- 4. Affichage ---------- */
function view(){
  return head(g('title'), g('title'), g('lead'), 'jeu-pixels') + `<div class="wrap game-wrap px-game">
  <div class="px-size" role="group" aria-label="${g('size')}">${SIZES.map(k => `<button type="button" class="alt" data-size="${k}" aria-pressed="${k === size}">${g('sizes')[k]}</button>`).join('')}</div>
  <p class="note px-size-d" id="px-size-d">${g('sizeD')[size]}</p>
  <div class="px-pick" id="px-pick" role="group" aria-label="${g('pick')}"></div>
  <div class="tally px-tally"><div><b id="px-tm">0 s</b><span>${g('time')}</span></div><div><b id="px-best">–</b><span>${g('best')}</span></div>
   <div class="px-tool" role="group" aria-label="${g('tool')}"><button type="button" class="alt" data-tool="1" aria-pressed="true">${g('tFill')}</button><button type="button" class="alt" data-tool="2" aria-pressed="false">${g('tCross')}</button></div>
   <button type="button" class="alt" id="px-clear">${g('clear')}</button></div>
  <div class="px-layout"><div class="px-board"><div class="px-grid" id="px-grid" role="grid" aria-label="${g('board')}"></div><p class="px-keys small muted">${g('keys')}</p></div>
  <div class="px-side"><p class="px-rule">${g('rule')}</p><div class="px-win" id="px-win" hidden></div></div></div>
  <p class="sr" id="px-live" aria-live="polite" aria-atomic="true"></p>
  <p class="note">${g('note')}</p></div>`;
}
const stLabel = (r, c) => g('cell')(r + 1, c + 1, g('st')[G[r][c]]);
function drawPick(){
  const box = $('#px-pick'); if (!box) return;
  box.innerHTML = list(size).map((p, i) => { const b = bestOf(p.id); return `<button type="button" class="alt${b ? ' px-solved' : ''}" data-p="${p.id}" aria-pressed="${p === P}">${g('gridN')(i + 1)}${b ? `<span class="px-ok" aria-hidden="true">✓</span><span class="sr"> (${g('solvedMark')})</span>` : ''}</button>`; }).join('');
}
function drawGrid(){
  const box = $('#px-grid'); if (!box) return;
  const n = C.length;
  box.className = 'px-grid px-g' + n + (won ? ' won' : '');
  const colDone = C.map((k, j) => lineDone(G.map(r => r[j]), k)), rowDone = R.map((k, i) => lineDone(G[i], k));
  const head1 = `<div role="row" class="px-row px-heads"><span role="columnheader" class="px-corner" aria-label="${esc(g('board'))}"></span>${C.map((k, j) => `<span role="columnheader" class="px-ch${colDone[j] ? ' ok' : ''}" aria-label="${esc(g('colH')(j + 1, k.join(' ')))}${colDone[j] ? ', ' + g('done') : ''}">${k.map(x => `<i>${x}</i>`).join('')}</span>`).join('')}</div>`;
  box.innerHTML = head1 + G.map((row, r) => `<div role="row" class="px-row"><span role="rowheader" class="px-rh${rowDone[r] ? ' ok' : ''}" aria-label="${esc(g('rowH')(r + 1, R[r].join(' ')))}${rowDone[r] ? ', ' + g('done') : ''}">${R[r].map(x => `<i>${x}</i>`).join('')}</span>${row.map((v, c) => {
    const tab = focus[0] === r && focus[1] === c ? 0 : -1;
    return `<span role="gridcell" class="px-gc"><button type="button" class="px-c s${v}" data-r="${r}" data-c="${c}" tabindex="${tab}" aria-label="${esc(stLabel(r, c))}"${won ? ' disabled' : ''}></button></span>`;
  }).join('')}</div>`).join('');
}
function drawTally(){
  const el = $('#px-tm'); if (el) el.textContent = g('sec')(elapsed());
  const b = $('#px-best'); if (b){ const v = bestOf(P.id); b.textContent = v ? g('sec')(v) : '–'; }
}
function tick(){
  const el = $('#px-tm'); if (!el || !document.body.contains(el)){ timer = 0; return; }
  el.textContent = g('sec')(elapsed());
  timer = t0 && !tEnd ? setTimeout(tick, 500) : 0;
}
function say(x){ const el = $('#px-live'); if (el){ el.textContent = ''; setTimeout(() => { if (document.body.contains(el)) el.textContent = x; }, 30); } }
function focusCell(){ const b = document.querySelector(`.px-c[data-r="${focus[0]}"][data-c="${focus[1]}"]`); if (b) b.focus(); }
function drawWin(){
  const box = $('#px-win'); if (!box) return;
  if (!won){ box.hidden = true; box.innerHTML = ''; return; }
  const [txt, go] = g('about')[P.id], nm = g('names')[P.ic], s = elapsed();
  const ls = list(size), nx = ls[(ls.indexOf(P) + 1) % ls.length];
  box.hidden = false;
  box.innerHTML = `<span class="kicker">${g('reveal')}</span><p class="px-win-t"><strong>${esc(g('win')(nm, g('sec')(s)))}</strong>${newBest ? ' ' + esc(g('newBest')) : ''}</p><p>${esc(txt)}</p>
   <div class="btns"><a class="btn" href="${esc(P.href)}">${esc(go)}</a>${nx && nx !== P ? `<button type="button" class="alt" id="px-next" data-p="${nx.id}">${g('next')}</button>` : ''}</div>`;
}
function renderAll(){ drawPick(); drawGrid(); drawTally(); drawWin(); if (t0 && !tEnd && !timer) tick(); }

/* ---------- 5. Jeu ---------- */
function set(r, c, v){
  if (won || !G) return;
  const before = [lineDone(G[r], R[r]), lineDone(G.map(x => x[c]), C[c])];
  G[r][c] = G[r][c] === v ? 0 : v;
  if (!t0){ t0 = Date.now(); tick(); }
  if (matches(G, R, C)){
    won = true; tEnd = Date.now();
    G = G.map(row => row.map(x => x === 1 ? 1 : 0));                    // les croix s’effacent : l’icône apparaît seule
    const s = elapsed(), b = bestOf(P.id);
    newBest = !b || s < b;
    if (newBest){ const rec = records(); rec[P.id] = s; store.set(BK, rec); }
    renderAll();
    const w = $('#px-win'); if (w){ w.tabIndex = -1; w.focus({preventScroll: true}); }
    say(g('win')(g('names')[P.ic], g('sec')(s)) + (newBest ? ' ' + g('newBest') : ''));
    return;
  }
  drawGrid(); focusCell();
  const after = [lineDone(G[r], R[r]), lineDone(G.map(x => x[c]), C[c])];
  const msg = [!before[0] && after[0] ? g('lineOk')(g('wRow'), r + 1) : '', !before[1] && after[1] ? g('lineOk')(g('wCol'), c + 1) : ''].filter(Boolean).join(' ');
  if (msg) say(msg);
}
function pickPuzzle(id){
  const p = PUZZLES.find(x => x.id === id && OK.has(x.id)); if (!p) return;
  clearTimeout(timer); timer = 0;
  load(p); renderAll();
}
function setSize(s){
  if (!SIZES.includes(s)) return;
  size = s;
  document.querySelectorAll('.px-size [data-size]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.size === size)));
  const d = $('#px-size-d'); if (d) d.textContent = g('sizeD')[size];
  const ls = list(size), first = ls.find(p => !bestOf(p.id)) || ls[0];
  if (first) pickPuzzle(first.id);
}
/* la grille en cours est gardée en revenant sur la page */
let prevRoute = '';
CY.hooks.push(h => { prevRoute = h; });
function init(){
  if (!P || prevRoute !== 'jeu-pixels' && !t0){ const ls = list(size); load(ls.find(p => !bestOf(p.id)) || ls[0]); }
  $('.px-size').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (b) setSize(+b.dataset.size); });
  $('#px-pick').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) pickPuzzle(b.dataset.p); });
  $('#px-win').addEventListener('click', e => { const b = e.target.closest('#px-next'); if (b){ pickPuzzle(b.dataset.p); focusCell(); } });
  $('.px-tool').addEventListener('click', e => {
    const b = e.target.closest('[data-tool]'); if (!b) return;
    tool = +b.dataset.tool;
    document.querySelectorAll('.px-tool [data-tool]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.tool === tool)));
  });
  $('#px-clear').addEventListener('click', () => { if (!P) return; clearTimeout(timer); timer = 0; load(P); renderAll(); say(g('cleared')); });
  const grid = $('#px-grid');
  /* appui long (doigt ou souris) : croix ; le clic qui suit l’appui long est ignoré */
  let press = 0, longDone = false;
  const cancel = () => { clearTimeout(press); press = 0; };
  grid.addEventListener('pointerdown', e => {
    const b = e.target.closest('.px-c'); if (!b || e.button > 0) return;
    longDone = false; cancel();
    press = setTimeout(() => { press = 0; longDone = true; focus = [+b.dataset.r, +b.dataset.c]; set(focus[0], focus[1], 2); if (navigator.vibrate) try { navigator.vibrate(15); } catch(x){} }, 450);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => grid.addEventListener(ev, cancel));
  grid.addEventListener('click', e => {
    const b = e.target.closest('.px-c'); if (!b) return;
    if (longDone){ longDone = false; return; }
    focus = [+b.dataset.r, +b.dataset.c]; set(focus[0], focus[1], tool);
  });
  grid.addEventListener('contextmenu', e => {
    const b = e.target.closest('.px-c'); if (!b) return;
    e.preventDefault(); cancel();
    if (longDone){ longDone = false; return; }
    focus = [+b.dataset.r, +b.dataset.c]; set(focus[0], focus[1], 2);
  });
  grid.addEventListener('keydown', e => {
    const b = e.target.closest('.px-c'); if (!b) return;
    const n = C.length, r = +b.dataset.r, c = +b.dataset.c;
    const mv = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]}[e.key];
    let to = null;
    if (mv) to = [Math.min(n - 1, Math.max(0, r + mv[0])), Math.min(n - 1, Math.max(0, c + mv[1]))];
    else if (e.key === 'Home') to = [r, 0];
    else if (e.key === 'End') to = [r, n - 1];
    else if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); focus = [r, c]; set(r, c, 1); return; }
    else if (e.key === 'x' || e.key === 'X'){ e.preventDefault(); focus = [r, c]; set(r, c, 2); return; }
    else if (e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); if (G[r][c]){ focus = [r, c]; set(r, c, G[r][c]); } return; }
    if (!to) return;
    e.preventDefault();
    const old = grid.querySelector('.px-c[tabindex="0"]'); if (old) old.tabIndex = -1;
    focus = to; const nb = grid.querySelector(`.px-c[data-r="${to[0]}"][data-c="${to[1]}"]`); if (nb){ nb.tabIndex = 0; nb.focus(); }
  });
  document.querySelectorAll('.px-size [data-size]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.size === size)));
  renderAll();
}
CY.route('jeu-pixels', view, init);
/* pour les contrôles automatiques */
CY.PIXELS = Object.defineProperty(Object.assign({}, Core, {ok: OK}), 'state', {get(){ return {P, G, R, C, won, size}; }});
})();
