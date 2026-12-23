/* =========================================================
   Lot jeux 2 : « les outils deviennent réactifs ».
   Animations ajoutées à quatre outils existants, chargées à la demande
   (balise inerte dans index.html, routes outil-email, outil-vulns, outil-labo, outil-risques) :
     1. Vérificateur SPF/DKIM/DMARC : un email légitime puis un email usurpé passent les trois contrôles ;
        le sort de l’usurpation suit la politique DMARC lue dans les enregistrements collés.
     2. Cycle des vulnérabilités : une faille fictive fait le tour de l’anneau ; au changement de tri
        de la file « au-delà du CVSS », chaque ligne montre de combien de places elle a bougé.
     3. Labo de cassage : course sur une échelle logarithmique (SHA-256 contre PBKDF2 à 600 000 itérations),
        pour trois mots de passe d’exemple, jamais celui tapé par le visiteur. Vitesses : CY.CRACK (app.js).
     4. Matrice des risques : flèche du risque inhérent vers le risque résiduel.
   Rien n’est envoyé, rien n’est enregistré. Sans ce fichier, les outils fonctionnent comme avant.
   Mouvement réduit : image finale tout de suite, rien ne démarre seul.
   Boucle de plus de 5 s (anneau) : bouton Pause, arrêt hors écran et quand l’onglet est caché.
   ========================================================= */
(() => {
if (!window.CY) return;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const svg = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at || {}) e.setAttribute(k, at[k]); return e; };
const r1 = n => Math.round(n * 10) / 10;

