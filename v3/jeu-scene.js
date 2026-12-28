/* v3/jeu-scene.js · phase 4, jeux (P4-15 à P4-21) : écran-titre animé de chaque jeu (une scène en canevas par jeu, v3/jsc/<jeu>.js,
   demandée avec la page du jeu), transition « Jouer », vignettes vivantes des catégories. HUD unifié et écran de fin : v3/jeu-fin.js,
   chargé au clic sur « Jouer », au premier geste dans la zone de jeu ou à la fin de partie. Détails : DECISIONS.md. */
(() => {
if (!window.CY || CY.JSC) return;
const RM = '(prefers-reduced-motion: reduce)', calm = () => !!(window.matchMedia && matchMedia(RM).matches), FR = () => CY.LANG !== 'en';
const TX = {fr: ['Mettre l’animation en pause', 'Relancer l’animation'], en: ['Pause the animation', 'Play the animation']};
const u = i => TX[FR() ? 'fr' : 'en'][i];
const ICO = ['<path d="M8 5v14M16 5v14"/>', '<path d="M7 4.5v15l12-7.5z"/>'];
const ME = document.currentScript, V = ((ME && /\?[^#]*/.exec(ME.getAttribute('src') || '')) || [''])[0];
function colors(el){
  const cs = getComputedStyle(el), v = (k, d) => (cs.getPropertyValue(k) || '').trim() || d;
  return {bg: v('--bg', 'ivory'), creux: v('--bg-creux', 'linen'), surf: v('--surface', 'white'), haute: v('--surface-haute', 'white'), text: v('--text', 'black'), text2: v('--text-2', 'dimgray'), line: v('--line', 'gainsboro'), line2: v('--line-strong', 'darkgray'),
    acc: v('--u-accent', 'seagreen'), teinte: v('--u-teinte', 'honeydew'), usurf: v('--u-surface', 'honeydew'), bleu: v('--bleu', 'royalblue'), bleuT: v('--bleu-teinte', 'aliceblue'), ok: v('--succes', 'seagreen'), ko: v('--erreur', 'firebrick'), warn: v('--alerte', 'darkgoldenrod'), info: v('--info', 'steelblue')};
}
/* ---------- primitives de dessin (espace virtuel 320 × 180), passées aux scènes ---------- */
let x = null;
const PI2 = 6.2832, S_ = Math.sin, C_ = Math.cos;
const A = a => { x.globalAlpha = a < 0 ? 0 : a > 1 ? 1 : a; };
const st = (c, w) => { x.strokeStyle = c; x.lineWidth = w || 2; };
const fl = c => { x.fillStyle = c; };
const pl = (p, c, w, f) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1]); if (f){ fl(c); x.fill(); } else { st(c, w); x.stroke(); } };
const ci = (X, Y, r, c, w) => { x.beginPath(); x.arc(X, Y, r > 0 ? r : 0, 0, PI2); if (w){ st(c, w); x.stroke(); } else { fl(c); x.fill(); } };
const rc = (X, Y, w, h, r, c, lw) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); if (lw){ st(c, lw); x.stroke(); } else { fl(c); x.fill(); } };
const tx = (s, X, Y, z, c) => { fl(c); x.font = `700 ${z}px ui-monospace, monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
const cy = (t, p) => (t % p + p) % p / p;
const ez = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const grad = (a, b, h) => { const g = x.createLinearGradient ? x.createLinearGradient(0, 0, 0, h || 180) : null; if (g && g.addColorStop){ g.addColorStop(0, a); g.addColorStop(1, b); return g; } return b; };
const bg = (a, b) => { fl(grad(a, b)); x.fillRect(0, 0, 320, 180); };
const glow = (X, Y, r, c) => { A(.14); ci(X, Y, r, c); A(.22); ci(X, Y, r * .6, c); A(1); };
const sparks = (n, X, Y, R, t, c) => { for (let k = 0; k < n; k++){ const a = k * 2.4 + 1, p = cy(t + k / n, 1); A(1 - p); ci(X + C_(a) * R * p, Y + S_(a) * R * p, 1.8 * (1 - p) + .4, c); } A(1); };
const star = (X, Y, r, c, t) => { x.beginPath(); for (let k = 0; k < 10; k++){ const a = k / 10 * PI2 + t, q = k % 2 ? r * .65 : r; x.lineTo(X + C_(a) * q, Y + S_(a) * q * .8); } fl(c); x.fill(); };
const flip = (X, Y, w, h, k, back, face) => { const s = C_(k * Math.PI); x.save(); x.translate(X + w / 2, Y); x.scale(Math.abs(s) < .02 ? .02 : Math.abs(s), 1); x.translate(-w / 2, 0); (s > 0 ? back : face)(w, h); x.restore(); };
const pkt = (X, Y, c, hi) => { rc(X - 7, Y - 5, 14, 10, 2, c); pl([X - 6, Y - 4, X, Y + 1, X + 6, Y - 4], hi, 1.4); };
const env = (X, Y, w, h, C) => { rc(X, Y, w, h, 6, C.haute); rc(X, Y, w, h, 6, C.line2, 1.5); };
const lines = (X, Y, n, w, C, hl, k) => { for (let i = 0; i < n; i++){ const ww = w * (.55 + (i * 37 % 40) / 100); if (i === hl){ A(.35 + .5 * k); rc(X - 3, Y + i * 13 - 5, ww + 6, 10, 3, C.warn); A(1); } rc(X, Y + i * 13 - 2, ww, 4, 2, i === hl && k > .5 ? C.ko : C.line2); } };
const K = {get x(){ return x; }, A, st, fl, pl, ci, rc, tx, cy, ez, grad, bg, glow, sparks, star, flip, pkt, env, lines, PI2, S_, C_};
/* ---------- scènes : une par jeu, demandées à la première vue (v3/jsc/<jeu>.js) ---------- */
const R = {}, ASK = {}, ID = /^jeu-[a-z-]{2,20}$/, FIX = 3.4;
const SC = new Set(); let raf = 0, paused = false, last = 0;
function def(id, f){ if (!ID.test(id) || typeof f !== 'function') return; R[id] = f; SC.forEach(s => { if (s.id === id){ s.col = null; if (!s.on) paint(s, FIX); } }); }
function want(id){
  if (R[id] || ASK[id] || !ID.test(id)) return;
  const s = document.createElement('script'); ASK[id] = s;
  s.src = 'v3/jsc/' + id + '.js' + V; s.async = true;
  s.onerror = () => s.remove();
  document.body.appendChild(s);
}
/* un seul IntersectionObserver pour toutes les scènes, créé au chargement du module */
const IOS = 'IntersectionObserver' in window ? new IntersectionObserver(E => E.forEach(e => SC.forEach(s => { if (s.box === e.target && !s.mini){ s.vis = e.isIntersecting; if (!s.vis && !s.kick) s.rest = false; sync(s); } }))) : null;
const coarse = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
function paint(s, t){
  const cv = s.cv, c = cv.getContext && cv.getContext('2d'); if (!c || !c.fillRect) return;
  const w = s.box.clientWidth || 320, h = s.box.clientHeight || 180, r = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)){ cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  if (!s.col) s.col = colors(s.box);
  x = c; const k = Math.min(w / 320, h / 180), ox = (w - 320 * k) / 2, oy = (h - 180 * k) / 2;
  x.setTransform(r, 0, 0, r, 0, 0); x.globalAlpha = 1; fl(s.col.surf); x.fillRect(0, 0, w, h);
  x.setTransform(r * k, 0, 0, r * k, r * ox, r * oy);
  const L = s.kick ? Math.min(1, (t - s.kick) / .7) : 0;
  if (L){ x.translate(160, 90); x.scale(1 + ez(L) * .06, 1 + ez(L) * .06); x.translate(-160, -90); }
  try { if (R[s.id]) R[s.id](t, s.col, K); else bg(s.col.usurf, s.col.surf); } catch (e) {}
  if (L && L < 1){ A(1 - L); ci(160, 90, 20 + ez(L) * 170, s.col.acc, 4); sparks(14, 160, 90, 160, L, s.col.acc); A(1); }
  x.lineCap = 'butt'; x.globalAlpha = 1;
}
function loop(now){
  raf = 0; const t = now / 1000;
  if (coarse() && now - last < 30){ sched(); return; }
  last = now; let more = false;
  SC.forEach(s => { if (!s.box.isConnected){ drop(s); return; } if (s.on){ paint(s, t - s.t0); more = true; if (s.kick && t - s.t0 - s.kick > .8){ s.kick = 0; sync(s); } } });
  if (more) sched();
}
const sched = () => { if (!raf && window.requestAnimationFrame) raf = requestAnimationFrame(loop); };
function sync(s){
  const on = !calm() && !paused && s.vis && !document.hidden && s.box.isConnected && (!s.rest || !!s.kick);
  if (on && s.t0 == null) s.t0 = (performance.now() / 1000) - FIX;
  s.on = on; if (on) sched();
  if (s.pb){ s.pb.setAttribute('aria-label', u(+paused)); s.pb.title = u(+paused); s.pb.setAttribute('aria-pressed', String(paused)); s.pb.innerHTML = `<svg class="c-jt-i" viewBox="0 0 24 24" aria-hidden="true">${ICO[+paused]}</svg>`; }
  s.box.dataset.jtOn = on ? '1' : '0';
}
function drop(s){ if (IOS) IOS.unobserve(s.box); if (s.cv.parentNode) s.cv.remove(); if (s.pb && s.pb.parentNode) s.pb.remove(); delete s.box.dataset.jtOn; SC.delete(s); }
function mount(box, id, mini){
  if (!box || !ID.test(id)) return null;
  SC.forEach(s => { if (s.box === box) drop(s); });
  want(id);
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'c-jt-cv'; box.appendChild(cv);
  const s = {box, cv, id, vis: false, on: false, t0: null, kick: 0, rest: false, mini};
  SC.add(s);
  if (calm() || !window.requestAnimationFrame){ paint(s, FIX); box.dataset.fixe = ''; return s; }
  if (!mini){ const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'c-jt-pause'; box.appendChild(pb); s.pb = pb; pb.addEventListener('click', () => { paused = !paused; SC.forEach(sync); }); }
  if (mini) s.vis = true;
  else if (IOS) IOS.observe(box);
  sync(s); paint(s, FIX);
  return s;
}
document.addEventListener('visibilitychange', () => SC.forEach(sync));
if (window.MutationObserver) new MutationObserver(() => SC.forEach(s => { s.col = null; if (!s.on) paint(s, FIX); })).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']});
if (window.matchMedia){ const q = matchMedia(RM), f = () => SC.forEach(s => { sync(s); if (!s.on) paint(s, FIX); }); if (q && q.addEventListener) q.addEventListener('change', f); }
/* ---------- HUD et fin de partie : v3/jeu-fin.js, à la demande ; record : clé du jeu changée pendant la partie ---------- */
const gid = () => { const d = window.document, g = d && d.getElementById('g7'); return g && g.dataset ? g.dataset.game || '' : ''; };
const REC = {'jeu-lumi': 'lumi', 'jeu-faisceau': 'faisceau', 'jeu-serpent': 'serpent', 'jeu-parefeu': 'parefeu', 'jeu-code': 'cassecode', 'jeu-cablage': 'cablage-', 'jeu-pixels': 'pixels', 'jeu-cesar': 'cesar', 'jeu-bits': 'bits', 'jeu-memoire': 'memoire', 'jeu-mots-meles': 'motsmeles', 'jeu-config': 'config-record', 'jeu-crise': 'crise', 'jeu-maison': 'maison', 'jeu-verifier': 'verifier-record', 'jeu-ia': 'ia-record', 'jeu-triage': 'triage-record'};
const recs = id => { const p = REC[id]; let s = ''; if (!p) return s; try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k && k.indexOf('cyber-' + p) === 0) s += k + '=' + localStorage.getItem(k) + ';'; } } catch (e) {} return s; };
let finAsk = null, snapV = '';
const fin = () => finAsk || (finAsk = window.CYLazy && CYLazy.need ? CYLazy.need('jfin').then(() => { try { if (CY.JFX && window.document) CY.JFX.start(gid()); } catch (e) {} }, () => {}) : Promise.resolve());
function wrapG(){
  if (typeof CY.gend !== 'function' || CY.gend.jsc) return;
  const g0 = CY.gend, g1 = o => { g0(o); try { const id = gid(), b = document.getElementById('g7-end-b'), was = snapV;
    setTimeout(() => { if (!b || !b.isConnected) return; const now = recs(id), rec = !!REC[id] && now !== was; snapV = now; fin().then(() => { try { if (CY.JFX && b.isConnected) CY.JFX.fin(o, b, rec, id); } catch (e) {} }); }, 0); } catch (e) {} };
  g1.jsc = true; CY.gend = g1;
}
wrapG();
/* ---------- « Jouer » : la scène s'élance, la zone s'allume ; la zone entière dans l'écran quand elle y tient (centrée, après le défilement du gabarit) ---------- */
function play(id){
  const z = document.getElementById('g7-zone'), s = [...SC].find(q => !q.mini && q.id === id);
  fin();
  if (s && s.on){ s.kick = (performance.now() / 1000) - s.t0; s.rest = true; sched(); }
  if (z && !calm() && z.animate) z.animate([{opacity: .55, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)'});
  if (z){ z.dataset.g7On = ''; const H = window.innerHeight || 0, zh = z.getBoundingClientRect ? z.getBoundingClientRect().height : 0; if (H && zh && zh <= H - 160 && z.scrollIntoView) z.scrollIntoView({block: 'center', behavior: calm() ? 'auto' : 'smooth'}); }
}
document.addEventListener('click', e => { const p = e.target.closest && e.target.closest('[data-g7-play]'); if (p && gid()) play(gid()); });
['pointerdown', 'keydown', 'focusin'].forEach(ev => document.addEventListener(ev, e => { if (!finAsk && e.target && e.target.closest && e.target.closest('#g7-zone')) fin(); }, {passive: true, capture: true}));
/* ---------- vignettes des catégories : la scène de l'écran-titre, au survol ou au focus ---------- */
const mini = (box, id) => calm() ? null : mount(box, id, true);
const unmini = box => SC.forEach(s => { if (s.box === box && s.mini) drop(s); });
function route(h){
  SC.forEach(s => { if (!s.box.isConnected) drop(s); });
  finAsk = null;
  if (!/^jeu-/.test(h)) return;
  wrapG(); snapV = recs(h);
  const hd = document.querySelector('#g7 .c-g7-hd'); if (!hd) return;
  let box = hd.querySelector('[data-jt]'); if (!box){ box = document.createElement('div'); box.className = 'c-g7-ttl'; box.dataset.jt = h; hd.appendChild(box); }
  mount(box, h);
}
CY.hooks.push(route);
CY.JSC = {def, mount, recs, mini, unmini, play, K, R, colors, paint, get paused(){ return paused; }, get scenes(){ return [...SC]; }};
if (CY.here && /^jeu-/.test(CY.here()) && !SC.size) route(CY.here());
})();
