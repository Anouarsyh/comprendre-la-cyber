/* =========================================================
   Parcours « Débuter en cyber » (#debuter).
   - huit étapes courtes, dans l’ordre, pour quelqu’un qui découvre la cybersécurité :
     pour chacune, pourquoi elle compte, une action concrète et les contenus du site à ouvrir ;
   - la progression se coche à la main et reste dans ce navigateur (localStorage),
     rien n’est envoyé ;
   - sur les articles du parcours, un encadré indique l’étape et propose la suivante ;
   - lot F4 : modèle v2 (ARCHITECTURE.md, « Pages d'entrée »), chargé à la demande ; styles : v2/coque.css.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, phead, otag, ICONS, svgi, store} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const KEY = 'cyber-parcours';

Object.assign(ICONS, {
  debuter: '<path d="M4 20h4l2-6h4l2 6h4"/><circle cx="12" cy="6" r="2.5"/><path d="M12 8.5V14"/><path d="m8.5 11 3.5-1.5 3.5 1.5"/>'
});

/* ---------- les étapes ---------- */
/* [id, ressources, minutes, fr:[titre, pourquoi, à faire], en:[…]] */
const STEPS = [
 ['phishing', ['article-reperer-phishing', 'jeu-phishing'], 10,
  ['Repérer un faux message',
   'La plupart des attaques commencent par un email, un SMS ou un appel qui imite une source de confiance.',
   'Lisez l’article, puis entraînez-vous sur les messages du niveau Débutant du jeu. Retenez le réflexe : en cas de doute, passez par l’application ou le site officiel, jamais par le lien reçu.'],
  ['Spot a fake message',
   'Most attacks start with an email, a text or a call that imitates a source you trust.',
   'Read the article, then practise on the messages in the game’s Beginner level. Keep one habit: when in doubt, go through the official app or website, never through the link you received.']],
 ['mdp', ['article-mots-de-passe-longs', 'outil-mdp'], 10,
  ['Choisir des mots de passe solides',
   'Un mot de passe court ou réutilisé tombe vite, et une seule fuite ouvre alors plusieurs comptes.',
   'Testez une phrase de passe dans l’outil (rien n’est envoyé), puis changez en priorité le mot de passe de votre messagerie s’il sert ailleurs. Un gestionnaire de mots de passe fera le reste.'],
  ['Choose strong passwords',
   'A short or reused password falls quickly, and a single leak then opens several accounts.',
   'Try a passphrase in the tool (nothing is sent), then change your email password first if you use it anywhere else. A password manager will handle the rest.']],
 ['mfa', ['article-passkeys-mfa'], 8,
  ['Activer la double authentification',
   'Avec un deuxième facteur, un mot de passe volé ne suffit plus à entrer dans votre compte.',
   'Activez-la sur votre messagerie principale, puis sur vos comptes les plus importants. Si le site propose une clé d’accès (passkey), c’est l’option la plus sûre.'],
  ['Turn on two-step verification',
   'With a second factor, a stolen password is no longer enough to get into your account.',
   'Turn it on for your main email account, then for your most important accounts. If the site offers a passkey, that is the safest option.']],
 ['sauvegarde', ['article-sauvegarde-rancongiciel'], 8,
  ['Sauvegarder ce qui compte',
   'Une panne, un vol ou un rançongiciel ne sont graves que si l’on n’a pas de copie.',
   'Choisissez les fichiers que vous ne voulez pas perdre et faites-en une copie sur un support débranché ou dans un autre service. Essayez une fois de restaurer un fichier.'],
  ['Back up what matters',
   'A breakdown, a theft or ransomware only hurts if you have no copy.',
   'Pick the files you could not bear to lose and copy them to a disconnected drive or another service. Try restoring one file at least once.']],
 ['piratage', ['article-compte-pirate-premiere-heure'], 6,
  ['Savoir réagir si un compte est piraté',
   'Les premières minutes comptent : on ferme les portes dans le bon ordre, avant que l’attaquant ne s’installe.',
   'Lisez l’article une fois à froid et notez où se trouvent, sur vos comptes principaux, la déconnexion de tous les appareils et le changement de mot de passe.'],
  ['Know what to do if an account is hacked',
   'The first minutes count: you close the doors in the right order, before the attacker settles in.',
   'Read the article once while calm, and note where your main accounts let you sign out of every device and change the password.']],
 ['fraude', ['article-fraude-president-deepfake'], 7,
  ['Se méfier des demandes urgentes',
   'Une voix ou un message très convaincants peuvent être fabriqués : c’est la demande qui doit alerter, pas seulement la forme.',
   'Convenez avec vos proches ou vos collègues d’un réflexe simple : toute demande d’argent urgente se vérifie en rappelant la personne sur un numéro que vous connaissez déjà.'],
  ['Be wary of urgent requests',
   'A very convincing voice or message can be faked: it is the request that should raise the alarm, not only how it looks.',
   'Agree on one simple habit with family or colleagues: any urgent request for money is checked by calling the person back on a number you already know.']],
 ['ia', ['article-prompt-injection-ia', 'jeu-ia'], 10,
  ['Utiliser l’IA sans tomber dans les pièges',
   'Les assistants IA lisent tout ce qu’on leur donne, y compris des instructions cachées, et gardent parfois ce qu’on y colle.',
   'Ne collez pas de données personnelles ou internes dans un assistant public, et ne laissez pas une IA envoyer ou payer sans vous demander. Le jeu montre les pièges courants.'],
  ['Use AI without falling into the traps',
   'AI assistants read everything you give them, hidden instructions included, and sometimes keep what you paste in.',
   'Don’t paste personal or internal data into a public assistant, and don’t let an AI send or pay without asking you. The game shows the common traps.']],
 ['mots', ['glossaire'], 5,
  ['Comprendre les mots de la cyber',
   'MFA, CVE, rançongiciel… Les mots techniques font souvent peur plus qu’ils ne sont compliqués.',
   'Parcourez le glossaire et gardez-le sous la main : dans les articles, les termes soulignés s’expliquent d’un clic.'],
  ['Learn the words of cyber',
   'MFA, CVE, ransomware… Technical words are often more intimidating than they are hard.',
   'Browse the glossary and keep it handy: in the articles, underlined terms explain themselves in one click.']]
];
const step = s => { const [id, res, min, fr, en] = s, x = L() === 'en' ? en : fr; return {id, res, min, t: x[0], why: x[1], todo: x[2]}; };