const TX = {
fr: {
  /* email */
  mailT: 'Voir le contrôle en action', mailL: 'Deux emails arrivent chez un serveur de réception : le vôtre, puis un faux qui prétend venir de votre domaine. Le schéma suit les enregistrements que vous collez ci-dessus.',
  lanes: ['Légitime', 'Usurpé'], laneN: ['Votre email', 'L’email usurpé'], dests: ['Réception', 'Indésirables', 'Rejeté'],
  destN: {inbox: 'boîte de réception', junk: 'courrier indésirable', reject: 'rejeté'},
  st: {pass: 'réussi', fail: 'échoué', none: 'non vérifié'},
  line: (n, a, d) => `${n} : SPF ${a.spf}, DKIM ${a.dkim}, DMARC ${a.dmarc} → ${d}`,
  maybe: ' (le serveur décide seul)', partN: n => ` (pour ${n} % des emails en échec)`,
  replay: 'Rejouer', figA: 'Schéma : deux emails passent les contrôles SPF, DKIM et DMARC, puis arrivent en boîte de réception, en courrier indésirable ou sont rejetés.',
  wNoDm: 'Aucune politique DMARC valide : le serveur de réception décide seul. L’email usurpé peut très bien arriver.',
  wNone: 'p=none : DMARC observe et envoie des rapports, mais ne bloque rien. L’usurpation est livrée.',
  wQuar: 'p=quarantine : l’email usurpé part dans le courrier indésirable.',
  wRej: 'p=reject : l’email usurpé est refusé avant d’arriver.',
  wTest: p => `t=y (mode test) : les serveurs appliquent le cran inférieur, ${p === 'reject' ? 'quarantine' : 'none'}.`,
  wPct: n => `pct=${n} : seuls ${n} % des emails en échec reçoivent cette politique ; les autres reçoivent le cran inférieur.`,
  wOpen: 'Votre SPF autorise tout Internet à envoyer en votre nom : l’usurpateur passe SPF, donc DMARC. C’est le SPF qu’il faut corriger.',
  wLegit: 'Attention : votre propre email ne passe ni SPF ni DKIM. Avec une politique stricte, il subirait le même sort que l’usurpation.',
  wDk: 'DKIM non vérifié : collez la clé publique de votre sélecteur pour voir ce contrôle.',
  wEmpty: 'Collez vos enregistrements ci-dessus ou chargez un exemple pour voir le sort des emails.',
  wDkT: 'Clé DKIM en mode test (t=y) : un serveur peut traiter vos emails comme s’ils n’étaient pas signés.',
  /* vulns */
  orbCap: (id, i, n, s) => `${id} · phase en cours : ${s}`, pause: 'Pause', play: 'Lecture', step: 'Étape suivante',
  orbA: 'Animation : une faille fictive fait le tour des six étapes du cycle.',
  shiftUp: n => `monte de ${n}`, shiftDown: n => `descend de ${n}`, shiftSame: 'ne bouge pas',
  shiftSr: (id, w) => `${id} ${w}`,
  /* labo */
  raceT: 'La course : hachage rapide contre hachage lent', raceL: 'Même mot de passe, même carte graphique haut de gamme : seul le hachage change. L’échelle est logarithmique, chaque graduation multiplie le temps par 10. Le calcul porte sur des mots de passe d’exemple, jamais sur celui que vous avez tapé.',
  raceEx: [['low', '8 minuscules'], ['mix', '8 caractères variés'], ['words', '6 mots au hasard']], raceExA: 'Mot de passe d’exemple',
  raceDesc: {low: b => `Exemple : 8 lettres minuscules tirées au hasard, soit environ ${b} bits.`, mix: b => `Exemple : 8 caractères tirés au hasard parmi les 94 du clavier, soit environ ${b} bits.`, words: b => `Exemple : 6 mots tirés au hasard dans une liste de 7 776, soit environ ${b} bits.`},
  lanesR: ['SHA-256', 'PBKDF2 600 000 it.'], lanesRN: ['SHA-256 (rapide)', 'PBKDF2, 600 000 itérations (lent)'],
  ticks: ['1 s', '1 jour', '1 siècle'],
  raceSum: (n, d) => `${n} : ${d} en moyenne`,
  raceNote: (a, b) => `Vitesses d’une carte graphique haut de gamme, les mêmes que dans le tableau ci-dessus : environ ${a} essais par seconde en SHA-256, environ ${b} en PBKDF2 à 600 000 itérations. Temps moyen : la moitié des combinaisons à essayer. Ordres de grandeur, pas des mesures exactes.`,
  raceFig: 'Échelle logarithmique du temps de cassage, avec des repères à 1 seconde, 1 jour et 1 siècle.',
  /* risques */
  riskLeg: (id, a, la, b, lb) => `R${id} : risque inhérent ${a} (${la}) → risque résiduel ${b} (${lb})`,
  riskForm: (a, la, b, lb) => `Formulaire : risque inhérent ${a} (${la}) → risque résiduel ${b} (${lb})`,
  riskSame: 'inchangé', riskNone: 'Choisissez un risque résiduel (ou survolez une ligne du registre) pour voir la flèche.',
  riskA: 'Flèche du risque inhérent vers le risque résiduel sur la matrice.'
},
en: {
  mailT: 'See the check in action', mailL: 'Two emails reach a receiving server: yours, then a fake one that claims to come from your domain. The diagram follows the records you paste above.',
  lanes: ['Genuine', 'Spoofed'], laneN: ['Your email', 'The spoofed email'], dests: ['Inbox', 'Junk', 'Rejected'],
  destN: {inbox: 'inbox', junk: 'junk folder', reject: 'rejected'},
  st: {pass: 'pass', fail: 'fail', none: 'not checked'},
  line: (n, a, d) => `${n}: SPF ${a.spf}, DKIM ${a.dkim}, DMARC ${a.dmarc} → ${d}`,
  maybe: ' (the server decides on its own)', partN: n => ` (for ${n}% of failing emails)`,
  replay: 'Replay', figA: 'Diagram: two emails go through the SPF, DKIM and DMARC checks, then land in the inbox, in the junk folder or are rejected.',
  wNoDm: 'No valid DMARC policy: the receiving server decides on its own. The spoofed email may well get through.',
  wNone: 'p=none: DMARC watches and sends reports, but blocks nothing. The spoofed email is delivered.',
  wQuar: 'p=quarantine: the spoofed email goes to the junk folder.',
  wRej: 'p=reject: the spoofed email is refused before it arrives.',
  wTest: p => `t=y (test mode): servers apply the next level down, ${p === 'reject' ? 'quarantine' : 'none'}.`,
  wPct: n => `pct=${n}: only ${n}% of failing emails get this policy; the others get the next level down.`,
  wOpen: 'Your SPF lets the whole Internet send in your name: the impostor passes SPF, and so DMARC. The SPF is what needs fixing.',
  wLegit: 'Careful: your own email passes neither SPF nor DKIM. With a strict policy, it would suffer the same fate as the spoofed one.',
  wDk: 'DKIM not checked: paste your selector’s public key to see this check.',
  wEmpty: 'Paste your records above or load an example to see what happens to the emails.',
  wDkT: 'DKIM key in test mode (t=y): a server may treat your emails as if they were not signed.',
  orbCap: (id, i, n, s) => `${id} · current phase: ${s}`, pause: 'Pause', play: 'Play', step: 'Next step',
  orbA: 'Animation: a fictional flaw goes around the six steps of the lifecycle.',
  shiftUp: n => `moves up ${n}`, shiftDown: n => `moves down ${n}`, shiftSame: 'stays put',
  shiftSr: (id, w) => `${id} ${w}`,
  raceT: 'The race: fast hashing against slow hashing', raceL: 'Same password, same high-end graphics card: only the hashing changes. The scale is logarithmic, each mark multiplies the time by 10. The figures use sample passwords, never the one you typed.',
  raceEx: [['low', '8 lowercase'], ['mix', '8 mixed characters'], ['words', '6 random words']], raceExA: 'Sample password',
  raceDesc: {low: b => `Sample: 8 random lowercase letters, about ${b} bits.`, mix: b => `Sample: 8 characters picked at random from the 94 on a keyboard, about ${b} bits.`, words: b => `Sample: 6 words picked at random from a list of 7,776, about ${b} bits.`},
  lanesR: ['SHA-256', 'PBKDF2 600,000 it.'], lanesRN: ['SHA-256 (fast)', 'PBKDF2, 600,000 iterations (slow)'],
  ticks: ['1 s', '1 day', '1 century'],
  raceSum: (n, d) => `${n}: ${d} on average`,
  raceNote: (a, b) => `Speeds of a high-end graphics card, the same as in the table above: about ${a} guesses per second with SHA-256, about ${b} with PBKDF2 at 600,000 iterations. Average time: half of the combinations to try. Orders of magnitude, not exact measurements.`,
  raceFig: 'Logarithmic scale of cracking time, with marks at 1 second, 1 day and 1 century.',
  riskLeg: (id, a, la, b, lb) => `R${id}: inherent risk ${a} (${la}) → residual risk ${b} (${lb})`,
  riskForm: (a, la, b, lb) => `Form: inherent risk ${a} (${la}) → residual risk ${b} (${lb})`,
  riskSame: 'unchanged', riskNone: 'Pick a residual risk (or hover a row of the register) to see the arrow.',
  riskA: 'Arrow from the inherent risk to the residual risk on the matrix.'
}};
const x = k => TX[L()][k];
const nf = n => Math.round(n).toLocaleString(L() === 'en' ? 'en-GB' : 'fr-FR');
const fmt1 = n => n.toLocaleString(L() === 'en' ? 'en-GB' : 'fr-FR', {maximumFractionDigits: 1});

