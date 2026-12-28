/* v3/jeu-fin.js · phase 4, jeux (P4-17, P4-18) : HUD unifié (les compteurs des 21 jeux prennent une même forme et bougent quand leur valeur
   change ; classes et attributs seulement, aucun élément ajouté dans la zone de jeu) et écran de fin animé (score qui compte, record battu,
   bons réflexes, Rejouer / Jeu suivant), et mise en scène des parties (apparition, réussite, erreur, carte qui se retourne). Chargé par v3/jeu-scene.js au clic sur « Jouer », au premier geste dans la zone ou à la fin. */
(() => {
if (!window.CY || CY.JFX) return;
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), FR = () => CY.LANG !== 'en';
const TX = {fr: ['Nouveau record !', 'Les bons réflexes', 'Jeu suivant', 'Votre meilleur résultat sur cet appareil.'], en: ['New best!', 'Good habits to keep', 'Next game', 'Your best result on this device.']};
const u = i => TX[FR() ? 'fr' : 'en'][i];
const ORD = [['jeu-lumi', 'jeu-faisceau', 'jeu-serpent', 'jeu-parefeu', 'jeu-morpion', 'jeu-code', 'jeu-cablage', 'jeu-pixels', 'jeu-cesar', 'jeu-bits', 'jeu-memoire', 'jeu-mots-meles', 'jeu-mot'], ['jeu-phishing', 'jeu-config', 'jeu-maison', 'jeu-crise', 'jeu-verifier', 'jeu-ia', 'jeu-fraude', 'jeu-triage', 'jeu-attaque']];
const next = id => { const L = ORD.find(l => l.includes(id)); return L ? L[(L.indexOf(id) + 1) % L.length] : null; };
const ez = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
/* ---------- HUD unifié ---------- */
const HS = '.g2-hud, .sn-hud, .mn-hud, .tally, .ia-hud, #pf-hud, .tr-hud, #p-of, #cr-heure, #cr-jauges, .mot-grid, .prog, .fd-h, .chain, .cfg-game > .small.muted';
const KIND = [['vies', /vies|lives|❤/i], ['record', /record|best|meilleur/i], ['temps', /temps|time|heure|hour|\d\s?s$/i], ['essais', /essai|tries|coups|moves|restant|left/i], ['niveau', /niveau|level|vague|wave|manche|round|jour|day|semaine|week|message|réplique|line|question/i], ['serie', /série|streak|combo/i], ['score', /score|points|résolu|solved|trouvé|found|vous|you|appareils|devices|pts/i]];
const kind = s => (KIND.find(([, r]) => r.test(s)) || ['autre'])[0];
const SOLO = '#p-of, #cr-heure, .mot-grid, .prog, .fd-h, .chain, .cfg-game > .small.muted, #cr-jauges';
const memo = new Map(); let hmo = null, hq = 0, gameId = '';
const items = h => h.matches(SOLO) ? [h] : [...h.children].filter(e => !/^(BUTTON|LABEL|SELECT|INPUT|SVG)$/i.test(e.tagName) && !e.querySelector('button, input, select') && (e.textContent || '').trim());
function value(h, e){
  if (h.matches('.mot-grid')) return String(h.querySelectorAll('.mot-c.s0, .mot-c.s1, .mot-c.s2').length);
  if (h.matches('#cr-jauges')) return [...h.querySelectorAll('[aria-valuenow]')].map(m => m.getAttribute('aria-valuenow')).join('|');
  if (h.matches('.prog')) { const d = h.firstElementChild; return d && d.style ? d.style.width : ''; }
  if (h.matches('.chain')) return String(h.querySelectorAll('.ok, .ko').length);
  const v = e.querySelector('b') || e; return (v.textContent || '').trim();
}
function hud(){
  const z = document.getElementById('g7-zone'); if (!z) return;
  z.querySelectorAll(HS).forEach((h, hi) => {
    if (!h.classList.contains('c-hud')) h.classList.add('c-hud');
    items(h).forEach((e, i) => {
      const solo = h.matches(SOLO), v = e.querySelector('b') || e;
      if (!e.dataset.hk) e.dataset.hk = h.matches('.mot-grid') ? 'essais' : h.matches('#cr-jauges, .prog, .chain') ? 'niveau' : kind(e.textContent || '');
      if (!solo && v !== e && !e.hasAttribute('data-hk-i')) e.setAttribute('data-hk-i', '');
      const key = gameId + ':' + hi + ':' + i, val = value(h, e), old = memo.get(key);
      memo.set(key, val);
      if (old == null || old === val || calm()) return;
      const tg = solo ? h : v, n0 = parseFloat(old), n1 = parseFloat(val), down = (e.dataset.hk === 'vies' || e.dataset.hk === 'essais') && n1 < n0;
      e.dataset.hkChange = down ? 'moins' : 'plus';
      if (tg.animate && !h.matches('.prog, .mot-grid')) tg.animate(down ? [{transform: 'none'}, {transform: 'translateX(-4px)'}, {transform: 'translateX(4px)'}, {transform: 'translateX(-2px)'}, {transform: 'none'}] : [{transform: 'scale(1)'}, {transform: 'scale(1.18)', offset: .35}, {transform: 'scale(1)'}], {duration: down ? 380 : 340, easing: 'ease-out'});
      clearTimeout(e._hk); e._hk = setTimeout(() => { delete e.dataset.hkChange; }, 700);
    });
  });
}
function start(id){
  if (hmo) hmo.disconnect(); hmo = null; memo.clear(); gameId = id || '';
  const z = document.getElementById('g7-zone'); if (!z || !('MutationObserver' in window)) return;
  hud();
  seen.clear(); z.querySelectorAll(CARD + ', ' + FB).forEach(e => seen.add(key(e)));
  hmo = new MutationObserver(M => { try { stage(M); } catch (e) {} if (!hq) hq = (window.requestAnimationFrame || setTimeout)(() => { hq = 0; if (!z.isConnected){ if (hmo) hmo.disconnect(); hmo = null; return; } hud(); }); });
  hmo.observe(z, {subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['aria-valuenow', 'style', 'class']});
}
/* ---------- mise en scène des parties (P4-24) : apparition, réussite, erreur, carte qui se retourne ; rendu seulement ---------- */
const CARD = '.mail, .ia-card, .cfg-card, .fd-step, .tr-card, .cr-carte, .gc-stage, .result';
const FB = '.fb, .vf-msg, .tr-msg, .cr-ev, .cr-delta, .cr-ret, .hist li';
const HIT = /(^|\s)(ok|win|good|found|done|pok)(\s|$)/, MISS = /(^|\s)(ko|bad|wrong|err|miss|lose|perdu)(\s|$)/;
const seen = new Set(); let nAn = 0;
const key = e => String(e.className || '').split(' ')[0] + '|' + (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, e.matches(CARD) ? 80 : 140);   /* une carte garde sa clé quand sa réponse s'ajoute à la fin : elle ne se retourne qu'au cas suivant */
const anim = (e, k, d) => { if (nAn > 14 || !e.animate || calm()) return; nAn++; e.animate(k, {duration: d, easing: 'cubic-bezier(.2,.7,.2,1)'}); };
const FLIP = [{opacity: 0, transform: 'perspective(900px) rotateY(-70deg)'}, {opacity: 1, transform: 'perspective(900px) rotateY(0)'}];
const IN = [{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'none'}];
const POP = [{transform: 'scale(1)'}, {transform: 'scale(1.07)', offset: .4}, {transform: 'scale(1)'}];
const SHAKE = [{transform: 'none'}, {transform: 'translateX(-6px)'}, {transform: 'translateX(5px)'}, {transform: 'translateX(-3px)'}, {transform: 'none'}];
function stage(muts){
  nAn = 0; const z = document.getElementById('g7-zone'); if (!z) return;
  for (const m of muts){
    if (m.type === 'childList') m.addedNodes.forEach(n => { if (n.nodeType !== 1) return;
      [n, ...n.querySelectorAll(CARD + ', ' + FB)].forEach(e => { if (!e.matches || !e.matches(CARD + ', ' + FB) || !z.contains(e)) return; const k = key(e); if (seen.has(k)) return; seen.add(k);
        if (e.matches(CARD)) anim(e, FLIP, 460); else anim(e, MISS.test(e.className) ? SHAKE : IN, MISS.test(e.className) ? 420 : 320); }); });
    else if (m.type === 'attributes' && m.attributeName === 'class' && m.target.nodeType === 1){ const e = m.target, o = m.oldValue || '', c = e.className || '';
      if (typeof c !== 'string' || e.closest('.c-hud')) continue;
      if (/(^|\s)p[XO](\s|$)/.test(c) && !/(^|\s)p[XO](\s|$)/.test(o)) anim(e, [{transform: 'scale(.4)', opacity: 0}, {transform: 'scale(1.1)', opacity: 1, offset: .7}, {transform: 'scale(1)', opacity: 1}], 300);
      else if (HIT.test(c) && !HIT.test(o)) anim(e, POP, 380); else if (MISS.test(c) && !MISS.test(o)) anim(e, SHAKE, 400); }
  }
  if (seen.size > 400) seen.clear();
}
/* ---------- écran de fin ---------- */
function fin(o, b, rec, id){
  if (!b || !id) return;
  const sec = document.getElementById('g7-end');
  if (sec){ sec.classList.remove('c-fin-on'); void sec.offsetWidth; sec.classList.add('c-fin-on'); }
  const sc = b.querySelector('.c-g7-sc b'), m = sc && /^(\d{1,7})(\D.*)?$/.exec(sc.textContent.trim());
  if (m && +m[1] > 0 && !calm() && window.requestAnimationFrame){
    const n = +m[1], f = document.createElement('span'); f.className = 'c-fin-n'; f.setAttribute('aria-hidden', 'true'); sc.parentNode.insertBefore(f, sc); sc.classList.add('c-fin-cache');
    const t0 = performance.now(), D = Math.min(1100, 380 + n * 6);
    const tick = now => { if (!f.isConnected) return; const k = Math.min(1, (now - t0) / D); f.textContent = Math.round(n * ez(k)) + (m[2] || ''); if (k < 1) requestAnimationFrame(tick); else { f.remove(); sc.classList.remove('c-fin-cache'); } };
    f.textContent = '0' + (m[2] || ''); requestAnimationFrame(tick);
  }
  if (rec && !b.querySelector('.c-fin-rec')){ const p = document.createElement('p'); p.className = 'c-fin-rec'; p.setAttribute('role', 'status'); p.innerHTML = `<b>${CY.esc(u(0))}</b> <span>${CY.esc(u(3))}</span>`; const s0 = b.querySelector('.c-g7-sc'); b.insertBefore(p, s0 ? s0.nextSibling : b.firstChild); }
  const T = CY.JFIN && CY.JFIN[FR() ? 'fr' : 'en'], L = T && T[id], bt = b.querySelector('.c-g7-btns');
  if (L && !b.querySelector('.c-fin-rx')){ const d = document.createElement('div'); d.className = 'c-fin-rx'; d.innerHTML = `<h3>${CY.esc(u(1))}</h3><ul>${L.map(s => `<li>${CY.esc(s)}</li>`).join('')}</ul>`; b.insertBefore(d, bt); }
  const nx = next(id), it = nx && CY.item && CY.item(nx);
  if (it && bt && !bt.querySelector('.c-fin-next')){ const a = document.createElement('a'); a.className = 'c-cta2 c-fin-next'; a.href = it.href; a.textContent = `${u(2)} : ${it.t} `; const s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); s.textContent = '→'; a.appendChild(s); bt.appendChild(a); }
}
CY.hooks.push(h => { if (!/^jeu-/.test(h) && hmo){ hmo.disconnect(); hmo = null; } });
CY.JFX = {start, fin, hud, next, ORD, stage};
})();