/* ---------- textes de l’interface ---------- */
const TX = {
 fr: {
  k: 'Parcours', t: 'Débuter en cyber',
  l: 'Huit étapes courtes, dans l’ordre, pour prendre les bons réflexes sans jargon. Comptez une heure en tout, à faire en une fois ou étape par étape.',
  nav: 'Débuter', prog: (d, n) => `${d} étape${d > 1 ? 's' : ''} sur ${n} terminée${d > 1 ? 's' : ''}`,
  progLbl: 'Progression du parcours', step: n => `Étape ${n}`,
  why: 'Pourquoi', todo: 'À faire', done: 'J’ai fait cette étape', mark: 'Marquer comme faite', marked: 'Étape faite',
  reset: 'Recommencer le parcours', resetOk: 'Progression effacée.', privacy: 'Vos cases cochées restent dans ce navigateur : rien n’est envoyé, et vous pouvez tout effacer à tout moment.',
  end: 'Bravo, vous avez fait tout le parcours. Pour aller plus loin, les outils et les autres articles vous attendent.',
  endTools: 'Voir les outils', endArt: 'Tous les articles',
  inPath: (n, m) => `Étape ${n} sur ${m} du parcours « Débuter en cyber »`, nextStep: 'Étape suivante :', lastStep: 'C’était la dernière étape.', seePath: 'Voir le parcours',
  glos: 'Glossaire', typ: {article: 'Article', tool: 'Outil', game: 'Jeu', page: 'Page'},
  kick: (n, m) => `${n} étapes · environ ${m} min`, about: m => `environ ${m} min`, go: 'Commencer l’étape 1', goOn: n => `Reprendre l’étape ${n}`, res: 'À ouvrir'
 },
 en: {
  k: 'Path', t: 'Getting started in cyber',
  l: 'Eight short steps, in order, to pick up the right habits without jargon. Allow about an hour in total, in one go or one step at a time.',
  nav: 'Start here', prog: (d, n) => `${d} of ${n} step${n > 1 ? 's' : ''} done`,
  progLbl: 'Path progress', step: n => `Step ${n}`,
  why: 'Why', todo: 'To do', done: 'I’ve done this step', mark: 'Mark as done', marked: 'Step done',
  reset: 'Start the path again', resetOk: 'Progress cleared.', privacy: 'Your ticks stay in this browser: nothing is sent, and you can clear everything at any time.',
  end: 'Well done, you have finished the whole path. To go further, the tools and the other articles are waiting for you.',
  endTools: 'See the tools', endArt: 'All articles',
  inPath: (n, m) => `Step ${n} of ${m} in the “Getting started in cyber” path`, nextStep: 'Next step:', lastStep: 'That was the last step.', seePath: 'See the path',
  glos: 'Glossary', typ: {article: 'Article', tool: 'Tool', game: 'Game', page: 'Page'},
  kick: (n, m) => `${n} steps · about ${m} min`, about: m => `about ${m} min`, go: 'Start step 1', goOn: n => `Pick up step ${n}`, res: 'To open'
 }
};
const tx = k => TX[L()][k];

