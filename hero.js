/* Accueil : la scène animée du bandeau (un réseau mondial de machines, des signaux qui circulent,
   des menaces repérées puis isolées par une couche de défense) et les finitions de la page d’accueil
   (cartes qui s’inclinent sous la souris, compteurs, apparitions en cascade).
   Tout est dessiné en local sur un canvas 2D : aucune image, aucune requête, aucun texte dans le dessin
   (les légendes sont dans la page, en français et en anglais).
   Les couleurs viennent des jetons du thème (--a1, --a2, --red…) et suivent chaque changement de thème.
   La boucle s’arrête quand la scène sort de l’écran, quand l’onglet est caché et quand on quitte l’accueil.
   Sous « réduire les animations » : une seule image fixe, sans réaction à la souris. */
(() => {
'use strict';
if (!window.CY) return;
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const FINE = matchMedia('(hover: hover) and (pointer: fine)');
const TAU = Math.PI * 2;

/* petit générateur pseudo-aléatoire à graine : le même réseau à chaque visite */
function rng(seed){
  return () => { seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}

/* couleurs du thème, ramenées à [r, g, b] (le canvas normalise toute couleur CSS) */
const probe = document.createElement('canvas').getContext('2d');
function rgb(v, fb){
  probe.fillStyle = fb; if (v) probe.fillStyle = v;
  const s = probe.fillStyle;
  if (s[0] === '#') return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const m = s.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
}
function palette(){
  const cs = getComputedStyle(document.documentElement), g = k => cs.getPropertyValue(k).trim();
  const bg = rgb(g('--bg'), '#05070c');
  const light = bg[0] * .299 + bg[1] * .587 + bg[2] * .114 > 140;
  return {
    light, term: document.documentElement.dataset.theme === 'terminal',
    a1: rgb(g('--a1'), '#8b7bff'), a2: rgb(g('--a2'), '#22d3ee'), red: rgb(g('--red'), '#ff5d6c'),
    green: rgb(g('--green'), '#34d399'), ink: rgb(g('--ink'), '#eef1f7'), mute: rgb(g('--mute'), '#9aa3b6'),
    mono: g('--mono') || 'monospace'
  };
}
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/* halo prérendu (un dégradé radial) : bien moins coûteux qu’un shadowBlur à chaque image */
function sprite(c, light){
  const s = 64, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d'), gr = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, rgba(c, light ? .55 : .9)); gr.addColorStop(.25, rgba(c, light ? .22 : .38)); gr.addColorStop(1, rgba(c, 0));
  x.fillStyle = gr; x.fillRect(0, 0, s, s); return cv;
}

const TAGS = ['10.0.4.12', 'srv-web', 'vpn-gw', 'db-01', 'mail', 'dns'];

function Scene(host){
  const cvs = host.querySelector('canvas'), ctx = cvs.getContext('2d');
  const hud = host.querySelector('[data-hero-count]');
  let W = 0, H = 0, dpr = 1, P = palette(), S = {}, R = 0, cx = 0, cy = 0;
  let nodes = [], links = [], packets = [], bursts = [], count = 0;
  let raf = 0, last = 0, time = 0, visible = true, dead = false, built = 0;
  let yaw = 0, nextThreat = .5, spawnT = 0;
  const ptr = {x: -1e4, y: -1e4, on: false, nx: 0, ny: 0}, ez = {x: 0, y: 0};

  function recolor(){
    P = palette();
    S = {a1: sprite(P.a1, P.light), a2: sprite(P.a2, P.light), red: sprite(P.red, P.light), green: sprite(P.green, P.light)};
    if (!want()) render();
  }

  /* nœuds répartis sur une sphère (spirale de Fibonacci un peu bousculée), reliés à leurs plus proches voisins */
  function build(){
    const r = rng(7), N = Math.max(22, Math.min(54, Math.round(W * H / 6200)));
    built = N; nodes = []; links = []; packets = []; bursts = [];
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++){
      const y = 1 - 2 * (i + .5) / N + (r() - .5) * .06, rr = Math.sqrt(Math.max(0, 1 - y * y)), th = i * ga + (r() - .5) * .35;
      nodes.push({p: [Math.cos(th) * rr, y, Math.sin(th) * rr], hub: false, st: 0, t: 0, ph: r() * TAU, adj: [], sx: 0, sy: 0, d: 0, s: 1});
    }
    for (let k = 0; k < Math.min(TAGS.length, Math.round(N / 8)); k++){ const n = nodes[Math.floor((k + .5) * N / Math.round(N / 8))]; n.hub = true; n.tag = TAGS[k]; }
    const seen = new Set();
    nodes.forEach((a, i) => {
      nodes.map((b, j) => [j, (a.p[0] - b.p[0]) ** 2 + (a.p[1] - b.p[1]) ** 2 + (a.p[2] - b.p[2]) ** 2]).filter(x => x[0] !== i)
        .sort((u, v) => u[1] - v[1]).slice(0, 3).forEach(([j]) => {
          const key = i < j ? i + '-' + j : j + '-' + i; if (seen.has(key)) return; seen.add(key);
          links.push([i, j]); a.adj.push(j); nodes[j].adj.push(i);
        });
    });
  }

  function size(){
    const w = cvs.clientWidth, h = cvs.clientHeight; if (!w || !h) return false;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && cvs.width === Math.round(w * dpr)) return false;
    W = w; H = h; cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
    R = Math.min(W, H) * .34; cx = W / 2; cy = H / 2;
    const N = Math.max(22, Math.min(54, Math.round(W * H / 6200)));
    if (!nodes.length || Math.abs(N - built) > 6) build();
    return true;
  }

  /* projection : rotation autour de l’axe vertical, inclinaison, légère perspective, puis attraction vers le pointeur */
  function project(){
    const sp = Math.min(1, Math.max(0, scrollY / Math.max(1, host.offsetHeight + host.offsetTop)));
    const a = yaw + ez.x * .55 + sp * 1.3, b = .42 + ez.y * .28;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), F = 3.4;
    const oy = cy + sp * H * .1;
    for (const n of nodes){
      const [x, y, z] = n.p, x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y2 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
      const s = F / (F - z2);
      let sx = cx + x1 * R * s, sy = oy + y2 * R * s;
      if (ptr.on){
        const dx = ptr.x - sx, dy = ptr.y - sy, k = .16 * Math.exp(-(dx * dx + dy * dy) / (2 * 80 * 80)) * (z2 + 1) / 2;
        sx += dx * k; sy += dy * k;
      }
      n.sx = sx; n.sy = sy; n.d = (z2 + 1) / 2; n.s = s;
    }
    return {b, oy};
  }

  function send(a, b, bad){ packets.push({a, b, t: 0, v: bad ? .34 : .45 + Math.random() * .35, bad, hops: bad ? 0 : 2 + (Math.random() * 3 | 0)}); }
  function free(n){ return n.st === 0; }

  function threat(){
    const cand = nodes.map((n, i) => [n, i]).filter(([n]) => free(n) && !n.hub && n.d > .45);
    if (!cand.length) return;
    const [n, i] = cand[Math.floor(Math.random() * cand.length)];
    n.st = 1; n.t = 0;
    n.adj.slice(0, 2).forEach(j => send(i, j, true));
  }

  function step(dt){
    time += dt; yaw += dt * .085;
    ez.x += (ptr.nx - ez.x) * Math.min(1, dt * 2.5); ez.y += (ptr.ny - ez.y) * Math.min(1, dt * 2.5);
    /* signaux légitimes : on en garde environ un pour deux nœuds */
    spawnT -= dt;
    if (spawnT <= 0 && packets.filter(p => !p.bad).length < nodes.length * .5){
      spawnT = .12; const [a, b] = links[Math.floor(Math.random() * links.length)];
      if (free(nodes[a]) && free(nodes[b])) Math.random() < .5 ? send(a, b) : send(b, a);
    }
    nextThreat -= dt;
    if (nextThreat <= 0){ nextThreat = 2.6 + Math.random() * 1.8; if (nodes.filter(n => n.st === 1 || n.st === 2).length < 2) threat(); }
    for (const n of nodes){
      if (!n.st) continue;
      n.t += dt;
      if (n.st === 1 && n.t > 1.7){
        n.st = 2; n.t = 0; count++; if (hud) hud.textContent = count;
        const i = nodes.indexOf(n);
        packets = packets.filter(p => { if (p.bad && p.a === i){ burst(p); return false; } return true; });
      } else if (n.st === 2 && n.t > 3.6){ n.st = 3; n.t = 0; }
      else if (n.st === 3 && n.t > 1.4){ n.st = 0; n.t = 0; }
    }
    packets = packets.filter(p => {
      p.t += p.v * dt;
      if (p.t < 1) return true;
      if (p.bad){ burst(p); return false; }
      const b = nodes[p.b];
      if (p.hops > 0 && free(b)){ const nx = b.adj.filter(j => j !== p.a && free(nodes[j])); if (nx.length){ p.a = p.b; p.b = nx[Math.floor(Math.random() * nx.length)]; p.t = 0; p.hops--; return true; } }
      return false;
    });
    bursts = bursts.filter(q => (q.t += dt) < .7);
  }
  function burst(p){ bursts.push({t: 0, a: p.a, b: p.b, f: Math.min(1, p.t)}); }

  function glow(spr, x, y, r, a){ ctx.globalAlpha = a; ctx.drawImage(spr, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }

  /* l’anneau de défense : une ellipse inclinée autour du globe, moitié arrière puis moitié avant */
  function orbit(front, b){
    const rx = R * 1.3, ry = R * 1.3 * Math.sin(b) * .62, rot = -.28, o = cy + Math.min(1, scrollY / Math.max(1, host.offsetHeight + host.offsetTop)) * H * .1;
    ctx.save();
    ctx.strokeStyle = rgba(P.a2, (P.light ? .55 : .42) * (front ? 1 : .5)); ctx.lineWidth = front ? 1.4 : 1;
    ctx.setLineDash([3, 7]); ctx.lineDashOffset = -time * 14;
    ctx.beginPath(); ctx.ellipse(cx, o, rx, ry, rot, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
    ctx.setLineDash([]);
    /* trois sentinelles qui patrouillent sur l’anneau */
    for (let k = 0; k < 3; k++){
      const th = (time * .32 + k / 3) * TAU % TAU, isFront = th < Math.PI; if (isFront !== front) continue;
      const ex = Math.cos(th) * rx, ey = Math.sin(th) * ry, x = cx + ex * Math.cos(rot) - ey * Math.sin(rot), y = o + ex * Math.sin(rot) + ey * Math.cos(rot);
      glow(S.a2, x, y, 16, front ? .9 : .45);
      ctx.fillStyle = rgba(P.light ? P.a2 : P.ink, front ? 1 : .5); ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
    return {rx, ry, rot, o};
  }
  function orbitPoint(O, tx, ty){
    let best = null, bd = 1e12;
    for (let k = 0; k < 24; k++){
      const th = k / 24 * Math.PI, ex = Math.cos(th) * O.rx, ey = Math.sin(th) * O.ry;
      const x = cx + ex * Math.cos(O.rot) - ey * Math.sin(O.rot), y = O.o + ex * Math.sin(O.rot) + ey * Math.cos(O.rot), d = (x - tx) ** 2 + (y - ty) ** 2;
      if (d < bd){ bd = d; best = [x, y]; }
    }
    return best;
  }
  function hex(x, y, r, rot){ ctx.beginPath(); for (let k = 0; k <= 6; k++){ const a = rot + k / 6 * TAU; k ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.stroke(); }

  function render(){
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* thème Terminal : rémanence du phosphore (on efface partiellement l’image précédente) */
    if (P.term && want()){ ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    else ctx.clearRect(0, 0, W, H);
    const {b, oy} = project(), add = !P.light;
    const lineA = P.light ? .34 : .26;

    /* globe : halo, contour, parallèles */
    const gr = ctx.createRadialGradient(cx - R * .3, oy - R * .35, R * .1, cx, oy, R * 1.15);
    gr.addColorStop(0, rgba(P.a1, P.light ? .10 : .16)); gr.addColorStop(.7, rgba(P.a2, P.light ? .04 : .05)); gr.addColorStop(1, rgba(P.a2, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, oy, R * 1.15, 0, TAU); ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(P.ink, P.light ? .12 : .08); ctx.beginPath(); ctx.arc(cx, oy, R * 1.02, 0, TAU); ctx.stroke();
    for (const la of [-.55, 0, .55]){
      const ry = Math.cos(la) * Math.sin(b) * R, rx = Math.cos(la) * R, yy = oy - Math.sin(la) * Math.cos(b) * R;
      ctx.strokeStyle = rgba(P.ink, P.light ? .08 : .05); ctx.beginPath(); ctx.ellipse(cx, yy, rx, Math.abs(ry), 0, 0, TAU); ctx.stroke();
    }
    const O = orbit(false, b);

    if (add) ctx.globalCompositeOperation = 'lighter';
    /* liens */
    for (const [i, j] of links){
      const a = nodes[i], c = nodes[j], d = (a.d + c.d) / 2, cut = a.st === 2 || c.st === 2;
      let al = lineA * (.25 + d * .9);
      const hx = ptr.on ? Math.exp(-((ptr.x - (a.sx + c.sx) / 2) ** 2 + (ptr.y - (a.sy + c.sy) / 2) ** 2) / (2 * 70 * 70)) : 0;
      al += hx * .35;
      ctx.strokeStyle = cut ? rgba(P.red, al * .5) : rgba(hx > .3 ? P.a2 : P.a1, al);
      if (cut) ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(c.sx, c.sy); ctx.stroke();
      if (cut) ctx.setLineDash([]);
    }
    /* signaux */
    for (const p of packets){
      const a = nodes[p.a], c = nodes[p.b], t = Math.min(1, p.t), x = a.sx + (c.sx - a.sx) * t, y = a.sy + (c.sy - a.sy) * t, d = (a.d + c.d) / 2;
      const t0 = Math.max(0, t - .16), x0 = a.sx + (c.sx - a.sx) * t0, y0 = a.sy + (c.sy - a.sy) * t0;
      const col = p.bad ? P.red : P.a2;
      ctx.strokeStyle = rgba(col, (.25 + d * .6) * (P.light ? 1 : .9)); ctx.lineWidth = p.bad ? 2 : 1.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1;
      glow(p.bad ? S.red : S.a2, x, y, p.bad ? 13 : 9, .35 + d * .6);
      ctx.fillStyle = rgba(p.bad ? P.red : (P.light ? P.a2 : P.ink), .5 + d * .5);
      ctx.beginPath(); ctx.arc(x, y, p.bad ? 2.4 : 1.6, 0, TAU); ctx.fill();
    }
    /* éclats : un signal malveillant intercepté */
    for (const q of bursts){
      const a = nodes[q.a], c = nodes[q.b], x = a.sx + (c.sx - a.sx) * q.f, y = a.sy + (c.sy - a.sy) * q.f, k = q.t / .7;
      ctx.strokeStyle = rgba(P.a2, (1 - k) * .9); ctx.beginPath(); ctx.arc(x, y, 3 + k * 16, 0, TAU); ctx.stroke();
      for (let s = 0; s < 6; s++){ const an = s / 6 * TAU + q.f * 9; ctx.fillStyle = rgba(P.red, 1 - k); ctx.fillRect(x + Math.cos(an) * k * 18 - 1, y + Math.sin(an) * k * 18 - 1, 2, 2); }
    }
    /* nœuds, de l’arrière vers l’avant */
    const order = nodes.slice().sort((u, v) => u.d - v.d);
    for (const n of order){
      const base = (n.hub ? 3.4 : 2.2) * (.7 + n.d * .5), al = .3 + n.d * .7, pulse = .5 + .5 * Math.sin(time * 2.2 + n.ph);
      let col = n.hub ? P.a2 : P.a1, spr = n.hub ? S.a2 : S.a1;
      if (n.st === 1){ col = P.red; spr = S.red; }
      if (n.st === 3){ col = P.green; spr = S.green; }
      glow(spr, n.sx, n.sy, base * (n.st ? 7 : 4.5) * (n.st === 1 ? 1 + pulse * .4 : 1), al * (n.st ? .9 : .55));
      ctx.fillStyle = rgba(n.st === 2 ? P.mute : n.st ? col : (P.light ? col : P.ink), al);
      if (P.term){ const s = base * 1.6; ctx.fillRect(n.sx - s / 2, n.sy - s / 2, s, s); }
      else { ctx.beginPath(); ctx.arc(n.sx, n.sy, base, 0, TAU); ctx.fill(); }
      if (n.hub && n.d > .5){ ctx.strokeStyle = rgba(P.a2, al * .6); ctx.beginPath(); ctx.arc(n.sx, n.sy, base + 4 + pulse * 1.5, 0, TAU); ctx.stroke(); }
    }
    ctx.globalCompositeOperation = 'source-over';
    /* menaces : repérage (anneau qui se resserre, faisceau depuis l’anneau de défense), puis cage hexagonale */
    for (const n of nodes){
      if (n.st === 1){
        const k = Math.min(1, n.t / 1.7);
        ctx.strokeStyle = rgba(P.red, .9); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(n.sx, n.sy, 26 - k * 14, 0, TAU); ctx.stroke();
        if (n.t > .9){
          const [ox, oy2] = orbitPoint(O, n.sx, n.sy), q = Math.min(1, (n.t - .9) / .5);
          ctx.strokeStyle = rgba(P.a2, .75); ctx.setLineDash([4, 4]); ctx.lineDashOffset = -time * 40;
          ctx.beginPath(); ctx.moveTo(ox, oy2); ctx.lineTo(ox + (n.sx - ox) * q, oy2 + (n.sy - oy2) * q); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.lineWidth = 1;
      } else if (n.st === 2){
        const k = Math.min(1, n.t / .35), fade = n.t > 3.1 ? 1 - (n.t - 3.1) / .5 : 1;
        ctx.strokeStyle = rgba(P.a2, .85 * fade); ctx.lineWidth = 1.6;
        hex(n.sx, n.sy, 6 + k * 9, Math.PI / 6 + time * .4);
        ctx.strokeStyle = rgba(P.a2, .35 * fade); ctx.lineWidth = 1;
        hex(n.sx, n.sy, 6 + k * 15, Math.PI / 6 - time * .25);
      }
    }
    /* étiquettes de quelques machines (identifiants fictifs) */
    if (W > 380){
      ctx.font = `500 10px ${P.mono}`; ctx.textBaseline = 'middle';
      for (const n of nodes) if (n.hub && n.d > .58){
        ctx.fillStyle = rgba(P.mute, Math.min(1, (n.d - .58) * 4) * (P.light ? .95 : .85));
        ctx.fillText(n.tag, n.sx + 10, n.sy - 10);
      }
    }
    orbit(true, b);
  }

  /* image fixe (animations réduites) : on avance la simulation puis on fige une scène lisible */
  function still(){
    for (let k = 0; k < 90; k++) step(1 / 30);
    nodes.forEach(n => { n.st = 0; n.t = 0; });
    packets = packets.filter(p => !p.bad); bursts = [];
    project();
    const front = nodes.map((n, i) => [n, i]).filter(([n]) => !n.hub && n.d > .62).sort((u, v) => u[0].sx - v[0].sx);
    if (front.length > 2){
      const [a] = front[1], [c, ic] = front[front.length - 2];
      a.st = 2; a.t = 1.2; c.st = 1; c.t = 1.25;
      c.adj.slice(0, 2).forEach(j => packets.push({a: ic, b: j, t: .3, v: 0, bad: true, hops: 0}));
      count = 1; if (hud) hud.textContent = count;
    }
    render();
  }

  function want(){ return !dead && visible && !document.hidden && !RM.matches; }
  function frame(now){
    raf = 0;
    if (!host.isConnected){ destroy(); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    step(dt); render();
    if (want()) raf = requestAnimationFrame(frame);
  }
  function kick(){
    if (dead) return;
    if (want()){ if (!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }
    else if (raf){ cancelAnimationFrame(raf); raf = 0; }
    /* pendant que la scène tourne, les halos flous du fond cessent de dériver (deux animations coûteuses à la fois ralentissent les machines modestes) */
    document.documentElement.classList.toggle('hero-live', want());
  }
  function onMove(e){
    if (!FINE.matches || RM.matches) return;
    const r = cvs.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    ptr.on = ptr.x > -40 && ptr.y > -40 && ptr.x < W + 40 && ptr.y < H + 40;
    ptr.nx = Math.max(-1, Math.min(1, (e.clientX / innerWidth - .5) * 2)); ptr.ny = Math.max(-1, Math.min(1, (e.clientY / innerHeight - .5) * 2));
  }
  function onLeave(){ ptr.on = false; ptr.nx = ptr.ny = 0; }
  function motion(){ if (RM.matches){ onLeave(); ez.x = ez.y = 0; still(); } kick(); }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; kick(); }) : null;
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (size() && !want()) RM.matches ? still() : render(); }) : null;
  addEventListener('pointermove', onMove, {passive: true});
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', kick);
  function destroy(){
    if (dead) return; dead = true;
    if (raf) cancelAnimationFrame(raf); raf = 0;
    document.documentElement.classList.remove('hero-live');
    if (io) io.disconnect(); if (ro) ro.disconnect();
    removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', kick);
  }

  recolor(); size();
  if (io) io.observe(host); if (ro) ro.observe(cvs);
  if (RM.matches) still(); else kick();
  return {destroy, recolor, motion};
}

/* ---------- finitions de la page d’accueil ---------- */
const calm = () => RM.matches;
/* Compteur animé de 0 à n. L’horodatage de requestAnimationFrame peut précéder performance.now() :
   le départ est pris sur la première image et la progression bornée à 0..1, sinon la courbe
   donne des valeurs négatives (« -23 » vu sur mobile). */
function countTo(b, n, d){
  let t0 = null;
  const tick = now => {
    if (t0 === null) t0 = now;
    const p = Math.min(1, Math.max(0, (now - t0) / d));
    b.textContent = Math.min(n, Math.max(0, Math.round(n * (1 - Math.pow(1 - p, 3)))));
    if (p < 1 && b.isConnected) requestAnimationFrame(tick); else b.textContent = n;
  };
  b.textContent = '0'; requestAnimationFrame(tick);
}
CY.countTo = countTo; /* exposé pour les contrôles automatiques */
function counters(root){
  const els = [...root.querySelectorAll('[data-count]')]; if (!els.length || calm() || !('IntersectionObserver' in window)) return;
  const ob = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; ob.unobserve(e.target);
    const b = e.target, n = +b.dataset.count;
    countTo(b, n, 900);
  }), {threshold: .6});
  els.forEach(b => ob.observe(b));
}
/* apparitions en cascade : mêmes classes que le reste du site (.rv, --i), app.js les observe ensuite */
function cascade(root){
  root.querySelectorAll('.pillars, .latest, .arcade, .essays').forEach(g => [...g.children].forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--i', i % 6); }));
}
/* une fois apparue, une carte réagit sans délai au survol */
document.addEventListener('transitionend', e => {
  const el = e.target;
  if (e.propertyName === 'opacity' && el.classList && el.classList.contains('rv') && el.classList.contains('in') && el.closest('.home-hero ~ section')) el.style.removeProperty('--i');
});
/* inclinaison des cartes sous la souris (accueil seulement) */
const TILT = '.home-hero ~ section :is(.path, .bento > .card, .arcade > .card, .latest > .card)';
let tilted = null;
document.addEventListener('pointermove', e => {
  if (!FINE.matches || calm()) return;
  const c = e.target.closest && e.target.closest(TILT);
  if (tilted && tilted !== c){ tilted.style.removeProperty('transform'); tilted = null; }
  if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  const m = c.matches('.bento > .card.big') ? 2 : 4;
  c.style.transform = `perspective(1000px) rotateX(${(-y * m).toFixed(2)}deg) rotateY(${(x * m).toFixed(2)}deg) translateY(-4px)`;
  tilted = c;
}, {passive: true});
document.addEventListener('pointerout', e => { if (tilted && !(e.relatedTarget && tilted.contains(e.relatedTarget))){ tilted.style.removeProperty('transform'); tilted = null; } }, {passive: true});

/* ---------- branchement sur le routeur ---------- */
let cur = null;
CY.hooks.push(h => {
  if (cur){ cur.destroy(); cur = null; }
  tilted = null;
  if (h !== 'accueil') return;
  const host = document.getElementById('hero-scene');
  if (host && host.querySelector('canvas') && host.querySelector('canvas').getContext) cur = Scene(host);
  const m = document.getElementById('main');
  cascade(m); counters(m);
});
new MutationObserver(() => { if (cur) cur.recolor(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
const onRM = () => { if (cur) cur.motion(); };
if (RM.addEventListener) RM.addEventListener('change', onRM); else if (RM.addListener) RM.addListener(onRM);
})();