/* ---------- lecteurs d’animation ---------- */
/* Animation courte (≤ 5 s) : frame(p) avec p de 0 à 1. Mouvement réduit ou onglet caché : image finale tout de suite. */
function once(root, ms, frame){
  let raf = 0, t0 = 0;
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  if (calm() || document.hidden || !window.requestAnimationFrame){ frame(1); return stop; }
  const step = t => {
    raf = 0;
    if (!document.body.contains(root)) return;
    if (document.hidden){ frame(1); return; }
    if (!t0) t0 = t;
    const p = Math.min(1, (t - t0) / ms);
    frame(p);
    if (p < 1) raf = requestAnimationFrame(step);
  };
  frame(0); raf = requestAnimationFrame(step);
  return stop;
}
/* Boucle : tick(dt en secondes). Tourne seulement si elle est lancée, pas en pause, visible à l’écran et onglet affiché. */
function loop(root, tick){
  let raf = 0, last = 0, on = false, vis = true;
  const io = window.IntersectionObserver ? new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); sync(); }) : null;
  if (io) io.observe(root);
  const onVis = () => sync();
  document.addEventListener('visibilitychange', onVis);
  function kill(){ on = false; if (raf) cancelAnimationFrame(raf); raf = 0; if (io) io.disconnect(); document.removeEventListener('visibilitychange', onVis); }
  function frame(t){
    raf = 0;
    if (!document.body.contains(root)){ kill(); return; }
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t;
    tick(dt);
    sync();
  }
  function sync(){
    if (!document.body.contains(root)){ kill(); return; }
    const go = on && vis && !document.hidden && !!window.requestAnimationFrame;
    if (go && !raf){ if (!last) last = 0; raf = requestAnimationFrame(frame); }
    else if (!go && raf){ cancelAnimationFrame(raf); raf = 0; last = 0; }
  }
  return {start(){ on = true; last = 0; sync(); }, stop(){ on = false; sync(); }, get on(){ return on; }, kill};
}

/* =========================================================
   1. Vérificateur SPF / DKIM / DMARC
   ========================================================= */
/* Erreurs SPF permanentes (permerror) ou absence d’enregistrement : le contrôle ne peut pas réussir */
const SPF_PERM = ['spfEmpty', 'spfNone', 'spfMulti', 'spfLookups', 'spfSyntax', 'spfIp', 'spfDupMod'];
/* Logique pure : à partir de l’analyse d’EmailAuthCore, ce que voit le serveur de réception pour
   l’email légitime (envoyé par un serveur listé dans le SPF et signé avec la clé collée) et pour l’usurpation
   (envoyée d’ailleurs, sans signature valide, avec votre domaine en expéditeur). */
