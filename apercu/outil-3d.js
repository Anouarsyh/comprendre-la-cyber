/* Outil « Défenses en 3D » (100 % local) : défense en profondeur et réseau segmenté ; version sans 3D (SVG + listes) toujours lisible.
   La 3D (scene3d.js, three.js) n'est chargée que sur cette page. Scénarios illustratifs, pas des statistiques. */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc} = CY;
const L = () => CY.LANG;
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, '\u202f$1').replace(/« /g, '«\u202f') : x;
const mq = q => window.matchMedia && matchMedia(q).matches;
const calm = () => mq('(prefers-reduced-motion: reduce)');
const KEY = 'cyber-3d';

/* ---------- textes ---------- */
const TX = {
 /* lot F6 : textes français dans outil-3d-fr.js et anglais dans outil-3d-en.js (balises data-lang : chacun chargé dans sa langue seulement) */
 get fr(){ return (window.CY_TX || {})['d3Fr'] || {}; },
 get en(){ return (window.CY_TX || {})['d3'] || this.fr; }
};
const s = (k, ...a) => { const v = (TX[L()] || TX.fr)[k]; return typeof v === 'function' ? typo(v(...a)) : typeof v === 'string' ? typo(v) : v; };

/* ---------- logique : qui arrête quoi (indices des couches, de l'extérieur vers le centre) ---------- */
const BY = [[0, 1], [0, 3], [1], [2, 3, 4], [4], [1, 2, 3], [5], [5]];
const st = { tab: 'did', on: [1, 1, 1, 1, 1, 1], m: {priv: 0, seg: 0, bak: 0} };
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') { if (v.tab === 'net') st.tab = 'net'; if (Array.isArray(v.on) && v.on.length === 6) st.on = v.on.map(x => x ? 1 : 0); if (v.m) ['priv', 'seg', 'bak'].forEach(k => st.m[k] = v.m[k] ? 1 : 0); if (v.view === '2d') st.view = '2d'; } } catch(e){}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){} };
const stopOf = i => { for (let k = 0; k < 6; k++) if (st.on[k] && BY[i].includes(k)) return k; return -1; };
/* réseau : nombre d'étapes réussies (0 à 6) */
const reach = () => !st.m.priv ? (!st.m.seg ? (!st.m.bak ? 6 : 5) : 3) : 2;
const outcome = r => r === 2 ? 0 : r === 3 ? 1 : r === 5 ? 2 : 3;

/* ---------- données des scènes ---------- */
const NET = {
  zones: [['inet', -4.7, 0, 1.6, 2.4], ['dmz', -2.4, 0, 1.8, 3], ['off', 0.6, 0, 3, 3.4], ['srv', 3.8, -0.8, 2.2, 2], ['bk', 3.8, 1.6, 2.2, 1.4]],
  nodes: [['inet', 'inet', -4.9, 0, 'cloud'], ['mail', 'dmz', -2.4, -0.9, 'srv'], ['web', 'dmz', -2.4, 1.0, 'srv'], ['pc1', 'off', -0.3, -0.9, 'pc'], ['pc2', 'off', 1.5, -0.9, 'pc'], ['pc3', 'off', 0.6, 1, 'pc'], ['ad', 'srv', 3.3, -1.2, 'srv'], ['files', 'srv', 4.3, -0.4, 'srv'], ['bak', 'bk', 3.8, 1.6, 'srv']],
  links: [['inet', 'mail'], ['inet', 'web'], ['mail', 'pc1'], ['mail', 'pc2'], ['mail', 'pc3'], ['pc1', 'pc2'], ['pc2', 'pc3'], ['pc2', 'ad'], ['pc3', 'files'], ['ad', 'files'], ['files', 'bak'], ['ad', 'bak']],
  walls: [{x: -3.55, z: 0, w: 3, rot: Math.PI / 2, fixed: 1}, {x: -1.2, z: 0, w: 3.2, rot: Math.PI / 2, fixed: 1}, {x: 2.4, z: -0.8, w: 2.2, rot: Math.PI / 2, k: 'seg'}],
  path: [['inet', 'mail'], ['mail', 'pc1'], ['pc1', 'pc2'], ['pc2', 'ad'], ['ad', 'files'], ['files', 'bak']]
};
const didData = () => ({ core: s('core'), layers: s('layers').map(([n], i) => ({name: n, on: !!st.on[i]})), threats: s('threats').map(([n], i) => ({name: n, stop: stopOf(i)})) });
const netData = () => ({
  zones: NET.zones.map(([id, x, z, w, d]) => ({id, name: s('zones')[id], x, z, w, d})),
  nodes: NET.nodes.map(([id, zone, x, z, kind]) => ({id, zone, x, z, kind, name: s('nodes')[id]})),
  links: NET.links, walls: NET.walls.map(w => ({...w, on: w.k ? !!st.m[w.k] : true})),
  path: NET.path, reach: reach(), offline: !!st.m.bak, backup: 'bak'
});

