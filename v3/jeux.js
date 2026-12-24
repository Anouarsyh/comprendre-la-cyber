/* v3/jeux.js · Phase 3 : #jeux (deux grandes entrées), #jeux-divertissement et #jeux-reflexion (vignette dessinée par jeu, filtres,
   transition propre à chaque thème). Anciennes adresses (#jeux-detente, #jeux-pedagogiques, #pratiquer/p-…) : alias d'app.js.
   Règles et données des jeux inchangées. Décisions P3-06 à P3-10 (docs/redesign/DECISIONS.md) ; styles : v3/jeux.css, v3/visuels.css. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc, t, item, lvl, ARR, PLAY } = CY;
const TX = {
  fr: { k: 'Pratiquer', h: 'Jeux', l: 'Deux façons de jouer : souffler quelques minutes, ou s’entraîner sur des situations cyber réalistes. Sans compte, rien n’est envoyé.',
    d: ['Divertissement', 'Des jeux courts pour souffler entre deux lectures : réflexes, logique et mots, avec un clin d’œil cyber.', [['reflexes', 'Réflexes'], ['logique', 'Logique'], ['memoire', 'Mémoire et mots']]],
    r: ['Jeux de réflexion', 'Des situations cyber réalistes et fictives à démêler : enquêter, décider, simuler. Chaque réponse est expliquée.', [['enquetes', 'Enquêtes'], ['decisions', 'Décisions'], ['simulations', 'Simulations']]],
    n: n => `${n} jeu${n > 1 ? 'x' : ''}`, go: n => `Voir les ${n} jeux`, all: 'Tous', fl: 'Filtrer les jeux', st: (n, m) => `${n} jeu${n > 1 ? 'x' : ''} sur ${m}`,
    idx: 'Tous les jeux', idxL: 'Chaque jeu à portée de clic, rangé par catégorie.', autre: 'Envie d’autre chose ?', play: 'Jouer', mode: { solo: 'Solo', duo: 'Solo ou duo', defi: 'Solo ou défi' },
    altD: 'Une balle qui rebondit, un serpent de données, un morpion et des tuiles de mots : des jeux de réflexes et de logique.', altR: 'Une loupe posée sur une ligne de message, reliée à un arbre de décision : enquêter, puis choisir.' },
  en: { k: 'Practise', h: 'Games', l: 'Two ways to play: take a few minutes off, or train on realistic cyber situations. No account, nothing is sent.',
    d: ['Just for fun', 'Short games to take a break between two reads: reflexes, logic and words, with a cyber wink.', [['reflexes', 'Reflexes'], ['logique', 'Logic'], ['memoire', 'Memory and words']]],
    r: ['Thinking games', 'Realistic, fictional cyber situations to untangle: investigate, decide, simulate. Every answer is explained.', [['enquetes', 'Investigations'], ['decisions', 'Decisions'], ['simulations', 'Simulations']]],
    n: n => `${n} game${n > 1 ? 's' : ''}`, go: n => `See the ${n} games`, all: 'All', fl: 'Filter the games', st: (n, m) => `${n} of ${m} games`,
    idx: 'All the games', idxL: 'Every game one click away, sorted by category.', autre: 'In the mood for something else?', play: 'Play', mode: { solo: 'Solo', duo: 'Solo or duo', defi: 'Solo or challenge' },
    altD: 'A bouncing ball, a data snake, a tic-tac-toe grid and word tiles: reflex and logic games.', altR: 'A magnifying glass over one line of a message, linked to a decision tree: investigate, then choose.' }
};
const X = () => TX[CY.LANG] || TX.fr;
/* familles : la répartition du schéma validé (11 / 7) */
const FAM = {
  d: { reflexes: ['jeu-serpent', 'jeu-parefeu'], logique: ['jeu-morpion', 'jeu-code', 'jeu-cablage', 'jeu-pixels', 'jeu-cesar', 'jeu-bits'], memoire: ['jeu-memoire', 'jeu-mots-meles', 'jeu-mot'] },
  r: { enquetes: ['jeu-phishing', 'jeu-config'], decisions: ['jeu-verifier', 'jeu-ia', 'jeu-fraude'], simulations: ['jeu-triage', 'jeu-attaque'] }
};
const ids = c => Object.values(FAM[c]).flat();
const famOf = (c, id) => Object.keys(FAM[c]).find(k => FAM[c][k].includes(id));
const R = { d: 'jeux-divertissement', r: 'jeux-reflexion' };
const svg = (vb, body, alt) => `<svg class="cc-ill" viewBox="0 0 ${vb}"${alt ? ` role="img" aria-label="${esc(alt)}"` : ' aria-hidden="true" focusable="false"'}>${body}</svg>`;
/* vignettes : chacune montre le jeu lui-même ; le groupe .vg-* s'anime au survol ou au focus de la carte (rien sous mouvement réduit) */
const F = '<rect class="il-s il-t" x="24" y="14" width="272" height="152" rx="10"/>';
const T = (x, y, s, c) => `<text class="vg-t${c ? ' ' + c : ''}" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
const VG = {
  'jeu-morpion': '<rect class="il-s il-t" x="104" y="34" width="112" height="112" rx="8"/><path class="il-t il-d" stroke-width="3" d="M141 34v112m38-112v112M104 71h112m-112 38h112"/><path class="il-a" stroke-width="5" d="m112 42 20 20m0-20-20 20m18 18 20 20m0-20-20 20"/><circle class="il-t" stroke-width="5" cx="197" cy="52" r="11"/><g class="vg-pop"><circle class="il-t" stroke-width="5" cx="197" cy="127" r="11"/></g><path class="il-a" stroke-width="5" d="m112 117 20 20m0-20-20 20"/>',
  'jeu-serpent': F + '<path class="il-t il-d" stroke-dasharray="1 15" d="M40 54h240M40 90h240M40 126h240"/><g class="vg-gl"><path class="il-a" stroke-width="12" d="M58 126h58V90h66"/><circle class="il-p" cx="182" cy="90" r="9"/></g><rect class="il-f" x="222" y="80" width="20" height="20" rx="4"/><path class="il-t" stroke-width="4" d="M266 30v38m0 44v38"/>',
  'jeu-parefeu': F + '<path class="il-t il-d" d="M40 90h150"/><g class="vg-gl"><rect class="il-f" x="52" y="78" width="30" height="24" rx="5"/><rect class="il-f" x="100" y="78" width="30" height="24" rx="5"/></g><rect class="il-s il-a" stroke-width="2" x="148" y="78" width="30" height="24" rx="5"/><path class="il-a" stroke-width="3" d="m156 82 14 16m0-16-14 16"/><path class="il-t" stroke-width="8" d="M200 30v44m0 32v44"/><rect class="il-s il-t" x="226" y="66" width="48" height="48" rx="6"/><path class="il-t il-d" d="M236 80h28M236 90h28M236 100h18"/><path class="il-t il-d" d="M44 40h60"/>',
  'jeu-code': F + '<g class="il-t">' + [64, 110, 156, 202].map(x => `<rect class="il-s" x="${x}" y="34" width="38" height="46" rx="7"/>`).join('') + '</g>' + [['3', 83], ['8', 129], ['1', 175], ['5', 221]].map(([s, x]) => T(x, 66, s)).join('') + '<g class="il-t il-d">' + [64, 110, 156, 202].map(x => `<rect x="${x}" y="100" width="38" height="46" rx="7" stroke-dasharray="4 4"/>`).join('') + '</g>' + T(83, 132, '3') + T(129, 132, '?', 'il-d') + '<circle class="il-p" cx="258" cy="48" r="6"/><circle class="il-p" cx="274" cy="48" r="6"/><g class="vg-pop"><circle class="il-t" cx="258" cy="66" r="6"/></g><circle class="il-t" cx="274" cy="66" r="6"/>',
  'jeu-cablage': '<rect class="il-s il-t" x="36" y="26" width="248" height="128" rx="10"/><rect class="il-p" x="140" y="70" width="40" height="40" rx="6"/><path class="il-s il-t" d="M60 44h28v22H60zm172 0h28v22h-28zM60 114h28v22H60zm172 0h28v22h-28z"/><path class="il-a" stroke-width="3" d="M88 55h30v25h22"/><path class="il-t il-d" stroke-width="3" d="M232 55h-30v25h-22M88 125h30v-25h22"/><g class="vg-tr"><path class="il-t" stroke-width="3" d="M232 125h-20v-12"/></g>',
  'jeu-pixels': F + '<path class="il-t il-d" d="M136 52h92M136 70h92M136 88h92M136 106h92M136 124h92M136 142h92M136 52v90M154 52v90M172 52v90M190 52v90M208 52v90M226 52v90"/>' + [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3]].map(([c, r]) => `<rect class="il-p" x="${137 + c * 18}" y="${53 + r * 18}" width="16" height="16" rx="2"/>`).join('') + '<g class="vg-pop"><rect class="il-p" x="173" y="125" width="16" height="16" rx="2"/></g>' + [['1 1', 65], ['5', 83], ['5', 101], ['3', 119], ['1', 137]].map(([s, y]) => T(110, y, s, 'vg-s')).join('') + [['2', 145], ['4', 163], ['4', 181], ['4', 199], ['2', 217]].map(([s, x]) => T(x, 44, s, 'vg-s')).join(''),
  'jeu-cesar': '<path class="il-a" stroke-width="2.5" d="m152 14 8 12 8-12"/><circle class="il-s il-t" cx="160" cy="96" r="66"/>' + T(160, 50, 'A') + T(206, 101, 'B', 'il-d') + T(114, 101, 'Z', 'il-d') + '<g class="vg-tr"><circle class="il-f" cx="160" cy="96" r="40"/><circle class="il-t il-d" cx="160" cy="96" r="40"/>' + T(160, 78, 'D', 'vg-a') + T(184, 103, 'E', 'il-d') + T(136, 103, 'C', 'il-d') + '</g>',
  'jeu-bits': F + [1, 0, 1, 0, 1, 0, 1, 0].map((b, i) => { const x = 46 + i * 30; return `<rect class="il-t" x="${x}" y="40" width="20" height="50" rx="10"/>${i === 6 ? '<g class="vg-pop">' : ''}<circle class="${b ? 'il-p' : 'il-t'}" cx="${x + 10}" cy="${b ? 54 : 76}" r="7"/>${i === 6 ? '</g>' : ''}`; }).join('') + '<path class="il-t il-d" d="M46 110h230"/>' + T(160, 146, '= 170'),
  'jeu-memoire': '<g class="il-t"><rect class="il-f" x="74" y="28" width="48" height="58" rx="7"/><rect class="il-s" x="136" y="28" width="48" height="58" rx="7"/><rect class="il-f" x="198" y="28" width="48" height="58" rx="7"/><rect class="il-f" x="74" y="99" width="48" height="58" rx="7"/><rect class="il-f" x="198" y="99" width="48" height="58" rx="7"/></g><path class="il-a" stroke-width="4" d="m150 57 7 7 14-17"/><g class="vg-fl"><rect class="il-s il-t" x="136" y="99" width="48" height="58" rx="7"/><path class="il-a" stroke-width="4" d="m150 128 7 7 14-17"/></g>',
  'jeu-mots-meles': F + ['QMFAZP', 'LOGREX', 'WIFIKD', 'TRESCH'].map((w, r) => [...w].map((c, i) => T(80 + i * 32, 58 + r * 30, c, 'vg-s')).join('')).join('') + '<rect class="il-ft" stroke-width="3" x="64" y="102" width="128" height="26" rx="13"/><rect class="il-a vg-dr" pathLength="1" stroke-width="3" x="96" y="42" width="96" height="26" rx="13"/>',
  'jeu-mot': '<rect class="il-p" x="32" y="40" width="40" height="40" rx="6"/><rect class="il-s il-t" x="86" y="40" width="40" height="40" rx="6"/><rect class="il-f" x="140" y="40" width="40" height="40" rx="6"/><rect class="il-s il-t" x="194" y="40" width="40" height="40" rx="6"/><g class="vg-fl"><rect class="il-p" x="248" y="40" width="40" height="40" rx="6"/></g><g class="il-d">' + [32, 86, 140, 194, 248].map(x => `<rect class="il-s il-t" x="${x}" y="100" width="40" height="40" rx="6"/>`).join('') + '</g>',
  'jeu-phishing': '<rect class="il-s il-t" x="44" y="16" width="232" height="148" rx="10"/><circle class="il-t" cx="66" cy="38" r="9"/><path class="il-t" stroke-width="3" d="M84 34h80"/><path class="il-t il-d" d="M84 44h54M60 66h150M60 82h176M60 98h120"/><rect class="il-f" x="60" y="112" width="104" height="22" rx="11"/><path class="il-a" stroke-width="2" d="M70 123h84"/><path class="il-t" d="M190 116v14a6 6 0 0 0 12 0v-16a4 4 0 0 0-8 0v15"/><g class="vg-pop"><circle class="il-s il-a" stroke-width="2.5" cx="182" cy="36" r="11"/>' + T(182, 41, '1', 'vg-n') + '</g><g class="vg-pop vg-d1"><circle class="il-s il-a" stroke-width="2.5" cx="172" cy="123" r="11"/>' + T(172, 128, '2', 'vg-n') + '</g><g class="vg-pop vg-d2"><circle class="il-s il-a" stroke-width="2.5" cx="222" cy="123" r="11"/>' + T(222, 128, '3', 'vg-n') + '</g>',
  'jeu-config': F + [40, 58, 76, 94, 112, 130, 148].map((y, i) => T(44, y + 4, String(i + 1), 'vg-s il-d')).join('') + '<path class="il-t il-d" d="M60 40h120M72 58h96M72 76h140M60 112h110M72 130h90M60 148h60"/><rect class="il-f" x="56" y="84" width="224" height="20" rx="4"/>' + `<text class="vg-s" x="64" y="98">0.0.0.0/0</text>` + '<g class="vg-gl"><path class="il-a" stroke-width="3" d="M238 94h30m-10-8 10 8-10 8"/></g>',
  'jeu-verifier': '<rect class="il-s il-t" x="44" y="18" width="80" height="144" rx="14"/><path class="il-t il-d" d="M74 30h20"/><path class="il-s il-t" d="M56 50h56a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H70l-10 9v-9h-4a6 6 0 0 1-6-6V56a6 6 0 0 1 6-6z"/><path class="il-t il-d" d="M60 62h44M60 74h30"/><path class="il-a vg-dr" pathLength="1" stroke-width="2.5" stroke-dasharray="1" d="M132 90c40 0 60-30 96-30"/><circle class="il-s il-a" stroke-width="2.5" cx="248" cy="60" r="26"/><path class="il-a" stroke-width="2.5" d="M238 52c0 10 8 18 18 18l3-5-5-4-3 2c-3-1-6-4-7-7l2-3-4-5z"/><path class="il-t" stroke-width="3" d="m232 120 10 10 22-24"/>',
  'jeu-ia': '<rect class="il-s il-t" x="34" y="22" width="92" height="64" rx="8"/><path class="il-t il-d" d="m40 30 40 28 40-28"/><path class="il-a" stroke-width="2" d="M48 74h64"/><path class="il-t il-d" stroke-dasharray="3 5" d="M128 56h22"/><path class="il-s il-t" d="M160 26h120a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8h-96l-16 14V86h-8a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z"/><path class="il-a" stroke-width="2" d="m174 40 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path class="il-t il-d" d="M194 46h76M194 60h56"/><rect class="il-s il-t" x="60" y="124" width="60" height="28" rx="14"/><g class="vg-pop"><rect class="il-p" x="130" y="124" width="60" height="28" rx="14"/></g><rect class="il-s il-t" x="200" y="124" width="60" height="28" rx="14"/><path class="il-t" stroke-width="2" d="m80 138 6 6 12-12m126 0 12 12m0-12-12 12"/>',
  'jeu-fraude': '<rect class="il-s il-t" x="44" y="20" width="76" height="140" rx="14"/><path class="il-t il-d" d="M72 34h20M70 146h24M60 64h44M60 80h36M60 96h40"/><path class="il-s il-t" d="M148 36h120a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10h-92l-16 14V86h-12a10 10 0 0 1-10-10V46a10 10 0 0 1 10-10z"/><path class="il-t il-d" d="M160 54h84M160 70h60"/><path class="il-a vg-dr" pathLength="1" stroke-width="2" d="M266 112c0 28-40 44-124 30"/><path class="il-a" stroke-width="2" d="m152 130-12 12 14 6"/>',
  'jeu-triage': '<rect class="il-s il-t" x="20" y="22" width="88" height="136" rx="8" stroke-dasharray="6 4"/><rect class="il-s il-t" x="116" y="22" width="88" height="136" rx="8"/><rect class="il-f" x="212" y="22" width="88" height="136" rx="8"/><path class="il-t il-d" d="M32 40h40M128 40h40M224 40h40"/><path class="il-t" d="M40 70h48v30H40zm96 0h48v30h-48zm0 54h48v22h-48zm96-54h48v30h-48z"/><circle class="il-t" cx="182" cy="128" r="5"/><circle class="il-t" cx="276" cy="68" r="5"/><circle class="il-p" cx="86" cy="68" r="7"/><g class="vg-pop"><circle class="il-a" stroke-width="2" cx="86" cy="68" r="14"/></g>' + T(64, 132, 'P0', 'vg-a'),
  'jeu-attaque': '<path class="il-t" stroke-width="2.5" d="M48 90h52m30 0h20"/><path class="il-t il-d" stroke-width="2.5" d="M190 90h22m28 0h30"/>' + [[48, 'il-p'], [118, 'il-p'], [176, 'il-s il-t'], [228, 'il-s il-t il-d'], [280, 'il-s il-t il-d']].map(([x, c]) => `<circle class="${c}" cx="${x}" cy="90" r="16"/>`).join('') + '<path class="il-t il-d" d="M30 140h260"/><g class="vg-pop"><path class="il-a" stroke-width="4" d="m196 70 14 40m0-40-14 40"/></g>'
};
/* grandes illustrations : Divertissement plein d'énergie, Réflexion posée */
const ILL_D = '<path class="il-t il-d" stroke-dasharray="2 10" d="M60 270c40-150 120-170 170-60s110 40 140-50"/><g class="jx-bond"><circle class="il-p" cx="370" cy="150" r="26"/><path class="il-o" stroke-width="2.5" d="M356 140a18 18 0 0 1 20-6"/></g><path class="il-t" stroke-width="2" d="m348 98-10-18m32 12 6-20m14 32 18-10"/><path class="il-a" stroke-width="16" d="M70 300h90v-70h80"/><circle class="il-p" cx="240" cy="230" r="13"/><g transform="rotate(-12 470 110)"><rect class="il-s il-t" x="420" y="60" width="100" height="100" rx="10"/><path class="il-t il-d" stroke-width="2.5" d="M453 60v100m34-100v100M420 93h100m-100 34h100"/><path class="il-a" stroke-width="5" d="m428 68 18 18m0-18-18 18"/><circle class="il-t" stroke-width="5" cx="470" cy="110" r="10"/></g><g transform="rotate(8 470 270)"><rect class="il-p" x="410" y="250" width="34" height="34" rx="6"/><rect class="il-s il-t" x="452" y="250" width="34" height="34" rx="6"/><rect class="il-f" x="494" y="250" width="34" height="34" rx="6"/></g><path class="il-t" stroke-width="2" d="M120 80h28m-14-14v28M560 190h20m-10-10v20"/><circle class="il-a" stroke-width="2" cx="210" cy="70" r="7"/>';
const ILL_R = '<rect class="il-s il-t" x="60" y="40" width="250" height="260" rx="8"/><path class="il-t il-d" d="M90 80h150M90 110h180M90 140h160M90 200h170M90 230h140M90 260h110"/><rect class="il-f" x="84" y="158" width="196" height="24" rx="4"/><path class="il-a" stroke-width="2" d="M90 170h170"/><g class="jx-loupe"><circle class="il-t" stroke-width="2.5" cx="250" cy="170" r="38"/><path class="il-t" stroke-width="6" d="m278 198 30 30"/></g><path class="il-a" stroke-dasharray="2 7" stroke-width="2" d="M310 170c50 0 60-70 110-70"/><circle class="il-s il-a" stroke-width="2.5" cx="440" cy="100" r="18"/><path class="il-t" stroke-width="2" d="M440 118v30m0 0-50 50m50-50 50 50"/><circle class="il-s il-t" cx="390" cy="214" r="16"/><circle class="il-p" cx="490" cy="214" r="16"/><path class="il-o" stroke-width="2.5" d="m482 214 6 6 10-12"/><path class="il-t il-d" d="M370 270h140"/>';
const one = s => { s = String(s || ''); const m = /^[\s\S]+?[.!?…](?=\s+[A-ZÀ-ÖØ-Þ«“"]|$)/.exec(s); return m ? m[0] : s; };
const meta = id => { const f = CY.FICHE(id) || {}, d = CY.durTxt(id); return `<p class="cc-meta">${lvl(f.lv)}${d ? `<span>${esc(d)}</span>` : ''}</p>`; };
const carte = (c, id) => { const x = item(id); if (!x) return ''; const m = PLAY[id] || 'solo';
  return `<li data-f="${famOf(c, id)}"><article class="cc-card-jeu cc-vg-carte"><div class="cc-card-jeu__decor cc-vg">${svg('320 180', VG[id] || F)}</div><p class="cc-mode" data-mode="${m}">${esc(X().mode[m])}</p><h3 class="cc-card-jeu__titre"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-vg-carte__d">${esc(one(x.d))}</p><div class="cc-card-jeu__pied">${meta(id)}<span class="cc-card-jeu__jouer" aria-hidden="true">${esc(X().play)} ${ARR}</span></div></article></li>`; };
