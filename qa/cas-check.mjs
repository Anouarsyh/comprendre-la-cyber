/* Contrôle des cas des jeux « Phishing ou pas ? » (game-phish.js + PHISH de data.js / data-en.js)
   et « Vérifier avant d'agir » (game-verif.js). Lecture des fichiers seulement, sans navigateur ni réseau.
   - même nombre de cas en FR et en EN, mêmes réponses à la même place ;
   - chaque cas a tous ses champs (selon son type), et chaque puce d'explication a son indice (HL) ;
   - cas ajoutés le 24 déc. 2026 : 6 dans Phishing (3 Débutant, 3 Pro) dont au moins 2 légitimes, 4 dans Vérifier ;
   - aucun domaine réel : seulement des domaines réservés (.example, .test, .invalid) ou inventés listés ici ;
   - aucun lien cliquable, aucune statistique dans les nouveaux cas, faux CAPTCHA sans commande montrée ;
   - les nombres annoncés (descriptions, pages statiques, README) = nombre réel de cas.
   Usage : node qa/cas-check.mjs [dossier du site] */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };

/* ---------- chargement des données ---------- */
const PHISH = {};
/* refonte-v2, lot F3 : les données françaises des pages de pratique (PHISH…) sont dans data-pratique.js */
for (const [l, f] of [['fr', fs.existsSync(path.join(ROOT, 'data-pratique.js')) ? 'data-pratique.js' : 'data.js'], ['en', 'data-en.js']]) {
  const m = read(f).match(/(?:const |EN\.)PHISH = \[[\s\S]*?\n\];/);
  PHISH[l] = m ? vm.runInNewContext(`${m[0].replace(/^EN\./, 'const ')} PHISH`) : [];
}
const phSrc = read('game-phish.js');
const ctx = { CY: { $: () => null, esc: x => x, head: () => '', t: () => '', D: () => ({ PHISH: PHISH[ctx.CY.LANG] }), route() {}, LANG: 'fr', hooks: [] } };
/* refonte-v2, lot F7 : textes et cas de Phishing dans game-phish-fr.js et game-phish-en.js (une langue chargée à la fois),
   les 8 emails français (PHISH) avec eux ; ceux de Vérifier avant d'agir dans game-verif-fr.js et game-verif-en.js */
const LANGF = fs.existsSync(path.join(ROOT, 'game-phish-fr.js'));
ctx.window = ctx;
if (LANGF) { vm.runInNewContext(read('game-phish-fr.js') + '\n' + read('game-phish-en.js'), ctx); PHISH.fr = ctx.CY.PHX.fr.PHISH; }
vm.runInNewContext(phSrc, ctx);
const { NEW, HL, deck } = ctx.CY.phish;
const deckOf = (l, m) => { ctx.CY.LANG = l; return deck(m); };
const vfSrc = read('game-verif.js') + (LANGF ? '\n' + read('game-verif-fr.js') : '');
const S = LANGF ? (() => { const c = { window: {}, CY: {} }; c.window.CY = c.CY; vm.runInNewContext(read('game-verif-fr.js') + '\n' + read('game-verif-en.js'), c); return { fr: c.CY.VFX.fr.S, en: c.CY.VFX.en.S }; })()
  : vm.runInNewContext(`${vfSrc.match(/const S = \{[\s\S]*?\n\};/)[0]} S`);

/* nombre de cas avant l'ajout du 24 décembre 2026 : ce qui suit est « nouveau » */
const BASE = { deb: 5, pro: 9, perso: 14, travail: 14 };
const ADD = { deb: 3, pro: 3, perso: 2, travail: 2 };

/* ---------- 1. FR = EN ---------- */
ok(PHISH.fr.length === 8 && PHISH.en.length === PHISH.fr.length && PHISH.fr.every((e, i) => e.piege === PHISH.en[i].piege),
  `1 Phishing : ${PHISH.fr.length} emails PHISH en FR, ${PHISH.en.length} en EN, mêmes réponses`);
