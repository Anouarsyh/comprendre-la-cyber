/* =========================================================
   Quiz de fin d’article.
   - trois questions par article, trois réponses chacune, en français et en anglais ;
   - on choisit une réponse puis on valide : chaque réponse, juste ou fausse, est expliquée ;
   - score à la fin (« 2 sur 3 ») et bouton « Recommencer » ;
   - rien n’est envoyé : seul le meilleur score par article reste dans ce navigateur (localStorage) ;
   - si l’article est une étape du parcours « Débuter en cyber », un 3 sur 3 propose
     de marquer l’étape comme faite (jamais automatiquement).
   La section se place juste avant l’encadré du parcours s’il existe, sinon avant le partage.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, store} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const KEY = 'cyber-quiz';

/* ---------- les questions ----------
   Dans quiz-fr.js et quiz-en.js (CY.QZ.fr, CY.QZ.en) : lazy.js ne charge que celles de la langue affichée,
   et celles de l’autre langue au changement de langue (balises data-lang de index.html).
   Par article : [question, index de la bonne réponse, [réponse, explication] × 3] */
const Q = () => (CY.QZ && CY.QZ[L()]) || {};
const has = slug => Object.prototype.hasOwnProperty.call(Q(), slug);

/* ---------- textes de l’interface ---------- */
const TX = {
 fr: {
  k: 'Quiz', t: 'Avez-vous retenu l’essentiel ?',
  l: 'Trois questions pour vérifier. Choisissez une réponse puis validez : chaque réponse est expliquée. Rien n’est envoyé, seul votre meilleur score reste dans ce navigateur.',
  qn: (i, n) => `Question ${i} sur ${n}`, check: 'Valider', pick: 'Choisissez d’abord une réponse.',
  right: 'Juste !', wrong: 'Pas tout à fait.', good: 'La bonne réponse :', yours: 'Votre réponse', theGood: 'Bonne réponse',
  score: (s, n) => `${s} sur ${n}`, scoreL: 'Votre score :', best: (s, n) => `Votre meilleur score sur ce quiz : ${s} sur ${n}.`,
  m3: 'Parfait : vous avez retenu l’essentiel.', m2: 'Presque : relisez l’explication de la question manquée.', m1: 'Relisez l’article à votre rythme, puis réessayez.',
  again: 'Recommencer',
  pcAsk: 'Cet article est une étape du parcours « Débuter en cyber ». Voulez-vous la marquer comme faite ?', pcMark: 'Marquer l’étape comme faite',
  pcOk: 'Étape marquée comme faite dans le parcours.', pcSee: 'Voir le parcours'
 },
 en: {
  k: 'Quiz', t: 'Did you get the key points?',
  l: 'Three questions to check. Choose an answer, then check it: every answer is explained. Nothing is sent; only your best score stays in this browser.',
  qn: (i, n) => `Question ${i} of ${n}`, check: 'Check answer', pick: 'Choose an answer first.',
  right: 'Correct!', wrong: 'Not quite.', good: 'The right answer:', yours: 'Your answer', theGood: 'Right answer',
  score: (s, n) => `${s} out of ${n}`, scoreL: 'Your score:', best: (s, n) => `Your best score on this quiz: ${s} out of ${n}.`,
  m3: 'Perfect: you got the key points.', m2: 'Almost: read the explanation for the question you missed.', m1: 'Read the article again at your own pace, then try again.',
  again: 'Start again',
  pcAsk: 'This article is a step in the “Getting started in cyber” path. Would you like to mark it as done?', pcMark: 'Mark the step as done',
  pcOk: 'Step marked as done in the path.', pcSee: 'See the path'
 }
};
const tx = k => TX[L()][k];

/* ---------- meilleur score (dans ce navigateur seulement) ---------- */
function getBest(slug){
  const v = store.get(KEY, null), b = v && v.best && typeof v.best === 'object' ? v.best[slug] : null;
  return Number.isInteger(b) && b >= 0 && b <= 3 ? b : null;
}
function setBest(slug, s){
  const v = store.get(KEY, null), best = v && v.best && typeof v.best === 'object' ? Object.assign({}, v.best) : {};
  if (!Number.isInteger(best[slug]) || s > best[slug]) best[slug] = s;
  for (const k of Object.keys(best)) if (!has(k)) delete best[k];
  store.set(KEY, {v: 1, best});
}

/* ---------- rendu ---------- */
function body(slug){
  const qs = Q()[slug], n = qs.length, b = getBest(slug);
  return `<p class="kicker cc-label cc-label--univers" id="qz-k">${esc(tx('k'))}</p>
   <h2 id="qz-h" tabindex="-1">${esc(tx('t'))}</h2>
   <p class="qz-lead">${esc(tx('l'))}</p>
   <p class="qz-best"${b === null ? ' hidden' : ''}>${b === null ? '' : esc(tx('best')(b, n))}</p>
   ${qs.map((q, i) => `<fieldset class="qz-q" data-q="${i}">
    <legend><span class="qz-n">${esc(tx('qn')(i + 1, n))}</span><span class="qz-t">${esc(q[0])}</span></legend>
    <div class="qz-opts">${q.slice(2).map((o, j) => `<label class="qz-o"><input type="radio" name="qz-a${i}" value="${j}"><span class="qz-ot">${esc(o[0])}</span></label>`).join('')}</div>
    <p class="qz-act"><button type="button" class="c-cta2 cc-btn cc-btn--secondaire qz-go">${esc(tx('check'))}</button></p>
    <p class="qz-fb" id="qz-fb${i}" tabindex="-1" hidden></p>
   </fieldset>`).join('')}
   <div class="qz-res" role="status" aria-live="polite"></div>
   <div class="qz-end" hidden></div>`;
}