function emailFlow(a){
  const S = a.spf, D = a.dmarc, K = a.dkim;
  const bad = (r, codes) => r.f.some(f => f.sev === 'fail' && (!codes || codes.includes(f.code)));
  const spfOk = !bad(S, SPF_PERM);
  const open = spfOk && (S.allQ === '+' || bad(S, ['spfWide']));
  const dkSet = K.verdict !== 'na';
  const dkTest = dkSet && K.f.some(f => f.code === 'dkTest');
  const dkValid = dkSet && !bad(K) && !K.revoked;
  const dmOk = !!D.p && !bad(D);
  const test = dmOk && !!D.test, pct = dmOk && D.pct < 100 && D.p !== 'none' && !test ? D.pct : 100;
  const lg = {spf: spfOk ? 'pass' : S.verdict === 'missing' ? 'none' : 'fail', dkim: !dkSet || (dkValid && dkTest) ? 'none' : dkValid ? 'pass' : 'fail'};
  lg.dmarc = !dmOk ? 'none' : lg.spf === 'pass' || lg.dkim === 'pass' ? 'pass' : 'fail';
  const sp = {spf: open ? 'pass' : S.verdict === 'missing' ? 'none' : 'fail', dkim: dkSet ? 'fail' : 'none'};
  sp.dmarc = !dmOk ? 'none' : sp.spf === 'pass' ? 'pass' : 'fail';
  const fate = o => {
    if (o.dmarc === 'pass') return {dest: 'inbox', maybe: false, part: 100};
    if (o.dmarc === 'none') return {dest: 'inbox', maybe: o.spf !== 'pass' && o.dkim !== 'pass', part: 100};
    const eff = test ? ({reject: 'quarantine', quarantine: 'none'}[D.p] || 'none') : D.p;
    return {dest: eff === 'reject' ? 'reject' : eff === 'quarantine' ? 'junk' : 'inbox', maybe: false, part: pct};
  };
  Object.assign(lg, fate(lg)); Object.assign(sp, fate(sp));
  return {legit: lg, spoof: sp, policy: dmOk ? D.p : null, test, pct, open, dkSet, dkTest};
}
function emailNotes(F){
  const n = [];
  if (!F.policy) n.push(x('wNoDm'));
  else {
    n.push(x({none: 'wNone', quarantine: 'wQuar', reject: 'wRej'}[F.policy]));
    if (F.test) n.push(x('wTest')(F.policy));
    if (F.pct < 100) n.push(x('wPct')(F.pct));
  }
  if (F.open) n.push(x('wOpen'));
  if (F.legit.spf !== 'pass' && F.legit.dkim !== 'pass') n.push(x('wLegit'));
  if (!F.dkSet) n.push(x('wDk')); else if (F.dkTest) n.push(x('wDkT'));
  return n;
}
const GATES = [200, 300, 400], LANE = [92, 190], DEST = {inbox: 58, junk: 140, reject: 222}, DX = 565;
const MARK = {pass: '✓', fail: '✕', none: '–'};
function mailFigure(){
  const s = svg('svg', {viewBox: '0 0 640 270', class: 'ao-mail-svg', 'aria-hidden': 'true', focusable: 'false'});
  const lanes = x('lanes'), dests = x('dests');
  LANE.forEach((y, k) => {
    s.appendChild(svg('line', {x1: 112, y1: y, x2: 444, y2: y, class: 'ao-lane'}));
    const g = svg('g', {class: 'ao-src ao-src' + k});
    g.appendChild(svg('rect', {x: 8, y: y - 20, width: 100, height: 40, rx: 10}));
    const tx = svg('text', {x: 58, y: y + 5, 'text-anchor': 'middle'}); tx.textContent = lanes[k]; g.appendChild(tx);
    s.appendChild(g);
  });
  ['SPF', 'DKIM', 'DMARC'].forEach((n, i) => {
    const gx = GATES[i];
    s.appendChild(svg('rect', {x: gx - 30, y: 46, width: 60, height: 190, rx: 12, class: 'ao-gate'}));
    const t = svg('text', {x: gx, y: 34, 'text-anchor': 'middle', class: 'ao-gate-t'}); t.textContent = n; s.appendChild(t);
    LANE.forEach((y, k) => {
      const g = svg('g', {class: 'ao-mk', 'data-g': i, 'data-l': k, transform: `translate(${gx} ${y})`});
      g.appendChild(svg('circle', {r: 14}));
      g.appendChild(svg('text', {y: 5, 'text-anchor': 'middle'}));
      s.appendChild(g);
    });
  });
  Object.entries(DEST).forEach(([k, y], i) => {
    const g = svg('g', {class: 'ao-dest ao-d-' + k, 'data-d': k});
    g.appendChild(svg('rect', {x: 500, y: y - 30, width: 132, height: 60, rx: 12}));
    const t = svg('text', {x: DX, y: y + 5, 'text-anchor': 'middle'}); t.textContent = dests[i]; g.appendChild(t);
    s.appendChild(g);
  });
  LANE.forEach((y, k) => {
    const g = svg('g', {class: 'ao-env ao-env' + k, 'data-l': k});
    g.appendChild(svg('rect', {x: -13, y: -9, width: 26, height: 18, rx: 3}));
    g.appendChild(svg('path', {d: 'M-13 -8 0 2 13 -8'}));
    s.appendChild(g);
  });
  return s;
}
/* position de l’enveloppe : le long de sa voie, puis vers sa destination */
function envAt(k, dest, u){
  const y0 = LANE[k], y1 = DEST[dest];
  if (u <= 0.8){ const v = u / 0.8; return [112 + (444 - 112) * v, y0]; }
  const v = (u - 0.8) / 0.2; return [444 + (DX - 64 - 444) * v, y0 + (y1 - y0) * v];
}
function initEmail(){
  const tool = $('#main .em-tool'), slot = $('#ao-slot'); if (!tool || !window.EmailAuthCore || $('#ao-mail')) return;
  const sec = el('section', 'ao ao-mail'); sec.id = 'ao-mail'; sec.setAttribute('aria-labelledby', 'ao-mail-h');
  const h = el(slot ? 'h3' : 'h2', null, x('mailT')); h.id = 'ao-mail-h';
  const fig = el('figure', 'panelbox ao-fig'); const s = mailFigure(); fig.appendChild(s);
  const cap = el('figcaption', 'vp-sr', x('figA')); fig.appendChild(cap);
  const bar = el('div', 'btns ao-bar'); const rep = el('button', 'alt', x('replay')); rep.type = 'button'; bar.appendChild(rep);
  const sum = el('ul', 'ao-mail-sum'); sum.id = 'ao-mail-sum';
  const why = el('ul', 'ao-notes'); why.id = 'ao-mail-why';
  const live = el('p', 'vp-sr'); live.setAttribute('aria-live', 'polite'); live.id = 'ao-mail-live';
  sec.append(h, el('p', null, x('mailL')), fig, bar, sum, why, live);
  if (slot) slot.appendChild(sec); else tool.after(sec);   /* lot R8 : bloc Analyse du gabarit commun */
  let F = null, sig = '', stop = () => {};
  const read = () => {
    const v = k => { const e = $('#em-' + k); return e ? e.value : ''; };
    const inp = {domain: v('domain'), spf: v('spf'), dmarc: v('dmarc'), dkim: v('dkim')};
    /* lot 0 : rien à lire (vide, ou domaine collé) : schéma neutre, sans verdict */
    if (EmailAuthCore.hasRecord && !EmailAuthCore.hasRecord(inp)) return null;
    return emailFlow(EmailAuthCore.analyse(inp));
  };
  const lanes = () => [F.legit, F.spoof];
  const laneU = (p, k) => Math.max(0, Math.min(1, (p - k * 0.34) / 0.66 + 1e-9));
  /* p : avancement de 0 à 1 (l’email légitime part d’abord, l’usurpé ensuite) */
  const paint = p => {
    lanes().forEach((o, k) => {
      const u = laneU(p, k);
      const [ex, ey] = envAt(k, o.dest, u);
      const env = $(`.ao-env${k}`, s);
      env.setAttribute('transform', `translate(${r1(ex)} ${r1(ey)})`);
      env.classList.toggle('moving', u > 0 && u < 1);
      env.classList.toggle('gone', u >= 1 && o.dest === 'reject');
      [o.spf, o.dkim, o.dmarc].forEach((st, i) => {
        const m = $(`.ao-mk[data-g="${i}"][data-l="${k}"]`, s), seen = ex >= GATES[i] || u >= 1;
        m.setAttribute('class', 'ao-mk' + (seen ? ' ' + st : ''));
        m.querySelector('text').textContent = seen ? MARK[st] : '';
      });
    });
    s.querySelectorAll('.ao-dest').forEach(g => {
      const d = g.getAttribute('data-d'), hit = lanes().map((o, k) => o.dest === d && laneU(p, k) >= 1);
      g.classList.toggle('hit-l', hit[0]); g.classList.toggle('hit-s', hit[1]);
    });
  };
  const text = () => {
    const st = x('st'), dn = x('destN'), names = x('laneN');
    sum.textContent = '';
    lanes().forEach((o, k) => {
      const li = el('li', 'ao-l' + k, x('line')(names[k], {spf: st[o.spf], dkim: st[o.dkim], dmarc: st[o.dmarc]}, dn[o.dest]) + (o.maybe ? x('maybe') : '') + (o.part < 100 ? x('partN')(o.part) : '') + '.');
      sum.appendChild(li);
    });
    why.textContent = '';
    emailNotes(F).forEach(n => why.appendChild(el('li', null, n)));
  };
  const play = () => { stop(); if (F) stop = once(sec, 4200, paint); };
  /* schéma neutre : enveloppes au départ, aucun contrôle marqué, aucune destination */
  const blank = () => {
    stop();
    [0, 1].forEach(k => { const env = $(`.ao-env${k}`, s), [ex, ey] = envAt(k, 'inbox', 0); env.setAttribute('transform', `translate(${r1(ex)} ${r1(ey)})`); env.classList.remove('moving', 'gone'); });
    s.querySelectorAll('.ao-mk').forEach(m => { m.setAttribute('class', 'ao-mk'); m.querySelector('text').textContent = ''; });
    s.querySelectorAll('.ao-dest').forEach(g => g.classList.remove('hit-l', 'hit-s'));
    sum.textContent = ''; why.textContent = ''; why.appendChild(el('li', null, x('wEmpty')));
  };
  const update = force => {
    if (!document.body.contains(sec)) return;
    F = read();
    rep.disabled = !F;
    if (!F){ sig = ''; blank(); return; }
    const k = JSON.stringify([F.legit, F.spoof]);
    const changed = k !== sig; sig = k;
    text();
    if (changed && force !== 'quiet'){ live.textContent = [...sum.children].map(li => li.textContent).join(' '); play(); }
    else if (changed || force === 'quiet') { stop(); paint(1); }
  };
  update('quiet');
  rep.addEventListener('click', play);
  let tm = 0;
  const form = $('#em-form');
  if (form){
    form.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => update(), 450); });
    form.addEventListener('submit', () => setTimeout(() => update(), 0));
    form.addEventListener('click', e => { if (e.target.closest('[data-ex], #em-clear')) setTimeout(() => update(), 0); });
  }
  /* premier passage à l’écran : on joue une fois */
  if (window.IntersectionObserver && !calm()){
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); if (document.body.contains(sec)) play(); } });
    io.observe(s);
  }
}