for (const m of ['deb', 'pro']) {
  const F = NEW.fr[m], E = NEW.en[m];
  ok(F.length === E.length && F.every((e, i) => e.kind === E[i].kind && e.piege === E[i].piege && e.why.length === E[i].why.length),
    `1 Phishing ${m} : ${F.length} cas FR, ${E.length} EN, même type, même réponse et même nombre de puces à la même place`);
  ok(deckOf('fr', m).length === deckOf('en', m).length, `1 Phishing ${m} : partie de ${deckOf('fr', m).length} messages en FR et en EN`);
}
for (const m of ['perso', 'travail']) {
  const F = S.fr[m], E = S.en[m];
  ok(F.length === E.length && F.every((x, i) => x.a === E[i].a && x.ch === E[i].ch && x.leg === E[i].leg && String(x.ok) === String(E[i].ok)),
    `1 Vérifier ${m} : ${F.length} scénarios FR, ${E.length} EN, mêmes décisions à la même place`);
}

/* ---------- 2. champs ---------- */
const str = v => typeof v === 'string' && v.trim().length > 0;
const kinds = l => { const m = phSrc.match(new RegExp(`${l}: \\{[\\s\\S]*?kind:\\{([^}]*)\\}`)); return m ? [...m[1].matchAll(/(\w+):'/g)].map(x => x[1]) : []; };
/* lot F7 : types de messages dans le dictionnaire de chaque langue (game-phish-fr.js, game-phish-en.js) */
const KIND = LANGF ? { fr: Object.keys(ctx.CY.PHX.fr.TX.kind), en: Object.keys(ctx.CY.PHX.en.TX.kind) } : { fr: kinds('fr'), en: kinds('en') };
const need = { mail: ['corps'], sms: ['corps'], chat: ['corps'], page: ['corps'], qr: ['corps', 'url'], mfa: ['meta'], oauth: ['pub', 'perms'] };
for (const l of ['fr', 'en']) {
  const bad = [];
  PHISH[l].forEach((e, i) => { if (!(str(e.de) && str(e.objet) && str(e.corps) && typeof e.piege === 'boolean' && Array.isArray(e.why) && e.why.length >= 2 && e.why.every(str))) bad.push('mail ' + (i + 1)); });
  for (const m of ['deb', 'pro']) NEW[l][m].forEach((e, i) => {
    const k = e.kind, fields = need[k];
    const good = fields && KIND[l].includes(k) && str(e.de) && str(e.objet) && typeof e.piege === 'boolean' && str(e.tip)
      && Array.isArray(e.why) && e.why.length >= 2 && e.why.every(str)
      && fields.every(f => Array.isArray(e[f]) ? e[f].length > 0 : str(e[f]))
      && Array.isArray(HL[l][m][i]) && HL[l][m][i].length === e.why.length && HL[l][m][i].every(str);
    if (!good) bad.push(`${m} ${i + 1}`);
  });
  ok(!bad.length && HL[l].mail.length === PHISH[l].length && HL[l].deb.length === NEW[l].deb.length && HL[l].pro.length === NEW[l].pro.length,
    `2 Phishing ${l} : chaque cas a expéditeur, objet, contenu de son type, réponse, explication, réflexe, et un indice par puce${bad.length ? ' — à revoir : ' + bad.join(', ') : ''}`);
  const vbad = [];
  const CH = ['sms', 'call', 'video', 'email', 'chat', 'app', 'popup'], ORD = ['run', 'call', 'dual', 'report'];
  for (const m of ['perso', 'travail']) S[l][m].forEach((x, i) => {
    if (!(str(x.t) && CH.includes(x.ch) && str(x.from) && Array.isArray(x.m) && x.m.length >= 2 && x.m.every(str) && ORD.includes(x.a)
      && Array.isArray(x.ok) && x.ok.every(k => ORD.includes(k) && k !== x.a) && typeof x.leg === 'boolean' && str(x.why) && x.why.length > 60 && str(x.les) && x.les.length > 40)) vbad.push(`${m} ${i + 1}`);
  });
  ok(!vbad.length, `2 Vérifier ${l} : chaque scénario a titre, canal, expéditeur, message, meilleure décision, décisions prudentes, nature, explication et leçon${vbad.length ? ' — à revoir : ' + vbad.join(', ') : ''}`);
}

/* ---------- 3. les nouveaux cas ---------- */
const nouveaux = l => ({
  deb: NEW[l].deb.slice(BASE.deb), pro: NEW[l].pro.slice(BASE.pro), perso: S[l].perso.slice(BASE.perso), travail: S[l].travail.slice(BASE.travail)
});
for (const l of ['fr', 'en']) {
  const N = nouveaux(l);
  ok(Object.keys(ADD).every(k => N[k].length === ADD[k]), `3 ${l} : nouveaux cas Phishing ${N.deb.length} Débutant + ${N.pro.length} Pro, Vérifier ${N.perso.length} Vie perso + ${N.travail.length} Travail`);
  const leg = [...N.deb, ...N.pro].filter(e => !e.piege).length;
  ok(leg >= 2 && leg < N.deb.length + N.pro.length, `3 ${l} : ${leg} message(s) légitime(s) parmi les ${N.deb.length + N.pro.length} nouveaux de Phishing (au moins 2, et des pièges aussi)`);
  const txt = [...N.deb, ...N.pro].map(e => [e.de, e.objet, e.corps, e.url, e.ctx, e.pub, ...(e.perms || []), ...(e.meta || []).flat(), ...e.why, e.tip].filter(Boolean).join(' '))
    .concat([...N.perso, ...N.travail].map(x => [x.t, x.from, ...x.m, x.why, x.les].join(' '))).join(' ');
  const STAT = /%|\bpour ?cent\b|\bpercent\b|\bétudes?\b|\bstud(y|ies)\b|\bselon (une|un|les|des|le|la)\b|\baccording to\b|statisti|\bsondage\b|\bsurvey\b|\brapport\b|\breport(ed)? by\b|\b(en|in) 20\d\d\b/i;
  ok(!STAT.test(txt), `3 ${l} : aucune statistique, étude ou référence chiffrée dans les nouveaux cas${STAT.test(txt) ? ' — trouvé : « ' + txt.match(STAT)[0] + ' »' : ''}`);
  const PHONE = /(\+\d{2}[\s.]?\d)|(\b0\d([\s.]?\d{2}){4}\b)|(\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b)/;
  ok(!PHONE.test(txt), `3 ${l} : aucun numéro de téléphone dans les nouveaux cas`);
  const page = N.deb.filter(e => e.kind === 'page');
  const CMD = /powershell|cmd(\.exe)?\b|mshta|curl|wget|bash\b|iex\b|msiexec|https?:|\/\/|\bsudo\b|terminal\s*:/i;
  ok(page.length === 1 && page.every(e => /\[(commande masquée|command hidden)[^\]]*\]/.test(e.corps) && !CMD.test(e.corps)) && !/execCommand\s*\(/.test(phSrc) && phSrc.split('\n').filter(x => /navigator\.clipboard/.test(x)).every(x => /u\.value/.test(x)),
    `3 ${l} : faux CAPTCHA présent, commande remplacée par une étiquette neutre, aucun appel au presse-papiers (lot F7 : seule la copie du lien de défi, à la demande du joueur, y écrit)`);
}

/* ---------- 4. domaines et liens ---------- */
const RESERVED = /(^|\.)(example(\.(com|net|org|info))?|test|invalid)$/i;
const INVENTES = [];   // domaines inventés autorisés hors .example (aucun aujourd'hui)
const FILES = /\.(pdf|html?|zip|docx?|xlsx?|pptx?|exe|js|png|jpe?g)$/i;
const all = [];
for (const l of ['fr', 'en']) {
  PHISH[l].forEach(e => all.push([e.de, e.objet, e.corps, e.pj, ...e.why].join(' ')));
  for (const m of ['deb', 'pro']) NEW[l][m].forEach(e => all.push([e.de, e.objet, e.corps, e.url, e.ctx, e.pub, ...(e.perms || []), ...(e.meta || []).flat(), ...e.why, e.tip].filter(Boolean).join(' ')));
  for (const m of ['perso', 'travail']) S[l][m].forEach(x => all.push([x.t, x.from, ...x.m, x.why, x.les].join(' ')));
}
const text = all.join(' ').replace(/<span class="fake">|<\/span>/g, ' ');
const hosts = [...new Set([...text.matchAll(/(?<![\w@.-])(?:[a-z0-9-]+@)?((?:[a-z0-9-]+\.)+[a-z][a-z0-9-]+)(?=[\s/>»”)“’,;:!?]|\.(?:\s|$)|$)/gi)].map(x => x[1].toLowerCase()))]
  .filter(h => !FILES.test(h) && !/^\d/.test(h));
const real = hosts.filter(h => !RESERVED.test(h) && !INVENTES.includes(h));
ok(hosts.length > 10 && !real.length, `4 domaines : ${hosts.length} domaines, tous réservés (.example, .test, .invalid)${real.length ? ' — hors liste : ' + real.join(', ') : ''}`);
ok(!/<a[\s>]|href\s*=|https?:\/\/|www\./i.test(all.join(' ')), '4 aucun lien cliquable ni adresse web complète dans les cas');
ok(!/<(?!\/?span\b)\/?[a-z][a-z0-9]*[\s>\/]/i.test(all.join(' ')), '4 aucune balise HTML dans les cas, sauf <span class="fake">');

/* ---------- 5. nombres annoncés ---------- */
const W = { fr: { huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, 'dix-sept': 17, 'dix-huit': 18 },
  en: { eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18 } };
const ui = read('ui-text.js');
const flat = s => s.replace(/&nbsp;|\u00a0|\u202f/g, ' ');
for (const l of ['fr', 'en']) {
  const re = l === 'fr' ? /\['jeu-phishing','[^']*','((\S+) messages en niveau Débutant[^']*, (\S+) en niveau Pro[^']*)'\]/ : /\['jeu-phishing','[^']*','((\S+) messages at Beginner[^']*, (\S+) at Pro[^']*)'\]/;
  const m = ui.match(re), deb = deckOf(l, 'deb').length, pro = deckOf(l, 'pro').length;
  const n1 = m && W[l][m[2].toLowerCase()], n2 = m && W[l][m[3].toLowerCase()];
  ok(m && n1 === deb && n2 === pro, `5 ${l} : description du jeu Phishing « ${m ? m[2] + ' … ' + m[3] : '?'} » = ${deb} messages en Débutant, ${pro} en Pro`);
  if (m) {
    const pages = ['jeux-reflexion', 'jeu-phishing', 'jeu-verifier', 'article-reperer-phishing'].map(p => path.join(l, p, 'index.html')).filter(f => fs.existsSync(path.join(ROOT, f)));
    const stale = pages.filter(f => /(Treize|Thirteen) messages/.test(flat(read(f))));
    /* refonte-v2 (catalogue du lot F3) : la carte ne reprend que la première phrase de la description ; phase 3 : carte de la catégorie Jeux de réflexion */
    const hub = fs.existsSync(path.join(ROOT, l, 'jeux-reflexion', 'index.html')) && flat(read(path.join(l, 'jeux-reflexion', 'index.html'))).includes(flat(m[1]).replace(/^(.*?[.!?])\s.*$/, '$1'));
    ok(pages.length >= 2 && hub && !stale.length, `5 ${l} : pages statiques à jour (${pages.length} pages vérifiées)${stale.length ? ' — périmées : ' + stale.join(', ') : ''}`);
  }
}
const vfN = S.fr.perso.length;
const readme = read('README.md');
const rm = readme.match(/Vérifier avant d’agir » \(niveaux Vie perso et Travail, huit scénarios tirés parmi (\S+) :/), hd = vfSrc.match(/huit scénarios tirés parmi (\S+)\./);
ok(S.fr.travail.length === vfN && rm && W.fr[rm[1]] === vfN && hd && W.fr[hd[1]] === vfN && /recapT:'Vos huit scénarios'/.test(vfSrc) && /const N8? = 8;/.test(vfSrc),
  `5 Vérifier : « huit scénarios tirés parmi ${rm ? rm[1] : '?'} » (README) et « ${hd ? hd[1] : '?'} » (en-tête) = ${vfN} par niveau ; 8 tirés par partie`);

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
