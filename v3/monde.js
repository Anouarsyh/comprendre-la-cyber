/* v3/monde.js · Phase 4 : moteur partagé des scènes « monde » (globe 3D projeté sur canvas 2D).
   Fonctionnement, réglages, budget : docs/redesign/DECISIONS.md P4-01 à P4-08. */
(function () {
'use strict';
if (!window.CY) return;
const TAU = Math.PI * 2, M = Math, mm = q => matchMedia(q);
const RM = mm('(prefers-reduced-motion: reduce)'), FINE = mm('(hover: hover) and (pointer: fine)'), SMALL = mm('(max-width: 767px)');
const TX = { fr: ['Mettre l’animation en pause', 'Relancer l’animation'], en: ['Pause the animation', 'Play the animation'] };
const ICO = ['<path d="M8 5v14M16 5v14"/>', '<path d="M7 4.5v15l12-7.5z"/>'];
const K = 'spin tilt zoom mesh flow enc threat vuln ring id page scan spark rec arc'.split(' ');
const PRE = {
  accueil: [.09, .42, 1, .55, .8, .3, .7, 0, 1, 0, 0, 0, 0, .3, 1],
  a1: [.06, .34, 1.04, .35, .45, 0, .08, 0, .2, 1, 0, 0, 0, 0, .7],
  a2: [.13, .5, 1, .3, 1, 1, .05, 0, .15, 0, 0, 0, 0, 0, 1.6],
  a3: [.05, .4, 1.08, .45, .45, 0, 1, 1, .35, 0, 0, 0, 0, 0, .9],
  a4: [.08, .46, .9, .5, .5, .3, .55, .15, 1, 0, 0, 0, 0, 1, 1],
  comprendre: [.07, .4, 1, .45, .45, 0, 0, 0, 0, 0, 1, 0, 0, 0, .8],
  pratiquer: [.08, .42, 1, .45, .5, .2, .3, 0, .5, 0, 0, 1, 0, .2, 1],
  jeux: [.1, .44, 1, .4, .7, 0, .12, 0, .3, 0, 0, 0, 1, 0, 1.4],
  'jeux-r': [.06, .4, 1, .45, .45, 0, .4, .35, .5, 0, .5, .5, 0, .2, .9]
};
PRE.outils = PRE.pratiquer; PRE['jeux-d'] = PRE.jeux; PRE.atlas = PRE.accueil;
const ATL = ['accueil', 'a1', 'a2', 'a3', 'a4'];
/* continents (lat., long., rayon) */
const LAND = [[45, -100, 26], [62, -115, 17], [18, -96, 9], [-12, -58, 17], [-34, -64, 10], [50, 12, 13], [60, 40, 15], [6, 20, 21], [-22, 26, 14], [48, 85, 28], [30, 108, 18], [20, 78, 10], [4, 112, 10], [-25, 134, 12], [37, 138, 5], [64, -40, 7]]
  .map(([a, o, r]) => [M.sin(a * M.PI / 180), M.cos(a * M.PI / 180), o * M.PI / 180, M.cos(r * M.PI / 180)]);
const land = (sa, ca, o) => LAND.some(([sb, cb, ob, cr]) => sa * sb + ca * cb * M.cos(o - ob) > cr);
const DASH = [3, 7], DOT = [2, 5], NONE = [];
let paused = false, raf = 0, last = 0;
const live = new Set();
const lbl = () => TX[CY.LANG] || TX.fr;
function hex(v) { const m = /#(\w\w)(\w\w)(\w\w)/.exec(v); return m && [1, 2, 3].map(i => parseInt(m[i], 16)); }
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function rng(s) { return () => (s = s * 16807 % 2147483647) / 2147483647; }
function canvas(s) { const c = document.createElement('canvas'); c.width = c.height = s; return [c, c.getContext('2d')]; }
function glow(c, k) { const [cv, x] = canvas(48); if (!x) return cv; const g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, rgba(c, k)); g.addColorStop(.3, rgba(c, k * .4)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return cv; }

function Scene(el) {
  const box = el.querySelector('.cc-monde__scene') || el, cv = document.createElement('canvas'), ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return null;
  cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
  const hud = el.querySelector('.cc-monde__hud'), cnt = el.querySelector('[data-monde-n]'), kind = el.dataset.monde;
  let pb = el.querySelector('.cc-monde__pause');
  if (!pb) { pb = document.createElement('button'); pb.type = 'button'; pb.className = 'cc-monde__pause' + (hud ? '' : ' cc-monde__pause--icone'); (hud || el).appendChild(pb); }
  pb.addEventListener('click', toggle);
  const P = new Float32Array(K.length), T = new Float32Array(K.length);
  const pick = () => { const k = kind === 'atlas' ? ATL[+el.dataset.mondeEtat || 0] : kind; T.set(PRE[k] || PRE.accueil); };
  pick(); P.set(T);
  let W = 0, H = 0, dpr = 1, R = 0, cx = 0, cy = 0, N = 0, NL = 0, C = {}, S = {}, body = null, vis = false, dead = false, acc = 0, time = 0, yaw = 0, count = 0, cap = 0;
  let X, Y, Z, LON, SX, SY, SD, VX, VZ, st, tt, fl, fg, NH, L, rnd = rng(69621), nextT = 1.2, spawn = 0, flagged = 0;
  const MP = 28, pa = new Int16Array(MP), pbn = new Int16Array(MP), pt = new Float32Array(MP), pv = new Float32Array(MP), pk = new Int8Array(MP), ph = new Float32Array(MP), pw = new Float32Array(MP), on = new Uint8Array(MP);
  const MB = 16, bx = new Float32Array(MB), by = new Float32Array(MB), bt = new Float32Array(MB), bk = new Int8Array(MB);
  const ptr = { x: 0, y: 0, on: false, nx: 0, ny: 0 }, ez = { x: 0, y: 0 };
  let PX = 0, PY = 0, PD = 0, PH = false, VXs = 0, VZs = 0, ca = 1, sa = 0, cb = 1, sb = 0;

  function recolor() {
    const cs = getComputedStyle(el), g = k => hex(cs.getPropertyValue(k)) || [128, 128, 128];
    C = { acc: g('--u-accent'), ink: g('--text'), mute: g('--text-3'), bad: g('--erreur'), ok: g('--succes'), warn: g('--alerte'), surf: g('--surface'), bg: g('--bg-creux') };
    C.light = C.bg[0] * .3 + C.bg[1] * .59 + C.bg[2] * .11 > 128;
    const k = C.light ? .55 : .9;
    S = { acc: glow(C.acc, k), bad: glow(C.bad, k), ok: glow(C.ok, k), warn: glow(C.warn, k) }; S.list = [S.acc, S.warn, S.ok, S.bad];
    ['acc', 'ink', 'mute', 'bad', 'ok', 'warn'].forEach(n => { C[n + 'S'] = rgba(C[n], 1); });
    const [b, x] = canvas(256);
    if (x) { let gr = x.createRadialGradient(128, 128, 92, 128, 128, 128); gr.addColorStop(0, rgba(C.acc, C.light ? .16 : .22)); gr.addColorStop(1, rgba(C.acc, 0)); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
      gr = x.createRadialGradient(104, 92, 8, 128, 128, 102); gr.addColorStop(0, rgba(C.surf, 1)); gr.addColorStop(1, rgba(C.bg, 1)); x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 102, 0, TAU); x.fill(); }
    body = b;
    if (!want()) draw();
  }
  function build(n) {
    N = n; const r = rng(48271), m = n * 4, ga = M.PI * (3 - M.sqrt(5)), cand = [];
    for (let i = 0; i < m; i++) { const y = 1 - 2 * (i + .5) / m, o = (i * ga) % TAU - M.PI, c = M.sqrt(1 - y * y); if (land(y, c, o)) cand.push([c * M.sin(o), y, c * M.cos(o), o]); }
    N = M.min(n, cand.length);
    X = new Float32Array(N); Y = new Float32Array(N); Z = new Float32Array(N); LON = new Float32Array(N); SX = new Float32Array(N); SY = new Float32Array(N); SD = new Float32Array(N);
    VX = new Float32Array(N); VZ = new Float32Array(N); st = new Uint8Array(N); tt = new Float32Array(N); fl = new Float32Array(N); fg = new Uint8Array(N); NH = new Int16Array(N);
    for (let i = 0; i < N; i++) { const p = cand[M.floor((i + r() * .8) * cand.length / N)], x = p[0] + r() * .06 - .03, y = p[1] + r() * .06 - .03, z = p[2] + r() * .06 - .03, n = M.hypot(x, y, z); X[i] = x / n; Y[i] = y / n; Z[i] = z / n; LON[i] = p[3];
      /* 1 relais, 2 compte, 4 page, 8 vulnérable */
      fg[i] = (i % 23 === 5 ? 1 : 0) | (i % 7 === 3 ? 2 : 0) | (i % 3 === 1 ? 4 : 0) | (i % 9 === 4 ? 8 : 0); }
    const lk = [], seen = new Set(), d2 = (a, b) => (X[a] - X[b]) ** 2 + (Y[a] - Y[b]) ** 2 + (Z[a] - Z[b]) ** 2;
    for (let i = 0; i < N; i++) {
      const best = [-1, -1, -1], bd = [9, 9, 9]; let hb = -1, hd = 9;
      for (let j = 0; j < N; j++) { if (j === i) continue; const d = d2(i, j); if (fg[j] & 1 && d < hd) { hd = d; hb = j; }
        for (let k = 0; k < 3; k++) if (d < bd[k]) { bd.splice(k, 0, d); best.splice(k, 0, j); bd.pop(); best.pop(); break; } }
      NH[i] = hb < 0 ? 0 : hb;
      for (let k = 0; k < 3; k++) { const j = best[k]; if (j < 0 || bd[k] > .12) continue; const key = i < j ? i * 4096 + j : j * 4096 + i; if (!seen.has(key)) { seen.add(key); lk.push(i, j); } }
    }
    L = Int16Array.from(lk); NL = lk.length / 2; on.fill(0); st.fill(0); flagged = 0;
  }
  function size() {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return false;
    dpr = M.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && cv.width === M.round(w * dpr)) return false;
    W = w; H = h; cv.width = M.round(W * dpr); cv.height = M.round(H * dpr); cx = W / 2; cy = H / 2;
    const mob = SMALL.matches || !FINE.matches, n = M.max(40, M.min(mob ? 110 : 220, M.round(W * H / 1500)));
    cap = mob ? 1 / 30 : 0;
    if (!X || M.abs(n - N) > 12) build(n);
    return true;
  }
  function projV(x, y, z) { const s = 4 / (4 - z); PX = cx + x * R * s; PY = cy - y * R * s; PD = (z + 1) / 2; PH = z < 0 && x * x + y * y < 1; }
  function proj(x, y, z) { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca; VXs = x1; VZs = y * sb + z1 * cb; projV(x1, y * cb - z1 * sb, VZs); }
  function projAll() {
    const a = yaw + ez.x * .5, b = P[1] + ez.y * .25; ca = M.cos(a); sa = M.sin(a); cb = M.cos(b); sb = M.sin(b);
    R = M.min(W, H) * .34 * P[2];
    for (let i = 0; i < N; i++) {
      proj(X[i], Y[i], Z[i]); let x = PX, y = PY;
      if (ptr.on && PD > .5) { const dx = ptr.x - x, dy = ptr.y - y, k = .14 * M.exp(-(dx * dx + dy * dy) / 9800) * PD; x += dx * k; y += dy * k; }
      SX[i] = x; SY[i] = y; SD[i] = PD; VX[i] = VXs; VZ[i] = VZs;
    }
  }
  function send(a, b, k) {
    if (a === b) return; let s = -1; for (let i = 0; i < MP; i++) if (!on[i]) { s = i; break; } if (s < 0) return;
    const d = M.max(-1, M.min(1, X[a] * X[b] + Y[a] * Y[b] + Z[a] * Z[b])), w = M.acos(d);
    on[s] = 1; pa[s] = a; pbn[s] = b; pt[s] = 0; pk[s] = k; pw[s] = w || .01;
    ph[s] = P[14] * (.05 + .2 * w / M.PI); pv[s] = (k === 2 ? .3 : .42 + rnd() * .3) / M.max(.6, w * 1.4);
  }
  const free = i => !st[i];
  function burst(x, y, k) { let s = 0; for (let i = 1; i < MB; i++) if (bt[i] > bt[s]) s = i; bx[s] = x; by[s] = y; bt[s] = 0; bk[s] = k; }
  function flag(i) { st[i] = 1; tt[i] = 0; flagged++; for (let k = 0, j = 0; k < NL && j < 2; k++) { const o = L[2 * k] === i ? L[2 * k + 1] : L[2 * k + 1] === i ? L[2 * k] : -1; if (o >= 0) { send(i, o, 2); j++; } } }
  function step(dt) {
    time += dt; yaw += dt * P[0];
    for (let k = 0; k < P.length; k++) P[k] += (T[k] - P[k]) * M.min(1, dt * 1.8);
    const e = M.min(1, dt * 2.5); ez.x += (ptr.nx - ez.x) * e; ez.y += (ptr.ny - ez.y) * e;
    spawn -= dt;
    if (spawn <= 0 && NL) { spawn = .3 / (P[4] + .05);
      const r = rnd(), a = M.floor(rnd() * N);
      if (P[9] > .3 && fg[a] & 2 && r < P[9] * .8) { if (free(a)) send(a, NH[a], 3); }
      else { const b = r < .5 ? NH[a] : M.floor(rnd() * N); if (free(a) && free(b)) send(a, b, rnd() < P[5] ? 1 : 0); } }
    nextT -= dt;
    if (nextT <= 0) { nextT = (2.6 + rnd() * 1.8) / M.max(.25, P[6]);
      if (P[6] > .05 && flagged < 2) { for (let k = 0; k < 12; k++) { const i = M.floor(rnd() * N); if (free(i) && !(fg[i] & 1) && SD[i] > .5) { flag(i); break; } } } }
    for (let i = 0; i < N; i++) {
      if (fl[i] > 0) fl[i] -= dt * 1.4;
      if (!st[i]) continue; tt[i] += dt;
      if (st[i] === 1 && tt[i] > 1.7) { st[i] = 2; tt[i] = 0; count++; flagged--; if (cnt) cnt.textContent = count;
        for (let s = 0; s < MP; s++) if (on[s] && pk[s] === 2 && pa[s] === i) { on[s] = 0; burst(SX[i] + (SX[pbn[s]] - SX[i]) * pt[s], SY[i] + (SY[pbn[s]] - SY[i]) * pt[s], 0); } }
      else if (st[i] === 2 && tt[i] > 3.4) { st[i] = 3; tt[i] = 0; if (P[13] > .3) send(NH[i] === i ? 0 : NH[i], i, 4); }
      else if (st[i] === 3 && tt[i] > 1.4 + P[13] * 2.4) { st[i] = 0; tt[i] = 0; }
    }
    for (let s = 0; s < MP; s++) { if (!on[s]) continue; pt[s] += pv[s] * dt; if (pt[s] < 1) continue;
      const b = pbn[s], k = pk[s];
      if (k === 2) { if (P[7] > .5 && fg[b] & 8 && free(b) && flagged < 3) flag(b); else burst(SX[b], SY[b], 0); on[s] = 0; continue; }
      if (k === 3) { fl[pa[s]] = 1; on[s] = 0; continue; }
      if (P[12] > .3) burst(SX[b], SY[b], 1);
      on[s] = 0;
    }
    for (let i = 0; i < MB; i++) bt[i] += dt;
  }
  const lw = w => { ctx.lineWidth = w; };
  function sprite(s, x, y, r, a) { ctx.globalAlpha = a; ctx.drawImage(s, x - r, y - r, r * 2, r * 2); }
  function links(lo, hi, a, col) {
    ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.beginPath();
    for (let k = 0; k < NL; k++) { const i = L[2 * k], j = L[2 * k + 1], d = (SD[i] + SD[j]) / 2; if (d < lo || d >= hi || st[i] === 2 || st[j] === 2) continue; ctx.moveTo(SX[i], SY[i]); ctx.lineTo(SX[j], SY[j]); }
    ctx.stroke();
  }
  let up = false;
  const pen = h => { if (h) up = false; else { up ? ctx.lineTo(PX, PY) : ctx.moveTo(PX, PY); up = true; } };
  function curve(m, v, n) {
    const sv = M.sin(v), cv2 = M.cos(v); up = false;
    for (let k = 0; k <= n; k++) { const u = k / n;
      if (m) { const la = (u - .5) * M.PI, c = M.cos(la); proj(c * sv, M.sin(la), c * cv2); } else proj(cv2 * M.sin(u * TAU), sv, cv2 * M.cos(u * TAU));
      pen(VZs < 0); }
  }
  function arcAt(s, t) { const a = pa[s], b = pbn[s], w = pw[s], sw = M.sin(w) || 1e-4, f0 = M.sin((1 - t) * w) / sw, f1 = M.sin(t * w) / sw, h = 1 + ph[s] * M.sin(M.PI * t);
    proj((X[a] * f0 + X[b] * f1) * h, (Y[a] * f0 + Y[b] * f1) * h, (Z[a] * f0 + Z[b] * f1) * h); }
  function trail(s, t0, t1, n) { up = false; for (let k = 0; k <= n; k++) { arcAt(s, t0 + (t1 - t0) * k / n); pen(PH); } }
  function half(f) { ctx.strokeStyle = C.accS; ctx.setLineDash(DASH); ctx.lineDashOffset = -time * 14; ctx.beginPath(); up = false; for (let k = 0; k <= 64; k++) { ring(k / 64, 1.3); pen(f ? PD < .5 : PD >= .5); } ctx.stroke(); ctx.setLineDash(NONE); }
  function ring(u, rr) { const th = u * TAU, x = M.cos(th) * rr, z0 = M.sin(th) * rr, ri = .25 + P[1] * .35, y = -z0 * M.sin(ri), z = z0 * M.cos(ri); projV(x * .964 + y * .267, y * .964 - x * .267, z); }
  function cage(x, y, r, a) { ctx.beginPath(); for (let k = 0; k <= 6; k++) { const t = a + k / 6 * TAU; k ? ctx.lineTo(x + M.cos(t) * r, y + M.sin(t) * r) : ctx.moveTo(x + M.cos(t) * r, y + M.sin(t) * r); } ctx.stroke(); }
  function draw() {
    if (!W || !X) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.setLineDash(NONE); lw(1);
    projAll();
    const add = C.light ? 'source-over' : 'lighter', rg = P[8], mob = N < 111;
    /* face cachée, puis le globe */
    if (rg > .02) { ctx.globalAlpha = rg * .3; half(0); }
    links(0, .5, P[3] * .35, C.muteS);
    ctx.fillStyle = C.muteS; ctx.globalAlpha = .45; ctx.beginPath();
    for (let i = 0; i < N; i++) if (SD[i] < .5) { ctx.moveTo(SX[i] + 1.2, SY[i]); ctx.arc(SX[i], SY[i], 1.2, 0, TAU); }
    ctx.fill();
    ctx.globalAlpha = .9; ctx.drawImage(body, cx - R * 1.255, cy - R * 1.255, R * 2.51, R * 2.51);
    ctx.strokeStyle = C.inkS; ctx.globalAlpha = C.light ? .1 : .08; ctx.beginPath();
    for (let p = -2; p <= 2; p++) curve(0, p * .5, mob ? 24 : 36);
    for (let m = 0; m < (mob ? 4 : 6); m++) curve(1, m * M.PI / (mob ? 4 : 6), mob ? 16 : 24);
    ctx.stroke();
    /* faisceau */
    const sc = P[11], sw = (time * .9) % TAU;
    if (sc > .02) { ctx.strokeStyle = C.accS; lw(1.5);
      for (let k = 0; k < 3; k++) { ctx.globalAlpha = sc * (.7 - k * .22); ctx.beginPath(); const o = sw - k * .1; up = false; for (let j = 0; j <= 18; j++) { const la = (j / 18 - .5) * M.PI * .94; projV(M.cos(la) * M.sin(o), M.sin(la), M.cos(la) * M.cos(o)); pen(PD < .5); } ctx.stroke(); }
      lw(1); }
    ctx.globalCompositeOperation = add;
    links(.5, .7, P[3] * .4, C.accS); links(.7, .85, P[3] * .6, C.accS); links(.85, 2, P[3] * .85, C.accS);
    if (flagged || count) { ctx.strokeStyle = C.badS; ctx.globalAlpha = .45; ctx.setLineDash(DOT); ctx.beginPath();
      for (let k = 0; k < NL; k++) { const i = L[2 * k], j = L[2 * k + 1]; if ((st[i] === 2 || st[j] === 2) && SD[i] > .5) { ctx.moveTo(SX[i], SY[i]); ctx.lineTo(SX[j], SY[j]); } } ctx.stroke(); ctx.setLineDash(NONE); }
    /* nœuds */
    for (let lv = 0; lv < 3; lv++) { const lo = .5 + lv * .17, hi = lv === 2 ? 2 : lo + .17, r = 1.3 + lv * .55;
      ctx.fillStyle = C.light ? C.accS : C.inkS; ctx.globalAlpha = .45 + lv * .25; ctx.beginPath();
      for (let i = 0; i < N; i++) { const d = SD[i]; if (d < lo || d >= hi || st[i] || (P[10] > .5 && fg[i] & 4) || (P[9] > .5 && fg[i] & 2)) continue; ctx.moveTo(SX[i] + r, SY[i]); ctx.arc(SX[i], SY[i], r, 0, TAU); }
      ctx.fill(); }
    const pulse = .5 + .5 * M.sin(time * 2.4);
    for (let i = 0; i < N; i++) {
      const d = SD[i]; if (d < .5) continue;
      const x = SX[i], y = SY[i], a = (d - .5) * 2, f = fg[i], s = .75 + d * .5;
      if (f & 1) { sprite(S.acc, x, y, 11 * s, .5 * a + .2); ctx.globalAlpha = .4 + a * .6; ctx.strokeStyle = C.accS; ctx.beginPath(); ctx.arc(x, y, 4 * s + pulse * 1.5, 0, TAU); ctx.stroke(); }
      if (P[11] > .05) { let df = M.atan2(VX[i], VZ[i]) - M.atan2(M.sin(sw), M.cos(sw)); df = M.abs(M.atan2(M.sin(df), M.cos(df))); if (df < .3) sprite(S.acc, x, y, 9 * s, P[11] * (1 - df / .3)); }
      if (P[10] > .05 && f & 4) { const lit = M.max(0, M.sin(time * 1.1 + LON[i] * 2 + Y[i] * 3)) ** 3 * P[10];
        if (lit > .05) sprite(S.acc, x, y, 10 * s, lit);
        ctx.globalAlpha = (.35 + lit * .65) * a + .1; ctx.fillStyle = lit > .3 ? C.accS : C.inkS; ctx.strokeStyle = C.inkS; const w = 2.4 * s, hh = 3.2 * s;
        if (lit > .3) ctx.fillRect(x - w, y - hh, w * 2, hh * 2); else { ctx.globalAlpha *= P[10]; ctx.strokeRect(x - w, y - hh, w * 2, hh * 2); } }
      if (P[9] > .05 && f & 2 && !st[i]) { ctx.globalAlpha = P[9] * (.4 + a * .6); ctx.strokeStyle = fl[i] > 0 ? C.okS : C.inkS; lw(1.2);
        ctx.beginPath(); ctx.arc(x, y - 2.2 * s, 1.5 * s, 0, TAU); ctx.moveTo(x + 2.6 * s, y + 2.6 * s); ctx.arc(x, y + 2.6 * s, 2.6 * s, 0, M.PI, true); ctx.stroke(); lw(1);
        if (fl[i] > 0) { ctx.globalAlpha = fl[i]; ctx.beginPath(); ctx.arc(x, y, 6 * s + (1 - fl[i]) * 6, 0, TAU); ctx.stroke(); } }
      if (P[7] > .05 && f & 8 && !st[i]) { const bl = P[7] * (.5 + .5 * M.sin(time * 5 + i)); sprite(S.warn, x, y, 9 * s, bl * .9);
        ctx.globalAlpha = bl; ctx.strokeStyle = C.warnS; ctx.beginPath(); ctx.moveTo(x, y - 4 * s); ctx.lineTo(x + 3.6 * s, y + 2.4 * s); ctx.lineTo(x - 3.6 * s, y + 2.4 * s); ctx.closePath(); ctx.stroke(); }
      if (st[i] === 1) { sprite(S.bad, x, y, 14 * s * (1 + pulse * .4), .9); ctx.globalAlpha = 1; ctx.fillStyle = C.badS; ctx.beginPath(); ctx.arc(x, y, 2.6 * s, 0, TAU); ctx.fill(); }
      else if (st[i] === 2) { ctx.globalAlpha = .7; ctx.fillStyle = C.muteS; ctx.beginPath(); ctx.arc(x, y, 2 * s, 0, TAU); ctx.fill(); }
      else if (st[i] === 3) { sprite(S.ok, x, y, 13 * s, .8); ctx.globalAlpha = 1; ctx.fillStyle = C.okS; ctx.beginPath(); ctx.arc(x, y, 2.4 * s, 0, TAU); ctx.fill(); }
    }
    /* signaux */
    for (let s = 0; s < MP; s++) { if (!on[s]) continue;
      const k = pk[s], t = pt[s], col = k === 2 ? C.badS : k > 2 ? C.okS : C.accS;
      ctx.strokeStyle = col;
      ctx.globalAlpha = k === 1 ? .3 : .12; ctx.setLineDash(k === 1 ? DOT : NONE); ctx.beginPath(); trail(s, 0, 1, 16); ctx.stroke(); ctx.setLineDash(NONE);
      ctx.globalAlpha = .75; lw(k === 2 ? 2 : 1.5); ctx.beginPath(); trail(s, M.max(0, t - .28), t, 9); ctx.stroke(); lw(1);
      arcAt(s, t); if (PH) continue;
      sprite(k === 2 ? S.bad : k > 2 ? S.ok : S.acc, PX, PY, k === 2 ? 12 : 9, .5 + PD * .5);
      ctx.globalAlpha = 1; ctx.fillStyle = k === 2 ? C.badS : C.light ? col : C.inkS;
      if (k === 1) ctx.fillRect(PX - 2.2, PY - 2.2, 4.4, 4.4); else { ctx.beginPath(); ctx.arc(PX, PY, k === 2 ? 2.6 : 1.8, 0, TAU); ctx.fill(); } }
    for (let i = 0; i < MB; i++) { const q = bt[i] / .7; if (q >= 1) continue;
      ctx.globalAlpha = 1 - q; ctx.strokeStyle = bk[i] ? C.warnS : C.badS; ctx.beginPath(); ctx.arc(bx[i], by[i], 3 + q * 16, 0, TAU); ctx.moveTo(bx[i] + 3 + q * 26, by[i]); ctx.arc(bx[i], by[i], 3 + q * 26, 0, TAU); ctx.stroke(); }
    const sk = P[12];
    if (sk > .02) { const SP = S.list;
      for (let j = 0; j < 30; j++) { const th = time * (.25 + (j % 5) * .06) + j * 2.4, inc = (j % 7 - 3) * .33, rr = 1.16 + (j % 4) * .12;
        projV(M.cos(th) * rr, M.sin(th) * M.sin(inc) * rr, M.sin(th) * M.cos(inc) * rr); if (PH) continue;
        sprite(SP[j % 4], PX, PY, 6 + (j % 3) * 2, sk * (.4 + PD * .6)); } }
    /* instruments */
    if (sc > .02) for (let j = 0; j < 2; j++) { const th = time * .35 + j * M.PI, x = M.cos(th) * 1.5, y = j ? -.5 : .55, z = M.sin(th) * 1.3, n = M.hypot(x, y, z);
      projV(x / n, y / n, z / n); const gx = PX, gy = PY, gd = PD; projV(x, y, z); if (PH) continue;
      ctx.globalAlpha = sc * .8; ctx.strokeStyle = C.accS; ctx.setLineDash(DOT); ctx.beginPath(); if (gd > .5) { ctx.moveTo(PX, PY); ctx.lineTo(gx, gy); ctx.ellipse(gx, gy, 7, 3.5, 0, 0, TAU); } ctx.stroke(); ctx.setLineDash(NONE);
      ctx.globalAlpha = sc; ctx.fillStyle = C.inkS; ctx.fillRect(PX - 3, PY - 3, 6, 6); ctx.strokeStyle = C.inkS; ctx.beginPath(); ctx.moveTo(PX - 10, PY); ctx.lineTo(PX + 10, PY); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over';
    /* menaces */
    for (let i = 0; i < N; i++) { if (!st[i] || SD[i] < .45) continue; const x = SX[i], y = SY[i], t = tt[i];
      if (st[i] === 1) { ctx.globalAlpha = .9; ctx.strokeStyle = C.badS; lw(1.5); ctx.beginPath(); ctx.arc(x, y, 26 - M.min(1, t / 1.7) * 14, 0, TAU); ctx.stroke();
        if (t > .9 && rg > .1) { let bxx = 0, byy = 0, bd = 1e9; for (let k = 0; k < 16; k++) { ring(k / 16, 1.3); const d = (PX - x) ** 2 + (PY - y) ** 2; if (PD > .5 && d < bd) { bd = d; bxx = PX; byy = PY; } }
          if (bd < 1e9) { const q = M.min(1, (t - .9) / .5); ctx.strokeStyle = C.accS; ctx.globalAlpha = .8 * rg; ctx.setLineDash(DASH); ctx.lineDashOffset = -time * 40; ctx.beginPath(); ctx.moveTo(bxx, byy); ctx.lineTo(bxx + (x - bxx) * q, byy + (y - byy) * q); ctx.stroke(); ctx.setLineDash(NONE); } } }
      else if (st[i] === 2) { const k = M.min(1, t / .35), fd = t > 2.9 ? M.max(0, 1 - (t - 2.9) / .5) : 1; ctx.strokeStyle = C.accS; ctx.globalAlpha = .9 * fd; lw(1.6); cage(x, y, 6 + k * 9, .52 + time * .4); ctx.globalAlpha = .4 * fd; lw(1); cage(x, y, 6 + k * 15, .52 - time * .25); }
      lw(1); }
    if (P[13] > .3) { ctx.strokeStyle = C.okS; ctx.globalAlpha = (P[13] - .3) * (.5 + .2 * pulse); lw(2); ctx.beginPath(); ctx.arc(cx, cy, R * 1.03, 0, TAU); ctx.stroke(); }
    if (rg > .02) { ctx.globalAlpha = rg * (C.light ? .6 : .5); lw(1.4); half(1); lw(1);
      for (let k = 0; k < 3; k++) { ring((time * .05 + k / 3) % 1, 1.3); sprite(S.acc, PX, PY, 14, rg * (PD > .5 ? .9 : .35)); ctx.globalAlpha = rg * (PD > .5 ? 1 : .4); ctx.fillStyle = C.light ? C.accS : C.inkS; ctx.beginPath(); ctx.arc(PX, PY, 2.2, 0, TAU); ctx.fill(); } }
    ctx.globalAlpha = 1;
  }
  /* image fixe */
  function still() {
    if (!size() && !W) return; P.set(T); rnd = rng(69621); time = 0; on.fill(0); st.fill(0); flagged = 0; bt.fill(9);
    for (let k = 0; k < 120; k++) step(1 / 30);
    st.fill(0); flagged = 0; for (let s = 0; s < MP; s++) if (pk[s] === 2) on[s] = 0; bt.fill(9);
    projAll(); const fr = []; for (let i = 0; i < N && fr.length < 40; i++) if (SD[i] > .72 && !(fg[i] & 1)) fr.push(i);
    if (P[6] > .05 && fr.length > 3) { const a = fr[1], b = fr[fr.length - 2]; st[a] = 2; tt[a] = 1.2; st[b] = 1; tt[b] = 1.25; count = 1; if (cnt) cnt.textContent = '1'; }
    draw();
  }
  function want() { return !dead && !paused && vis && !document.hidden && !RM.matches && W > 0; }
  function tick(dt) { acc += dt; if (cap && acc < cap) return; step(M.min(.1, acc)); acc = 0; draw(); }
  function sync() { const L2 = lbl()[+paused]; pb.hidden = RM.matches; if (!hud) pb.title = L2, pb.setAttribute('aria-label', L2);
    pb.innerHTML = `<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true">${ICO[+paused]}</svg>${hud ? `<span>${L2}</span>` : ''}`; }
  function motion() { sync(); if (RM.matches || paused) { ptr.on = false; ez.x = ez.y = ptr.nx = ptr.ny = 0; RM.matches ? still() : draw(); } kick(); }
  function to(n) { el.dataset.mondeEtat = n; pick(); if (!want()) { if (RM.matches) still(); else { P.set(T); draw(); } } }
  function onMove(e) { if (FINE.matches && !RM.matches) { ptr.x = e.offsetX; ptr.y = e.offsetY; ptr.on = true; ptr.nx = ptr.x / W * 2 - 1; ptr.ny = ptr.y / H * 2 - 1; } }
  function onLeave() { ptr.on = false; ptr.nx = ptr.ny = 0; }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; kick(); }) : null;
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (size() && !want()) RM.matches ? still() : draw(); }) : null;
  box.addEventListener('pointermove', onMove, { passive: true }); box.addEventListener('pointerleave', onLeave);
  function kill() { if (dead) return; dead = true; live.delete(sc0); if (io) io.disconnect(); if (ro) ro.disconnect(); box.removeEventListener('pointermove', onMove); box.removeEventListener('pointerleave', onLeave); delete el.__monde; }
  const sc0 = { el, want, tick, kill, recolor, motion, sync, to, get nodes() { return N; }, get params() { return Array.from(P); } };
  live.add(sc0); el.__monde = sc0;
  size(); recolor(); if (!io) vis = true; if (io) io.observe(box); if (ro) ro.observe(box);
  el.setAttribute('data-monde-pret', '');
  motion();
  return sc0;
}

