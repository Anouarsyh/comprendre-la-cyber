/* v3/visuels.js : docs/redesign/ASSETS.md */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc, t, item, lvl, ARR, PLAY } = CY;
const TX = {
  fr: { open: 'Ouvrir', play: 'Jouer', mode: { solo: 'Solo', duo: 'Solo ou duo', defi: 'Solo ou défi' } },
  en: { open: 'Open', play: 'Play', mode: { solo: 'Solo', duo: 'Solo or duo', defi: 'Solo or challenge' } }
};
const tx = () => TX[CY.LANG] || TX.fr;
const ill = (vb, body, alt) => `<svg class="cc-ill" viewBox="0 0 ${vb}"${alt ? ` role="img" aria-label="${esc(alt)}"` : ' aria-hidden="true" focusable="false"'}>${body}</svg>`;
const FRAME = '<rect class="il-s il-t" x="8" y="8" width="224" height="80" rx="8"/>';
const APERCU = {
  'outil-vulns': ill('240 96', FRAME + '<path class="il-t il-d" d="M22 28h60M22 46h90"/><rect class="il-t" x="22" y="58" width="44" height="16" rx="8"/><rect data-m="s" class="il-p" x="72" y="58" width="44" height="16" rx="8"/><rect class="il-f" x="140" y="20" width="80" height="56" rx="6"/><path class="il-a" stroke-width="5" d="M152 40h40"/><path class="il-t il-d" d="M152 58h54"/>'),
  'outil-hygiene': ill('240 96', FRAME + '<path class="il-t il-d" d="m70 18 30 20-11 36H51L40 38z"/><path data-m="w" pathLength="1" class="il-a" stroke-width="2" d="m70 30 20 13-8 22H58l-6-21z"/><circle class="il-p" cx="128" cy="30" r="4"/><circle class="il-p" cx="128" cy="48" r="4"/><circle class="il-p" cx="128" cy="66" r="4"/><path class="il-t il-d" d="M140 30h76M140 48h60M140 66h68"/>')
};
/* phase 5 : décors des jeux = petites scènes animées autonomes (images/v5/<jeu>.svg), chargées à la demande et décoratives */
const jimg = id => `<img src="images/v5/${id}.svg" alt="" width="320" height="180" loading="lazy" decoding="async">`;
const DECOR = { 'jeu-phishing': jimg('jeu-phishing'), 'jeu-fraude': jimg('jeu-fraude'), 'jeu-mot': jimg('jeu-mot') };
const one = s => { s = String(s || ''); const m = /^[\s\S]+?[.!?…](?=\s+[A-ZÀ-ÖØ-Þ«“"]|$)/.exec(s); return m ? m[0] : s; };
const meta = (n, dur) => `<p class="cc-meta">${lvl(n)}${dur ? `<span>${esc(dur)}</span>` : ''}</p>`;
const mt = id => tx().mode[PLAY[id] || 'solo'];
const mode = id => `<p class="cc-mode" data-mode="${PLAY[id] || 'solo'}">${esc(mt(id))}</p>`;
const CARD = {
  outil: (x, n, dur, ap, desc) => `<article class="cc-card-outil"><div class="cc-card-outil__apercu">${ap}</div><div class="cc-card-outil__corps"><h3 class="cc-card-outil__titre"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-card-outil__desc">${esc(desc || one(x.d))}</p></div><div class="cc-card-outil__pied">${meta(n, dur)}<span class="cc-card-outil__action" aria-hidden="true">${tx().open} →</span></div></article>`,
  jeu: (x, n, dur, decor) => `<article class="cc-card-jeu"><div class="cc-card-jeu__decor">${decor}</div>${mode(x.id)}<h3 class="cc-card-jeu__titre"><a href="${x.href}">${esc(x.t)}</a></h3><div class="cc-card-jeu__pied">${meta(n, dur)}<span class="cc-card-jeu__jouer" aria-hidden="true">${tx().play} ${ARR}</span></div></article>`
};
const HM = { 'outil-vulns': [3, 5], 'outil-hygiene': [1, 5], 'jeu-phishing': [1, 10], 'jeu-fraude': [1, 5], 'jeu-mot': [1, 3] };
function fill(h) {
  if (h !== 'accueil') return;
  const m = document.getElementById('main'), b = m && m.querySelector('[data-ill="apercus"]:empty');
  const L = (ids, f, c) => `<ul class="cc-grid cc-grid--${c}">${ids.map(item).filter(Boolean).map(x => `<li>${f(x, HM[x.id][0], t('dAboutH')(HM[x.id][1]))}</li>`).join('')}</ul>`;
  const at = m && m.querySelector('[data-cyber-atlas]:empty'), go = () => CYLazy.need('accueil-bas').then(() => CY.ATLAS || at.remove());
  if (at && window.CYLazy && !CY.ATLAS) { if (window.IntersectionObserver) { const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '0px 0px 100% 0px' }); io.observe(at); } else go(); }
  if (b) b.innerHTML = L(['outil-vulns', 'outil-hygiene'], (x, n, d) => CARD.outil(x, n, d, APERCU[x.id]), 2) + L(['jeu-phishing', 'jeu-fraude', 'jeu-mot'], (x, n, d) => CARD.jeu(x, n, d, DECOR[x.id]), 3);
}
CY.hooks.push(fill);
CY.VISUELS = { ill, FRAME, APERCU, DECOR, CARD, mt, jimg };
})();
