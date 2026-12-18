/* Tests du cœur du jeu « Trier les failles » (game-triage.js), sans dépendance.
   Lancer depuis la racine du site : node tests/triage.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../game-triage.js', import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);   // pas de window ni de CY : seul le cœur se charge
const P = ctx.PatchTriage;
assert.ok(P && typeof P.generate === 'function', 'PatchTriage.generate is exposed');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const SEEDS = Array.from({length: 400}, (_, i) => (i * 2654435761 + 17) >>> 0);
const strip = w => JSON.stringify(w.vulns);

test('déterminisme : même graine, même semaine ; graines différentes, semaines différentes', () => {
  for (const s of [1, 42, 123456789, 4294967295]) assert.equal(strip(P.generate(s)), strip(P.generate(s)));
  const set = new Set(SEEDS.slice(0, 60).map(s => strip(P.generate(s))));
  assert.ok(set.size >= 58, `semaines distinctes : ${set.size}/60`);
  assert.equal(strip(P.generate(0)), strip(P.generate(1)), 'graine 0 ramenée à 1');
});

test('forme : cinq jours, 4 à 6 failles par jour, identifiants DEMO uniques, valeurs dans les bornes', () => {
  for (const s of SEEDS){
    const w = P.generate(s);
    assert.ok(w.ok, `semaine ${s} équilibrée`);
    const ids = w.vulns.map(v => v.id);
    assert.equal(new Set(ids).size, ids.length, 'identifiants uniques');
    ids.forEach(id => assert.match(id, /^DEMO-2026-\d{4}$/));
    for (let d = 1; d <= P.DAYS; d++){
      const n = w.vulns.filter(v => v.day === d).length;
      assert.ok(n >= 4 && n <= 6, `jour ${d} : ${n} failles`);
    }
    w.vulns.forEach(v => {
      assert.ok(v.cvss >= 0 && v.cvss <= 10 && Math.round(v.cvss * 10) === v.cvss * 10, 'CVSS de 0 à 10, une décimale');
      assert.ok(v.epss > 0 && v.epss < 100, 'EPSS en pourcentage');
      assert.ok(['internet', 'interne', 'isole'].includes(v.expo) && ['critique', 'important', 'standard'].includes(v.crit));
      assert.ok(Number.isInteger(v.comp) && v.comp >= 0 && v.comp < P.COMP[v.expo], 'composant connu');
      if (v.promo) assert.ok(!v.kev && v.promo > v.day && v.epss >= 10, 'seule une faille non KEV à EPSS ≥ 10 % entre au catalogue plus tard');
      if (v.promo && v.epss >= 50) assert.equal(v.promo, v.day + 1, 'EPSS ≥ 50 % : KEV le lendemain');
      if (v.expo === 'internet' && !v.kev && v.epss >= 50 && v.day < P.DAYS) assert.ok(v.promo === v.day + 1);
      if (v.epss < 10) assert.equal(v.promo, 0, 'EPSS < 10 % : jamais KEV dans la semaine');
    });
  }
});

test('jour 1 guidé : une urgence, un leurre au CVSS le plus haut, une EPSS haute, une KEV interne', () => {
  for (const s of SEEDS.slice(0, 100)){
    const d1 = P.generate(s).vulns.filter(v => v.day === 1);
    const by = k => d1.find(v => v.kind === k);
    assert.ok(by('U').kev && by('U').expo === 'internet');
    assert.ok(by('D').expo !== 'internet' && !by('D').kev && by('D').epss < 5);
    assert.ok(d1.every(v => v === by('D') || v.cvss < by('D').cvss), 'le leurre a le CVSS le plus haut');
    assert.ok(by('H').epss >= 50 && by('H').expo === 'internet' && by('H').promo === 2);
    assert.ok(by('K').kev && by('K').expo === 'interne');
  }
});

test('équilibre : 7 à 10 menaces ; tri par risque presque parfait ; tri par CVSS nettement moins bon', () => {
  let cv = 0, ex = 0, rnd = 0;
  const R = P.rng(99);
  for (const s of SEEDS){
    const w = P.generate(s);
    assert.ok(w.threats.length >= 7 && w.threats.length <= 10, `menaces : ${w.threats.length}`);
    const e = P.simulate(w, P.expertPlan), c = P.simulate(w, P.cvssPlan), r = P.simulate(w, P.randomPlan(R));
    assert.ok(e.blocked >= e.total - 1 && e.pivots === 0, 'tri par risque : au plus une menace manquée, aucun rebond');
    assert.ok(c.blocked <= e.blocked - 2, 'tri par CVSS : au moins deux menaces de moins');
    assert.deepEqual({...e}, {...w.ref.expert}, 'référence enregistrée identique');
    ex += e.blocked / e.total; cv += c.blocked / c.total; rnd += r.blocked / r.total;
  }
  ex /= SEEDS.length; cv /= SEEDS.length; rnd /= SEEDS.length;
  assert.ok(ex > 0.97, `tri par risque : ${ex.toFixed(2)}`);
  assert.ok(cv < 0.8, `tri par CVSS : ${cv.toFixed(2)}`);
  assert.ok(rnd < ex - 0.2, `hasard : ${rnd.toFixed(2)}`);
});

test('règles du soir : KEV + Internet visée, correction et contournement bloquent, rebond après intrusion', () => {
  const v = (id, o) => Object.assign({id, day: 1, comp: 0, cvss: 7, epss: 5, kev: false, expo: 'internet', crit: 'standard', promo: 0, kind: 'L'}, o);
  const week = {vulns: [
    v('DEMO-2026-0001', {kev: true}),
    v('DEMO-2026-0002', {kev: true, crit: 'critique'}),
    v('DEMO-2026-0003', {epss: 70, promo: 2}),
    v('DEMO-2026-0004', {kev: true, expo: 'interne'}),
    v('DEMO-2026-0005', {cvss: 9.9, expo: 'isole', kev: true}),
    v('DEMO-2026-0006', {kev: true, day: 2})
  ]};
  const g = P.start(week);
  assert.equal(P.open(g).length, 5, 'le jour 1 ne montre pas les failles du jour 2');
  /* jour 1 : on corrige 0001, contournement sur 0002, rien sur 0003 (pas encore KEV) */
  let e = P.endDay(g, ['DEMO-2026-0001', 'DEMO-2026-0001', 'DEMO-2026-0999'], 'DEMO-2026-0002');
  assert.deepEqual([...e.fixed], ['DEMO-2026-0001'], 'doublons et inconnus ignorés');
  assert.deepEqual([...e.events.map(x => x.id + ':' + x.out)], ['DEMO-2026-0001:fixed', 'DEMO-2026-0002:mit']);
  assert.equal(g.pivot, false);
  /* jour 2 : 0003 entre au catalogue (annoncée), 0002 encore protégée (2e nuit), 0006 arrive et n’est pas traitée */
  assert.deepEqual([...P.news(g).map(x => x.id)], ['DEMO-2026-0003']);
  e = P.endDay(g, [], null);
  assert.deepEqual([...e.events.map(x => x.id + ':' + x.out).sort()], ['DEMO-2026-0002:mit', 'DEMO-2026-0003:incident', 'DEMO-2026-0006:incident']);
  assert.equal(g.pivot, true, 'une intrusion ouvre le rebond');
  /* jour 3 : le contournement a expiré ; la KEV interne est visée par rebond ; l’isolée jamais */
  e = P.endDay(g, [], null);
  assert.deepEqual([...e.events.map(x => x.id + ':' + x.out).sort()], ['DEMO-2026-0002:incident', 'DEMO-2026-0004:incident']);
  assert.ok(e.events.find(x => x.id === 'DEMO-2026-0004').pivot);
  P.endDay(g, [], null); P.endDay(g, [], null);
  assert.ok(g.over && P.endDay(g, [], null) === null, 'la semaine s’arrête après le jour 5');
  const s = P.score(g);
  assert.deepEqual({...s}, {total: 4, blocked: 1, incidents: 4, pivots: 1, pts: 0, max: 300});
});

test('limites des choix : trois corrections au plus, pas de contournement sur une faille corrigée', () => {
  const w = P.generate(7), g = P.start(w), ids = P.open(g).map(v => v.id);
  const e = P.endDay(g, ids, ids[0]);
  assert.equal(e.fixed.length, P.FIX);
  assert.equal(e.mit, null);
});

test('stratégies : ne lisent que ce qui est visible (la date d’entrée au KEV cachée ne change rien avant l’annonce)', () => {
  for (const s of SEEDS.slice(0, 40)){
    const w = P.generate(s), w2 = {vulns: w.vulns.map(v => ({...v, promo: v.promo && v.epss < 50 ? 0 : v.promo}))};
    const g1 = P.start(w), g2 = P.start(w2);
    assert.equal(JSON.stringify(P.expertPlan(g1)), JSON.stringify(P.expertPlan(g2)), 'jour 1 : même plan');
  }
});

let fail = 0;
for (const [name, fn] of tests){
  try { fn(); console.log('✓ ' + name); } catch (e){ fail++; console.log('✗ ' + name + '\n  ' + e.message); }
}
console.log(fail ? `\n${fail} échec(s) sur ${tests.length}` : `\n${tests.length} tests OK`);
process.exit(fail ? 1 : 0);