/* ---------- progression (dans ce navigateur seulement) ---------- */
const IDS = STEPS.map(s => s[0]);
const getDone = () => { const v = store.get(KEY, null); return new Set(v && Array.isArray(v.done) ? v.done.filter(x => IDS.includes(x)) : []); };
const setDone = set => store.set(KEY, {v: 1, done: IDS.filter(x => set.has(x))});

/* ressource : titre, lien, format et durée (fiches F3) */
function res(id){
  if (id === 'glossaire') return {href: '#glossaire', t: tx('glos'), type: 'page', ic: 'glossaire', fmt: tx('glos'), min: 0};
  const x = CY.item && CY.item(id); if (!x) return null;
  const m = CY.minOf ? CY.minOf(id) : null;
  return {href: x.href, t: x.t, type: x.type, ic: x.ic, fmt: (CY.FMT && CY.FMT(id)) || tx('typ')[x.type], dur: CY.durTxt ? CY.durTxt(id) : '', min: m ? m.n : 0};
}
/* durée d’une étape : au moins la somme de ses ressources */
const stepMin = s => Math.max(s.min, s.res.map(res).filter(Boolean).reduce((n, r) => n + r.min, 0));

/* ---------- la page ---------- */
const goLink = (S, cur) => `<a class="c-cta" id="pc-go" href="#debuter/pc-${S[cur < 0 ? 0 : cur].id}">${esc(cur > 0 ? tx('goOn')(cur + 1) : tx('go'))} <span aria-hidden="true">→</span></a>`;
function view(){
  const S = STEPS.map(step), done = getDone(), n = S.length, d = S.filter(s => done.has(s.id)).length, cur = S.findIndex(s => !done.has(s.id));
  const TH = CY.t('TH') || {}, tot = S.reduce((k, s) => k + stepMin(s), 0);
  return `<div class="v2 c-pc pc-page" data-univers="comprendre"><header class="c-pc-hd">${CY.crumbs(tx('t'))}<p class="c-pc-k">${esc(tx('k'))} · ${esc(tx('kick')(n, tot))}</p><h1 class="c-pc-h1">${esc(tx('t'))}</h1><p class="c-pc-l">${esc(tx('l'))}</p></header>
   <div class="c-pc-g"><aside class="pc-side c-pc-p" aria-labelledby="pc-ph"><h2 class="c-pc-ph" id="pc-ph">${tx('progLbl')}</h2>
    <p class="pc-count" id="pc-count" role="status" aria-live="polite">${tx('prog')(d, n)}</p>
    <div class="pc-bar" role="progressbar" aria-label="${esc(tx('progLbl'))}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${d}" aria-valuetext="${esc(tx('prog')(d, n))}"><i style="width:${Math.round(d / n * 100)}%"></i></div>
    <p class="c-pc-go"${d === n ? ' hidden' : ''}>${d < n ? goLink(S, cur) : ''}</p>
    <p class="c-pc-priv">${tx('privacy')}</p>
    <button type="button" class="c-cta2" id="pc-reset"${d ? '' : ' hidden'}>${tx('reset')}</button>
   </aside>
   <div class="c-pc-b"><ol class="pc-steps">${S.map((s, k) => { const th = CY.themeOf ? CY.themeOf(s.res[0]) : ''; return `<li class="pc-step${done.has(s.id) ? ' is-done' : ''}${k === cur ? ' is-cur' : ''}" id="pc-${s.id}">
     <div class="c-pc-c"><p class="pc-meta"><span class="pc-num" aria-hidden="true">${k + 1}</span><span>${tx('step')(k + 1)}</span><span>${esc(tx('about')(stepMin(s)))}</span>${th && TH[th] ? `<span>${esc(TH[th])}</span>` : ''}<span class="c-pc-ok">${tx('marked')}</span></p>
      <h2 class="c-pc-t">${esc(s.t)}</h2>
      <dl class="c-pc-dl"><dt>${tx('why')}</dt><dd>${esc(s.why)}</dd><dt>${tx('todo')}</dt><dd>${esc(s.todo)}</dd></dl>
      <ul class="pc-res" aria-label="${esc(tx('res'))}">${s.res.map(res).filter(Boolean).map(r => `<li><a href="${r.href}"><span class="c-pc-f">${esc(r.fmt)}${r.dur ? ' · ' + esc(r.dur) : ''}</span>${esc(r.t)}</a></li>`).join('')}</ul>
      <label class="pc-check"><input type="checkbox" data-pc="${s.id}"${done.has(s.id) ? ' checked' : ''}><span>${tx('done')}</span></label>
     </div></li>`; }).join('')}</ol>
   <div class="pc-end c-pc-end" id="pc-end"${d === n ? '' : ' hidden'}><p>${tx('end')}</p><p class="c-pc-ea"><a class="c-cta2" href="#outils">${tx('endTools')} <span aria-hidden="true">→</span></a><a class="c-cta2" href="#articles">${tx('endArt')}</a></p></div></div></div>
  </div>`;
}
function refresh(main){
  const done = getDone(), n = IDS.length, d = IDS.filter(x => done.has(x)).length, cur = IDS.findIndex(x => !done.has(x));
  const bar = main.querySelector('.pc-bar'); if (!bar) return;
  bar.setAttribute('aria-valuenow', d); bar.setAttribute('aria-valuetext', tx('prog')(d, n));
  bar.querySelector('i').style.width = Math.round(d / n * 100) + '%';
  main.querySelector('#pc-count').textContent = tx('prog')(d, n);
  main.querySelectorAll('.pc-step').forEach((li, k) => { li.classList.toggle('is-done', done.has(IDS[k])); li.classList.toggle('is-cur', k === cur); });
  main.querySelectorAll('input[data-pc]').forEach(c => { c.checked = done.has(c.dataset.pc); });
  main.querySelector('#pc-end').hidden = d !== n;
  main.querySelector('#pc-reset').hidden = !d;
  const g = main.querySelector('.c-pc-go'); g.hidden = d === n; g.innerHTML = d < n ? goLink(STEPS.map(step), cur) : '';
}
function init(){
  const main = document.querySelector('#main'); if (!main.querySelector('.pc-page')) return;
  main.querySelectorAll('input[data-pc]').forEach(c => c.addEventListener('change', () => {
    const s = getDone(); c.checked ? s.add(c.dataset.pc) : s.delete(c.dataset.pc); setDone(s); refresh(main);
  }));
  main.querySelector('#pc-reset').addEventListener('click', () => {
    setDone(new Set()); refresh(main);
    main.querySelector('#pc-count').textContent = tx('resetOk') + ' ' + tx('prog')(0, IDS.length);
    const g = main.querySelector('#pc-go'); if (g) g.focus();
  });
}
CY.route('debuter', view, init);