/* =========================================================
   2. Cycle des vulnérabilités
   ========================================================= */
const IK = 'cyber-vulns-injectees', DEMO_ID = 'DEMO-2026-0420';
const DWELL = 1.4, MOVE = 0.8;
/* position de la faille sur l’anneau intérieur (rayon 100) : t en secondes depuis le début du tour */
function orbitPos(t, n){
  const per = DWELL + MOVE, cyc = per * n, tt = ((t % cyc) + cyc) % cyc;
  const i = Math.floor(tt / per), f = tt - i * per;
  const m = f <= DWELL ? 0 : (f - DWELL) / MOVE, e = m < 0.5 ? 2 * m * m : 1 - Math.pow(-2 * m + 2, 2) / 2;
  const a = -90 + (i + 0.5 + e) * 360 / n;
  return {stage: m > 0.5 ? (i + 1) % n : i, a, x: 200 + 100 * Math.cos(a * Math.PI / 180), y: 200 + 100 * Math.sin(a * Math.PI / 180)};
}
function arcPath(i, n){
  const a0 = (-90 + i * 360 / n + 2) * Math.PI / 180, a1 = (-90 + (i + 1) * 360 / n - 2) * Math.PI / 180, R = 191;
  return `M${r1(200 + R * Math.cos(a0))} ${r1(200 + R * Math.sin(a0))}A${R} ${R} 0 0 1 ${r1(200 + R * Math.cos(a1))} ${r1(200 + R * Math.sin(a1))}`;
}
/* déplacement de chaque ligne entre deux ordres : positif = monte */
function shifts(before, after){ const o = {}; after.forEach((id, i) => { const j = before.indexOf(id); o[id] = j < 0 ? 0 : j - i; }); return o; }
function initVulns(){
  const box = $('#ring-box'); if (!box || $('#ao-orbit')) return;
  const C = (CY.D().CYCLE || []), n = C.length || 6;
  const ov = svg('svg', {viewBox: '0 0 400 400', class: 'ao-orbit', id: 'ao-orbit', 'aria-hidden': 'true', focusable: 'false'});
  const arc = svg('path', {class: 'ao-arc', d: arcPath(0, n)});
  const bug = svg('g', {class: 'ao-bug'});
  bug.appendChild(svg('circle', {r: 11})); const bt = svg('text', {y: 4, 'text-anchor': 'middle'}); bt.textContent = '!'; bug.appendChild(bt);
  ov.append(arc, bug);
  const bar = el('div', 'ao-orbit-bar');
  const pp = el('button', 'alt ao-pp'); pp.type = 'button';
  const cap = el('span', 'ao-orbit-cap'); bar.append(pp, cap);
  const desc = el('span', 'vp-sr', x('orbA')); bar.appendChild(desc);
  let t = 0, shown = -1;
  const idOf = () => { const L0 = CY.store.get(IK, []); const v = Array.isArray(L0) && L0.length ? L0[L0.length - 1] : null; return v && v.id ? String(v.id).slice(0, 24) : DEMO_ID; };
  let fid = idOf();
  const draw = () => {
    const p = orbitPos(t, n);
    bug.setAttribute('transform', `translate(${r1(p.x)} ${r1(p.y)})`);
    if (p.stage !== shown){ shown = p.stage; arc.setAttribute('d', arcPath(p.stage, n)); cap.textContent = x('orbCap')(fid, p.stage + 1, n, C[p.stage] ? C[p.stage].nom : ''); }
  };
  const L0 = loop(box, dt => { t += dt; draw(); });
  const label = () => { pp.textContent = calm() ? x('step') : L0.on ? x('pause') : x('play'); };
  pp.addEventListener('click', () => {
    if (calm()){ const per = DWELL + MOVE; t = (Math.floor(t / per + 1e-6) + 1) * per; draw(); }
    else if (L0.on) L0.stop(); else L0.start();
    label();
  });
  const attach = () => { if (ov.parentNode !== box) box.appendChild(ov); if (bar.parentNode !== box) box.appendChild(bar); };
  attach(); draw(); label();
  if (!calm()) { L0.start(); label(); }
  new MutationObserver(() => { if (document.body.contains(box)) attach(); }).observe(box, {childList: true});
  const inj = $('#inj');
  if (inj) inj.addEventListener('click', e => { if (e.target.closest('#i-go, #i-clear')){ fid = idOf(); shown = -1; draw(); } });

  /* file « au-delà du CVSS » : flèche de mouvement par rapport à l’ordre précédent */
  const bc = $('#main section.bc'), list = $('#bc-list');
  if (bc && list){
    let before = null;
    const ids = () => [...list.children].map(li => li.getAttribute('data-id'));
    const note = e => { if (e.target.closest('.bc-tabs [role=tab]')) before = ids(); };
    const mark = () => {
      if (!before) return;
      const after = ids(), d = shifts(before, after); before = null;
      if (after.every((id, i) => d[id] === 0)) return;
      list.querySelectorAll('.bc-row').forEach(li => {
        const id = li.getAttribute('data-id'), k = d[id] || 0;
        li.querySelectorAll('.bc-shift').forEach(b => b.remove());
        const b = el('span', 'bc-shift ' + (k > 0 ? 'up' : k < 0 ? 'down' : 'same'));
        b.setAttribute('aria-hidden', 'true');
        b.textContent = k > 0 ? '↑' + k : k < 0 ? '↓' + -k : '=';
        b.title = x('shiftSr')(id, k > 0 ? x('shiftUp')(k) : k < 0 ? x('shiftDown')(-k) : x('shiftSame'));
        li.appendChild(b);
      });
    };
    ['click', 'keydown'].forEach(ev => { bc.addEventListener(ev, note, true); bc.addEventListener(ev, mark); });
  }
}