/* ---------- vue simple (SVG) : les couches en anneaux, les attaques posées là où elles s'arrêtent ---------- */
function didSvg(){
  const cx = 160, cy = 160, R = [150, 128, 106, 84, 62, 40];
  const rings = R.map((r, i) => `<circle class="d3-ring${st.on[i] ? '' : ' off'}" style="--k:${i}" cx="${cx}" cy="${cy}" r="${r}"/><text class="d3-rn${st.on[i] ? '' : ' off'}" x="${cx}" y="${cy - r + 13}" text-anchor="middle">${i + 1}</text>`).join('');
  const dots = BY.map((_, i) => { const k = stopOf(i), a = (-90 + 22 + i * 45) * Math.PI / 180, r = k < 0 ? 18 : R[k] + 0; return `<g class="d3-dot${k < 0 ? ' hit' : ''}"><circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="6"/><text x="${(cx + r * Math.cos(a)).toFixed(1)}" y="${(cy + r * Math.sin(a) + 3.5).toFixed(1)}" text-anchor="middle">${String.fromCharCode(65 + i)}</text></g>`; }).join('');
  return `<svg viewBox="0 0 320 320" class="d3-svg" aria-hidden="true">${rings}<circle class="d3-core${BY.some((_, i) => stopOf(i) < 0) ? ' hit' : ''}" cx="${cx}" cy="${cy}" r="16"/>${dots}</svg>`;
}
function netSvg(){
  const r = reach(), X = x => 175 + x * 36, Y = z => 110 + z * 36;
  const hit = new Set(NET.path.slice(0, r).map(p => p[1]));
  const zones = NET.zones.map(([id, x, z, w, d]) => `<rect class="d3-zone" x="${X(x - w / 2)}" y="${Y(z - d / 2)}" width="${w * 36}" height="${d * 36}" rx="8"/><text class="d3-zn" x="${X(x - w / 2) + 6}" y="${Y(z + d / 2) - 6}">${esc(s('zones')[id])}</text>`).join('');
  const P = Object.fromEntries(NET.nodes.map(n => [n[0], [X(n[2]), Y(n[3])]]));
  const links = NET.links.map(([a, b]) => `<line class="d3-link${st.m.bak && (a === 'bak' || b === 'bak') ? ' cut' : ''}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('');
  const path = NET.path.slice(0, r).map(([a, b]) => `<line class="d3-atk" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('');
  const walls = NET.walls.filter(w => w.fixed || st.m[w.k]).map(w => `<line class="d3-wall" x1="${X(w.x)}" y1="${Y(w.z - w.w / 2)}" x2="${X(w.x)}" y2="${Y(w.z + w.w / 2)}"/>`).join('');
  const nodes = NET.nodes.map(([id]) => `<circle class="d3-node${hit.has(id) ? ' hit' : ''}${id === 'bak' && st.m.bak ? ' safe' : ''}" cx="${P[id][0]}" cy="${P[id][1]}" r="7"/>`).join('');
  return `<svg viewBox="0 0 350 220" class="d3-svg net" aria-hidden="true">${zones}${links}${path}${walls}${nodes}</svg>`;
}

/* ---------- listes (la version accessible, toujours affichée) ---------- */
function didPanel(){
  const hits = BY.filter((_, i) => stopOf(i) < 0).length;
  return `<h3 class="d3-h">${s('didH')}</h3><p class="muted">${s('didLead')}</p>
  <p class="d3-score${hits ? ' bad' : ''}" id="d3-score">${s('score', hits, BY.length)}</p>
  <h4 class="d3-sh">${s('layersH')}</h4>
  <ul class="d3-layers">${s('layers').map(([n, d], i) => `<li><button type="button" class="d3-tog" data-l="${i}" aria-pressed="${!!st.on[i]}"><span class="d3-n" aria-hidden="true">${i + 1}</span><span><b>${esc(typo(n))}</b><small>${esc(typo(d))}</small></span><span class="d3-st">${st.on[i] ? s('on') : s('off')}</span></button></li>`).join('')}</ul>
  ${st.on.some(x => !x) ? `<p><button type="button" class="alt d3-all" id="d3-all">${s('allOn')}</button></p>` : ''}
  <h4 class="d3-sh">${s('threatsH')}</h4>
  <ol class="d3-threats">${s('threats').map(([n, d], i) => { const k = stopOf(i); return `<li class="${k < 0 ? 'hit' : ''}"><span class="d3-ab" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span><b>${esc(typo(n))}</b> <span class="d3-res">${k < 0 ? s('reach') : s('stopBy', k + 1) + ' (' + esc(typo(s('layers')[k][0])) + ')'}</span><small>${esc(typo(d))}</small></span></li>`; }).join('')}</ol>`;
}
function netPanel(){
  const r = reach();
  return `<h3 class="d3-h">${s('netH')}</h3><p class="muted">${s('netLead')}</p>
  <p class="d3-score${r === 6 ? ' bad' : ''}" id="d3-score">${s('out')[outcome(r)]}</p>
  <h4 class="d3-sh">${s('meas')}</h4>
  <ul class="d3-layers">${s('m').map(([k, n, d]) => `<li><button type="button" class="d3-tog" data-m="${k}" aria-pressed="${!!st.m[k]}"><span><b>${esc(typo(n))}</b><small>${esc(typo(d))}</small></span><span class="d3-st">${st.m[k] ? s('on') : s('off')}</span></button></li>`).join('')}</ul>
  <h4 class="d3-sh">${s('stepsH')}</h4>
  <ol class="d3-steps">${s('steps').map((x, i) => { const b = i === r && r < 6, done = i < r; return `<li class="${done ? 'hit' : b ? 'stop' : 'no'}"><span class="d3-ab" aria-hidden="true">${i + 1}</span><span>${esc(typo(x))} <span class="d3-res">${done ? s('done') : b ? s('blocked') : s('notReached')}</span>${b ? `<small>${esc(typo(s('stepBlock')[i]))}</small>` : ''}</span></li>`; }).join('')}</ol>
  <p class="muted d3-note">${s('netNote')}</p>`;
}

/* ---------- vue (lot F6 : gabarit unique, v2/outil.js ; verdict en mot + icône ; maquettes et calculs inchangés) ---------- */
function verdict3d(){
  if (st.tab === 'did'){ const k = BY.filter((_, i) => stopOf(i) < 0).length; CY.tverdict(k ? 'bad' : 'ok', k ? s('did', k, BY.length) : s('none'), s('didS', k)); return; }
  const o = outcome(reach()); CY.tverdict(['ok', 'ok', 'warn', 'bad'][o], s('net')[o], s('out')[o]);
}
function view(){
  return CY.tpage('outil-3d', s('T'), s('Lead'), [
  '',
  `<div class="d3-wrap"><div class="d3-bar">
    <div class="d3-tabs" role="tablist" aria-label="${esc(s('tabs'))}">${[['did', s('tDid')], ['net', s('tNet')]].map(([k, n], i) => `<button type="button" role="tab" id="d3-tab-${k}" data-t="${k}" aria-controls="d3-panel" aria-selected="${st.tab === k}" tabindex="${st.tab === k ? 0 : -1}"${i === 0 ? ' data-t6-main' : ''}>${esc(n)}</button>`).join('')}</div>
    <div class="d3-view" role="group" aria-label="${esc(s('view'))}" id="d3-view" hidden><button type="button" data-v="3d" aria-pressed="true">${s('v3d')}</button><button type="button" data-v="2d" aria-pressed="false">${s('v2d')}</button><button type="button" id="d3-pause" aria-pressed="false">${s('pause')}</button></div>
  </div>
  <div class="d3-grid" id="d3-panel" role="tabpanel" aria-labelledby="d3-tab-${st.tab}">
    <div class="d3-stage-col">
      <div class="d3-stage" id="d3-stage"><div class="d3-flat" id="d3-flat">${st.tab === 'did' ? didSvg() : netSvg()}</div></div>
      <div class="d3-load" id="d3-load" hidden><button type="button" class="btn" id="d3-go">${s('load')}</button><small id="d3-weight"></small></div>
      <p class="d3-help muted" id="d3-help">${s('help')}</p>
      <p class="d3-msg" id="d3-msg" role="status"></p>
      <p class="sr" id="d3-live" aria-live="polite"></p>
    </div>
    <div class="d3-side" id="d3-side">${st.tab === 'did' ? didPanel() : netPanel()}</div>
  </div></div>`,
  '', '',
  `<p class="d3-illus">${s('illus')}</p>`], {todo: s('todo')});
}

/* ---------- chargement de la 3D ---------- */
const KB = 140;
let api = null, loadP = null, obs = null;
let gl2 = null;
const webgl = () => { if (gl2 !== null) return gl2; try { const g = window.WebGL2RenderingContext && document.createElement('canvas').getContext('webgl2'); gl2 = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch(e){ gl2 = false; } return gl2; };
const saveData = () => !!(navigator.connection && navigator.connection.saveData) || mq('(prefers-reduced-data: reduce)');
const small = () => mq('(max-width: 720px)') || mq('(pointer: coarse)');
function dispose(){ if (api){ try { api.dispose(); } catch(e){} api = null; } if (obs){ obs.disconnect(); obs = null; } }
function msg(x){ const m = $('#d3-msg'); if (m) m.textContent = x || ''; }
function flat(){ const f = $('#d3-flat'); if (f){ f.hidden = !!api; f.innerHTML = st.tab === 'did' ? didSvg() : netSvg(); } }
function start3d(){
  const stage = $('#d3-stage'); if (!stage || api) return;
  $('#d3-load').hidden = true; msg(s('loading'));
  loadP = loadP || import('./scene3d.js?v=' + (document.querySelector('script[src*="outil-3d.js"]')?.src.split('v=')[1] || '1'));
  loadP.then(mod => {
    const st2 = $('#d3-stage'); if (!st2 || api || st.view === '2d') return;
    const me = mod.mount(st2, { calm: calm(), low: small(), onLost: () => { if (api !== me) return; dispose(); stage3d(false); flat(); msg(s('fail')); } });
    api = me; api.show(st.tab, st.tab === 'did' ? didData() : netData());
    stage3d(true); flat(); msg(''); setView(true); paused = false; pauseBtn();
    obs = new MutationObserver(() => api && api.theme()); obs.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  }).catch(e => { console.error('[outil-3d]', e); loadP = null; dispose(); flat(); msg(navigator.onLine === false ? s('offline') : s('fail')); });
}
/* la scène n'est un arrêt de tabulation (flèches pour tourner) que si la 3D est affichée */
function stage3d(on){
  const el = $('#d3-stage'); if (!el) return;
  el.classList.toggle('is3d', on);
  if (on){ el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', s('sceneLbl')); }
  else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
}
let paused = false;
function pauseBtn(){ const b = $('#d3-pause'); if (b){ b.hidden = !api || calm(); b.setAttribute('aria-pressed', String(paused)); } }
function setView(is3d){
  const v = $('#d3-view'); if (!v) return; v.hidden = false;
  v.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.v === '3d') === is3d)));
  $('#d3-help').hidden = !is3d;
  pauseBtn();
}
function refresh(rebuild, say){
  const side = $('#d3-side'); if (!side) return;
  const f = document.activeElement && document.activeElement.closest('#d3-side') ? (document.activeElement.dataset.l != null ? '[data-l="' + document.activeElement.dataset.l + '"]' : document.activeElement.dataset.m ? '[data-m="' + document.activeElement.dataset.m + '"]' : document.activeElement.id ? '#' + document.activeElement.id : '') : '';
  side.innerHTML = st.tab === 'did' ? didPanel() : netPanel();
  if (f){ const el = side.querySelector(f) || side.querySelector('.d3-tog'); if (el) el.focus(); }
  flat();
  if (api) rebuild ? api.show(st.tab, st.tab === 'did' ? didData() : netData()) : api.update(st.tab === 'did' ? didData() : netData());
  if (say){ const lv = $('#d3-live'), sc = $('#d3-score'); if (lv && sc){ lv.textContent = ''; setTimeout(() => { lv.textContent = sc.textContent; }, 60); } }
  save();
  verdict3d();
}