function mount(sec, slug){
  sec.innerHTML = body(slug);
  const qs = Q()[slug], n = qs.length, answers = new Array(n).fill(null);
  sec.querySelectorAll('.qz-q').forEach(fs => {
    const i = +fs.dataset.q, q = qs[i], fb = fs.querySelector('.qz-fb'), go = fs.querySelector('.qz-go');
    fs.addEventListener('change', () => { if (answers[i] === null){ fb.hidden = true; fb.textContent = ''; } });
    go.addEventListener('click', () => {
      const r = fs.querySelector('input:checked');
      if (!r){ fb.className = 'qz-fb is-hint'; fb.textContent = tx('pick'); fb.hidden = false; fb.focus(); return; }
      const j = +r.value, ok = q[1], good = j === ok, opts = q.slice(2);
      answers[i] = good;
      fs.classList.add('is-done', good ? 'is-ok' : 'is-ko');
      fs.querySelectorAll('.qz-o').forEach((lab, k) => {
        lab.querySelector('input').disabled = true;
        if (k === ok) lab.classList.add('is-good');
        if (k === j && !good) lab.classList.add('is-bad');
        const tags = [k === j ? tx('yours') : '', k === ok ? tx('theGood') : ''].filter(Boolean);
        if (tags.length) lab.insertAdjacentHTML('beforeend', `<span class="qz-tag">${esc(tags.join(' · '))}</span>`);
      });
      go.parentNode.remove();
      fb.className = 'qz-fb ' + (good ? 'is-ok' : 'is-ko');
      fb.innerHTML = good
        ? `<b>${esc(tx('right'))}</b> ${esc(opts[j][1])}`
        : `<b>${esc(tx('wrong'))}</b> ${esc(opts[j][1])}<span class="qz-fix"><b>${esc(tx('good'))}</b> ${esc(opts[ok][0])} ${esc(opts[ok][1])}</span>`;
      fb.hidden = false;
      if (answers.every(a => a !== null)) finish(sec, slug, answers.filter(Boolean).length, n);
      else fb.focus();
    });
  });
}

function finish(sec, slug, s, n){
  setBest(slug, s);
  const res = sec.querySelector('.qz-res'), end = sec.querySelector('.qz-end');
  res.innerHTML = `<p class="qz-score">${esc(tx('scoreL'))} <b>${esc(tx('score')(s, n))}</b></p><p>${esc(s === n ? tx('m3') : s === n - 1 ? tx('m2') : tx('m1'))}</p>`;
  res.classList.add('is-on', s === n ? 'is-ok' : 'is-ko');
  const best = sec.querySelector('.qz-best'), b = getBest(slug);
  best.textContent = tx('best')(b, n); best.hidden = false;
  /* parcours : proposer, sans le faire, de marquer l’étape comme faite */
  const mark = CY.PATH && s === n && document.querySelector('#main .pc-art .pc-mark');
  const askPc = mark && mark.getAttribute('aria-pressed') !== 'true';
  end.innerHTML = (askPc ? `<div class="qz-pc"><p>${esc(tx('pcAsk'))}</p><p class="qz-pc-a"><button type="button" class="c-cta2 cc-btn cc-btn--primaire qz-pc-go">${esc(tx('pcMark'))}</button></p></div>` : '') +
    `<p class="qz-again-p"><button type="button" class="c-cta2 cc-btn cc-btn--secondaire qz-again">${esc(tx('again'))}</button></p>`;
  end.hidden = false;
  if (askPc){
    const pc = end.querySelector('.qz-pc');
    pc.querySelector('.qz-pc-go').addEventListener('click', () => {
      const m = document.querySelector('#main .pc-art .pc-mark');
      if (m && m.getAttribute('aria-pressed') !== 'true') m.click();
      pc.innerHTML = `<p tabindex="-1" class="qz-pc-ok">${esc(tx('pcOk'))} <a class="link-arrow" href="#debuter">${esc(tx('pcSee'))} <span class="arrow" aria-hidden="true">→</span></a></p>`;
      pc.querySelector('.qz-pc-ok').focus();
    });
  }
  end.querySelector('.qz-again').addEventListener('click', () => {
    mount(sec, slug);
    const first = sec.querySelector('input[type=radio]'); if (first) first.focus();
  });
  res.tabIndex = -1; res.focus();
}

function inArticle(h){
  const slug = h.slice(8); if (!has(slug)) return;   // questions de la langue pas encore là (chargement impossible) : pas de quiz
  const art = document.querySelector('#main .art'); if (!art || art.querySelector('.qz')) return;
  const sec = document.createElement('section');
  sec.className = 'qz'; sec.setAttribute('aria-labelledby', 'qz-h');
  const anchor = art.querySelector('.pc-art') || art.querySelector('.art-share');
  anchor ? anchor.before(sec) : art.append(sec);
  mount(sec, slug);
}

CY.hooks.push(h => { if (h.startsWith('article-')) inArticle(h); });

CY.QUIZ = {slugs: () => Object.keys(Q()), count: slug => has(slug) ? Q()[slug].length : 0};
})();