/* =========================================================
   3. Labo de cassage : la course
   ========================================================= */
const EXB = {low: 8 * Math.log2(26), mix: 8 * Math.log2(94), words: 6 * Math.log2(7776)};
const AX = {lo: -1, hi: 20, x0: 168, x1: 620}, RLANE = [78, 128];
const TICKS = [1, 86400, 31557600 * 100];
/* temps moyen (secondes) : la moitié des 2^bits combinaisons, à la vitesse donnée — même calcul que CY.dur */
function race(bits, C){ const g = Math.pow(2, bits - 1); return {sha: g / C.sha256, pb: g / C.pbkdf2}; }
const xOf = sec => { const v = Math.log10(Math.max(sec, 1e-9)); return AX.x0 + (AX.x1 - AX.x0) * (Math.min(AX.hi, Math.max(AX.lo, v)) - AX.lo) / (AX.hi - AX.lo); };
function initLabo(){
  const after = $('#lb-slow-out'); if (!after || $('#ao-race') || !CY.CRACK) return;
  const C = CY.CRACK;
  const sec = el('section', 'ao ao-race'); sec.id = 'ao-race'; sec.setAttribute('aria-labelledby', 'ao-race-h');
  const h = el('h2'); h.id = 'ao-race-h'; h.innerHTML = (CY.svgi ? CY.svgi('outil-labo') + ' ' : ''); h.appendChild(document.createTextNode(x('raceT')));
  const ex = el('div', 'btns ao-race-ex'); ex.setAttribute('role', 'group'); ex.setAttribute('aria-label', x('raceExA'));
  x('raceEx').forEach(([k, n]) => { const b = el('button', 'alt', n); b.type = 'button'; b.setAttribute('data-ex', k); ex.appendChild(b); });
  const desc = el('p', 'note ao-race-desc');
  const fig = el('figure', 'panelbox ao-fig');
  const s = svg('svg', {viewBox: '0 0 640 170', class: 'ao-race-svg', 'aria-hidden': 'true', focusable: 'false'});
  s.appendChild(svg('line', {x1: AX.x0, y1: 150, x2: AX.x1, y2: 150, class: 'ao-axis'}));
  for (let d = AX.lo; d <= AX.hi; d++){ const xx = r1(AX.x0 + (AX.x1 - AX.x0) * (d - AX.lo) / (AX.hi - AX.lo)); s.appendChild(svg('line', {x1: xx, y1: 146, x2: xx, y2: 154, class: 'ao-tk'})); }
  TICKS.forEach((v, i) => {
    const xx = r1(xOf(v));
    s.appendChild(svg('line', {x1: xx, y1: 44, x2: xx, y2: 150, class: 'ao-mark'}));
    const tt = svg('text', {x: xx, y: 34, 'text-anchor': 'middle', class: 'ao-mark-t'}); tt.textContent = x('ticks')[i]; s.appendChild(tt);
  });
  const run = RLANE.map((y, k) => {
    const lab = svg('text', {x: 8, y: y + 5, class: 'ao-rl'}); lab.textContent = x('lanesR')[k]; s.appendChild(lab);
    s.appendChild(svg('line', {x1: AX.x0, y1: y, x2: AX.x1, y2: y, class: 'ao-lane'}));
    const tr = svg('line', {x1: AX.x0, y1: y, x2: AX.x0, y2: y, class: 'ao-trail ao-t' + k});
    const dot = svg('circle', {cx: AX.x0, cy: y, r: 9, class: 'ao-run ao-r' + k});
    const val = svg('text', {x: AX.x0, y: y - 16, class: 'ao-val'});
    s.append(tr, dot, val);
    return {tr, dot, val, y};
  });
  fig.append(s, el('figcaption', 'vp-sr', x('raceFig')));
  const bar = el('div', 'btns ao-bar'); const rep = el('button', 'alt', x('replay')); rep.type = 'button'; bar.appendChild(rep);
  const sum = el('ul', 'ao-race-sum');
  const live = el('p', 'vp-sr'); live.setAttribute('aria-live', 'polite');
  sec.append(h, el('p', null, x('raceL')), ex, desc, fig, bar, sum, live, el('p', 'note', x('raceNote')(nf(C.sha256), nf(C.pbkdf2))));
  after.after(sec);
  let cur = 'mix', stop = () => {};
  const paint = p => {
    const T = race(EXB[cur], C), tg = [xOf(T.sha), xOf(T.pb)], durs = [CY.dur(EXB[cur], C.sha256), CY.dur(EXB[cur], C.pbkdf2)];
    const front = AX.x0 + (AX.x1 - AX.x0) * p;
    run.forEach((r, k) => {
      const xx = r1(Math.min(tg[k], front)), done = front >= tg[k];
      r.tr.setAttribute('x2', xx); r.dot.setAttribute('cx', xx);
      r.dot.setAttribute('class', 'ao-run ao-r' + k + (done ? ' done' : ''));
      r.val.textContent = done ? durs[k] : '';
      const right = xx < 470;
      r.val.setAttribute('x', right ? xx + 14 : xx - 14); r.val.setAttribute('text-anchor', right ? 'start' : 'end');
    });
  };
  const show = (k, animate) => {
    cur = k;
    ex.querySelectorAll('[data-ex]').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-ex') === k)));
    desc.textContent = x('raceDesc')[k](fmt1(r1(EXB[k])));
    sum.textContent = '';
    [C.sha256, C.pbkdf2].forEach((v, i) => sum.appendChild(el('li', 'ao-l' + i, x('raceSum')(x('lanesRN')[i], CY.dur(EXB[k], v)) + '.')));
    stop();
    if (animate){ live.textContent = desc.textContent + ' ' + [...sum.children].map(li => li.textContent).join(' '); stop = once(sec, 4000, paint); }
    else paint(1);
  };
  ex.addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) show(b.getAttribute('data-ex'), true); });
  rep.addEventListener('click', () => show(cur, true));
  show(cur, false);
  if (window.IntersectionObserver && !calm()){
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); if (document.body.contains(sec)){ stop(); stop = once(sec, 4000, paint); } } });
    io.observe(s);
  }
}

