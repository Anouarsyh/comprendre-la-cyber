/* Outil Mot de passe (#outil-mdp), sorti d'app.js au lot R8 tel quel, sur le gabarit commun (outil.js). */
(() => {
if (!window.CY) return;
/* lot F6 : textes français dans outil-mdp-fr.js, anglais dans outil-mdp-en.js (balises data-lang : chacun chargé dans sa langue seulement) */
const {$, esc, t, svgi, COMMON, CRACK, dur, pwFold} = CY;

const REFBITS = [8 * Math.log2(94), 12 * Math.log2(26), 4 * Math.log2(7776), 6 * Math.log2(7776), 16 * Math.log2(94)];
/* Local pattern detection: nothing leaves the page. Each match stands for the characters it covers at a much smaller
   guessing cost, in bits; the cheapest cover of the whole password gives the estimate (a simplified form of what
   serious estimators do). The built-in lists are deliberately short. */
const PW_WORDS = ('motdepasse azerty soleil bonjour password iloveyou admin welcome football jetaime chouchou doudou loulou amour coucou bisous ' +
 'chocolat princesse princess bienvenue nicolas camille marseille paris france maroc casablanca marrakech liverpool chelsea arsenal barcelona ' +
 'dragon monkey master shadow sunshine letmein superman batman starwars pokemon naruto minecraft freedom whatever hello secret summer winter ' +
 'love angel baby flower cheval chien lapin tigre maison famille bonheur liberte sophie thomas michael jordan hunter charlie internet ' +
 'ordinateur utilisateur user root guest login test changeme default').split(' ');
const PW_SUB = {'@':'a', '4':'a', '0':'o', '1':'il', '3':'e', '5':'s', '$':'s', '7':'t'};
const PW_KEYS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'azertyuiop', 'qsdfghjklm', 'wxcvbn', '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p', '1aqw2zsx3edc4rfv5tgb6yhn7uj8ik9ol0pm'];
const PW_YEAR = /^(19[4-9]\d|20[0-3]\d)$/;
function pwAnalyse(v){
  const ch = [...v].slice(0, 128), n = ch.length, lc = ch.map(c => pwFold(c)[0]), low = lc.join('');
  let pool = 0;
  if (/[a-z]/.test(v)) pool += 26;
  if (/[A-Z]/.test(v)) pool += 26;
  if (/[0-9]/.test(v)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(v)) pool += 33;
  const cb = pool ? Math.log2(pool) : 0, raw = [...v].length * cb;
  const lists = [...COMMON, ...(window.LAB_LIST || []), ...PW_WORDS];
  const common = new Set(lists), words = [...new Set(lists.filter(w => /^[a-z]{4,}$/.test(w)))], wb = Math.log2(words.length);
  const site = [...new Set(['cyber', 'securite', 'security', 'hacker', 'hacking', ...[SITE.nomSite, SITE.nomSite_en].join(' ').split(/\s+/).map(w => pwFold(w).replace(/[^a-z]/g, '')).filter(w => w.length >= 4)])];
  const M = [], up = k => ch[k] !== ch[k].toLowerCase();
  const add = (i, j, cost, kind, w, sev, subs) => M.push({i, j, cost, kind, w, sev, subs: subs || []});
  const caps = (i, j) => { let u = 0; for (let k = i; k < j; k++) if (up(k)) u++; return !u ? 0 : u === j - i || (u === 1 && up(i)) ? 1 : u; };
  /* a word, letter by letter, allowing the usual substitutions; returns the substitutions used, or null */
  const at = (w, i) => { if (i + w.length > n) return null; const subs = []; for (let k = 0; k < w.length; k++){ const c = lc[i + k]; if (c === w[k]) continue; if (PW_SUB[c] && PW_SUB[c].includes(w[k])) subs.push(ch[i + k] + '→' + w[k]); else return null; } return subs; };
  const cls = c => /[0-9]/.test(c) ? 1 : /[a-z]/.test(c) ? 2 : 0;
  for (let i = 0; i < n; i++){
    for (const w of words){ const sb = at(w, i); if (sb) add(i, i + w.length, wb + sb.length + caps(i, i + w.length), 'word', w, 'high', sb); }
    for (const w of site){ const sb = at(w, i); if (sb) add(i, i + w.length, 3 + sb.length + caps(i, i + w.length), 'site', w, 'high', sb); }
    for (let j = i + 4; j <= n; j++){ const x = low.slice(i, j); if (/[a-z]/.test(x) && PW_KEYS.some(r => r.includes(x) || [...r].reverse().join('').includes(x))) add(i, j, 5 + (j - i - 4) / 2, 'walk', ch.slice(i, j).join(''), 'high'); }
    let j = i + 1; while (j < n && lc[j] === lc[i]) j++;
    if (j - i >= 3) add(i, j, cb + Math.log2(j - i), 'repeat', ch.slice(i, j).join(''), 'med');
    for (let b = 2; b <= 8 && i + 2 * b <= n; b++){ const blk = low.slice(i, i + b); let k = 1; while (low.slice(i + k * b, i + (k + 1) * b) === blk) k++; if (k >= 2 && !/^(.)\1+$/.test(blk)) add(i, i + k * b, b * cb + Math.log2(k) + 1, 'repeat', ch.slice(i, i + k * b).join(''), 'med'); }
    if (i + 2 < n && cls(lc[i]) && cls(lc[i]) === cls(lc[i + 1])){
      const d = lc[i + 1].charCodeAt(0) - lc[i].charCodeAt(0);
      if (d === 1 || d === -1){ let e = i + 1; while (e + 1 < n && cls(lc[e + 1]) === cls(lc[i]) && lc[e + 1].charCodeAt(0) - lc[e].charCodeAt(0) === d) e++; if (e - i >= 2) add(i, e + 1, 4 + Math.log2(e - i + 1), 'seq', ch.slice(i, e + 1).join(''), 'med'); }
    }
    if (PW_YEAR.test(low.slice(i, i + 4))) add(i, i + 4, Math.log2(100), 'year', low.slice(i, i + 4), 'med');
  }
  /* dates: 12/05/1998, 12-05-98, 120598, 12051998, 19980512 */
  const okD = (d, m) => d >= 1 && d <= 31 && m >= 1 && m <= 12, okY = y => y.length === 2 || PW_YEAR.test(y);
  [[/(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4}|\d{2})(?!\d)/y, 0], [/(\d{2})(\d{2})(\d{4}|\d{2})/y, 0], [/(\d{4})(\d{2})(\d{2})/y, 1]].forEach(([re, ymd]) => {
    for (let i = 0; i < n; i++){
      re.lastIndex = i; const m = re.exec(low); if (!m) continue;
      const [a, b, c] = [m[1], m[2], m[3]];
      if (ymd ? okY(a) && (okD(+c, +b) || okD(+b, +c)) : okY(c) && (okD(+a, +b) || okD(+b, +a))) add(i, i + m[0].length, Math.log2(31 * 12 * 100), 'date', m[0], 'high');
    }
  });
  /* a word missing from the short list but shaped like one, disguised by substitutions (Tr0ub4dor) */
  const wl = k => /[a-z]/.test(lc[k]) || (PW_SUB[lc[k]] && !/[0-9]/.test(lc[k + 1] || '') && !/[0-9]/.test(lc[k - 1] || ''));
  for (let i = 0; i < n; i++){
    if (!wl(i) || (i > 0 && wl(i - 1))) continue;
    let j = i; while (j < n && wl(j)) j++;
    const subs = [], plain = lc.slice(i, j).map((c, k) => { if (/[a-z]/.test(c)) return c; subs.push(ch[i + k] + '→' + PW_SUB[c][0]); return PW_SUB[c][0]; }).join('');
    const vw = (plain.match(/[aeiouy]/g) || []).length / plain.length;
    if (subs.length && plain.length >= 5 && vw >= .25 && vw <= .65 && !/[^aeiouy]{4}/.test(plain)) add(i, j, 17 + subs.length + caps(i, j), 'leetWord', plain, 'med', subs);
  }
  /* cheapest cover of the password, then the matches it used */
  const best = [0], from = [null];
  for (let j = 1; j <= n; j++){
    best[j] = best[j - 1] + cb; from[j] = null;
    for (const m of M) if (m.j === j && best[m.i] + m.cost < best[j]){ best[j] = best[m.i] + m.cost; from[j] = m; }
  }
  const used = []; for (let j = n; j > 0;){ const m = from[j]; if (m){ used.unshift(m); j = m.i; } else j--; }
  const exact = common.has(v.toLowerCase());
  let bits = Math.min(raw, best[n]), listed = exact, disguised = '';
  const F = [], pf = t('pf'), push = (sev, x) => { if (!F.some(f => f.x === x)) F.push({sev, x}); }, subs = [];
  if (listed){ bits = Math.min(bits, 10); push('high', t('pCommon')); }
  else for (const w of common){ const sb = w.length === n ? at(w, 0) : null; if (sb && sb.length){ listed = true; disguised = w; subs.push(...sb); bits = Math.min(bits, 10 + sb.length + caps(0, n)); push('high', pf.commonSub(w)); break; } }
  /* phrases de passe : calc-mdp.js (Lot 0-bis) compte par mots et repère phrases qui ont un sens et citations ; ancien calcul si absent */
  const P = window.CYPass, ph = P ? P.phrase(v, cb) : null, PT = P && P.TXT[CY.LANG === 'en' ? 'en' : 'fr'];
  const tok = v.trim().split(/[\s\-_.]+/), phrase = ph ? ph.kind === 'random' && ph.words >= 4 : tok.length >= 4 && tok.every(w => /^\p{L}{3,}$/u.test(w)), inPh = ph ? ph.kind !== 'none' : phrase;
  if (ph && inPh) bits = Math.min(bits, ph.bits); else if (phrase) bits = Math.min(bits, tok.length * Math.log2(7776));
  if (ph && ph.kind === 'quote'){ listed = true; push('high', PT.quote(esc(ph.quote))); }
  else if (ph && ph.kind === 'sense') push('high', PT.sense);
  else if (ph && ph.kind === 'random' && ph.words < 4) push('med', PT.short(ph.words));
  used.forEach(m => { subs.push(...m.subs); if (!(inPh && m.kind === 'word') && m.w !== disguised && !(exact && m.kind === 'word' && m.j - m.i === n)) push(m.sev, pf[m.kind](esc(m.w))); });
  /* lot 0 : mot courant, mot du site ou suite du clavier repérés = dans les listes (NIST) ; whole : le mot de passe entier y est */
  const whole = listed;
  if (!inPh && used.some(m => m.kind === 'word' || m.kind === 'site' || m.kind === 'walk')) listed = true;
  if (/^[A-Za-z]+[0-9]+[^A-Za-z0-9]$/.test(v)) push('med', t('pPattern'));
  else if (/^[A-Za-z]+[0-9]+$/.test(v)) push('med', pf.digits);
  if (subs.length) push('low', pf.subs(esc([...new Set(subs)].join(', '))));
  if (phrase) push('ok', pf.phrase(ph ? ph.words : tok.length));
  const rank = {high:0, med:1, low:2, ok:3};
  F.sort((a, b) => rank[a.sev] - rank[b.sev]);
  return {bits, raw, pool, listed, inList: whole, finds: F, level: pwLevel(bits, whole, F)};
}
/* lot 0 : verdict sur 5 niveaux d’après les bits ; liste → Très faible, motif grave → Faible au plus */
function pwLevel(bits, whole, F){
  let k = bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  if (whole) k = 0; else if (F.some(f => f.sev === 'high')) k = Math.min(k, 1);
  return k;
}
/* lot F6 : gabarit unique (v2/outil.js) : mode d'emploi replié, verdict en mot + icône, 1 à 3 actions ; calcul inchangé */
const F6 = {
 fr: {s: b => `Environ ${b} bits d’entropie estimée : le temps de cassage dépend surtout de la façon dont le site stocke les mots de passe.`,
  todo: [['Utilisez un gestionnaire de mots de passe : un mot de passe différent pour chaque compte, sans avoir à les retenir.', '#fiche-mots-de-passe', 'Fiche mémo : mots de passe et gestionnaire'],
   ['Activez la double authentification, en commençant par votre messagerie : un mot de passe volé ne suffit plus.', '#fiche-double-authentification', 'Fiche mémo : double authentification'],
   ['Voyez comment un attaquant devine un mot de passe, et pourquoi un stockage lent le freine.', '#outil-labo', 'Ouvrir le labo de cassage']]},
 en: {s: b => `About ${b} bits of estimated entropy: the cracking time depends mostly on how the site stores passwords.`,
  todo: [['Use a password manager: a different password for every account, without having to remember them.', '#fiche-mots-de-passe', 'Cheat sheet: passwords and managers'],
   ['Turn on two-step verification, starting with your email: a stolen password is no longer enough.', '#fiche-double-authentification', 'Cheat sheet: two-step verification'],
   ['See how an attacker guesses a password, and why slow storage holds them back.', '#outil-labo', 'Open the cracking lab']]}
};
const f6 = k => F6[CY.LANG === 'en' ? 'en' : 'fr'][k];
function viewPwd(){
  return CY.tpage('outil-mdp', t('pT'), t('pL'), [
  `<p>${t('pHyp')}</p><p class="note">${t('crackSrc')}</p><p><a href="#article-mots-de-passe-longs">${t('pReadMore')}</a></p>`,
  `<div class="panelbox"><label>${t('pLabel')}<input id="pw" type="password" autocomplete="off" spellcheck="false" data-t6-main value="${CY.LANG === 'en' ? 'sunshine2026!' : 'soleil2026!'}"></label><label class="chk"><input type="checkbox" id="pw-show"> ${t('pShow')}</label></div>`,
  `<div class="pw-finds" id="pw-finds"></div><h3>${t('pCmp')}</h3><div class="bars" id="pw-bars"></div>`,
  `<div class="result" id="pw-res"></div>`,
  `<h3>${svgi('norme')} ${t('stdT')}</h3><p>${t('stdL')}</p><div id="pw-std" data-dyn></div><div class="std-notes">${t('stdNotes').map(n => `<p>${n}</p>`).join('')}</div>`,
  `<p class="pw-tip">${t('pfTip')}</p>`], {todo: f6('todo')});
}
function drawPwd(){
  const v = $('#pw').value, len = [...v].length;
  const {bits, raw, pool, listed, finds, level} = pwAnalyse(v);
  const c = bits < 40 ? 'c4' : bits < 60 ? 'c3' : bits < 80 ? 'c2' : 'c1';
  CY.tstate(len ? 'ok' : 'vide');
  if (len) CY.tverdict(level <= 1 ? 'bad' : level === 2 ? 'warn' : 'ok', `${t('pVd')}${t('sep')}${t('pVdL')[level]}`, f6('s')(Math.round(bits)));
  $('#pw-res').innerHTML = len ? `<div><p class="pw-vd">${t('pVd')}${t('sep')}<span class="pill ${['c4', 'c4', 'c3', 'c2', 'c1'][level]}">${t('pVdL')[level]}</span></p><div class="big">${Math.round(bits)} bits</div><div class="note">${t('pInfo')(len, pool)}${Math.round(raw) > Math.round(bits) ? ' · ' + t('pfRaw')(Math.round(raw)) : ''}</div></div><div class="pw-times"><p>${t('pTime')}</p><ul>${t('crack').map(([k, n]) => { const x = Math.pow(2, bits - 1) / CRACK[k]; return `<li><span>${n}</span><span class="pill ${x < 3600 ? 'c4' : x < 31557600 ? 'c3' : x < 31557600e3 ? 'c2' : 'c1'}">${dur(bits, CRACK[k])}</span></li>`; }).join('')}</ul></div>` : `<div class="empty"><b>${t('pType')}</b></div>`;
  const sevC = {high:'c4', med:'c3', low:'c2', ok:'c1'};
  $('#pw-finds').innerHTML = len ? `<h3>${t('pfT')}</h3>${finds.length ? `<ul>${finds.map(f => `<li><span class="pill ${sevC[f.sev]}"><span class="vp-sr">${t('pfSevLbl')}${t('sep')}</span>${t('pfSev')[f.sev]}</span><span>${f.x}</span></li>`).join('')}</ul>` : `<p class="note">${t('pfNone')}</p>`}` : '';
  const all = [...t('refs').map((n, k) => [n, REFBITS[k]]), [t('pYou'), bits]];
  const ok = {len15: len >= 15, len8: len >= 8, nolist: len > 0 && !listed, pci: len >= 12 && /[a-z]/i.test(v) && /[0-9]/.test(v)};
  const cols = t('stdCols');
  if ($('#pw-std')) $('#pw-std').innerHTML = `<table class="stack std"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t('stdRows').map(([n, r, k]) => `<tr><td><strong>${n}</strong></td><td>${r}</td><td><span class="pill ${ok[k] ? 'c1' : 'c4'}">${ok[k] ? '✓ ' + t('stdOk') : '✗ ' + t('stdKo')}</span></td></tr>`).join('')}</tbody></table>`;
  $('#pw-bars').innerHTML = all.map(([n, b], k) => `<div class="bar${k === all.length - 1 ? ' you' : ''}"><span>${n}</span><div class="tr"><div class="fill" style="width:${Math.min(100, b / 128 * 100)}%"></div></div><span>${Math.round(b)} bits</span></div>`).join('');
}
function initPwd(){
  $('#pw').addEventListener('input', drawPwd);
  $('#pw-show').addEventListener('change', e => { $('#pw').type = e.target.checked ? 'text' : 'password'; });
  drawPwd();
}

CY.pwAnalyse = pwAnalyse;
CY.route('outil-mdp', viewPwd, initPwd);
})();