function init(){
  dispose();
  const tabs = [...document.querySelectorAll('.d3-tabs [role=tab]')];
  const pick = k => { st.tab = k; tabs.forEach(b => { const on = b.dataset.t === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); $('#d3-panel').setAttribute('aria-labelledby', 'd3-tab-' + k); refresh(true); };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(b.dataset.t));
    b.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n.dataset.t); });
  });
  $('#d3-side').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l != null){ const i = +b.dataset.l; st.on[i] = st.on[i] ? 0 : 1; refresh(false, true); }
    else if (b.dataset.m){ st.m[b.dataset.m] = st.m[b.dataset.m] ? 0 : 1; refresh(false, true); }
    else if (b.id === 'd3-all'){ st.on = [1, 1, 1, 1, 1, 1]; refresh(false, true); const f = $('#d3-side .d3-tog'); if (f) f.focus(); }
  });
  $('#d3-view').addEventListener('click', e => {
    if (e.target.closest('#d3-pause')){ paused = !paused; if (api) api.pause(paused); pauseBtn(); return; }
    const b = e.target.closest('[data-v]'); if (!b) return;
    if (b.dataset.v === '2d'){ st.view = '2d'; dispose(); stage3d(false); flat(); setView(false); }
    else { delete st.view; start3d(); }
    save();
  });
  $('#d3-go').addEventListener('click', () => { delete st.view; save(); start3d(); });
  verdict3d();
  if (!webgl()){ msg(s('no3d')); return; }
  if (st.view === '2d'){ setView(false); return; }
  if (saveData() || small()){ $('#d3-load').hidden = false; $('#d3-weight').textContent = s('loadNote', KB); $('#d3-help').hidden = true; return; }
  start3d();
}
CY.route('outil-3d', view, init);
/* quitter la page libère la carte graphique */
CY.hooks.push(h => { if (h !== 'outil-3d') dispose(); });
})();
