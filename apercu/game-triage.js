/* =========================================================
   Jeu pédagogique « Trier les failles » / "Patch triage" (route jeu-triage).
   Une semaine fictive de cinq jours dans une petite entreprise. Chaque matin,
   des failles DEMO-2026-… arrivent avec leur CVSS, leur EPSS, leur présence au
   catalogue KEV, leur exposition et l'importance du bien touché. L'équipe peut
   corriger trois failles par jour, et poser un contournement sur une quatrième.
   Chaque soir, une tentative d'exploitation vise les failles exploitées (KEV)
   et exposées sur Internet. Le score compte les menaces bloquées, pas le total
   de CVSS corrigé : la gravité n'est pas la priorité.
   Règles du jeu (simplifiées, présentées comme telles au joueur) :
     - KEV + Internet : attaque le soir même (règle « Urgence » du site : un exemple
       de politique, contournement tout de suite, correctif sous 24 à 72 h) ;
     - EPSS ≥ 50 % : la faille entre au catalogue KEV le lendemain matin ;
     - EPSS de 10 à 50 % : elle y entre parfois deux jours plus tard (incertain) ;
     - une faille KEV interne n'est visée qu'après une première intrusion (rebond) ;
     - un contournement protège deux nuits, il ne remplace pas le correctif.
   1) Le cœur (générateur de semaine déterministe, simulation, stratégies) ne touche
      pas à la page : il est vérifié par tests/triage.test.mjs et exposé en PatchTriage.
   2) L'interface (FR / EN) s'enregistre comme les autres jeux (CY.route).
   Aucune vraie CVE : identifiants DEMO-…, composants et chiffres inventés.
   Rien n'est envoyé : record local (cyber-triage-record).
   Références (consultées le 18 décembre 2026) : CISA KEV, FIRST EPSS, CISA SSVC,
   FIRST CVSS 4.0 (FAQ : « les scores de base ne sont pas un risque »), NIST SP 800-40 rév. 4 (2022).
   ========================================================= */
