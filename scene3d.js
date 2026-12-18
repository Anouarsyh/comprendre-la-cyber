/* =========================================================
   Scènes 3D de l'outil « Défenses en 3D » (module ES, chargé à la demande).
   Ce fichier ne contient que le dessin : les textes, les interrupteurs et la logique
   (quelle attaque s'arrête où) sont dans outil-3d.js, qui fonctionne aussi sans 3D.
   three.js est hébergé sur le site (vendor/three-r187.min.js), aucune requête externe.
   Rendu seulement quand la scène est visible ; pas d'animation automatique si
   l'appareil demande moins de mouvement.
   ========================================================= */
import * as T from './vendor/three-r187.min.js';

const css = (k, d) => (getComputedStyle(document.documentElement).getPropertyValue(k) || '').trim() || d;
const col = (k, d) => { try { return new T.Color(css(k, d)); } catch (e) { return new T.Color(d); } };
const easeOut = x => 1 - Math.pow(1 - x, 3);

/* host : élément qui reçoit le canevas et les étiquettes.
   opts.calm : pas d'animation automatique. opts.low : appareil modeste (mobile, petite carte graphique). */
export function mount(host, opts = {}) {
  let calm = !!opts.calm, paused = false, dead = false;
  const low = !!opts.low, ac = new AbortController(), on = { signal: ac.signal };
  const canvas = document.createElement('canvas');
  canvas.className = 'd3-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const tags = document.createElement('div');
  tags.className = 'd3-tags';
  tags.setAttribute('aria-hidden', 'true');
  host.append(canvas, tags);

  const renderer = new T.WebGLRenderer({ canvas, antialias: !low, alpha: true, powerPreference: low ? 'low-power' : 'default' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 100);
  const pivot = new T.Group(); scene.add(pivot);
  scene.add(new T.HemisphereLight(0xffffff, 0x223344, 1.1));
  const sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(4, 6, 5); scene.add(sun);

  let C = {}, world = null, labels = [], anim = [], kind = '', state = null;
  const theme = () => { C = { a1: col('--a1', '#8b7bff'), a2: col('--a2', '#22d3ee'), red: col('--red', '#ff5d6c'), green: col('--green', '#34d399'), ink: col('--ink', '#eef1f7'), mute: col('--mute', '#9aa3b6'), amber: col('--amber', '#fbbf24') }; };
  theme();

  /* ---------- orbite à la souris, au doigt et au clavier ---------- */
  let yaw = 0.6, pitch = 0.32, dist = 9, drag = null, idle = 0, auto = !calm;
  const aim = () => { camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(0, 0, 0); };
  /* au doigt, seul le glissement horizontal tourne la vue (touch-action: pan-y) : un glissement vertical fait défiler la page */
  canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, e.pointerType === 'touch']; auto = false; canvas.setPointerCapture(e.pointerId); }, on);
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    yaw -= (e.clientX - drag[0]) * 0.008; if (!drag[2]) pitch = Math.max(-0.2, Math.min(1.25, pitch + (e.clientY - drag[1]) * 0.006));
    drag = [e.clientX, e.clientY, drag[2]]; wake();
  }, on);
  const up = () => { drag = null; idle = performance.now(); };
  canvas.addEventListener('pointerup', up, on); canvas.addEventListener('pointercancel', up, on);
  /* clavier : la zone de la scène est focalisable (dans outil-3d.js), les flèches tournent la vue */
  host.addEventListener('keydown', e => {
    const k = { ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (!k) return;
    e.preventDefault(); auto = false; yaw += k[0]; pitch = Math.max(-0.2, Math.min(1.25, pitch + k[1])); wake();
  }, on);

  /* ---------- outils de construction ---------- */
  const edges = (geo, color, op = 0.55) => new T.LineSegments(new T.EdgesGeometry(geo, 20), new T.LineBasicMaterial({ color, transparent: true, opacity: op }));
  const tag = (text, obj, cls = '', num = '') => { const d = document.createElement('span'); d.className = 'd3-tag ' + cls; if (num) { const b = document.createElement('b'); b.textContent = num; const t = document.createElement('i'); t.textContent = ' ' + text; d.append(b, t); } else d.textContent = text; tags.append(d); labels.push({ d, obj }); return d; };
  function clear() {
    if (world) { pivot.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    tags.textContent = ''; labels = []; anim = []; world = new T.Group(); pivot.add(world);
  }

  /* ========== Scène 1 : défense en profondeur ==========
     data.layers : [{name, on}] de l'extérieur vers l'intérieur ; data.core : nom du cœur ;
     data.threats : [{name, stop}] stop = indice de la couche qui arrête, -1 = atteint le cœur. */
  function buildLayers(data, keepView) {
    clear(); kind = 'did'; dist = 12.5; if (!keepView) { yaw = 0.6; pitch = 0.32; }
    const n = data.layers.length, R0 = 0.62, R1 = 3.2;
    const core = new T.Mesh(new T.IcosahedronGeometry(R0 * 0.75, 1), new T.MeshStandardMaterial({ color: C.amber, emissive: C.amber, emissiveIntensity: 0.35, flatShading: true, roughness: 0.4 }));
    world.add(core); world.add(edges(core.geometry, C.ink, 0.35));
    tag(data.core, core, 'core');
    const shells = data.layers.map((L, i) => {
      const r = R1 - (R1 - R0 - 0.5) * i / (n - 1);
      const g = new T.Group(); world.add(g);
      const geo = new T.IcosahedronGeometry(r, low ? 2 : 3);
      const c = C.a1.clone().lerp(C.a2, i / (n - 1));
      const skin = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, roughness: 0.2 }));
      const wire = edges(new T.IcosahedronGeometry(r, 1), c, 0.2);
      const band = new T.Mesh(new T.TorusGeometry(r, 0.012, 6, 96), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8 }));
      band.rotation.x = Math.PI / 2;
      g.add(skin, wire, band);
      const at = new T.Object3D(); at.position.copy(new T.Vector3(0.62, 0.74, 0.26).normalize().multiplyScalar(r)); g.add(at);
      const label = tag(L.name, at, 'layer', String(i + 1) + '.');
      wire.rotation.y = i * 0.4;
      return { g, skin, wire, band, r, c, label, spin: (i % 2 ? 1 : -1) * (0.05 + i * 0.012) };
    });
    /* chaque menace part d'une direction fixe (répartie sur la sphère) */
    const golden = Math.PI * (3 - Math.sqrt(5));
    const threats = data.threats.map((th, i) => {
      const y = 1 - 2 * (i + 0.5) / data.threats.length, rr = Math.sqrt(1 - y * y), a = i * golden;
      const dir = new T.Vector3(Math.cos(a) * rr, y * 0.7, Math.sin(a) * rr).normalize();
      const m = new T.Mesh(new T.OctahedronGeometry(0.11, 0), new T.MeshBasicMaterial({ color: C.red, transparent: true }));
      const trail = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: C.red, transparent: true, opacity: 0.5 }));
      const burst = new T.Mesh(new T.RingGeometry(0.12, 0.17, 24), new T.MeshBasicMaterial({ color: C.red, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      world.add(m, trail, burst);
      return { dir, m, trail, burst, t0: -i * 0.9 };
    });
    world.userData = { shells, threats, core, R0 };
    setLayers(data);
  }
  function setLayers(data) {
    state = data;
    const { shells, threats, core, R0 } = world.userData;
    shells.forEach((s, i) => {
      const on = !!data.layers[i].on;
      s.skin.material.opacity = on ? 0.08 : 0.0;
      s.wire.material.opacity = on ? 0.12 + i * 0.035 : 0.04;
      s.band.material.opacity = on ? 0.85 : 0.15;
      s.label.classList.toggle('off', !on);
    });
    threats.forEach((t, i) => {
      const st = data.threats[i].stop;
      t.stopR = st < 0 ? R0 * 0.85 : shells[st].r; t.hit = st < 0;
      t.m.material.color.copy(C.red);
    });
    const any = data.threats.some(t => t.stop < 0);
    core.material.color.copy(any ? C.red : C.amber); core.material.emissive.copy(any ? C.red : C.amber);
    if (calm || paused) placeStill();
    wake();
  }
  /* mouvement réduit : chaque menace est posée là où elle s'arrête, sans trajet */
  function placeStill() {
    world.userData.threats.forEach(t => {
      const p = t.dir.clone().multiplyScalar(t.stopR + 0.12);
      t.m.position.copy(p); t.m.material.opacity = 1;
      t.trail.geometry.setFromPoints([t.dir.clone().multiplyScalar(4.6), p]); t.trail.material.opacity = 0.35;
      t.burst.material.opacity = 0;
    });
  }
  function tickLayers(dt, time) {
    const { shells, threats, core } = world.userData;
    shells.forEach(s => { s.wire.rotation.y += s.spin * dt; });
    core.rotation.y += 0.3 * dt; core.rotation.x += 0.12 * dt;
    if (calm || paused) return;
    const START = 5.2, SPEED = 1.15, CYCLE = 7.2;
    threats.forEach(t => {
      let k = ((time + t.t0) % CYCLE + CYCLE) % CYCLE;
      const travel = (START - t.stopR) / SPEED;
      if (k < travel) {
        const r = START - k * SPEED, p = t.dir.clone().multiplyScalar(r);
        t.m.position.copy(p); t.m.material.opacity = Math.min(1, k * 2);
        t.trail.geometry.setFromPoints([t.dir.clone().multiplyScalar(Math.min(START, r + 0.9)), p]); t.trail.material.opacity = 0.45 * t.m.material.opacity;
        t.burst.material.opacity = 0;
      } else {
        const f = Math.min(1, (k - travel) / 0.8);
        t.m.material.opacity = 1 - f; t.trail.material.opacity = 0;
        t.burst.position.copy(t.dir.clone().multiplyScalar(t.stopR + 0.05)); t.burst.lookAt(0, 0, 0);
        t.burst.scale.setScalar(1 + easeOut(f) * (t.hit ? 4 : 1.8)); t.burst.material.opacity = (1 - f) * 0.9;
        t.burst.material.color.copy(t.hit ? C.red : C.green);
      }
    });
  }

  /* ========== Scène 2 : réseau segmenté ==========
     data.nodes : [{id, name, zone, x, z, kind}] ; data.zones : [{id, name, x, z, w, d}] ;
     data.links : [[a, b]] ; data.walls : [{x, z, w, rot, on}] (pare-feu internes) ;
     data.path : [[de, vers], …] étapes de l'attaque ; data.reach : nombre d'étapes réussies ;
     data.offline : sauvegardes déconnectées. */
  function buildNet(data, keepView) {
    clear(); kind = 'net'; dist = 16; world.position.x = 0.4; if (!keepView) { yaw = 0.12; pitch = 0.66; }
    const N = {};
    data.zones.forEach(z => {
      const geo = new T.BoxGeometry(z.w, 0.08, z.d);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: C.a1, transparent: true, opacity: 0.1, depthWrite: false }));
      m.position.set(z.x, -0.6, z.z); world.add(m);
      const e = edges(geo, C.a2, 0.45); e.position.copy(m.position); world.add(e);
      const at = new T.Object3D(); at.position.set(z.x - z.w / 2 + 0.2, -0.55, z.z + z.d / 2); world.add(at);
      tag(z.name, at, 'zone');
    });
    data.nodes.forEach(n => {
      const geo = n.kind === 'cloud' ? new T.IcosahedronGeometry(0.42, 1) : n.kind === 'pc' ? new T.BoxGeometry(0.5, 0.34, 0.08) : new T.BoxGeometry(0.36, 0.62, 0.36);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: n.kind === 'cloud' ? C.mute : C.a2, flatShading: true, roughness: 0.5, emissive: new T.Color(0), emissiveIntensity: 0.6 }));
      m.position.set(n.x, n.kind === 'pc' ? -0.3 : -0.25, n.z); world.add(m);
      const e = edges(geo, C.ink, 0.4); m.add(e);
      const at = new T.Object3D(); at.position.set(0, 0.55, 0); m.add(at);
      N[n.id] = { m, base: m.position.clone(), label: tag(n.name, at, 'node') };
    });
    const linkObjs = data.links.map(([a, b]) => {
      const l = new T.Line(new T.BufferGeometry().setFromPoints([N[a].base, N[b].base]), new T.LineBasicMaterial({ color: C.mute, transparent: true, opacity: 0.45 }));
      world.add(l); return { a, b, l };
    });
    const walls = data.walls.map(w => {
      const geo = new T.BoxGeometry(w.w, 1.3, 0.04);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: C.amber, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }));
      m.position.set(w.x, 0.05, w.z); m.rotation.y = w.rot || 0; world.add(m);
      const e = edges(geo, C.amber, 0.7); m.add(e);
      return { m, e, fixed: !!w.fixed };
    });
    const pulse = new T.Mesh(new T.SphereGeometry(0.13, 16, 12), new T.MeshBasicMaterial({ color: C.red, transparent: true }));
    const halo = new T.Mesh(new T.RingGeometry(0.18, 0.24, 32), new T.MeshBasicMaterial({ color: C.red, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
    world.add(pulse, halo);
    world.userData = { N, linkObjs, walls, pulse, halo };
    setNet(data);
  }
  function setNet(data) {
    state = data;
    const { N, linkObjs, walls } = world.userData;
    walls.forEach((w, i) => { const on = w.fixed || !!data.walls[i].on; w.m.visible = on; });
    /* nœuds touchés par les étapes réussies */
    const hit = new Set(data.path.slice(0, data.reach).map(s => s[1]));
    Object.entries(N).forEach(([id, o]) => {
      const bad = hit.has(id), safe = id === data.backup && data.offline;
      o.m.material.emissive.copy(bad ? C.red : safe ? C.green : new T.Color(0));
      o.m.material.color.copy(bad ? C.red : (data.nodes.find(n => n.id === id).kind === 'cloud' ? C.mute : C.a2));
      o.label.classList.toggle('bad', bad); o.label.classList.toggle('ok', safe);
      o.m.position.copy(o.base); if (safe) o.m.position.y += 0.25;
    });
    linkObjs.forEach(L => {
      const cut = data.offline && (L.a === data.backup || L.b === data.backup);
      L.l.material.opacity = cut ? 0.08 : 0.45;
      L.l.geometry.setFromPoints([N[L.a].m.position, N[L.b].m.position]);
    });
    if (calm || paused) stillNet();
    wake();
  }
  function stillNet() {
    const { pulse, halo, N } = world.userData, s = state;
    const last = s.path[Math.min(s.reach, s.path.length - 1)];
    const blocked = s.reach < s.path.length;
    const p = blocked ? N[last[0]].m.position.clone().lerp(N[last[1]].m.position, 0.45) : N[last[1]].m.position.clone();
    pulse.position.copy(p); pulse.material.opacity = 1; pulse.material.color.copy(blocked ? C.green : C.red);
    halo.material.opacity = 0;
  }
  function tickNet(dt, time) {
    if (calm || paused) return;
    const { pulse, halo, N } = world.userData, s = state;
    const STEP = 1.3, n = Math.min(s.reach + 1, s.path.length), blocked = s.reach < s.path.length;
    const total = n * STEP + 1.6;
    const k = time % total, i = Math.floor(k / STEP);
    if (i < n) {
      const [a, b] = s.path[i], f = (k - i * STEP) / STEP;
      const stop = blocked && i === s.reach ? 0.45 : 1;
      const p = N[a].m.position.clone().lerp(N[b].m.position, Math.min(f, stop));
      p.y += Math.sin(Math.min(f, stop) * Math.PI) * 0.6;
      pulse.position.copy(p); pulse.material.opacity = 1; pulse.material.color.copy(C.red);
      if (f >= stop && stop < 1) { const g = Math.min(1, (f - stop) / (1 - stop)); halo.position.copy(p); halo.lookAt(camera.position); halo.scale.setScalar(1 + g * 3); halo.material.opacity = (1 - g) * 0.9; halo.material.color.copy(C.green); pulse.material.opacity = 1 - g; }
      else halo.material.opacity = 0;
    } else { pulse.material.opacity = 0; halo.material.opacity = 0; }
  }

  /* ---------- boucle de rendu : seulement si visible ---------- */
  let raf = 0, last = 0, clock = 0, seen = true, dirty = true, W = 0, H = 0;
  const v = new T.Vector3();
  function resize() {
    const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false); camera.aspect = W / H;
    host.classList.toggle('d3-compact', W < 520); camera.updateProjectionMatrix(); wake();
  }
  function placeTags() {
    labels.forEach(({ d, obj }) => {
      obj.getWorldPosition(v); v.project(camera);
      const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      d.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`;
      d.style.visibility = vis ? '' : 'hidden';
    });
  }
  function frame(now) {
    raf = 0; if (dead) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (!paused) clock += dt;
    if (auto && !paused && !calm && !drag && now - idle > 2500) yaw += dt * 0.12;
    if (world) { if (kind === 'did') tickLayers(dt, clock); else tickNet(dt, clock); }
    aim(); renderer.render(scene, camera); placeTags(); dirty = false;
    if (seen && !document.hidden && ((!calm && !paused) || drag)) raf = requestAnimationFrame(frame);
  }
  function wake() { dirty = true; if (!dead && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  const ro = new ResizeObserver(resize); ro.observe(host);
  const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) wake(); }); io.observe(host);
  const vis = () => { if (!document.hidden) wake(); };
  document.addEventListener('visibilitychange', vis, on);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead && opts.onLost) opts.onLost(); }, on);
  /* le réglage « moins de mouvement » peut changer pendant la visite */
  const mql = matchMedia('(prefers-reduced-motion: reduce)');
  mql.addEventListener('change', () => { calm = mql.matches; if (calm && world) { kind === 'did' ? placeStill() : stillNet(); } wake(); }, on);
  if (!calm) idle = performance.now();
  resize();

  return {
    show(name, data) { name === 'did' ? buildLayers(data) : buildNet(data); },
    update(data) { if (!world) return; kind === 'did' ? setLayers(data) : setNet(data); },
    /* nouveau thème : mêmes données et même angle de vue, nouvelles couleurs */
    theme() { theme(); if (state) kind === 'did' ? buildLayers(state, true) : buildNet(state, true); },
    pause(p) { paused = !!p; if (paused && world) { kind === 'did' ? placeStill() : stillNet(); } wake(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); raf = 0; ac.abort(); ro.disconnect(); io.disconnect();
      clear(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); tags.remove();
    }
  };
}