/* =========================================================
   4. Matrice des risques : flèche inhérent → résiduel
   ========================================================= */
const RK = 'cyber-risques-v1';
/* index de la case (probabilité p, impact i) dans la grille #heat : 5 lignes (impact 5 → 1) de 6 enfants (axe + 5 cases) */
const cellIndex = (p, i) => (5 - i) * 6 + p;
const level = sc => { const L0 = CY.t('levels'); return sc >= 17 ? L0[0] : sc >= 10 ? L0[1] : sc >= 5 ? L0[2] : L0[3]; };
function initRisks(){
  const heat = $('#heat'); if (!heat || $('#ao-risk')) return;
  const host = heat.parentNode; host.classList.add('ao-rel');
  const ov = svg('svg', {class: 'ao-risk', id: 'ao-risk', 'aria-hidden': 'true', focusable: 'false'});
  const ln = svg('line', {class: 'ao-ar-l'}), hd = svg('path', {class: 'ao-ar-h', d: 'M0 0-12-6.5-12 6.5Z'}), dot = svg('circle', {class: 'ao-ar-o', r: 7}), ring = svg('circle', {class: 'ao-ar-r', r: 14});
  ov.append(ln, dot, ring, hd);
  host.appendChild(ov);
  const leg = el('p', 'ao-risk-leg'); leg.id = 'ao-risk-leg'; leg.setAttribute('aria-live', 'polite');
  heat.after(leg);
  const sr = el('span', 'vp-sr', x('riskA')); host.appendChild(sr);
  let hover = null, sig = '', stop = () => {};
  const num = id => { const e = $('#' + id); return e ? +e.value || 0 : 0; };
  const pick = () => {
    if (hover) return hover;
    const p = num('r-p'), i = num('r-i'), rp = num('r-rp'), ri = num('r-ri');
    if (p && i && rp && ri) return {form: true, p, i, rp, ri};
    const L0 = CY.store.get(RK, []);
    const r = (Array.isArray(L0) ? L0 : []).filter(v => v && v.rp && v.ri).sort((a, b) => b.p * b.i - a.p * a.i)[0];
    return r ? {id: r.id, p: r.p, i: r.i, rp: r.rp, ri: r.ri} : null;
  };
  const centre = (p, i) => {
    const c = heat.children[cellIndex(p, i)]; if (!c) return null;
    const a = c.getBoundingClientRect(), b = host.getBoundingClientRect();
    return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2];
  };
  const draw = animate => {
    if (!document.body.contains(heat)){ stop(); return; }
    const r = pick();
    ov.classList.toggle('on', !!r);
    if (!r){ if (leg.textContent !== x('riskNone')) leg.textContent = x('riskNone'); sig = ''; return; }
    const a = r.p * r.i, b = r.rp * r.ri;
    const txt = r.form ? x('riskForm')(a, level(a), b, level(b)) : x('riskLeg')(r.id, a, level(a), b, level(b));
    const same = r.p === r.rp && r.i === r.ri;
    if (leg.textContent !== txt + (same ? ' · ' + x('riskSame') : '')) leg.textContent = txt + (same ? ' · ' + x('riskSame') : '');
    const A = centre(r.p, r.i), B = centre(r.rp, r.ri); if (!A || !B) return;
    const W = host.clientWidth || 1, H = host.clientHeight || 1;
    ov.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const k = [r.p, r.i, r.rp, r.ri].join(), changed = k !== sig; sig = k;
    ov.classList.toggle('same', same);
    dot.setAttribute('cx', r1(A[0])); dot.setAttribute('cy', r1(A[1]));
    ring.setAttribute('cx', r1(B[0])); ring.setAttribute('cy', r1(B[1]));
    const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const end = [B[0] - ux * 16, B[1] - uy * 16], ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const frame = p => {
      const q = 1 - Math.pow(1 - p, 3), ex = A[0] + (end[0] - A[0]) * q, ey = A[1] + (end[1] - A[1]) * q;
      ln.setAttribute('x1', r1(A[0])); ln.setAttribute('y1', r1(A[1])); ln.setAttribute('x2', r1(ex)); ln.setAttribute('y2', r1(ey));
      hd.setAttribute('transform', `translate(${r1(ex)} ${r1(ey)}) rotate(${r1(ang)})`);
      hd.classList.toggle('hide', same || p === 0);
    };
    stop();
    if (animate && changed && !same) stop = once(host, 900, frame); else frame(1);
  };
  draw(true);
  new MutationObserver(() => draw(true)).observe(heat, {childList: true});
  const rf = $('#rf');
  if (rf) ['input', 'change'].forEach(ev => rf.addEventListener(ev, () => { hover = null; draw(true); }));
  const tb = $('#r-table');
  if (tb){
    const over = e => {
      const tr = e.target.closest && e.target.closest('tr[data-id]'); if (!tr) return;
      const L0 = CY.store.get(RK, []), r = (Array.isArray(L0) ? L0 : []).find(v => String(v.id) === tr.getAttribute('data-id'));
      const nx = r && r.rp && r.ri ? {id: r.id, p: r.p, i: r.i, rp: r.rp, ri: r.ri} : null;
      if (nx && (!hover || hover.id !== nx.id)){ hover = nx; draw(true); }
    };
    const out = e => { if (!tb.contains(e.relatedTarget)){ hover = null; draw(true); } };
    tb.addEventListener('mouseover', over); tb.addEventListener('focusin', over);
    tb.addEventListener('mouseleave', out); tb.addEventListener('focusout', out);
  }
  let rt = 0;
  const onR = () => { if (!document.body.contains(heat)){ removeEventListener('resize', onR); return; } clearTimeout(rt); rt = setTimeout(() => draw(false), 120); };
  addEventListener('resize', onR);
}

const INIT = {'outil-email': initEmail, 'outil-vulns': initVulns, 'outil-labo': initLabo, 'outil-risques': initRisks};
CY.ANIM = {emailFlow, emailNotes, orbitPos, shifts, race, xOf, cellIndex, EXB, TICKS};
const initOf = h => Object.prototype.hasOwnProperty.call(INIT, h) ? INIT[h] : null;   // Lot 0-bis : #__proto__ n'est pas une route
CY.hooks.push(h => { const f = initOf(h); if (f) f(); });
/* le script peut arriver après le premier rendu de la page (chargement à la demande) : on l’applique tout de suite */
const h0 = (location.hash || '').slice(1).split(/[?&]/)[0];
if (initOf(h0) && document.getElementById('main')) { try { initOf(h0)(); } catch(e){ console.error('[anim-outils]', e); } }
})();