const crumb = h => CY.crumbs(h);
function hub() {
  const x = X(), tuile = c => { const [n, l, L] = x[c], k = ids(c).length;
    return `<article class="cc-jx-tuile" data-cat="${c}" data-univers="pratiquer"><div class="cc-jx-tuile__ill">${svg('600 340', c === 'd' ? ILL_D : ILL_R, c === 'd' ? x.altD : x.altR)}</div><div class="cc-jx-tuile__txt"><p class="cc-label cc-label--univers">${esc(x.n(k))}</p><h2><a href="#${R[c]}">${esc(n)}</a></h2><p class="cc-chapo">${esc(l)}</p><p class="cc-meta">${L.map(f => `<span>${esc(f[1])}</span>`).join('')}</p><span class="cc-jx-tuile__go" aria-hidden="true">${esc(x.go(k))} ${ARR}</span></div></article>`; };
  const col = c => `<div><h3><a href="#${R[c]}">${esc(x[c][0])}</a></h3>${x[c][2].map(([k, nm]) => `<p class="cc-label">${esc(nm)}</p><ul>${FAM[c][k].map(item).filter(Boolean).map(g => `<li><a href="${g.href}">${esc(g.t)}</a></li>`).join('')}</ul>`).join('')}</div>`;
  return `<div class="v3 cc-jx" data-univers="pratiquer"><section class="cc-jx-tete"><div class="cc-container cc-container--large cc-stack cc-stack--3">${crumb(x.h)}<p class="cc-label cc-label--univers">${esc(x.k)}</p><h1>${esc(x.h)}</h1><p class="cc-chapo">${esc(x.l)}</p></div></section>
<div class="cc-container cc-container--large"><div class="cc-jx-tuiles">${tuile('d')}${tuile('r')}</div>
<section class="cc-jx-index" aria-labelledby="jx-i"><h2 id="jx-i">${esc(x.idx)}</h2><p class="cc-chapo">${esc(x.idxL)}</p><div class="cc-jx-index__cols">${col('d')}${col('r')}</div></section></div></div>`;
}
function cat(c) {
  const x = X(), [n, l, L] = x[c], all = ids(c), o = c === 'd' ? 'r' : 'd';
  return `<div class="v3 cc-jx" data-univers="pratiquer" data-cat="${c}"><section class="cc-jx-tete cc-jx-tete--cat"><div class="cc-container cc-container--large cc-jx-tete__in"><div class="cc-stack cc-stack--3">${crumb(n)}<p class="cc-label cc-label--univers">${esc(x.n(all.length))}</p><h1>${esc(n)}</h1><p class="cc-chapo">${esc(l)}</p></div><div class="cc-jx-tete__ill">${svg('600 340', c === 'd' ? ILL_D : ILL_R)}</div></div></section>
<div class="cc-container cc-container--large cc-jx-corps"><div class="cc-filtres" role="group" aria-label="${esc(x.fl)}"><button type="button" class="cc-filtre" data-v="" aria-pressed="true">${esc(x.all)} <span class="cc-filtre__n">${all.length}</span></button>${L.map(([k, nm]) => `<button type="button" class="cc-filtre" id="${k}" data-v="${k}" aria-pressed="false">${esc(nm)} <span class="cc-filtre__n">${FAM[c][k].length}</span></button>`).join('')}</div>
<p class="cc-jx-n" role="status" aria-live="polite"></p><ul class="cc-grid cc-grid--3 cc-jx-grille">${all.map(id => carte(c, id)).join('')}</ul>
<p class="cc-jx-autre">${esc(x.autre)} <a class="cc-btn cc-btn--discret" href="#${R[o]}">${esc(x[o][0])} ${ARR}</a></p></div></div>`;
}
/* filtre : état dans l'adresse (#jeux-reflexion/enquetes), sans rechargement ; la barre latérale suit. Chaque bouton porte l'id du filtre */
function init(c) {
  const m = document.querySelector('#main .cc-jx[data-cat]'); if (!m) return;
  const B = [...m.querySelectorAll('.cc-filtre')], out = m.querySelector('.cc-jx-n'), all = ids(c);
  const set = (v, push) => {
    if (!FAM[c][v]) v = '';
    B.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    m.querySelectorAll('li[data-f]').forEach(li => { li.hidden = !!v && li.dataset.f !== v; });
    out.textContent = X().st(v ? FAM[c][v].length : all.length, all.length);
    if (push) { try { history.replaceState(history.state, '', '#' + R[c] + (v ? '/' + v : '')); } catch (e) {} if (CY.LATERALE) CY.LATERALE.maj(R[c]); }
  };
  m.addEventListener('click', e => { const b = e.target.closest('.cc-filtre'); if (b) set(b.dataset.v, true); });
  set(CY.anchor(), false);
  /* lien vers un filtre depuis la même page (barre latérale) : le routeur donne le focus au bouton du filtre (id = filtre), on l'applique */
  sur = () => { if (m.isConnected && CY.here() === R[c]) set(CY.anchor(), false); };
}
let sur = () => {};
addEventListener('hashchange', () => sur());
/* transition au clic sur une grande entrée : « le rebond » (Divertissement), « la mise au point » (Réflexion) ; View Transitions si
   l'API existe, sinon l'entrée des cartes (transform, opacity) ; rien sous mouvement réduit */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('.cc-jx-tuile h2 a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  const c = a.closest('.cc-jx-tuile').dataset.cat, M = window.CYMotion, html = document.documentElement;
  if (CY.calm() || !M || typeof document.startViewTransition !== 'function') return;
  e.preventDefault();
  a.closest('.cc-jx-tuile').setAttribute('data-vt-src', '');
  html.setAttribute('data-vt', 'jeux-' + c);
  const vt = document.startViewTransition(() => { history.pushState(null, '', a.getAttribute('href')); window.CYMotion = null; try { CY.render(); } finally { window.CYMotion = M; M.reveal(document.getElementById('main')); } });
  (vt && vt.finished ? vt.finished : Promise.resolve()).catch(() => {}).then(() => html.removeAttribute('data-vt'));
});
CY.route('jeux', hub);
CY.route(R.d, () => cat('d'), () => init('d'));
CY.route(R.r, () => cat('r'), () => init('r'));
CY.JEUX = { FAM, VG, R, ids };
})();