let any = false, fdt = 0;
function run(s) { if (!s.el.isConnected) { s.kill(); return; } if (s.want()) { any = true; s.tick(fdt); } }
function loop(now) {
  raf = 0; fdt = M.min(.05, M.max(0, (now - last) / 1000)); last = now; any = false;
  live.forEach(run);
  if (any) raf = requestAnimationFrame(loop);
}
function kick() { let w = false; live.forEach(s => { w = w || s.want(); }); if (w && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!w && raf) { cancelAnimationFrame(raf); raf = 0; } }
function toggle() { paused = !paused; live.forEach(s => s.motion()); kick(); }
function mount(el) { if (!el || el.__monde || !el.isConnected) return el && el.__monde; return Scene(el); }
document.addEventListener('visibilitychange', kick);
new MutationObserver(() => live.forEach(s => s.recolor())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const onRM = () => live.forEach(s => s.motion());
if (RM.addEventListener) RM.addEventListener('change', onRM); else if (RM.addListener) RM.addListener(onRM);
CY.hooks.push(() => { live.forEach(s => { if (!s.el.isConnected) s.kill(); else s.sync(); }); kick(); });
CY.MONDE = { mount, toggle, PRE, K, ATL, get paused() { return paused; }, get live() { return live.size; }, get running() { return !!raf; } };
})();