(function(){
'use strict';

/* ---------------------------------------------------------
   1. Cœur
   --------------------------------------------------------- */
const Core = (() => {
  const DAYS = 5, FIX = 3, MIT_NIGHTS = 2;
  const W = {critique: 3, important: 2, standard: 1};
  const PTS = 50, PIVOT_COST = 100;
  /* composants fictifs par exposition (index dans les listes de textes de l'interface) */
  const COMP = {internet: 8, interne: 7, isole: 3};

  /* générateur pseudo-aléatoire à graine (mulberry32) : même graine, même semaine */
  function rng(seed){
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const round1 = x => Math.round(x * 10) / 10;

  /* une semaine candidate : un plan par jour, puis une faille par entrée du plan */
  function draft(seed){
    const R = rng(seed);
    const pick = a => a[Math.floor(R() * a.length)];
    const span = (lo, hi) => round1(lo + R() * (hi - lo));
    let n = 1000 + Math.floor(R() * 7000);
    const used = {internet: [], interne: [], isole: []};
    const comp = expo => { const free = [...Array(COMP[expo]).keys()].filter(i => !used[expo].includes(i)); const c = free.length ? pick(free) : Math.floor(R() * COMP[expo]); used[expo].push(c); if (used[expo].length >= COMP[expo]) used[expo] = []; return c; };
    const make = (kind, day) => {
      let v;
      if (kind === 'U') v = {expo: 'internet', kev: true, epss: span(40, 97), cvss: span(6, 8.9), crit: pick(['critique', 'important', 'important', 'standard'])};
      else if (kind === 'H') v = {expo: 'internet', kev: false, epss: span(50, 96), cvss: span(5.5, 8.8), crit: pick(['critique', 'important', 'standard'])};
      else if (kind === 'M') v = {expo: 'internet', kev: false, epss: span(10, 45), cvss: span(6, 9.3), crit: pick(['critique', 'important', 'standard'])};
      else if (kind === 'D') v = {expo: pick(['interne', 'isole']), kev: false, epss: span(0.1, 3), cvss: span(9, 10), crit: pick(['important', 'critique'])};
      /* Lot 0-bis : une faille KEV peut avoir une EPSS basse (le FIRST : « ce n'est pas une contradiction, suivez le KEV ») ; celle du jour guidé l'a toujours.
         Même nombre de tirages qu'avant : les semaines et leur équilibre ne changent pas (l'EPSS d'une KEV interne ne joue sur aucune stratégie). */
      else if (kind === 'K') v = {expo: 'interne', kev: true, epss: day === 1 ? span(0.5, 6) : span(1, 90), cvss: span(6.5, 8.8), crit: pick(['important', 'standard', 'critique'])};
      else v = {expo: pick(['internet', 'interne', 'internet']), kev: false, epss: span(0.2, 8), cvss: span(4, 8.9), crit: pick(['standard', 'important', 'standard'])};
      v.kind = kind; v.day = day;
      /* entrée au catalogue KEV : EPSS ≥ 50 % le lendemain ; EPSS de 10 à 50 % deux jours plus tard, une fois sur deux */
      v.promo = kind === 'H' ? day + 1 : kind === 'M' && R() < 0.5 ? day + 2 : 0;
      if (v.cvss > 10) v.cvss = 10;
      v.comp = comp(v.expo);
      return v;
    };
    const plan = [['U', 'D', 'H', 'L', 'K']];   // jour 1 guidé : une urgence, un leurre au CVSS très haut, une EPSS haute, une faible, une KEV interne
    for (let d = 2; d <= DAYS; d++){
      const p = [];
      const u = d === DAYS ? pick([1, 2]) : pick([0, 1, 1, 2]);
      for (let i = 0; i < u; i++) p.push('U');
      if (d < DAYS && R() < 0.7) p.push('H');
      if (d <= 3 && R() < 0.5) p.push('M');
      p.push('D');
      const size = 4 + (R() < 0.5 ? 1 : 0);
      while (p.length < size) p.push(R() < 0.25 ? 'K' : 'L');
      plan.push(p);
    }
    const vulns = [];
    plan.forEach((p, i) => {
      /* ordre d'arrivée mélangé (sauf le jour guidé, présenté dans un ordre fixe) */
      const order = i === 0 ? p : p.map(k => [k, R()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      order.forEach(k => { const v = make(k, i + 1); v.id = 'DEMO-2026-' + String(n += 1 + Math.floor(R() * 6)).padStart(4, '0'); vulns.push(v); });
    });
    return vulns;
  }
  /* KEV visible le jour d (le matin, avant les décisions) */
  const kevOn = (v, d) => v.kev || (v.promo > 0 && v.promo <= d);
  /* menaces de la semaine : failles exposées sur Internet qui seront au catalogue KEV au plus tard le dernier soir */
  const threatIds = vulns => vulns.filter(v => v.expo === 'internet' && kevOn(v, DAYS)).map(v => v.id);

  /* ---------- partie ---------- */
  function start(week){
    return {week, day: 1, over: false, pivot: false, evenings: [],
      st: Object.fromEntries(week.vulns.map(v => [v.id, {status: 'open', mit: 0, fixDay: 0, compDay: 0}]))};
  }
  const byId = (week, id) => week.vulns.find(v => v.id === id);
  /* failles visibles et encore à traiter le jour d */
  const open = (g, d = g.day) => g.week.vulns.filter(v => v.day <= d && g.st[v.id].status === 'open');
  /* une faille est visée ce soir si elle est KEV et exposée sur Internet, ou KEV interne après une première intrusion */
  const target = (g, v, d) => kevOn(v, d) && (v.expo === 'internet' || (v.expo === 'interne' && g.pivot));
  const news = (g, d = g.day) => g.week.vulns.filter(v => v.promo === d && v.day < d && g.st[v.id].status === 'open');

  /* fin de journée : corrections, contournement, puis tentatives d'exploitation du soir */
  function endDay(g, fix, mit){
    if (g.over) return null;
    const d = g.day, ok = new Set(open(g).map(v => v.id));
    const F = [...new Set(fix || [])].filter(id => ok.has(id)).slice(0, FIX);
    const M = mit && ok.has(mit) && !F.includes(mit) ? mit : null;
    F.forEach(id => { g.st[id].status = 'fixed'; g.st[id].fixDay = d; });
    if (M) g.st[M].mit = d + MIT_NIGHTS - 1;
    const ev = {day: d, fixed: F, mit: M, events: [], pivotBefore: g.pivot};
    g.week.vulns.filter(v => v.day <= d).forEach(v => {
      const s = g.st[v.id];
      if (s.status === 'comp' || !target(g, v, d)) return;
      if (s.status === 'fixed'){ if (s.fixDay === d) ev.events.push({id: v.id, out: 'fixed'}); return; }
      if (s.mit >= d){ ev.events.push({id: v.id, out: 'mit'}); return; }
      s.status = 'comp'; s.compDay = d;
      ev.events.push({id: v.id, out: 'incident', pivot: v.expo === 'interne'});
    });
    if (ev.events.some(x => x.out === 'incident')) g.pivot = true;
    g.evenings.push(ev);
    if (d >= DAYS) g.over = true; else g.day = d + 1;
    return ev;
  }
  function score(g){
    const T = threatIds(g.week.vulns);
    const blocked = T.filter(id => g.st[id].status !== 'comp');
    const comp = g.week.vulns.filter(v => g.st[v.id].status === 'comp');
    const pivots = comp.filter(v => v.expo === 'interne').length;
    const pts = Math.max(0, blocked.reduce((s, id) => s + PTS * W[byId(g.week, id).crit], 0) - PIVOT_COST * pivots);
    const max = T.reduce((s, id) => s + PTS * W[byId(g.week, id).crit], 0);
    return {total: T.length, blocked: blocked.length, incidents: comp.length, pivots, pts, max};
  }
  /* lot 0 : points gagnés jusqu’ici (menaces déjà passées par au moins un soir) ; 0 au jour 1, égal à score() à la fin de la semaine */
  function scoreSoFar(g){
    const E = g.evenings.length, seen = threatIds(g.week.vulns).filter(id => { const v = byId(g.week, id); return v.day <= E && kevOn(v, E); });
    const blocked = seen.filter(id => g.st[id].status !== 'comp');
    const pivots = g.week.vulns.filter(v => g.st[v.id].status === 'comp' && v.expo === 'interne').length;
    return {seen: seen.length, blocked: blocked.length, pts: Math.max(0, blocked.reduce((s, id) => s + PTS * W[byId(g.week, id).crit], 0) - PIVOT_COST * pivots)};
  }

  /* ---------- stratégies (elles ne lisent que ce que le joueur voit) ---------- */
  /* ordre de référence : visée ce soir, puis bientôt visée (EPSS haute, contournement qui expire), puis probable, puis KEV interne */
  function urgency(g, v, d){
    const s = g.st[v.id], kev = kevOn(v, d), net = v.expo === 'internet';
    if (kev && net && s.mit < d) return 0;
    if (kev && net && s.mit === d) return 1;
    if (net && v.epss >= 50) return 1;
    if (kev && v.expo === 'interne' && g.pivot) return 1;
    if (net && v.epss >= 10) return 2;
    if (kev && v.expo === 'interne') return 3;
    if (kev && net) return 3;   // déjà sous contournement pour plusieurs nuits
    return 4;
  }
  function expertPlan(g){
    const d = g.day;
    const list = open(g).map(v => ({v, u: urgency(g, v, d)})).sort((a, b) => a.u - b.u || W[b.v.crit] - W[a.v.crit] || b.v.epss - a.v.epss || b.v.cvss - a.v.cvss);
    const fix = list.slice(0, FIX).filter(x => x.u < 4).map(x => x.v.id);
    const rest = list.filter(x => !fix.includes(x.v.id));
    const m = rest.find(x => x.u === 0) || rest.find(x => x.u === 1 && g.st[x.v.id].mit < d) || null;
    return {fix, mit: m ? m.v.id : null};
  }
  function cvssPlan(g){
    const list = open(g).sort((a, b) => b.cvss - a.cvss || a.id.localeCompare(b.id));
    return {fix: list.slice(0, FIX).map(v => v.id), mit: list[FIX] ? list[FIX].id : null};
  }
  function randomPlan(R){
    return g => { const list = open(g).map(v => [v.id, R()]).sort((a, b) => a[1] - b[1]).map(x => x[0]); return {fix: list.slice(0, FIX), mit: list[FIX] || null}; };
  }
  function simulate(week, plan){
    const g = start(week);
    while (!g.over){ const p = plan(g); endDay(g, p.fix, p.mit); }
    return score(g);
  }

  /* ---------- semaine équilibrée ----------
     Une graine donne toujours la même semaine. Une semaine candidate est gardée si :
     7 à 10 menaces ; la stratégie de référence en bloque au moins toutes sauf une, sans rebond ;
     un tri par CVSS seul en bloque au moins deux de moins (sinon la leçon ne se voit pas). */
  function check(vulns){
    const week = {vulns};
    const T = threatIds(vulns).length;
    if (T < 7 || T > 10) return null;
    const ex = simulate(week, expertPlan), cv = simulate(week, cvssPlan);
    if (ex.blocked < T - 1 || ex.pivots) return null;
    if (cv.blocked > ex.blocked - 2) return null;
    return {expert: ex, cvss: cv};
  }
  /* graine des essais suivants : mélange (pas une simple addition, qui retomberait sur la graine d'une autre semaine) */
  const mix = (s, k) => { let h = Math.imul(s ^ 0x5bd1e995, 0x27d4eb2d) ^ Math.imul(k, 0x165667b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) || 1; };
  function generate(seed){
    seed = (seed >>> 0) || 1;
    let vulns = null, res = null, k = 0;
    for (; k < 200 && !res; k++){ vulns = draft(k ? mix(seed, k) : seed); res = check(vulns); }
    return {seed, tries: k, ok: !!res, vulns, threats: threatIds(vulns), ref: res};
  }
  const newSeed = () => (Math.floor(Math.random() * 2 ** 32) >>> 0) || 7;
  /* lot 0 : la première semaine est toujours la même (graine fixe) : même partie, même numéro à chaque visite */
  const FIRST_SEED = 20261223;
  return {DAYS, FIX, MIT_NIGHTS, W, PTS, PIVOT_COST, COMP, FIRST_SEED, rng, draft, generate, newSeed, start, open, news, endDay, score, scoreSoFar, kevOn, target, threatIds, urgency, expertPlan, cvssPlan, randomPlan, simulate, byId};
})();
globalThis.PatchTriage = Core;

/* ---------------------------------------------------------
   2. Interface (seulement dans la page du site)
   --------------------------------------------------------- */
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, store, head} = CY;
const L = () => CY.LANG;
const BK = 'cyber-triage-record';
const sv = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 7.9 7.5 9 4.3-1.1 7.5-4.4 7.5-9V6z"/><path d="m8.8 12.2 2.3 2.3 4.3-4.6"/>',
  bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
  ko: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>'
};

const T = {
 fr: {
  kick: 'Jeu pédagogique', title: 'Trier les failles',
  lead: 'Une semaine dans une petite entreprise fictive. Chaque matin, de nouvelles failles arrivent. Vous ne pouvez en corriger que trois par jour : lesquelles choisir pour éviter les incidents du soir ?',
  week: n => `Semaine ${n}`, day: (d, n) => `Jour ${d} sur ${n}`, fixes: (a, b) => `Corrections : ${a} sur ${b}`, mits: a => `Contournement : ${a} sur 1`,
  blockedSoFar: (a, b) => `Menaces bloquées : ${a} sur ${b}`, pts: n => `${n} pts`, best: 'Record', none: 'aucun',
  comps: {
   internet: ['Portail client', 'VPN d’accès à distance', 'Messagerie web', 'Site vitrine', 'API des commandes', 'Passerelle de partage de fichiers', 'Interface d’administration du pare-feu', 'Serveur de visioconférence'],
   interne: ['Serveur de fichiers', 'Base de données RH', 'Annuaire des comptes', 'Logiciel de paie', 'Intranet', 'Serveur d’impression', 'Outil de tickets'],
   isole: ['Poste de supervision isolé', 'Automate de l’atelier (réseau séparé)', 'Console de sauvegarde hors ligne']
  },
  expo: {internet: 'Exposée sur Internet', interne: 'Réseau interne', isole: 'Isolée du réseau'},
  crit: {critique: 'Bien critique', important: 'Bien important', standard: 'Bien standard'},
  kevY: 'KEV : exploitée', kevN: 'KEV : non', epss: x => `EPSS ${x} %`, cvss: x => `CVSS ${x}`, arrived: d => `Arrivée le jour ${d}`, isNew: 'Nouvelle',
  urgent: 'Urgence : exploitée et exposée, visée ce soir',
  mitOn: d => d > 0 ? `Contournement actif jusqu’au soir du jour ${d}` : '',
  fix: 'Corriger aujourd’hui', mit: 'Contournement (2 nuits)',
  fixFull: 'Trois corrections déjà choisies : décochez-en une pour en choisir une autre.',
  sortL: 'Trier la liste par', sorts: [['arrivee', 'Ordre d’arrivée'], ['cvss', 'CVSS'], ['epss', 'EPSS']],
  newsT: 'Ce matin', newsKev: (id, c) => `${id} (${c}) vient d’entrer au catalogue KEV : elle est désormais exploitée.`, newsNew: n => `${n} nouvelle${n > 1 ? 's' : ''} faille${n > 1 ? 's' : ''} signalée${n > 1 ? 's' : ''}.`, newsNone: 'Pas de nouvelle exploitation signalée.',
  listT: 'Failles à traiter', listN: n => `${n} faille${n > 1 ? 's' : ''} ouverte${n > 1 ? 's' : ''}`, empty: 'Aucune faille ouverte : tout est corrigé.',
  end: 'Terminer la journée', endHint: 'Les corrections et le contournement cochés sont appliqués, puis la soirée commence.',
  guideT: 'Jour 1 guidé',
  /* lot 0 : le matin du jour 1, des questions sans les réponses ; l’explication (guide) vient le soir du jour 1 */
  hintL: [
   'Repérez la faille marquée KEV et exposée sur Internet : que se passera-t-il ce soir si elle reste ouverte ?',
   'Une EPSS élevée annonce une exploitation probable : faut-il attendre qu’elle arrive au catalogue KEV ?',
   'Le CVSS le plus haut est-il forcément le plus urgent ? Regardez aussi l’exposition et l’EPSS.',
   'Une faille exploitée mais seulement interne : qui peut l’atteindre, et à partir de quand ?',
   'Vous avez trois corrections et un contournement : choisissez, puis terminez la journée. L’explication viendra ce soir.'
  ],
  debT: 'Ce qu’il fallait voir au jour 1',
  guide: (u, h, dd, k) => [
   `${u} est au catalogue KEV et exposée sur Internet : elle sera visée ce soir. Corrigez-la (ou posez un contournement).`,
   `${h} a une EPSS élevée : dans ce jeu, elle entrera au catalogue KEV dès demain. La corriger aujourd’hui évite d’être pris de court.`,
   `${dd} a le CVSS le plus haut, mais elle n’est pas exposée et son EPSS est très faible : elle peut attendre.`,
   `${k} est exploitée, mais seulement depuis le réseau interne : elle ne sera visée qu’après une première intrusion. Son EPSS est basse, et pourtant elle est déjà exploitée : l’EPSS est une prévision, elle ne remplace pas le KEV.`,
   'Il vous reste une correction et un contournement : à vous de choisir, puis terminez la journée.'
  ],
  eveT: d => `Soir du jour ${d}`,
  ev: {fixed: 'tentative bloquée : corrigée ce matin.', mit: 'tentative bloquée par le contournement.', incident: 'incident : la faille a été exploitée.', pivot: 'incident par rebond : l’attaquant, déjà entré, a visé cette faille interne.'},
  eveNone: 'Aucune tentative ce soir sur vos failles ouvertes.',
  eveSum: (n, b, i) => n ? `${n} tentative${n > 1 ? 's' : ''}, ${b} bloquée${b > 1 ? 's' : ''}, ${i} incident${i > 1 ? 's' : ''}.` : 'Aucune tentative ce soir.',
  evePivot: 'Une intrusion a eu lieu : à partir de demain soir, les failles KEV du réseau interne pourront aussi être visées.',
  next: 'Jour suivant', toEnd: 'Voir le bilan de la semaine',
  live: (d, s) => `Soir du jour ${d}. ${s}`,
  resT: 'Bilan de la semaine', resBlocked: (a, b) => `${a} menace${a > 1 ? 's' : ''} bloquée${a > 1 ? 's' : ''} sur ${b}`, resInc: (i, p) => `${i} incident${i > 1 ? 's' : ''}${p ? `, dont ${p} par rebond` : ''}`,
  resPts: (p, m) => `${p} points sur ${m} possibles`, newBest: 'Nouveau record !',
  perfect: 'Aucune menace n’est passée : vous avez trié par risque, pas par gravité.', good: 'Très bon tri : presque toutes les menaces ont été arrêtées.', mid: 'Des menaces sont passées. Regardez lesquelles, puis rejouez la même semaine.', low: 'Beaucoup d’incidents : le CVSS seul ne suffit pas. Relisez les leçons et rejouez la même semaine.',
  cmpT: 'La même semaine, jouée autrement', cmpCvss: (a, b) => `Trier uniquement par CVSS : ${a} menace${a > 1 ? 's' : ''} bloquée${a > 1 ? 's' : ''} sur ${b}.`, cmpRef: (a, b) => `Trier par risque (KEV, EPSS, exposition, importance) : ${a} sur ${b}.`, cmpYou: (a, b) => `Vous : ${a} sur ${b}.`,
  recapT: 'Les menaces de la semaine', recapOk: 'bloquée', recapKo: 'incident',
  lessonsT: 'Ce qu’il faut retenir',
  lessons: ['La gravité (CVSS) n’est pas la priorité : une faille à 9,8 isolée du réseau peut attendre, une faille à 7 exploitée et exposée ne le peut pas.', 'Une faille au catalogue KEV est déjà exploitée par des attaquants : si elle est exposée, c’est une urgence.', 'L’EPSS estime la probabilité qu’une faille soit exploitée dans les 30 jours. Une EPSS élevée annonce souvent une exploitation proche, sans certitude. Une EPSS basse ne rassure pas sur une faille déjà au catalogue KEV : la preuve d’exploitation l’emporte.', 'Quand on ne peut pas corriger tout de suite, un contournement achète du temps. Il ne remplace pas le correctif.', 'Une première intrusion ouvre la porte aux failles internes : l’exposition et l’importance du bien comptent autant que le score.', 'Après une correction, on vérifie qu’elle est bien installée et active.'],
  rules: 'Règles du jeu (simplifiées)',
  rulesL: ['Chaque soir, les failles KEV exposées sur Internet subissent une tentative d’exploitation.', 'Dans ce jeu, une faille à EPSS de 50 % ou plus entre au catalogue KEV le lendemain matin ; entre 10 et 50 %, elle y entre parfois deux jours plus tard. Dans la réalité, l’EPSS reste une probabilité, pas une date.', 'Une faille KEV du réseau interne n’est visée qu’après une première intrusion. Une faille isolée n’est jamais visée.', 'Un contournement protège la faille pendant deux nuits (celle du jour et la suivante). Il faut ensuite la corriger.', 'Points : 50 par menace bloquée sur un bien standard, 100 sur un bien important, 150 sur un bien critique ; 100 de moins par incident de rebond.'],
  policy: 'La règle « Urgence » du site (faille exploitée et exposée : contournement tout de suite, correctif sous 24 à 72 h) est un exemple de politique, pas une norme : chaque organisation fixe ses propres délais.',
  againSame: 'Rejouer cette semaine', againNew: 'Nouvelle semaine', toTool: 'Ouvrir l’outil Cycle des vulnérabilités', toArt: 'Lire l’article sur le cycle des vulnérabilités',
  glossT: 'Les mots du jeu',
  gloss: [['CVSS', 'Score de gravité technique d’une faille, de 0 à 10 (version 4.0 publiée par le FIRST). Ce n’est pas un niveau de risque.'], ['EPSS', 'Probabilité, estimée par le FIRST, qu’une faille soit exploitée dans les 30 prochains jours.'], ['KEV', 'Catalogue de la CISA (agence américaine de cybersécurité) qui liste les failles exploitées dans la réalité.'], ['Contournement', 'Mesure temporaire qui coupe le chemin d’attaque (désactiver une fonction, filtrer un accès) en attendant le correctif.'], ['SSVC', 'Arbre de décision de la CISA : Track, Track*, Attend ou Act, selon l’exploitation, l’exposition et l’impact.']],
  src: 'Pour aller plus loin : le catalogue KEV de la CISA, le modèle EPSS et la FAQ de CVSS 4.0 du FIRST, le guide SSVC de la CISA et le guide NIST SP 800-40 rév. 4 sur la gestion des correctifs (2022).',
  fict: 'Failles, identifiants DEMO, composants et chiffres fictifs, pour s’entraîner. Aucune vraie CVE. Rien ne quitte votre navigateur.',
  sep: ' : '
 },
 en: {
  kick: 'Educational game', title: 'Patch triage',
  lead: 'One week in a fictional small company. Every morning, new vulnerabilities come in. You can only fix three a day: which ones do you pick to avoid the evening’s incidents?',
  week: n => `Week ${n}`, day: (d, n) => `Day ${d} of ${n}`, fixes: (a, b) => `Fixes: ${a} of ${b}`, mits: a => `Workaround: ${a} of 1`,
  blockedSoFar: (a, b) => `Threats blocked: ${a} of ${b}`, pts: n => `${n} pts`, best: 'Best', none: 'none',
  comps: {
   internet: ['Customer portal', 'Remote access VPN', 'Webmail', 'Public website', 'Orders API', 'File-sharing gateway', 'Firewall admin interface', 'Video meeting server'],
   interne: ['File server', 'HR database', 'User directory', 'Payroll software', 'Intranet', 'Print server', 'Ticketing tool'],
   isole: ['Isolated monitoring station', 'Workshop controller (separate network)', 'Offline backup console']
  },
  expo: {internet: 'Exposed to the Internet', interne: 'Internal network', isole: 'Isolated from the network'},
  crit: {critique: 'Critical asset', important: 'Important asset', standard: 'Standard asset'},
  kevY: 'KEV: exploited', kevN: 'KEV: no', epss: x => `EPSS ${x}%`, cvss: x => `CVSS ${x}`, arrived: d => `Came in on day ${d}`, isNew: 'New',
  urgent: 'Urgent: exploited and exposed, targeted tonight',
  mitOn: d => d > 0 ? `Workaround active until the evening of day ${d}` : '',
  fix: 'Fix today', mit: 'Workaround (2 nights)',
  fixFull: 'Three fixes already chosen: untick one to pick another.',
  sortL: 'Sort the list by', sorts: [['arrivee', 'Arrival order'], ['cvss', 'CVSS'], ['epss', 'EPSS']],
  newsT: 'This morning', newsKev: (id, c) => `${id} (${c}) has just been added to the KEV catalogue: it is now exploited.`, newsNew: n => `${n} new vulnerabilit${n > 1 ? 'ies' : 'y'} reported.`, newsNone: 'No new exploitation reported.',
  listT: 'Vulnerabilities to handle', listN: n => `${n} open vulnerabilit${n > 1 ? 'ies' : 'y'}`, empty: 'No open vulnerability: everything is fixed.',
  end: 'End the day', endHint: 'The ticked fixes and workaround are applied, then the evening starts.',
  guideT: 'Guided day 1',
  hintL: [
   'Find the vulnerability marked KEV and exposed to the Internet: what happens tonight if it stays open?',
   'A high EPSS signals likely exploitation: should you wait until it reaches the KEV catalogue?',
   'Is the highest CVSS always the most urgent? Look at exposure and EPSS too.',
   'A vulnerability that is exploited but only internal: who can reach it, and from when?',
   'You have three fixes and one workaround: choose, then end the day. The explanation comes tonight.'
  ],
  debT: 'What to spot on day 1',
  guide: (u, h, dd, k) => [
   `${u} is in the KEV catalogue and exposed to the Internet: it will be targeted tonight. Fix it (or put a workaround in place).`,
   `${h} has a high EPSS: in this game, it will be added to the KEV catalogue tomorrow. Fixing it today keeps you ahead.`,
   `${dd} has the highest CVSS, but it is not exposed and its EPSS is very low: it can wait.`,
   `${k} is exploited, but only from the internal network: it is only targeted after a first intrusion. Its EPSS is low, yet it is already exploited: EPSS is a forecast, it does not replace KEV.`,
   'You still have one fix and one workaround: your call, then end the day.'
  ],
  eveT: d => `Evening of day ${d}`,
  ev: {fixed: 'attempt blocked: fixed this morning.', mit: 'attempt blocked by the workaround.', incident: 'incident: the vulnerability was exploited.', pivot: 'pivot incident: the attacker, already inside, went for this internal vulnerability.'},
  eveNone: 'No attempt tonight on your open vulnerabilities.',
  eveSum: (n, b, i) => n ? `${n} attempt${n > 1 ? 's' : ''}, ${b} blocked, ${i} incident${i > 1 ? 's' : ''}.` : 'No attempt tonight.',
  evePivot: 'An intrusion happened: from tomorrow evening, KEV vulnerabilities on the internal network can be targeted too.',
  next: 'Next day', toEnd: 'See the week’s results',
  live: (d, s) => `Evening of day ${d}. ${s}`,
  resT: 'Results of the week', resBlocked: (a, b) => `${a} threat${a > 1 ? 's' : ''} blocked out of ${b}`, resInc: (i, p) => `${i} incident${i > 1 ? 's' : ''}${p ? `, ${p} of them through a pivot` : ''}`,
  resPts: (p, m) => `${p} points out of ${m}`, newBest: 'New best score!',
  perfect: 'No threat got through: you triaged by risk, not by severity.', good: 'Very good triage: almost every threat was stopped.', mid: 'Some threats got through. See which ones, then replay the same week.', low: 'Many incidents: CVSS alone is not enough. Reread the lessons and replay the same week.',
  cmpT: 'The same week, played differently', cmpCvss: (a, b) => `Sorting by CVSS only: ${a} threat${a > 1 ? 's' : ''} blocked out of ${b}.`, cmpRef: (a, b) => `Sorting by risk (KEV, EPSS, exposure, asset value): ${a} out of ${b}.`, cmpYou: (a, b) => `You: ${a} out of ${b}.`,
  recapT: 'The week’s threats', recapOk: 'blocked', recapKo: 'incident',
  lessonsT: 'What to remember',
  lessons: ['Severity (CVSS) is not priority: a 9.8 on an isolated machine can wait, a 7 that is exploited and exposed cannot.', 'A vulnerability in the KEV catalogue is already being exploited by attackers: if it is exposed, it is urgent.', 'EPSS estimates the probability that a vulnerability is exploited in the next 30 days. A high EPSS often signals exploitation soon, with no certainty. A low EPSS is no comfort for a vulnerability already in the KEV catalogue: proof of exploitation wins.', 'When you cannot fix right away, a workaround buys time. It does not replace the fix.', 'A first intrusion opens the door to internal vulnerabilities: exposure and asset value matter as much as the score.', 'After a fix, check that it is actually installed and in effect.'],
  rules: 'Game rules (simplified)',
  rulesL: ['Every evening, KEV vulnerabilities exposed to the Internet face an exploitation attempt.', 'In this game, a vulnerability with an EPSS of 50% or more is added to the KEV catalogue the next morning; between 10 and 50%, it is sometimes added two days later. In real life, EPSS is a probability, not a date.', 'A KEV vulnerability on the internal network is only targeted after a first intrusion. An isolated one is never targeted.', 'A workaround protects the vulnerability for two nights (that day’s and the next). It must then be fixed.', 'Points: 50 per threat blocked on a standard asset, 100 on an important asset, 150 on a critical asset; 100 less per pivot incident.'],
  policy: 'The site’s “Urgent” rule (exploited and exposed: workaround right away, fix within 24 to 72 hours) is a sample policy, not a standard: each organisation sets its own deadlines.',
  againSame: 'Replay this week', againNew: 'New week', toTool: 'Open the Vulnerability lifecycle tool', toArt: 'Read the article on the vulnerability lifecycle',
  glossT: 'Words used in the game',
  gloss: [['CVSS', 'Technical severity score of a vulnerability, from 0 to 10 (version 4.0 published by FIRST). It is not a risk level.'], ['EPSS', 'Probability, estimated by FIRST, that a vulnerability will be exploited in the next 30 days.'], ['KEV', 'Catalogue kept by CISA (the US cybersecurity agency) listing vulnerabilities exploited in the wild.'], ['Workaround', 'A temporary measure that cuts the attack path (turning a feature off, filtering access) until the fix.'], ['SSVC', 'CISA decision tree: Track, Track*, Attend or Act, based on exploitation, exposure and impact.']],
  src: 'Further reading: CISA’s KEV catalogue, FIRST’s EPSS model and CVSS 4.0 FAQ, CISA’s SSVC guide and NIST SP 800-40 Rev. 4 on patch management (2022).',
  fict: 'Fictional vulnerabilities, DEMO identifiers, components and figures, for practice. No real CVE. Nothing leaves your browser.',
  sep: ': '
 }
};
const g = k => T[L()][k];
const num = x => L() === 'fr' ? String(x).replace('.', ',') : String(x);
const compName = v => g('comps')[v.expo][v.comp] || '';

/* état de l'interface : la semaine, la partie du cœur, la phase, les choix du jour */
let week = null, game = null, phase = 'day', fix = new Set(), mit = null, sort = 'arrivee', lastEve = null, newBest = false, liveMsg = '', weekN = 0;
/* seed : rejouer la même semaine ; sans argument : semaine suivante (la première a une graine fixe) */
function begin(seed){
  if (seed == null) weekN++;
  week = Core.generate(seed != null ? seed : weekN === 1 ? Core.FIRST_SEED : Core.newSeed());
  game = Core.start(week); phase = 'day'; fix = new Set(); mit = null; lastEve = null; newBest = false; liveMsg = '';
}
const records = () => { const r = store.get(BK, null); return r && typeof r === 'object' && Number.isFinite(+r.pts) ? r : null; };
const weekNo = () => String(weekN);

function view(){
  return head(g('kick'), g('title'), g('lead'), 'jeu-triage') + `<div class="wrap game-wrap tr-wrap">
  <div id="tr" class="tr-game"></div>
  <p class="sr" id="tr-live" aria-live="polite" aria-atomic="true"></p>
  <details class="box tr-rules"><summary>${g('rules')}</summary><ul>${g('rulesL').map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="note">${esc(g('policy'))}</p></details>
  <details class="box tr-gloss"><summary>${g('glossT')}</summary><dl>${g('gloss').map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl></details>
  <p class="note">${esc(g('src'))}</p><p class="note">${esc(g('fict'))}</p></div>`;
}
function hud(){
  /* lot 0 : menaces déjà passées par au moins un soir, celles qui ont été bloquées et les points gagnés jusqu’ici (0 au départ) */
  const s = Core.scoreSoFar(game), r = records(), seenN = s.seen, blockedSoFar = s.blocked;
  return `<div class="tr-hud"><span class="tr-wk mono">${g('week')(weekNo())}</span><span class="tr-d"><b>${g('day')(Math.min(game.day, Core.DAYS), Core.DAYS)}</b></span>
   <span>${g('blockedSoFar')(blockedSoFar, seenN)}</span><span>${g('pts')(s.pts)}</span><span class="tr-best">${g('best')}${g('sep')}${r ? g('pts')(r.pts) : g('none')}</span></div>
   <div class="tr-days" aria-hidden="true">${Array.from({length: Core.DAYS}, (_, i) => `<i class="${i + 1 < game.day || game.over ? 'done' : i + 1 === game.day ? 'now' : ''}"></i>`).join('')}</div>`;
}
function tags(v, d){
  const k = Core.kevOn(v, d), urg = k && v.expo === 'internet';
  return `<span class="tr-tag tr-cvss">${g('cvss')(num(v.cvss.toFixed(1)))}</span><span class="tr-tag tr-epss${v.epss >= 50 ? ' hi' : v.epss >= 10 ? ' mid' : ''}">${g('epss')(num(v.epss))}</span><span class="tr-tag tr-kev${k ? ' on' : ''}">${k ? sv(IC.bolt) : ''}${k ? g('kevY') : g('kevN')}</span><span class="tr-tag tr-expo tr-${v.expo}">${g('expo')[v.expo]}</span><span class="tr-tag tr-crit tr-${v.crit}">${g('crit')[v.crit]}</span>${urg && game.st[v.id].mit < d ? `<span class="tr-urg">${sv(IC.ko)}${g('urgent')}</span>` : ''}`;
}
const SORTS = {arrivee: (a, b) => a.day - b.day || 0, cvss: (a, b) => b.cvss - a.cvss, epss: (a, b) => b.epss - a.epss};
function card(v){
  const d = game.day, s = game.st[v.id], f = fix.has(v.id), m = mit === v.id, full = fix.size >= Core.FIX && !f;
  return `<li class="tr-card${f ? ' is-fix' : ''}${m ? ' is-mit' : ''}" data-id="${v.id}">
   <div class="tr-card-h"><h3 class="tr-id"><span class="mono">${v.id}</span> <span class="tr-comp">${esc(compName(v))}</span></h3>${v.day === d ? `<span class="tr-new">${g('isNew')}</span>` : `<span class="tr-arr small muted">${g('arrived')(v.day)}</span>`}</div>
   <div class="tr-tags">${tags(v, d)}</div>
   ${s.mit >= d ? `<p class="tr-mitnote small">${sv(IC.shield)}${g('mitOn')(s.mit)}</p>` : ''}
   <div class="tr-acts"><label class="tr-chk"><input type="checkbox" class="tr-fix" data-id="${v.id}"${f ? ' checked' : ''}${full || m ? ' disabled' : ''}${full ? ' aria-describedby="tr-full"' : ''}> ${g('fix')}</label>
   <label class="tr-chk"><input type="checkbox" class="tr-mit" data-id="${v.id}"${m ? ' checked' : ''}${f ? ' disabled' : ''}> ${g('mit')}</label></div></li>`;
}
function guide(){
  if (game.day !== 1) return '';
  return `<aside class="box tr-guide" aria-labelledby="tr-guide-h"><span class="kicker" id="tr-guide-h">${g('guideT')}</span><ol>${g('hintL').map(x => `<li>${esc(x)}</li>`).join('')}</ol></aside>`;
}
/* le soir du jour 1 : l’explication du jour guidé, une fois les choix faits (sans la dernière consigne) */
function debrief(){
  if (!lastEve || lastEve.day !== 1) return '';
  const v1 = week.vulns.filter(v => v.day === 1), id = k => (v1.find(v => v.kind === k) || {}).id || '';
  return `<aside class="box tr-guide tr-deb" aria-labelledby="tr-deb-h"><span class="kicker" id="tr-deb-h">${g('debT')}</span><ol>${g('guide')(id('U'), id('H'), id('D'), id('K')).slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ol></aside>`;
}
function morning(){
  const d = game.day, nk = Core.news(game, d), nn = week.vulns.filter(v => v.day === d).length;
  return `<section class="tr-news" aria-labelledby="tr-news-h"><h2 id="tr-news-h" class="tr-h2" tabindex="-1">${sv(IC.sun)}${g('newsT')}</h2><ul>${nk.map(v => `<li class="tr-news-kev">${sv(IC.bolt)}${esc(g('newsKev')(v.id, compName(v)))}</li>`).join('')}<li>${esc(g('newsNew')(nn))}</li>${!nk.length && d > 1 ? `<li class="muted">${g('newsNone')}</li>` : ''}</ul></section>`;
}
function board(){
  const list = Core.open(game).sort((a, b) => SORTS[sort](a, b) || a.id.localeCompare(b.id));
  return `${morning()}${guide()}
  <div class="tr-bar"><h2 class="tr-h2">${g('listT')} <small class="muted">${g('listN')(list.length)}</small></h2>
   <label class="tr-sort">${g('sortL')} <select id="tr-sort">${g('sorts').map(([k, x]) => `<option value="${k}"${k === sort ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
  <p class="tr-count" aria-live="polite"><span class="tr-pill">${g('fixes')(fix.size, Core.FIX)}</span> <span class="tr-pill">${g('mits')(mit ? 1 : 0)}</span>${fix.size >= Core.FIX ? ` <span class="small muted" id="tr-full">${g('fixFull')}</span>` : ''}</p>
  ${list.length ? `<ul class="tr-list">${list.map(card).join('')}</ul>` : `<p class="muted">${g('empty')}</p>`}
  <div class="tr-endbar"><button type="button" id="tr-end">${sv(IC.moon)}${g('end')}</button><p class="small muted">${g('endHint')}</p></div>`;
}
const outText = x => x.out === 'incident' && x.pivot ? g('ev').pivot : g('ev')[x.out];
function evening(){
  const e = lastEve, blocked = e.events.filter(x => x.out !== 'incident').length, inc = e.events.length - blocked;
  return `<section class="tr-eve" aria-labelledby="tr-eve-h"><h2 id="tr-eve-h" class="tr-h2" tabindex="-1">${sv(IC.moon)}${g('eveT')(e.day)}</h2>
   <p class="tr-eve-sum"><b>${esc(g('eveSum')(e.events.length, blocked, inc))}</b></p>
   ${e.events.length ? `<ul class="tr-evlist">${e.events.map(x => { const v = Core.byId(week, x.id), ok = x.out !== 'incident'; return `<li class="${ok ? 'ok' : 'ko'}">${sv(ok ? IC.shield : IC.ko)}<span><span class="mono">${x.id}</span> (${esc(compName(v))})${g('sep')}${esc(outText(x))}</span></li>`; }).join('')}</ul>` : `<p class="muted">${g('eveNone')}</p>`}
   ${inc && !e.pivotBefore ? `<p class="tr-warn">${esc(g('evePivot'))}</p>` : ''}
   ${debrief()}
   <button type="button" id="tr-next">${game.over ? g('toEnd') : g('next')} <span class="arrow" aria-hidden="true">→</span></button></section>`;
}
function summary(){
  const s = Core.score(game), r = records();
  const ref = week.ref || {expert: Core.simulate(week, Core.expertPlan), cvss: Core.simulate(week, Core.cvssPlan)};
  const ratio = s.total ? s.blocked / s.total : 1;
  const msg = ratio === 1 ? g('perfect') : ratio >= 0.8 ? g('good') : ratio >= 0.5 ? g('mid') : g('low');
  return `<section class="tr-res" aria-labelledby="tr-res-h"><h2 id="tr-res-h" class="tr-h2" tabindex="-1">${g('resT')}</h2>
   <div class="result tr-result"><div class="big">${s.blocked}/${s.total}</div><div>${esc(g('resBlocked')(s.blocked, s.total))} · ${esc(g('resInc')(s.incidents, s.pivots))}<br>${esc(g('resPts')(s.pts, s.max))}<br>${esc(msg)}${newBest ? `<br><strong class="tr-newbest">${g('newBest')}</strong>` : ''}<br><span class="muted small">${g('best')}${g('sep')}${r ? g('pts')(r.pts) : g('none')}</span></div></div>
   <h3>${g('cmpT')}</h3><ul class="tr-cmp"><li>${esc(g('cmpYou')(s.blocked, s.total))}</li><li>${esc(g('cmpCvss')(ref.cvss.blocked, ref.cvss.total))}</li><li>${esc(g('cmpRef')(ref.expert.blocked, ref.expert.total))}</li></ul>
   <h3>${g('recapT')}</h3><ol class="tr-recap">${week.threats.map(id => { const v = Core.byId(week, id), ok = game.st[id].status !== 'comp'; return `<li class="${ok ? 'ok' : 'ko'}">${sv(ok ? IC.ok : IC.ko)}<span><span class="mono">${id}</span> ${esc(compName(v))} · ${g('cvss')(num(v.cvss.toFixed(1)))} · ${g('epss')(num(v.epss))}${g('sep')}<b>${ok ? g('recapOk') : g('recapKo')}</b></span></li>`; }).join('')}</ol>
   <h3>${g('lessonsT')}</h3><ul class="tr-lessons">${g('lessons').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
   <div class="btns"><button type="button" id="tr-same">${g('againSame')}</button><button type="button" class="alt" id="tr-new">${g('againNew')}</button><a class="btn alt" href="#outil-vulns">${g('toTool')}</a><a class="btn alt" href="#article-cycle-vulnerabilites">${g('toArt')}</a></div></section>`;
}
function render(focus){
  const box = $('#tr'); if (!box) return;
  box.innerHTML = hud() + (phase === 'end' ? summary() : phase === 'evening' ? evening() : board());
  const live = $('#tr-live'); if (live) live.textContent = liveMsg;
  if (focus){ const h = box.querySelector(focus); if (h) h.focus(); }
}
function endDay(){
  if (phase !== 'day') return;
  lastEve = Core.endDay(game, [...fix], mit);
  fix = new Set(); mit = null; phase = 'evening';
  const b = lastEve.events.filter(x => x.out !== 'incident').length;
  liveMsg = g('live')(lastEve.day, g('eveSum')(lastEve.events.length, b, lastEve.events.length - b));
  render('#tr-eve-h');
}
function nextDay(){
  liveMsg = '';
  if (game.over){
    const s = Core.score(game), r = records();
    newBest = !r || s.pts > +r.pts;
    if (newBest) store.set(BK, {pts: s.pts, blocked: s.blocked, total: s.total});
    phase = 'end'; render('#tr-res-h'); return;
  }
  phase = 'day'; render('#tr-news-h');
}
function toggle(inp){
  const id = inp.dataset.id;
  if (inp.classList.contains('tr-fix')){
    if (inp.checked){ if (fix.size >= Core.FIX){ inp.checked = false; return; } fix.add(id); if (mit === id) mit = null; }
    else fix.delete(id);
  } else {
    if (inp.checked){ mit = id; fix.delete(id); } else if (mit === id) mit = null;
  }
  const y = window.scrollY;
  render(null);
  const back = document.querySelector(`.tr-card[data-id="${id}"] .${inp.classList.contains('tr-fix') ? 'tr-fix' : 'tr-mit'}`);
  if (back) back.focus({preventScroll: true});
  if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
}
/* le routeur redessine la page au changement de langue : la partie en cours est gardée */
let prevRoute = '';
CY.hooks.push(h => { prevRoute = h; });
function init(){
  if (prevRoute !== 'jeu-triage' || !game){ weekN = 0; begin(); }
  const box = $('#tr');
  box.addEventListener('change', e => {
    if (e.target.id === 'tr-sort'){ sort = e.target.value in SORTS ? e.target.value : 'arrivee'; render(null); const s = $('#tr-sort'); if (s) s.focus(); return; }
    if (e.target.matches('.tr-fix, .tr-mit')) toggle(e.target);
  });
  box.addEventListener('click', e => {
    if (e.target.closest('#tr-end')) return endDay();
    if (e.target.closest('#tr-next')) return nextDay();
    if (e.target.closest('#tr-same')){ begin(week.seed); render('#tr-news-h'); return; }
    if (e.target.closest('#tr-new')){ begin(); render('#tr-news-h'); }
  });
  render(null);
}
CY.TRIAGE = {core: Core, get state(){ return {week, game, phase, fix: [...fix], mit}; }};
CY.route('jeu-triage', view, init);
})();
