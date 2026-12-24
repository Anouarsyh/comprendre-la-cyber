/* Contrôle du quiz de fin d’article : 13 articles × 3 questions FR/EN, validation, explications,
   score, meilleur score, Recommencer, parcours (proposition sans marquage automatique), placement, statique. */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'fs'; import path from 'path';
const ROOT = SITE_ROOT;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
async function boot(lang) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(html.replace(/<script src="[^"]+"><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  w.fetch = () => Promise.reject(new Error('offline')); w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  w.Element.prototype.scrollIntoView = function () {};
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(ROOT, m[1]), 'utf8'); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(200);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(80); };
  return { w, go, errors };
}
const FRW = /\b(les|des|une|vous|est|pour|avec|dans|sur|que|qui)\b/i, ENW = /\b(the|you|your|with|is|of|what|which|that)\b/i;
const correctByLang = {};
/* répond aux 3 questions avec les choix donnés (index), en validant chacune */
function answer(w, sec, picks) {
  sec.querySelectorAll('.qz-q').forEach((fs, i) => {
    const r = fs.querySelectorAll('input[type=radio]')[picks[i]];
    r.checked = true; r.dispatchEvent(new w.Event('change', { bubbles: true }));
    fs.querySelector('.qz-go').click();
  });
}
for (const lang of ['fr', 'en']) {
  const { w, go, errors } = await boot(lang); const d = w.document;
  const all = w.eval('ARTICLES').map(a => a.slug); const slugs = w.CY.QUIZ.slugs().filter(s => all.includes(s));
  ok(typeof w.CY.QUIZ === 'object' && slugs.length >= 13 && slugs.length === w.CY.QUIZ.slugs().length, `${lang} quiz prévu pour les ${slugs.length} articles`);
  const correct = {}; let total = 0, contentOk = true, langOk = true, placeOk = true, structOk = true;
  for (const s of slugs) {
    await go('article-' + s);
    const art = d.querySelector('#main .art'), secs = art ? art.querySelectorAll('.qz') : [];
    if (secs.length !== 1) { structOk = false; console.log('  ! ' + s + ' sections quiz = ' + secs.length); continue; }
    const sec = secs[0], fsets = [...sec.querySelectorAll('fieldset.qz-q')];
    if (fsets.length !== 3 || !fsets.every(f => f.querySelectorAll('input[type=radio]').length === 3 && f.querySelector('legend .qz-t').textContent.trim().length > 10)) { structOk = false; console.log('  ! structure ' + s); }
    if (!fsets.every((f, i) => [...f.querySelectorAll('input')].every(r => r.name === 'qz-a' + i))) structOk = false;
    let next = sec.nextElementSibling; if (next && next.classList.contains('mm-art')) next = next.nextElementSibling;
    const want = art.querySelector('.pc-art') ? 'pc-art' : 'art-share';
    if (!next || !next.classList.contains(want)) { placeOk = false; console.log('  ! placement ' + s + ' -> ' + (next && next.className)); }
    for (const f of fsets) {
      const opts = [...f.querySelectorAll('.qz-ot')].map(x => x.textContent.trim());
      if (new Set(opts).size !== 3 || opts.some(o => !o)) { contentOk = false; console.log('  ! options ' + s); }
      const txt = f.querySelector('.qz-t').textContent + ' ' + opts.join(' ');
      if (lang === 'fr' ? /\b(the|your|which)\b/i.test(txt) : /\b(vous|les|une|est|pour)\b/.test(txt)) { langOk = false; console.log('  ! langue ' + s + ' : ' + txt.slice(0, 80)); }
    }
    { const all = sec.textContent; if (!(lang === 'fr' ? FRW : ENW).test(all)) { langOk = false; console.log('  ! langue (article) ' + s); } }
    /* premier passage : tout sur la réponse 0, pour lire la bonne réponse et les explications */
    answer(w, sec, [0, 0, 0]);
    correct[s] = fsets.map(f => [...f.querySelectorAll('.qz-o')].findIndex(l => l.classList.contains('is-good')));
    fsets.forEach((f, i) => {
      const fb = f.querySelector('.qz-fb');
      if (fb.hidden || fb.textContent.trim().length < 20 || f.querySelector('.qz-go') || [...f.querySelectorAll('input')].some(r => !r.disabled)) { contentOk = false; console.log('  ! retour ' + s + ' q' + i); }
      if (correct[s][i] < 0) { contentOk = false; console.log('  ! pas de bonne réponse ' + s + ' q' + i); }
    });
    total += fsets.length;
  }
  correctByLang[lang] = correct;
  ok(structOk, `${lang} chaque article : une section quiz, 3 questions × 3 réponses, radios groupés`);
  ok(total === slugs.length * 3, `${lang} ${total} questions au total`);
  ok(placeOk, `${lang} quiz placé avant l’encadré du parcours, sinon avant le partage`);
  ok(contentOk, `${lang} réponses distinctes, bonne réponse marquée, explication affichée, réponses verrouillées après validation`);
  ok(langOk, `${lang} textes dans la bonne langue`);
  const pos = Object.values(correct).flat(); const cnt = [0, 1, 2].map(k => pos.filter(x => x === k).length);
  ok(cnt.every(c => c >= 8), `${lang} bonnes réponses réparties (${cnt.join('/')})`);
  /* parcours scénario : article hors parcours */
  w.localStorage.removeItem('cyber-quiz');
  await go('article-histoire-chiffrement');
  let sec = d.querySelector('#main .qz'); const C = correct['histoire-chiffrement'];
  ok(sec.getAttribute('aria-labelledby') === 'qz-h' && d.getElementById('qz-h') && sec.querySelector('.qz-res[role=status][aria-live=polite]'), `${lang} section nommée par son titre, résultat en role=status`);
  ok(sec.querySelector('.qz-best').hidden && !sec.querySelector('.qz-res').textContent.trim() && sec.querySelector('.qz-end').hidden, `${lang} au départ : ni score ni meilleur score`);
  sec.querySelector('.qz-q .qz-go').click();
  const hint = sec.querySelector('#qz-fb0');
  ok(!hint.hidden && hint.classList.contains('is-hint') && d.activeElement === hint, `${lang} valider sans choix : message, focus sur le message`);
  sec.querySelector('.qz-q input').checked = true; sec.querySelector('.qz-q input').dispatchEvent(new w.Event('change', { bubbles: true }));
  ok(hint.hidden, `${lang} le message disparaît quand on choisit`);
  const wrong = k => (k + 1) % 3;
  /* q1 juste, q2 fausse, q3 juste => 2 sur 3 */
  const fs0 = sec.querySelectorAll('.qz-q');
  [[0, C[0]], [1, wrong(C[1])]].forEach(([i, p]) => { const r = fs0[i].querySelectorAll('input')[p]; r.checked = true; r.dispatchEvent(new w.Event('change', { bubbles: true })); fs0[i].querySelector('.qz-go').click(); });
  ok(d.activeElement && d.activeElement.id === 'qz-fb1', `${lang} après validation, focus sur l’explication`);
  ok(fs0[0].classList.contains('is-ok') && fs0[1].classList.contains('is-ko') && fs0[1].querySelector('.qz-o.is-bad') && fs0[1].querySelector('.qz-fix'), `${lang} juste / faux : classes, réponse fausse marquée, bonne réponse rappelée`);
  ok([...fs0[1].querySelectorAll('.qz-tag')].length === 2, `${lang} étiquettes texte « votre réponse » / « bonne réponse » (pas seulement la couleur)`);
  ok(!sec.querySelector('.qz-res').textContent.trim(), `${lang} pas de score avant la dernière réponse`);
  { const r = fs0[2].querySelectorAll('input')[C[2]]; r.checked = true; r.dispatchEvent(new w.Event('change', { bubbles: true })); fs0[2].querySelector('.qz-go').click(); }
  const res = sec.querySelector('.qz-res');
  ok(new RegExp(lang === 'fr' ? '2 sur 3' : '2 out of 3').test(res.textContent) && d.activeElement === res, `${lang} score « ${res.querySelector('b').textContent} » annoncé, focus sur le résultat`);
  ok(JSON.parse(w.localStorage.getItem('cyber-quiz')).best['histoire-chiffrement'] === 2, `${lang} meilleur score gardé dans ce navigateur (clé cyber-quiz)`);
  ok(!sec.querySelector('.qz-pc') && sec.querySelector('.qz-again'), `${lang} hors parcours : pas de proposition, bouton Recommencer`);
  sec.querySelector('.qz-again').click();
  ok(sec.querySelectorAll('.qz-go').length === 3 && !sec.querySelector('.qz-res').textContent.trim() && d.activeElement === sec.querySelector('input[type=radio]') && /2/.test(sec.querySelector('.qz-best').textContent) && !sec.querySelector('.qz-best').hidden, `${lang} Recommencer : quiz remis à zéro, focus sur la 1re réponse, meilleur score affiché`);
  answer(w, sec, C.map(wrong));
  ok(/0/.test(res.textContent) || /0/.test(sec.querySelector('.qz-res').textContent), `${lang} 0 sur 3 possible`);
  ok(JSON.parse(w.localStorage.getItem('cyber-quiz')).best['histoire-chiffrement'] === 2, `${lang} un moins bon score n’écrase pas le meilleur`);
  await go('articles'); await go('article-histoire-chiffrement');
  ok(d.querySelectorAll('#main .qz').length === 1 && /2/.test(d.querySelector('#main .qz-best').textContent), `${lang} en revenant : un seul quiz, meilleur score retrouvé`);
  /* parcours : 3 sur 3 sur un article du parcours => proposition, pas de marquage automatique */
  w.localStorage.removeItem('cyber-parcours');
  await go('article-passkeys-mfa');
  sec = d.querySelector('#main .qz');
  answer(w, sec, correct['passkeys-mfa']);
  const done0 = (JSON.parse(w.localStorage.getItem('cyber-parcours') || 'null') || { done: [] }).done;
  ok(new RegExp(lang === 'fr' ? '3 sur 3' : '3 out of 3').test(sec.querySelector('.qz-res').textContent) && sec.querySelector('.qz-pc-go') && !done0.includes('mfa'), `${lang} 3 sur 3 sur une étape du parcours : proposition affichée, rien marqué automatiquement`);
  sec.querySelector('.qz-pc-go').click();
  const done1 = JSON.parse(w.localStorage.getItem('cyber-parcours')).done;
  ok(done1.includes('mfa') && d.querySelector('#main .pc-art .pc-mark').getAttribute('aria-pressed') === 'true' && sec.querySelector('.qz-pc-ok a[href="#debuter"]') && d.activeElement === sec.querySelector('.qz-pc-ok'), `${lang} « Marquer l’étape comme faite » : étape cochée, encadré du parcours à jour, lien vers le parcours`);
  sec.querySelector('.qz-again').click(); answer(w, sec, correct['passkeys-mfa']);
  ok(!sec.querySelector('.qz-pc-go') && JSON.parse(w.localStorage.getItem('cyber-parcours')).done.includes('mfa'), `${lang} étape déjà faite : plus de proposition, rien n’est décoché`);
  await go('article-reperer-phishing'); sec = d.querySelector('#main .qz');
  answer(w, sec, correct['reperer-phishing'].map(wrong));
  ok(!sec.querySelector('.qz-pc-go'), `${lang} moins de 3 sur 3 : pas de proposition`);
  const ids = [...d.querySelectorAll('[id]')].map(e => e.id); ok(new Set(ids).size === ids.length, `${lang} identifiants uniques sur la page`);
  ok(!/undefined|NaN|\[object/.test(d.querySelector('#main .qz').textContent), `${lang} aucun texte « undefined » dans le quiz`);
  await go('outil-mdp'); ok(!d.querySelector('#main .qz'), `${lang} pas de quiz hors articles`);
  ok(errors.length === 0, `${lang} aucune erreur JS ${errors.slice(0, 3).join(' | ')}`);
}
ok(JSON.stringify(correctByLang.fr) === JSON.stringify(correctByLang.en), 'FR et EN : mêmes bonnes réponses aux mêmes places');
/* pages statiques : aucun morceau de quiz */
let st = 0, bad = [];
for (const lang of ['fr', 'en']) for (const dir of fs.readdirSync(path.join(ROOT, lang))) {
  const f = path.join(ROOT, lang, dir, 'index.html'); if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, 'utf8'); if (dir.startsWith('article-')) st++;
  if (/qz-|class="qz"|Avez-vous retenu l’essentiel|Did you get the key points/.test(s)) bad.push(lang + '/' + dir);
}
ok(st === fs.readdirSync(ROOT + '/fr').filter(x => x.startsWith('article-')).length * 2 && bad.length === 0, `pages statiques : ${st} articles, aucun reste de quiz ${bad.join(',')}`);
const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
/* lot vitesse : quiz.js est chargé à la demande sur les pages d’article (balise inerte lue par lazy.js), toujours juste après parcours.js
   (lot F4 : parcours.js est lui aussi chargé à la demande, sur #debuter et les articles) */