/* ---------- encadré sur les articles du parcours ---------- */
function inArticle(h){
  const k = STEPS.findIndex(s => s[1][0] === h); if (k < 0) return;
  const art = document.querySelector('#main article'); if (!art || art.querySelector('.pc-art')) return;
  const s = step(STEPS[k]), nx = STEPS[k + 1] ? step(STEPS[k + 1]) : null, nr = nx ? res(nx.res[0]) : null;
  const done = getDone().has(s.id);
  const box = document.createElement('aside');
  box.className = 'pc-art'; box.setAttribute('aria-label', tx('t'));
  box.innerHTML = `<p class="pc-art-k">${svgi('debuter')}<span>${esc(tx('inPath')(k + 1, STEPS.length))}</span></p>
   <p>${nr ? `${tx('nextStep')} <a href="${nr.href}">${esc(nx.t)}</a>` : tx('lastStep')}</p>
   <p class="pc-art-a"><button type="button" class="c-cta2 pc-mark" aria-pressed="${done}">${done ? tx('marked') : tx('mark')}</button><a class="c-ar-lnk" href="#debuter">${tx('seePath')} <span aria-hidden="true">→</span></a></p>`;
  const share = art.querySelector('.art-share');
  share ? share.before(box) : art.append(box);
  const b = box.querySelector('.pc-mark');
  b.addEventListener('click', () => {
    const set = getDone(), on = !set.has(s.id); on ? set.add(s.id) : set.delete(s.id); setDone(set);
    b.setAttribute('aria-pressed', on); b.textContent = on ? tx('marked') : tx('mark');
  });
}

CY.hooks.push(h => { if (h.startsWith('article-')) inArticle(h); });

/* ---------- recherche du site ---------- */
CY.addPages(() => [['debuter', tx('t'), tx('l'), STEPS.map(step).map(s => s.t + ' ' + s.why + ' ' + s.todo).join(' ')]]);

CY.PATH = {label: () => tx('nav'), steps: () => IDS.slice(), list: () => STEPS.map(step).map(s => [s.id, s.t])};
})();
