/* =========================================================
   Jeu pédagogique « Arrêtez la chaîne d'attaque » (#jeu-attaque).
   Le jeu (sept étapes de la Cyber Kill Chain, une parade à choisir à chaque
   étape) était dans app.js ; il est ici, chargé seulement sur cette page.
   Nouveau : un plan de la PME fictive montre où passe l'attaque.
   - Vue simple (par défaut, et seule vue sans WebGL 2) : un schéma SVG.
     Chaque bonne parade dresse un mur à l'endroit où elle agit ; l'attaque
     s'arrête au premier mur sur son trajet.
   - Vue 3D (sur demande) : la même scène, dessinée par scene3d.js (maquette
     « réseau segmenté » de la page « Défenses en 3D ») et three.js hébergé
     sur le site (vendor/three-r187.min.js, ≈ 140 Ko compressés). Rien n'est
     chargé tant que le visiteur ne le demande pas.
   Mouvement réduit : aucune animation automatique (schéma fixe, 3D posée).
   Les textes du jeu sont dans ui-text.js, les étapes dans data.js (CHAIN).
   ========================================================= */
{
const {$, esc, head, t, D} = CY;
const L = () => CY.LANG;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- le plan de la PME : zones, machines, trajet de l'attaque (une étape = un saut) ---------- */
const NET = {
  zones: [['inet', -4.4, 0, 2.2, 4], ['dmz', -2.0, 0, 1.8, 3.4], ['off', 0.6, 0, 2.6, 3.2], ['srv', 3.4, 0, 1.8, 2.4]],
  nodes: [['atk', 'inet', -4.4, -1.3, 'cloud'], ['arm', 'inet', -4.4, 0, 'cloud'], ['c2', 'inet', -4.4, 1.3, 'cloud'],
          ['web', 'dmz', -2.0, -0.9, 'srv'], ['mail', 'dmz', -2.0, 0.9, 'srv'],
          ['pc', 'off', 0.0, 0.6, 'pc'], ['boot', 'off', 1.3, -0.6, 'pc'], ['data', 'srv', 3.4, 0, 'srv']],
  links: [['atk', 'web'], ['arm', 'mail'], ['mail', 'pc'], ['pc', 'boot'], ['boot', 'c2'], ['boot', 'data'], ['pc', 'data']],
  /* étapes 1 à 7 : reconnaissance, armement, livraison, exploitation, installation, commande et contrôle, actions sur l'objectif */
  path: [['atk', 'web'], ['web', 'arm'], ['arm', 'mail'], ['mail', 'pc'], ['pc', 'boot'], ['boot', 'c2'], ['boot', 'data']]
};
const P = Object.fromEntries(NET.nodes.map(n => [n[0], [n[2], n[3]]]));
/* un mur par étape, au milieu du saut, perpendiculaire au trajet */
const WALLS = NET.path.map(([a, b]) => {
  const [x1, z1] = P[a], [x2, z2] = P[b], dx = x2 - x1, dz = z2 - z1, n = Math.hypot(dx, dz) || 1;
  return {x: (x1 + x2) / 2, z: (z1 + z2) / 2, w: 0.9, rot: Math.atan2(dx, dz), px: -dz / n, pz: dx / n};
});
const TX = {
/*FR*/
 fr: {
  mapT:'Le plan de la PME', mapL:'Chaque bonne parade dresse un mur à l’endroit où elle agit. L’attaque s’arrête au premier mur sur son trajet.',
  zones:{inet:'Internet', dmz:'Zone exposée', off:'Bureaux', srv:'Serveurs'},
  nodes:{atk:'Attaquant', arm:'Atelier de l’attaquant', c2:'Serveur de commande', web:'Site public', mail:'Messagerie', pc:'Poste comptable', boot:'Démarrage du poste', data:'Données'},
  view:'Affichage du plan', flat:'Vue simple', d3:'Vue 3D', pause:'Pause', no3d:'Vue 3D indisponible sur cet appareil : le schéma montre la même chose.',
  loadNote:kb => `La vue 3D télécharge environ ${kb} Ko, une seule fois.`, loading:'Chargement de la vue 3D…',
  fail:'La vue 3D n’a pas pu s’afficher : retour à la vue simple.', offline:'Hors connexion : la vue 3D n’est pas encore enregistrée. Le schéma reste disponible.',
  help:'Faites glisser pour tourner la maquette, ou utilisez les flèches du clavier quand elle est sélectionnée.',
  sceneLbl:'Maquette 3D de la PME. Flèches pour tourner la vue.',
  st:{start:'L’attaque n’a pas commencé.', go:n => `L’attaque a franchi ${n} étape${n > 1 ? 's' : ''} sur 7.`, stop:(n, e) => `L’attaque est arrêtée à l’étape ${n} (${e}).`, end:'L’attaque est allée jusqu’aux données.'},
  walls:n => n ? `${n} mur${n > 1 ? 's' : ''} de défense dressé${n > 1 ? 's' : ''}.` : 'Aucun mur de défense pour l’instant.'
 },
/*/FR*/
 en: {
  mapT:'The business map', mapL:'Each good defence puts up a wall where it acts. The attack stops at the first wall on its path.',
  zones:{inet:'Internet', dmz:'Exposed zone', off:'Offices', srv:'Servers'},
  nodes:{atk:'Attacker', arm:'Attacker’s workshop', c2:'Command server', web:'Public website', mail:'Mail', pc:'Accounts PC', boot:'PC start-up', data:'Data'},
  view:'Map display', flat:'Simple view', d3:'3D view', pause:'Pause', no3d:'3D view not available on this device: the diagram shows the same thing.',
  loadNote:kb => `The 3D view downloads about ${kb} KB, only once.`, loading:'Loading the 3D view…',
  fail:'The 3D view could not be shown: back to the simple view.', offline:'Offline: the 3D view is not saved yet. The diagram is still available.',
  help:'Drag to turn the model, or use the arrow keys when it is selected.',
  sceneLbl:'3D model of the business. Arrow keys turn the view.',
  st:{start:'The attack has not started.', go:n => `The attack has passed ${n} step${n > 1 ? 's' : ''} out of 7.`, stop:(n, e) => `The attack is stopped at step ${n} (${e}).`, end:'The attack reached the data.'},
  walls:n => n ? `${n} defence wall${n > 1 ? 's' : ''} up.` : 'No defence wall yet.'
 }
};
const s = (k, ...a) => { const v = TX[L()][k]; return typeof v === 'function' ? v(...a) : v; };

/* ---------- état du jeu ---------- */
let cIdx = 0, cPicks = [];
const effective = k => cPicks[k] && D().CHAIN[k].stop !== false;
/* étape où l'attaque s'arrête (indice), sinon le nombre d'étapes franchies */
const reach = () => { const f = cPicks.findIndex((_, k) => effective(k)); return f >= 0 ? f : cPicks.length; };
const stopped = () => cPicks.some((_, k) => effective(k));
const mapData = () => ({
  zones: NET.zones.map(([id, x, z, w, d]) => ({id, name: s('zones')[id], x, z, w, d})),
  nodes: NET.nodes.map(([id, zone, x, z, kind]) => ({id, zone, x, z, kind, name: s('nodes')[id]})),
  links: NET.links, walls: WALLS.map((w, k) => ({x: w.x, z: w.z, w: w.w, rot: w.rot, on: effective(k)})),
  path: NET.path, reach: reach(), offline: false, backup: ''
});

/* ---------- vue simple (SVG) ---------- */
const X = x => 200 + x * 36, Y = z => 84 + z * 36;
function svgMap(){
  const r = reach(), stop = stopped(), hit = new Set(NET.path.slice(0, r).map(p => p[1]));
  const zones = NET.zones.map(([id, x, z, w, d]) => `<rect class="gc-zone" x="${X(x - w / 2)}" y="${Y(z - d / 2)}" width="${w * 36}" height="${d * 36}" rx="8"/><text class="gc-zn" x="${X(x - w / 2) + 6}" y="${Y(z - d / 2) + 13}">${esc(s('zones')[id])}</text>`).join('');
  const links = NET.links.map(([a, b]) => `<line class="gc-link" x1="${X(P[a][0])}" y1="${Y(P[a][1])}" x2="${X(P[b][0])}" y2="${Y(P[b][1])}"/>`).join('');
  const seg = ([a, b], f = 1) => { const [x1, z1] = P[a], [x2, z2] = P[b]; return [X(x1), Y(z1), X(x1 + (x2 - x1) * f), Y(z1 + (z2 - z1) * f)].map(v => v.toFixed(1)); };
  const done = NET.path.slice(0, r).map(p => { const [a, b, c, d] = seg(p); return `<line class="gc-atk" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; }).join('');
  const part = stop ? (() => { const [a, b, c, d] = seg(NET.path[r], 0.45); return `<line class="gc-atk gc-part" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/><circle class="gc-halt" cx="${c}" cy="${d}" r="5"/>`; })() : '';
  const walls = WALLS.map((w, k) => effective(k) ? `<line class="gc-wall" x1="${X(w.x - w.px * w.w / 2).toFixed(1)}" y1="${Y(w.z - w.pz * w.w / 2).toFixed(1)}" x2="${X(w.x + w.px * w.w / 2).toFixed(1)}" y2="${Y(w.z + w.pz * w.w / 2).toFixed(1)}"/>` : '').join('');
  const nums = NET.path.map((p, k) => { const [a, b, c, d] = seg(p, 0.5); return `<text class="gc-num${k < cPicks.length ? (effective(k) ? ' ok' : ' ko') : ''}" x="${(+c + (k === 1 ? -9 : 9)).toFixed(1)}" y="${(+d - 5).toFixed(1)}" text-anchor="middle">${k + 1}</text>`; }).join('');
  const nodes = NET.nodes.map(([id, , x, z, kind]) => `<g class="gc-node${hit.has(id) ? ' hit' : ''} k-${kind}"><circle cx="${X(x)}" cy="${Y(z)}" r="${kind === 'cloud' ? 8 : 7}"/><text x="${X(x)}" y="${Y(z) + 19}" text-anchor="middle">${esc(s('nodes')[id])}</text></g>`).join('');
  return `<svg viewBox="0 0 360 172" class="gc-svg${calm() ? '' : ' live'}" aria-hidden="true">${zones}${links}${done}${part}${walls}${nums}${nodes}</svg>`;
}
function status(){
  const C = D().CHAIN, r = reach(), w = cPicks.filter((_, k) => effective(k)).length;
  const a = stopped() ? s('st').stop(r + 1, esc(C[r].etape)) : r >= C.length ? s('st').end : r ? s('st').go(r) : s('st').start;
  return `${a} ${s('walls', w)}`;
}

/* ---------- vue 3D, sur demande ---------- */
const KB = 140;
let api = null, loadP = null, obs = null, want3d = false, paused = false, gl2 = null;
const webgl = () => { if (gl2 !== null) return gl2; try { const g = window.WebGL2RenderingContext && document.createElement('canvas').getContext('webgl2'); gl2 = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch(e){ gl2 = false; } return gl2; };
const small = () => matchMedia('(max-width: 720px)').matches || matchMedia('(pointer: coarse)').matches;
function dispose(){ if (api){ try { api.dispose(); } catch(e){} api = null; } if (obs){ obs.disconnect(); obs = null; } stage3d(false); }
function msg(x){ const m = $('#gc-msg'); if (m) m.textContent = x || ''; }
function stage3d(on){
  const el = $('#gc-stage'); if (!el) return;
  el.classList.toggle('is3d', on);
  if (on){ el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', s('sceneLbl')); }
  else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
}
function buttons(){
  const v = $('#gc-view'); if (!v) return;
  v.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.v === '3d') === want3d)));
  const p = $('#gc-pause'); if (p){ p.hidden = !api || calm(); p.setAttribute('aria-pressed', String(paused)); }
  const h = $('#gc-help'); if (h) h.hidden = !api;
}
function start3d(){
  const stage = $('#gc-stage'); if (!stage || api) return;
  msg(s('loading'));
  const v = (document.querySelector('script[src*="game-chaine.js"]')?.getAttribute('src') || '').split('v=')[1] || '1';
  loadP = loadP || import('./scene3d.js?v=' + v);
  loadP.then(mod => {
    const st = $('#gc-stage'); if (!st || api || !want3d) return;
    const me = mod.mount(st, {calm: calm(), low: small(), onLost: () => { if (api !== me) return; want3d = false; dispose(); flat(); buttons(); msg(s('fail')); }});
    api = me; paused = false; api.show('net', mapData());
    stage3d(true); flat(); msg(''); buttons();
    obs = new MutationObserver(() => api && api.theme()); obs.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  }).catch(e => { console.error('[jeu-attaque 3D]', e); loadP = null; want3d = false; dispose(); flat(); buttons(); msg(navigator.onLine === false ? s('offline') : s('fail')); });
}
function flat(){ const f = $('#gc-flat'); if (f){ f.hidden = !!api; if (!api) f.innerHTML = svgMap(); } }
function mapUpdate(){
  flat();
  if (api) api.update(mapData());
  const c = $('#gc-cap'); if (c) c.textContent = status();
}

/* ---------- le jeu (inchangé, repris de app.js) ---------- */
function viewChain(){
  return head(t('chK'), t('chT'), t('chL'), 'jeu-attaque') + `<div class="wrap gc-wrap" style="padding-bottom:48px"><div class="gc-play" id="cg"></div>
  <aside class="gc-map" aria-labelledby="gc-h"><div class="gc-map-h"><h2 id="gc-h">${s('mapT')}</h2>
   <div class="gc-view" id="gc-view" role="group" aria-label="${s('view')}"${webgl() ? '' : ' hidden'}><button type="button" data-v="2d" aria-pressed="true">${s('flat')}</button><button type="button" data-v="3d" aria-pressed="false" aria-describedby="gc-kb">${s('d3')}</button><button type="button" id="gc-pause" aria-pressed="false" hidden>${s('pause')}</button></div></div>
   <p class="small muted gc-lead">${s('mapL')}</p>
   <div class="gc-stage" id="gc-stage"><div class="gc-flat" id="gc-flat"></div></div>
   <p class="gc-cap" id="gc-cap" aria-live="polite"></p>
   <p class="small muted" id="gc-kb">${webgl() ? s('loadNote', KB) : s('no3d')}</p><p class="small muted" id="gc-help" hidden>${s('help')}</p><p class="small" id="gc-msg" role="status"></p>
  </aside></div>`;
}
function drawChain(){
  const C = D().CHAIN;
  /* réussite ou échec dit aussi en texte (pas seulement par la couleur) */
  const nodes = C.map((st, k) => `<div class="${k < cPicks.length ? (cPicks[k] ? 'ok' : 'ko') : k === cIdx ? 'now' : ''}">${k + 1}. ${esc(st.etape)}${k < cPicks.length ? ` <span aria-hidden="true">${cPicks[k] ? '✓' : '✗'}</span><span class="vp-sr">${cPicks[k] ? t('chOkSr') : t('chKoSr')}</span>` : ''}</div>`).join('');
  const g = $('#cg');
  if (cIdx >= C.length){
    /* l’armement se passe chez l’attaquant : la bonne réponse y est juste, mais elle n’arrête pas l’attaque */
    const n = cPicks.filter(Boolean).length, first = cPicks.findIndex((x, k) => x && C[k].stop !== false);
    g.innerHTML = `<div class="chain">${nodes}</div><div class="result"><div class="big">${n} / ${C.length}</div><div>${first < 0 ? t('chLost') : t('chWon')(first + 1, esc(C[first].etape))}</div></div><p class="note">${t('chSrc')}</p><div class="btns" style="margin-top:16px"><button type="button" id="c-again">${t('again')}</button></div>`;
    mapUpdate();
    return;
  }
  const st = C[cIdx], answered = cPicks.length > cIdx;
  g.innerHTML = `<div class="chain">${nodes}</div><span class="kicker">${t('chStep')(cIdx + 1, esc(st.etape))}</span><p style="font-size:19px;max-width:60ch">${esc(st.sc)}</p>
  ${answered ? '' : `<div class="choices">${st.ch.map((c, k) => `<button type="button" data-k="${k}">${esc(c)}</button>`).join('')}</div>`}<div id="c-fb"></div>`;
  if (answered) chainFeedback(cPicks[cIdx]);
  mapUpdate();
}
/* Lot 0-bis (accessibilité) : le focus va sur « Suivant », qui lit le verdict et l'explication (aria-describedby) */
function chainFeedback(good){
  const C = D().CHAIN, st = C[cIdx];
  $('#c-fb').innerHTML = `<div class="fb${good ? '' : ' bad'}"><p id="c-fb-v" style="margin:0"><strong>${good ? t('chGood') : t('chBad')}</strong> ${t('chAns')} ${esc(st.ch[st.ok])}.</p><p id="c-fb-w" style="margin:8px 0 12px">${esc(st.ex)}</p><button type="button" id="c-next" aria-describedby="c-fb-v c-fb-w">${cIdx + 1 < C.length ? t('chNext') : t('chEnd')}</button></div>`;
}
/* le routeur redessine la page au changement de langue : la partie en cours est gardée */
let prevRoute = '';
CY.hooks.push(h => { if (h !== 'jeu-attaque'){ want3d = false; dispose(); } prevRoute = h; });
function initChain(){
  dispose();
  if (prevRoute !== 'jeu-attaque'){ cIdx = 0; cPicks = []; want3d = false; }
  $('#cg').addEventListener('click', ev => {
    if (ev.target.id === 'c-again'){ cIdx = 0; cPicks = []; drawChain(); return; }
    if (ev.target.id === 'c-next'){ cIdx++; drawChain(); return; }
    const b = ev.target.closest('[data-k]'); if (!b || cPicks.length > cIdx) return;
    const st = D().CHAIN[cIdx], good = +b.dataset.k === st.ok;
    cPicks.push(good); drawChain();
    $('#c-next').focus();
  });
  $('#gc-view').addEventListener('click', e => {
    if (e.target.closest('#gc-pause')){ paused = !paused; if (api) api.pause(paused); buttons(); return; }
    const b = e.target.closest('[data-v]'); if (!b) return;
    if (b.dataset.v === '2d'){ want3d = false; dispose(); flat(); msg(''); }
    else if (!api){ want3d = true; start3d(); }
    buttons();
  });
  drawChain();
  if (want3d && webgl()) start3d();
  buttons();
}
CY.route('jeu-attaque', viewChain, initChain);
CY.CHAINE = {NET, mapData, reach, svgMap};
}