ok(/parcours\.js\?v=\d+"( type="text\/x-lazy" data-routes="[^"]*article-\*[^"]*"[^>]*)?><\/script>\n<script src="quiz\.js\?v=(LOT|\d+)"( type="text\/x-lazy" data-routes="[^"]*article-\*[^"]*" data-ready="CY\.QUIZ")?><\/script>/.test(idx), 'index.html : quiz.js juste après parcours.js (direct ou à la demande sur les articles)');
/* lot R4 : les styles du quiz ont quitté pro.css pour la feuille de lecture ; lot F5 : labo.css est remplacée par v2/article.css
   (modèle v2), chargée avec article.js sur toutes les pages d'article (les mêmes que quiz.js) et liée aux pages statiques d'article */
const css = fs.readFileSync(path.join(ROOT, 'v2/article.css'), 'utf8'), pr = (/@media print \{([^\n]*)\}/.exec(css) || [])[1] || '';
ok(/\.qz\b/.test(pr) && /display: none/.test(pr) && /\.v2 \.qz-o \{[^}]*min-height: var\(--cible\)/.test(css) && !/\.qz\b/.test(fs.readFileSync(path.join(ROOT, 'pro.css'), 'utf8')) && !fs.existsSync(path.join(ROOT, 'labo.css')), 'v2/article.css : quiz caché à l’impression, réponses de 44 px (plus rien dans pro.css, labo.css supprimée)');
ok(/<script src="article\.js\?v=(LOT|\d+)" type="text\/x-lazy" data-routes="article-\*" data-css="v3\/lire\.css"/.test(idx) /* lot 5 de la V3 : gabarit d'article V3, v3/lire.css remplace v2/lire.css et v2/article.css (qa/v3-contenus-check.mjs) */, 'index.html : v3/lire.css chargée avec article.js sur toutes les pages d’article (lot 5 de la V3)');
const qjs = fs.readFileSync(path.join(ROOT, 'quiz.js'), 'utf8');
ok(!/fetch\(|XMLHttpRequest|sendBeacon|https?:\/\//.test(qjs), 'quiz.js : aucune requête réseau, aucune adresse externe');
console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT OK'); process.exit(fail ? 1 : 0);
