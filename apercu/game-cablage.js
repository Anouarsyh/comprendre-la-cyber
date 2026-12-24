/* =========================================================
   Jeu de détente « Câblage réseau » (EN « Patch the network »).
   Une grille de tuiles de câble (droit, coude, T, embout) : le
   joueur tourne les tuiles pour relier chaque appareil au routeur.
   Chaque grille est un arbre couvrant tiré au hasard depuis le
   routeur, puis mélangé : elle a toujours une solution.
   Record local (moins de coups) par taille. Rien n'est envoyé.
   ========================================================= */
{
const {$, esc, store, head} = CY;
const L = () => CY.LANG;
const BK = n => 'cyber-cablage-' + n;
const SIZES = [4, 5, 6];
const T = {
 fr: {
  back:'← Tous les jeux', kick:'Détente', title:'Câblage réseau',
  lead:'Tournez les tuiles pour relier chaque appareil au routeur. Les câbles s’allument dès qu’ils sont alimentés : quand tout est relié, le réseau est prêt.',
  size:'Grille', sizeOpt:n => `${n} × ${n}`, newg:'Nouvelle grille', moves:'Coups', time:'Temps', devs:'Reliés', best:'Record', none:'–',
  grid:n => `Grille de câblage, ${n} × ${n}`,
  keys:'Touchez une tuile pour la tourner d’un quart de tour. Au clavier : flèches pour passer d’une tuile à l’autre, Entrée ou Espace pour tourner.',
  status:(c, t) => `${c} appareil${c > 1 ? 's' : ''} relié${c > 1 ? 's' : ''} sur ${t}.`,
  win:(m, s) => `Tous les appareils sont reliés au routeur, en ${m} coup${m > 1 ? 's' : ''} et ${s} seconde${s > 1 ? 's' : ''}.`,
  rec:'Nouveau record pour cette taille !', winT:'Réseau câblé !',
  tip:'Le saviez-vous ? Dans une entreprise, le réseau est découpé en segments (serveurs, postes, invités) séparés par des pare-feu, pour qu’un appareil piraté ne puisse pas joindre tout le reste.',
  pos:(r, c) => `Ligne ${r}, colonne ${c}`,
  shape:{end:'embout', straight:'câble droit', corner:'coude', tee:'câble en T', cross:'croisement'},
  dirs:['en haut', 'à droite', 'en bas', 'à gauche'], open:'ouvert', and:' et ',
  router:'routeur, la source', dev:['serveur', 'ordinateur portable', 'imprimante'],
  on:'alimenté', off:'non alimenté'
 },
 en: {
  back:'← All games', kick:'Just for fun', title:'Patch the network',
  lead:'Turn the tiles to connect every device to the router. Cables light up as soon as they are powered: once everything is connected, the network is ready.',
  size:'Grid', sizeOpt:n => `${n} × ${n}`, newg:'New grid', moves:'Moves', time:'Time', devs:'Connected', best:'Best', none:'–',
  grid:n => `Cabling grid, ${n} × ${n}`,
  keys:'Tap a tile to turn it a quarter turn. On a keyboard: arrow keys to move between tiles, Enter or Space to turn.',
  status:(c, t) => `${c} of ${t} device${t > 1 ? 's' : ''} connected.`,
  win:(m, s) => `Every device is connected to the router, in ${m} move${m > 1 ? 's' : ''} and ${s} second${s > 1 ? 's' : ''}.`,
  rec:'New best for this size!', winT:'Network patched!',
  tip:'Did you know? In a company, the network is split into segments (servers, workstations, guests) separated by firewalls, so that a hacked device cannot reach everything else.',
  pos:(r, c) => `Row ${r}, column ${c}`,
  shape:{end:'end cap', straight:'straight cable', corner:'corner', tee:'T cable', cross:'cross'},
  dirs:['up', 'right', 'down', 'left'], open:'open', and:' and ',
  router:'router, the source', dev:['server', 'laptop', 'printer'],
  on:'powered', off:'not powered'
 }
};
const g = k => T[L()][k];
const alive = el => el && document.body.contains(el);
const rnd = n => Math.floor(Math.random() * n);

/* ---------- puzzle: connection masks N = 1, E = 2, S = 4, W = 8 ---------- */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const rotM = (m, k) => { for (let i = 0; i < (k & 3); i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
const bits = m => [0, 1, 2, 3].filter(d => m & (1 << d));
const shapeOf = m => { const b = bits(m); return b.length === 1 ? 'end' : b.length === 3 ? 'tee' : b.length === 4 ? 'cross' : (b[1] - b[0] === 2 ? 'straight' : 'corner'); };

/* a random spanning tree grown from the router (no cell gets more than three cables), so every grid can be solved */
function build(n){
  for (let tries = 0; tries < 500; tries++){
    const N2 = n * n, sol = Array(N2).fill(0), deg = Array(N2).fill(0), inT = Array(N2).fill(false);
    const root = (1 + rnd(n - 2)) * n + 1 + rnd(n - 2);
    const front = [];
    const grow = u => { const x = u % n, y = (u - x) / n; DIRS.forEach(([dx, dy], d) => { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && !inT[Y * n + X]) front.push([u, d, Y * n + X]); }); };
    inT[root] = true; grow(root);
    let count = 1;
    while (front.length){
      /* half the time follow the newest branch, which gives longer cables and fewer dead ends */
      const k = Math.random() < 0.5 ? front.length - 1 : rnd(front.length);
      const [u, d, v] = front[k]; front[k] = front[front.length - 1]; front.pop();
      if (inT[v] || deg[u] >= 3) continue;
      sol[u] |= 1 << d; sol[v] |= 1 << ((d + 2) % 4); deg[u]++; deg[v]++; inT[v] = true; count++; grow(v);
    }
    if (count < N2) continue;
    const devs = sol.map((m, i) => deg[i] === 1 && i !== root ? i : -1).filter(i => i >= 0);
    if (devs.length < n - 1 || devs.length > n + 3) continue;
    const kind = sol.map((m, i) => i === root ? 'router' : devs.includes(i) ? 'dev' : 'cable');
    const dt = sol.map(() => rnd(3));
    let r;
    do { r = sol.map(() => 1 + rnd(3)); } while (solved({n, sol, r, kind, root}).all);
    return {n, sol, r, turns: r.slice(), kind, dt, root, devs: devs.length, moves: 0, t0: 0, t1: 0, won: false, rec: false, f: root};
  }
  return null;
}
const cur = (P, i) => rotM(P.sol[i], P.r[i]);
/* which tiles get power from the router, following cables whose ends meet */
function solved(P){
  const n = P.n, on = Array(n * n).fill(false), q = [P.root];
  on[P.root] = true;
  while (q.length){
    const u = q.pop(), m = cur(P, u), x = u % n, y = (u - x) / n;
    bits(m).forEach(d => { const X = x + DIRS[d][0], Y = y + DIRS[d][1]; if (X < 0 || Y < 0 || X >= n || Y >= n) return;
      const v = Y * n + X; if (!on[v] && (cur(P, v) & (1 << ((d + 2) % 4)))){ on[v] = true; q.push(v); } });
  }
  const c = P.kind.filter((k, i) => k === 'dev' && on[i]).length;
  return {on, c, all: c === P.kind.filter(k => k === 'dev').length};
}

/* ---------- drawing ---------- */
const LINE = ['M12 12V-1', 'M12 12H25', 'M12 12V25', 'M12 12H-1'];
const ICON = {
  router:'<rect class="cb-box" x="5.5" y="8" width="13" height="8" rx="2.2"/><path class="cb-ic" d="M8.5 12h.01M11.5 12h.01M14.5 12h4M8 8 6.5 5M16 8l1.5-3"/>',
  dev:['<rect class="cb-box" x="7" y="5.5" width="10" height="13" rx="1.8"/><path class="cb-ic" d="M9.5 9h5M9.5 12h5M9.5 15h.01"/>',
    '<rect class="cb-box" x="6.5" y="7" width="11" height="8" rx="1.4"/><path class="cb-ic" d="M5 17.5h14"/>',
    '<rect class="cb-box" x="5.5" y="9.5" width="13" height="6.5" rx="1.6"/><path class="cb-ic" d="M8.5 9.5V6.5h7v3M8.5 16v2h7v-2M15.5 12.5h.01"/>']
};
const sides = m => { const d = bits(m).map(k => g('dirs')[k]); return d.length > 1 ? d.slice(0, -1).join(', ') + g('and') + d[d.length - 1] : d[0]; };
function label(P, i, on){
  const n = P.n, m = cur(P, i), k = P.kind[i];
  const what = k === 'router' ? g('router') : k === 'dev' ? g('dev')[P.dt[i]] : g('shape')[shapeOf(m)];
  const s = `${g('pos')(Math.floor(i / n) + 1, i % n + 1)} : ${what}, ${g('open')} ${sides(m)}, ${on ? g('on') : g('off')}`;
  return L() === 'en' ? s.replace(' : ', ': ') : s;
}
function tile(P, i, on){
  const k = P.kind[i];
  const ic = k === 'router' ? ICON.router : k === 'dev' ? ICON.dev[P.dt[i]] : '';
  return `<button type="button" class="cb-t cb-${k}${on ? ' on' : ''}" data-i="${i}" tabindex="${i === P.f ? 0 : -1}" aria-label="${esc(label(P, i, on))}"${P.won ? ' aria-disabled="true"' : ''} style="--t:${P.turns[i]}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="cb-rot">${bits(P.sol[i]).map(d => `<path class="cb-w" d="${LINE[d]}"/><path class="cb-c" d="${LINE[d]}"/>`).join('')}</g>${ic ? `<g class="cb-dev">${ic}</g>` : '<circle class="cb-hub" cx="12" cy="12" r="2.2"/>'}</svg></button>`;
}

/* ---------- state and page ---------- */
let P = null, size = 5, gen = 0, prevRoute = '';
const secs = () => !P || !P.t0 ? 0 : Math.max(0, Math.round(((P.t1 || Date.now()) - P.t0) / 1000));
const best = n => { const b = +store.get(BK(n), 0); return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };

function view(){
  return head(g('kick'), g('title'), g('lead'), 'jeu-cablage') + `<div class="wrap game-wrap" style="padding-bottom:56px"><p><a class="back" href="#jeux">${g('back')}</a></p>
  <div class="cb" id="cb">
   <div class="cb-bar"><label class="cb-size">${g('size')}<select id="cb-n">${SIZES.map(n => `<option value="${n}"${n === size ? ' selected' : ''}>${g('sizeOpt')(n)}</option>`).join('')}</select></label><button type="button" class="alt" id="cb-new">${g('newg')}</button></div>
   <div class="tally cb-hud"><div><b id="cb-mv">0</b><span>${g('moves')}</span></div><div><b id="cb-tm">0 s</b><span>${g('time')}</span></div><div><b id="cb-dv">0</b><span>${g('devs')}</span></div><div><b id="cb-best">${g('none')}</b><span>${g('best')}</span></div></div>
   <div class="panelbox cb-board"><div class="cb-grid" id="cb-grid" role="group" aria-describedby="cb-keys"></div></div>
   <p class="g-msg cb-msg" id="cb-msg" aria-live="polite" aria-atomic="true"></p>
   <div id="cb-win"></div>
   <p class="note" id="cb-keys">${g('keys')}</p>
   <p class="cb-tip">${g('tip')}</p>
  </div></div>`;
}
function hud(st){
  const mv = $('#cb-mv'); if (!mv) return;
  mv.textContent = P.moves;
  $('#cb-dv').textContent = `${st.c}/${P.devs}`;
  const b = best(P.n); $('#cb-best').textContent = b || g('none');
  $('#cb-tm').textContent = secs() + ' s';
}
function winBox(){
  const box = $('#cb-win'); if (!box) return;
  box.innerHTML = P.won ? `<div class="cb-won" role="status"><p><strong>${g('winT')}</strong> ${g('win')(P.moves, secs())}${P.rec ? ` <span class="cb-rec">${g('rec')}</span>` : ''}</p><button type="button" id="cb-again">${g('newg')}</button></div>` : '';
}
function draw(){
  const grid = $('#cb-grid'); if (!grid || !P) return;
  const st = solved(P);
  grid.className = `cb-grid cb-n${P.n}${P.won ? ' won' : ''}`;
  grid.setAttribute('aria-label', g('grid')(P.n));
  grid.innerHTML = P.sol.map((m, i) => tile(P, i, st.on[i])).join('');
  hud(st); winBox();
  $('#cb-msg').textContent = P.won ? '' : g('status')(st.c, P.devs);
}
/* after a turn only the classes and labels change, so the turning tile keeps its focus and its animation */
function refresh(){
  const st = solved(P);
  document.querySelectorAll('#cb-grid .cb-t').forEach(b => {
    const i = +b.dataset.i, on = st.on[i];
    b.classList.toggle('on', on);
    b.style.setProperty('--t', P.turns[i]);
    b.setAttribute('aria-label', label(P, i, on));
    if (P.won) b.setAttribute('aria-disabled', 'true');
  });
  return st;
}
function turn(i){
  if (!P || P.won || !(i >= 0 && i < P.sol.length)) return;
  if (!P.t0) P.t0 = Date.now();
  P.r[i] = (P.r[i] + 1) & 3; P.turns[i]++; P.moves++; P.f = i;
  const st = refresh();
  if (st.all){
    P.won = true; P.t1 = Date.now();
    const b = best(P.n); P.rec = !b || P.moves < b; if (P.rec) store.set(BK(P.n), P.moves);
    $('#cb-grid').classList.add('won');
    winBox();
    $('#cb-msg').textContent = g('winT') + ' ' + g('win')(P.moves, secs()) + (P.rec ? ' ' + g('rec') : '');
  } else $('#cb-msg').textContent = g('status')(st.c, P.devs);
  hud(st);
}
function newGrid(){ P = build(size); draw(); }
function focusTile(i){
  const grid = $('#cb-grid'); if (!grid) return;
  P.f = i;
  grid.querySelectorAll('.cb-t').forEach(b => { b.tabIndex = +b.dataset.i === i ? 0 : -1; });
  const b = grid.querySelector(`.cb-t[data-i="${i}"]`); if (b) b.focus();
}
function clock(g0){
  const el = $('#cb-tm'); if (!alive(el) || g0 !== gen) return;
  if (P && P.t0 && !P.won) el.textContent = secs() + ' s';
  setTimeout(() => clock(g0), 500);
}
/* the router redraws the page when the language changes: the grid in progress is kept and redrawn in the new language */
CY.hooks.push(h => { prevRoute = h; });
function init(){
  if (prevRoute !== 'jeu-cablage' || !P) P = build(size);
  else size = P.n;
  const sel = $('#cb-n'); if (sel) sel.value = String(size);
  draw();
  const grid = $('#cb-grid');
  grid.addEventListener('click', e => { const b = e.target.closest('.cb-t'); if (b) turn(+b.dataset.i); });
  grid.addEventListener('focusin', e => { const b = e.target.closest('.cb-t'); if (b && +b.dataset.i !== P.f) focusTile(+b.dataset.i); });
  grid.addEventListener('keydown', e => {
    const b = e.target.closest('.cb-t'); if (!b || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = P.n, i = +b.dataset.i, x = i % n, y = (i - x) / n;
    const to = {ArrowUp: y > 0 ? i - n : i, ArrowDown: y < n - 1 ? i + n : i, ArrowLeft: x > 0 ? i - 1 : i, ArrowRight: x < n - 1 ? i + 1 : i, Home: y * n, End: y * n + n - 1}[e.key];
    if (to === undefined) return;
    e.preventDefault(); focusTile(to);
  });
  $('#cb-n').addEventListener('change', e => { const v = +e.target.value; if (SIZES.includes(v)){ size = v; newGrid(); } });
  $('#cb-new').addEventListener('click', newGrid);
  $('#cb-win').addEventListener('click', e => { if (e.target.closest('#cb-again')){ newGrid(); focusTile(P.f); } });
  clock(++gen);
}
CY.route('jeu-cablage', view, init);
}
