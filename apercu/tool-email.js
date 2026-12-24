/* =========================================================
   Vérificateur SPF, DKIM et DMARC (pédagogique, 100 % local).
   La personne colle ses enregistrements DNS TXT : l’outil les lit,
   donne une note de A à F, un verdict par enregistrement et des corrections.
   Aucune requête réseau, aucun stockage : le texte reste en mémoire dans la page.
   Références : SPF RFC 7208, DKIM RFC 6376 (et RFC 8301, RFC 8463), DMARC RFC 9989 (mai 2026, remplace RFC 7489 et RFC 9091).
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc} = CY;
const L = () => CY.LANG;
/* typographie française : espace insécable avant « : ; ! ? » et à l’intérieur des guillemets */
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ') : x;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. Analyse (sans DOM ni texte affiché : codes et paramètres)
   ========================================================= */
const SEV = ['fail', 'warn', 'minor', 'good', 'info'];
const F = (sev, code, p, extra) => Object.assign({sev, code, p}, extra || {});

/* Lit le texte collé : sortie de dig/nslookup, zone DNS ou valeur brute.
   Les chaînes entre guillemets d’une même ligne sont concaténées sans espace (RFC 7208 §3.3, RFC 6376 §3.6.2.2). */
function lines(raw){
  const out = [];
  for (let ln of String(raw || '').replace(/\r/g, '').split('\n')){
    ln = ln.trim(); if (!ln || /^[;#]/.test(ln)) continue;
    if (ln.includes('"')){
      const parts = [...ln.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(m => m[1].replace(/\\(.)/g, '$1'));
      if (parts.length){ ln = parts.join(''); }
    } else {
      ln = ln.replace(/^\S+\.?\s+(?:\d+\s+)?(?:IN\s+)?TXT\s+/i, '').replace(/^text\s*=\s*/i, '');
    }
    ln = ln.replace(/^[()\s]+|[()\s]+$/g, '').trim();
    if (ln) out.push(ln);
  }
  return out;
}
const looksSpf = s => /(^|\s)v=spf1(\s|$)/i.test(s);
const looksDmarc = s => /v\s*=\s*DMARC1/i.test(s);
const looksDkim = s => /v\s*=\s*DKIM1/i.test(s) || /(^|;)\s*p\s*=\s*MI/i.test(s);
const domainOf = d => String(d || '').trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/[/?#].*$/, '').replace(/\.$/, '');
const validDomain = d => /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d);

/* ---------- SPF (RFC 7208) ---------- */
const SPF_CONT = /^[+\-~?]?(all\b|include:|exists:|ip4:|ip6:|ptr\b|a\b|a[:/]|mx\b|mx[:/]|redirect=|exp=)/i;
const LOOKUP = new Set(['include', 'a', 'mx', 'ptr', 'exists']);
const ip4ok = a => /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(a) && a.split('.').every(x => +x <= 255);
const ip6ok = a => /^[0-9a-f:.]+$/i.test(a) && a.includes(':') && (a.match(/::/g) || []).length <= 1 && a.split(':').length <= 9;

function spf(raw){
  const r = {id: 'spf', f: [], record: '', verdict: 'good', terms: []};
  const ls = lines(raw);
  if (!ls.length){ r.verdict = 'missing'; r.f.push(F('fail', 'spfEmpty')); return r; }
  const recs = [], other = [];
  for (const ln of ls){
    if (/^v=spf1(\s|$)/i.test(ln)) recs.push(ln);
    else if (recs.length && SPF_CONT.test(ln)) recs[recs.length - 1] += ' ' + ln;
    else other.push(ln);
  }
  if (!recs.length){
    r.verdict = 'fail'; r.f.push(F('fail', 'spfNone'));
    const w = ls.some(looksDmarc) ? 'dmarc' : ls.some(looksDkim) ? 'dkim' : '';
    if (w) r.f.push(F('info', 'wrongBox', {w}));
    return r;
  }
  if (other.length) r.f.push(F('info', 'spfOther', {n: other.length}));
  if (recs.length > 1) r.f.push(F('fail', 'spfMulti', {n: recs.length}));
  r.record = recs[0].replace(/\s+/g, ' ').trim();
  r.all = recs;
  const toks = r.record.split(' ').slice(1);
  let allAt = -1, allQ = '', redirect = null, lookups = 0, includes = 0, mods = {};
  const after = [], unknownMods = [];
  toks.forEach((tk, i) => {
    const m = /^([a-z][a-z0-9_.-]*)=(.*)$/i.exec(tk);
    if (m){
      const n = m[1].toLowerCase();
      mods[n] = (mods[n] || 0) + 1;
      if (n === 'redirect' || n === 'exp'){
        if (!m[2]) r.f.push(F('fail', 'spfSyntax', {t: tk}));
        if (n === 'redirect') redirect = m[2];
      } else unknownMods.push(tk);
      r.terms.push({mod: n, raw: tk});
      if (allAt >= 0 && n !== 'exp' && n !== 'redirect') after.push(tk);
      return;
    }
    let q = '', rest = tk;
    if (/^[+\-~?]/.test(rest)){ q = rest[0]; rest = rest.slice(1); }
    const nm = (/^[a-z0-9]+/i.exec(rest) || [''])[0], name = nm.toLowerCase(), arg = rest.slice(nm.length);
    let ok = true;
    if (name === 'all') ok = arg === '';
    else if (name === 'include' || name === 'exists') ok = /^:[^/\s]+$/.test(arg);
    else if (name === 'a' || name === 'mx') ok = /^(:[^/\s]+)?(\/\d{1,2})?(\/\/\d{1,3})?$/.test(arg);
    else if (name === 'ptr') ok = arg === '' || /^:[^/\s]+$/.test(arg);
    else if (name === 'ip4' || name === 'ip6'){
      const mm = /^:([^/]+)(?:\/(\d{1,3}))?$/.exec(arg), max = name === 'ip4' ? 32 : 128;
      if (!mm || !(name === 'ip4' ? ip4ok(mm[1]) : ip6ok(mm[1])) || (mm[2] !== undefined && +mm[2] > max)){ r.f.push(F('fail', 'spfIp', {t: tk})); r.terms.push({mech: name, q, raw: tk, bad: true}); return; }
      const pfx = mm[2] === undefined ? max : +mm[2];
      if (q === '' || q === '+'){
        if (pfx === 0) r.f.push(F('fail', 'spfWide', {t: tk}));
        else if (name === 'ip4' ? pfx < 16 : pfx < 32) r.f.push(F('warn', 'spfBroad', {t: tk}));
      }
    } else ok = false;
    if (!ok){ r.f.push(F('fail', 'spfSyntax', {t: tk})); r.terms.push({raw: tk, bad: true}); return; }
    r.terms.push({mech: name, q, raw: tk});
    if (allAt >= 0){ after.push(tk); return; }
    if (name === 'all'){ allAt = i; allQ = q || '+'; return; }
    if (LOOKUP.has(name)) lookups++;
    if (name === 'include') includes++;
    if (name === 'ptr') r.f.push(F('warn', 'spfPtr'));
  });
  ['redirect', 'exp'].forEach(n => { if (mods[n] > 1) r.f.push(F('fail', 'spfDupMod', {n})); });
  if (allAt >= 0){
    if (allQ === '-') r.f.push(F('good', 'spfAllFail'));
    else if (allQ === '~') r.f.push(F('minor', 'spfAllSoft'));
    else if (allQ === '?') r.f.push(F('warn', 'spfAllNeutral'));
    else r.f.push(F('fail', 'spfAllPass', {t: toks[allAt]}));
    if (redirect !== null) r.f.push(F('info', 'spfRedirectIgnored'));
    if (after.length) r.f.push(F('warn', 'spfAfterAll', {l: after}));
  } else if (redirect){
    lookups++;
    r.f.push(F('info', 'spfRedirect', {d: redirect}));
  } else r.f.push(F('warn', 'spfAllMissing'));
  r.lookups = lookups; r.allQ = allQ; r.redirect = redirect;
  if (lookups > 10) r.f.push(F('fail', 'spfLookups', {n: lookups}));
  else if (lookups >= 8) r.f.push(F('warn', 'spfLookups', {n: lookups}));
  else r.f.push(F('good', 'spfLookups', {n: lookups}));
  if (includes || (redirect && allAt < 0)) r.f.push(F('info', 'spfNested', {n: includes}));
  if (unknownMods.length) r.f.push(F('info', 'spfUnknownMod', {l: unknownMods}));
  if (toks.length === 1 && allQ === '-') r.f.push(F('info', 'spfNoSend'));
  if (r.record.length > 255) r.f.push(F('info', 'spfLong', {n: r.record.length}));
  r.verdict = verdict(r.f);
  r.suggest = spfSuggest(r, recs);
  return r;
}
/* Proposition : tous les mécanismes valides (fusionnés s’il y avait plusieurs enregistrements), sans ptr ni plage /0, et un « all » final */
function spfSuggest(r, recs){
  if (r.verdict === 'good' || r.verdict === 'ok') return '';
  const seen = new Set(), keep = [];
  /* ?all ou « all » absent : on propose d’abord ~all (étape de transition), comme le dit la correction */
  let redirect = null, soft = r.allQ === '~' || r.allQ === '?' || r.allQ === '';
  recs.forEach(rec => rec.replace(/\s+/g, ' ').trim().split(' ').slice(1).forEach(tk => {
    const low = tk.toLowerCase(), base = low.replace(/^[+]/, '');
    if (/^[+\-~?]?all$/.test(low) || /^[+\-~?]?ptr(:|$)/.test(low) || /\/0$/.test(low)) return;
    if (/^redirect=/.test(low)){ if (redirect === null) redirect = tk; return; }
    if (r.terms.some(x => x.bad && x.raw === tk)) return;
    if (!seen.has(base)){ seen.add(base); keep.push(tk); }
  }));
  const hasAll = recs.some(rec => /(^|\s)[+\-~?]?all(\s|$)/i.test(rec));
  const end = redirect && !hasAll ? [redirect] : [soft ? '~all' : '-all'];
  /* Lot 0-bis : sans aucun mécanisme qui autorise un serveur (ptr retiré seul…), la proposition n'autoriserait personne :
     un marqueur visible IP_ADDRESS rappelle d'y mettre l'adresse ou les include des vrais serveurs d'envoi */
  if (!keep.some(tk => /^[+]?(ip4|ip6|a|mx|include|exists)\b/i.test(tk)) && !(redirect && !hasAll)) keep.push('ip4:IP_ADDRESS');
  const s = ['v=spf1', ...keep, ...end].join(' ');
  return s === r.record ? '' : s;
}

/* ---------- DMARC (RFC 9989, mai 2026 ; remplace RFC 7489) ----------
   Nouveautés lues dans RFC 9989 : balise t (mode test, t=y), np (sous-domaines inexistants), psd ;
   pct, rf et ri sont classées historiques. */
const DM_KNOWN = new Set(['v', 'p', 'sp', 'pct', 'rua', 'ruf', 'adkim', 'aspf', 'fo', 'rf', 'ri', 'np', 'psd', 't']);
function dmarc(raw, domain){
  const r = {id: 'dmarc', f: [], record: '', verdict: 'good', tags: {}};
  const ls = lines(raw);
  if (!ls.length){ r.verdict = 'missing'; r.f.push(F('fail', 'dmEmpty')); r.suggest = dmarcSuggest(r, domain); return r; }
  const recs = [], other = [];
  for (const ln of ls){
    if (looksDmarc(ln)) recs.push(ln);
    else if (recs.length && /^[a-z]+\s*=/i.test(ln)) recs[recs.length - 1] += (/;\s*$/.test(recs[recs.length - 1]) ? ' ' : '; ') + ln;
    else other.push(ln);
  }
  if (!recs.length){
    r.verdict = 'fail'; r.f.push(F('fail', 'dmNone'));
    const w = ls.some(looksSpf) ? 'spf' : ls.some(looksDkim) ? 'dkim' : '';
    if (w) r.f.push(F('info', 'wrongBox', {w}));
    r.suggest = dmarcSuggest(r, domain);
    return r;
  }
  if (other.length) r.f.push(F('info', 'dmOther', {n: other.length}));
  if (recs.length > 1) r.f.push(F('fail', 'dmMulti', {n: recs.length}));
  r.record = recs[0].trim();
  const parts = r.record.split(';').map(x => x.trim()).filter(Boolean);
  const unknown = [];
  parts.forEach((pt, i) => {
    const m = /^([a-z]+)\s*=\s*(.*)$/i.exec(pt);
    if (!m){ r.f.push(F('warn', 'dmSyntax', {t: pt})); return; }
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (i === 0 && k !== 'v') r.f.push(F('fail', 'dmFirst'));
    if (!DM_KNOWN.has(k)) unknown.push(pt);
    if (!(k in r.tags)) r.tags[k] = v;
  });
  const T = r.tags;
  if (T.v !== undefined && T.v !== 'DMARC1') r.f.push(F('fail', 'dmVersion', {v: T.v}));
  /* politique */
  const pv = T.p === undefined ? null : T.p.toLowerCase();
  if (pv === null) r.f.push(F('fail', 'dmNoP'));
  else if (!['none', 'quarantine', 'reject'].includes(pv)) r.f.push(F('fail', 'dmPBad', {v: T.p}));
  else if (pv === 'none') r.f.push(F('warn', 'dmPNone', null, {base: true}));
  else if (pv === 'quarantine') r.f.push(F('minor', 'dmPQuar'));
  else r.f.push(F('good', 'dmPReject'));
  r.p = ['none', 'quarantine', 'reject'].includes(pv) ? pv : null;
  /* sous-domaines */
  if (T.sp !== undefined){
    const sp = T.sp.toLowerCase();
    if (!['none', 'quarantine', 'reject'].includes(sp)) r.f.push(F('warn', 'dmSpBad', {v: T.sp}));
    else if (sp === 'none' && r.p && r.p !== 'none') r.f.push(F('warn', 'dmSpNone'));
    else if (sp === 'quarantine' && r.p === 'reject') r.f.push(F('info', 'dmSpWeaker'));
    else r.f.push(F('info', 'dmSp', {v: sp}));
    r.sp = sp;
  }
  /* pourcentage */
  r.pct = 100;
  if (T.pct !== undefined){
    if (!/^\d{1,3}$/.test(T.pct) || +T.pct > 100) r.f.push(F('warn', 'dmPctBad', {v: T.pct}));
    else {
      r.pct = +T.pct;
      if (r.pct < 100 && r.p && r.p !== 'none') r.f.push(F('warn', 'dmPct', {n: r.pct}, {base: true}));
    }
  }
  /* RFC 9989 : pct est historique, remplacé par t (mode test) ; rf et ri aussi sont historiques */
  if (T.pct !== undefined) r.f.push(F('info', 'dmPctOld'));
  const hist = ['rf', 'ri'].filter(k => T[k] !== undefined);
  if (hist.length) r.f.push(F('info', 'dmHist', {l: hist}));
  r.test = false;
  if (T.t !== undefined){
    const tv = T.t.toLowerCase();
    if (tv !== 'y' && tv !== 'n') r.f.push(F('warn', 'dmTBad', {v: T.t}));
    else if (tv === 'y' && r.p && r.p !== 'none'){ r.test = true; r.f.push(F('warn', 'dmTest', {p: r.p}, {base: true})); }
    else if (tv === 'y') r.f.push(F('info', 'dmTNone'));
  }
  if (T.np !== undefined){
    const np = T.np.toLowerCase();
    if (!['none', 'quarantine', 'reject'].includes(np)) r.f.push(F('warn', 'dmNpBad', {v: T.np}));
    else r.f.push(F('info', 'dmNp', {v: np}));
  }
  if (T.psd !== undefined) r.f.push(F('info', 'dmPsd'));
  /* rapports */
  const uris = v => v.split(',').map(x => x.trim()).filter(Boolean);
  if (T.rua === undefined || !T.rua.trim()) r.f.push(F('warn', 'dmRuaMissing'));
  else {
    const list = uris(T.rua), bad = list.filter(u => !/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/i.test(u.replace(/!\d+[kmgt]?$/i, '')));
    if (bad.length) r.f.push(F('warn', 'dmRuaBad', {v: bad.join(', ')}));
    const good = list.filter(u => !bad.includes(u));
    if (good.length){
      r.f.push(F('good', 'dmRuaOk', {l: good.map(u => u.replace(/^mailto:/i, ''))}));
      if (domain){
        const ext = [...new Set(good.map(u => u.replace(/^mailto:[^@]+@/i, '').replace(/!.*$/, '').toLowerCase()).filter(d => d !== domain && !d.endsWith('.' + domain)))];
        if (ext.length) r.f.push(F('info', 'dmRuaExt', {d: ext, dom: domain}));
      }
    }
  }
  if (T.ruf !== undefined && T.ruf.trim()) r.f.push(F('info', 'dmRuf'));
  /* alignement */
  const al = {};
  for (const k of ['adkim', 'aspf']){
    const v = (T[k] === undefined ? 'r' : T[k]).toLowerCase();
    if (v !== 'r' && v !== 's') r.f.push(F('warn', 'dmAlignBad', {k, v: T[k]}));
    al[k] = v === 's' ? 's' : 'r';
  }
  r.f.push(F('info', 'dmAlign', al));
  if (unknown.length) r.f.push(F('info', 'dmUnknown', {l: unknown}));
  r.verdict = verdict(r.f);
  r.suggest = dmarcSuggest(r, domain);
  return r;
}
/* Proposition : une marche de plus vers p=reject, des rapports, le reste gardé */
function dmarcSuggest(r, domain){
  if (r.verdict === 'good' || r.verdict === 'ok') return '';
  const T = r.tags || {}, dom = domain || 'DOMAIN';
  const ruaOk = T.rua && T.rua.split(',').map(x => x.trim()).filter(u => /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/i.test(u.replace(/!\d+[kmgt]?$/i, '')));
  /* sans rapports, on garde la politique (il faut d’abord voir qui envoie) ; avec pct < 100 ou t=y, on garde la politique et on l’applique pour de bon (pct et t retirés) ; sinon une marche de plus */
  const next = !r.p ? 'none' : !(ruaOk && ruaOk.length) || ((r.pct < 100 || r.test) && r.p !== 'none') ? r.p : {none: 'quarantine', quarantine: 'reject', reject: 'reject'}[r.p];
  const out = ['v=DMARC1', 'p=' + next];
  if (T.sp && ['quarantine', 'reject'].includes(T.sp.toLowerCase())) out.push('sp=' + T.sp.toLowerCase());
  if (T.np && ['quarantine', 'reject'].includes(T.np.toLowerCase())) out.push('np=' + T.np.toLowerCase());
  out.push('rua=' + (ruaOk && ruaOk.length ? ruaOk.join(',') : 'mailto:dmarc@' + dom));
  if (T.ruf && /^mailto:/i.test(T.ruf.trim())) out.push('ruf=' + T.ruf.trim());
  for (const k of ['adkim', 'aspf']) if (T[k] && /^[rs]$/i.test(T[k])) out.push(k + '=' + T[k].toLowerCase());
  if (T.fo && /^[01ds](:[01ds])*$/i.test(T.fo)) out.push('fo=' + T.fo);
  const s = out.join('; ');
  return s === r.record ? '' : s;
}

/* ---------- DKIM (RFC 6376, RFC 8301, RFC 8463) ---------- */
function b64bytes(s){
  try { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  catch(e){ return null; }
}
/* Taille du module RSA lue dans la structure DER (SubjectPublicKeyInfo ou RSAPublicKey) ; null si illisible */
function rsaBits(u){
  let i = 0;
  const len = () => { let n = u[i++]; if (n === undefined) throw 0; if (n & 0x80){ const k = n & 0x7f; if (k > 4) throw 0; n = 0; for (let j = 0; j < k; j++) n = n * 256 + u[i++]; } return n; };
  const tag = t => { if (u[i++] !== t) throw 0; return len(); };
  try {
    tag(0x30);
    if (u[i] === 0x30){
      const l = (i++, len()); i += l;      /* AlgorithmIdentifier */
      tag(0x03); i++;                      /* BIT STRING et son octet de bits inutilisés */
      tag(0x30);
    }
    let n = tag(0x02);
    while (n > 0 && u[i] === 0){ i++; n--; }
    if (n <= 0 || i >= u.length) return null;
    return (n - 1) * 8 + (32 - Math.clz32(u[i]));
  } catch(e){ return null; }
}
/* Estimation à partir de la longueur, si la structure n’a pas pu être lue (≈ 38 octets d’enveloppe) */
const estBits = bytes => { const raw = (bytes - 38) * 8, sizes = [512, 768, 1024, 1536, 2048, 3072, 4096, 8192]; return sizes.reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a); };

function dkim(raw){
  const r = {id: 'dkim', f: [], record: '', verdict: 'good', tags: {}};
  const ls = lines(raw);
  if (!ls.length){ r.verdict = 'na'; r.f.push(F('info', 'dkEmpty')); return r; }
  if (ls.some(looksSpf) && !ls.some(x => /v\s*=\s*DKIM1/i.test(x))){ r.verdict = 'fail'; r.f.push(F('fail', 'dkNotKey'), F('info', 'wrongBox', {w: 'spf'})); return r; }
  if (ls.some(looksDmarc)){ r.verdict = 'fail'; r.f.push(F('fail', 'dkNotKey'), F('info', 'wrongBox', {w: 'dmarc'})); return r; }
  let rec = '';
  /* une clé coupée sur plusieurs lignes est recollée sans espace ; une nouvelle balise reçoit son point-virgule */
  ls.forEach(ln => { rec += rec && /^(v|h|k|n|p|s|t)\s*=(?!=)/i.test(ln) && !/;\s*$/.test(rec) ? '; ' + ln : ln; });
  r.record = rec;
  const parts = rec.split(';').map(x => x.trim()).filter(Boolean);
  parts.forEach((pt, i) => {
    const m = /^([a-z]+)\s*=\s*([\s\S]*)$/i.exec(pt);
    if (!m){ r.f.push(F('warn', 'dkSyntax', {t: pt.length > 40 ? pt.slice(0, 39) + '…' : pt})); return; }
    const k = m[1].toLowerCase();
    if (k === 'v' && i !== 0) r.f.push(F('fail', 'dkFirst'));
    if (!(k in r.tags)) r.tags[k] = m[2].trim();
  });
  const T = r.tags;
  if (T.v !== undefined && T.v !== 'DKIM1') r.f.push(F('fail', 'dkVersion', {v: T.v}));
  const k = (T.k === undefined ? 'rsa' : T.k).toLowerCase();
  if (k !== 'rsa' && k !== 'ed25519') r.f.push(F('fail', 'dkKUnknown', {v: T.k}));
  if (T.s !== undefined && !T.s.split(':').map(x => x.trim()).some(x => x === '*' || x.toLowerCase() === 'email')) r.f.push(F('fail', 'dkService', {v: T.s}));
  if (T.h !== undefined){
    const hs = T.h.toLowerCase().split(':').map(x => x.trim());
    if (!hs.includes('sha256')) r.f.push(F('warn', 'dkSha1', {v: T.h}));
  }
  if (T.t !== undefined){
    const fl = T.t.toLowerCase().split(':').map(x => x.trim());
    if (fl.includes('y')) r.f.push(F('warn', 'dkTest'));
    if (fl.includes('s')) r.f.push(F('info', 'dkStrict'));
  }
  if (T.p === undefined) r.f.push(F('fail', 'dkNoP'));
  else {
    const p = T.p.replace(/\s+/g, '');
    /* clé révoquée : pratique normale après une rotation, l’outil ne voit pas les autres sélecteurs ; signalée sans baisser la note (base) */
    if (!p){ r.f.push(F('warn', 'dkRevoked', null, {base: true})); r.revoked = true; }
    else if (!/^[A-Za-z0-9+/]+={0,2}$/.test(p) || p.length % 4 === 1) r.f.push(F('fail', 'dkB64'));
    else {
      const pad = p.length % 4 ? p + '='.repeat(4 - p.length % 4) : p, u = b64bytes(pad);
      if (!u) r.f.push(F('fail', 'dkB64'));
      else if (k === 'ed25519'){
        if (u.length !== 32) r.f.push(F('fail', 'dkEdLen', {n: u.length}));
        else r.f.push(F('minor', 'dkEd'));
      } else if (k === 'rsa'){
        let bits = rsaBits(u), approx = false;
        if (!bits){ bits = estBits(u.length); approx = true; }
        r.bits = bits; r.approx = approx;
        const sev = bits < 1024 ? 'fail' : bits < 2048 ? 'warn' : bits > 4096 ? 'warn' : 'good';
        r.f.push(F(sev, bits > 4096 ? 'dkRsaBig' : 'dkRsa', {n: bits, approx}));
        if (p.length > 255) r.f.push(F('info', 'dkLong'));
      }
    }
  }
  r.verdict = verdict(r.f);
  return r;
}

/* Verdict d’un enregistrement : le pire constat l’emporte */
function verdict(f){
  if (f.some(x => x.sev === 'fail')) return 'fail';
  if (f.some(x => x.sev === 'warn')) return 'warn';
  if (f.some(x => x.sev === 'minor')) return 'ok';
  return 'good';
}

/* Note globale de A à F (règles expliquées dans « Comment la note est calculée ») */
const GRADES = ['A', 'B', 'C', 'D', 'E', 'F'];
/* Enregistrements qui ont au moins un point à corriger (hors politique DMARC et clé révoquée, comptées à part) */
const issuesOf = (S, D, K) => [S, D, K].filter(x => x.verdict === 'fail' || x.f.some(y => y.sev === 'warn' && !y.base)).length;
function grade(S, D, K){
  if (S.verdict === 'fail' || S.verdict === 'missing' || D.verdict === 'fail' || D.verdict === 'missing') return 'F';
  /* full : la politique s’applique pour de bon à tous les messages (pas de pct < 100, pas de mode test t=y) */
  const full = D.pct === 100 && !D.test;
  let i = D.p === 'reject' ? (full ? 0 : 1) : D.p === 'quarantine' ? (full ? 1 : 2) : 3;
  if (K.verdict === 'fail') i = Math.max(i, 3);
  const drops = [S, D, K].filter(x => x.f.some(y => y.sev === 'warn' && !y.base)).length;
  /* une politique quarantine ou reject appliquée à 100 % des messages est une vraie protection : la note ne descend pas sous D */
  const floor = (D.p === 'reject' || D.p === 'quarantine') && full ? 3 : 4;
  return GRADES[Math.min(i + drops, Math.max(i, floor))];
}
function analyse(inp){
  const domain = validDomain(domainOf(inp.domain)) ? domainOf(inp.domain) : '';
  const S = spf(inp.spf), D = dmarc(inp.dmarc, domain), K = dkim(inp.dkim);
  [S, D, K].forEach(x => x.f.sort((a, b) => SEV.indexOf(a.sev) - SEV.indexOf(b.sev)));
  return {domain, domainBad: !!String(inp.domain || '').trim() && !domain, spf: S, dmarc: D, dkim: K, grade: grade(S, D, K), issues: issuesOf(S, D, K)};
}
/* lot 0 : domaine ou adresse collés au lieu d’un enregistrement TXT : rien à noter */
const looksAddr = v => { const x = String(v || '').trim(); return !!x && !/[\s=;"]/.test(x) && /^(?:[a-z][a-z0-9+.-]*:(?:\/\/)?)?(?:[^\s@\/:]+@)?(?:[a-z0-9_-]+\.)+[a-z]{2,63}\.?(?::\d{1,5})?(?:[\/?#]\S*)?$/i.test(x); };
const addrFields = inp => ['spf', 'dmarc', 'dkim'].filter(k => looksAddr(inp[k]));
const addrDomain = v => String(v || '').trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:(?:\/\/)?/, '').replace(/^[^@\/]*@/, '').replace(/[\/?#:].*$/, '').replace(/^_dmarc\.|^[^.]+\._domainkey\./, '').replace(/\.$/, '');
const hasRecord = inp => ['spf', 'dmarc', 'dkim'].some(k => String(inp[k] || '').trim() && !looksAddr(inp[k]));
const Core = {analyse, spf, dmarc, dkim, lines, rsaBits, looksAddr, addrFields, addrDomain, hasRecord};
globalThis.EmailAuthCore = Core;

/* Exemples fictifs (domaine réservé example.com, adresses de documentation 192.0.2.0/24, clés générées pour l’occasion) */
const K1024 = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC1j9+3BgpCIQrK0ymYkE+94jHF8J3rQWvfyy6ME7W87oAGd7OIf6q16XNIizA/7YvK9vXB6h8OygTam6aT63oyaDzDLa31czHvNo26QPWVAGHpTqNoBTD86sJnCeQMswPuzr7aCRTnmMsj1yQMmVdzJrunAGAM3rU9zA8iuhr91QIDAQAB';
const K2048 = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuio1aIdyQPDB1p4UdVXC6IO5qbQopigqOaRGiStrYYRAwgvEH0qTqEeIovKryCiYF9mnHKV86JWvnI4UjySNpiXbVQr7QwYOSgr6JmbSFE4wSF34bjBP387bWuw6JNOY/ogQQnQD+b6BrsEIxWAa6W0Dh43hniK5dFpcGmco9HSIVDrEDg6jvIfKx7b5rIgfaCt51uiLa4MXkHY1TXYySDtLVh2kKD4/gcBIfrSTrHF/nifwJAk2IWWkp7xVgk8Avp0tavCBP91FVdHX+vjVkmRsDMQym3+emvZK1YAThgwcD/obNU2PY970n0Ja+46pRZEIcbEVLLyxO33CA9P1hwIDAQAB';
const EXAMPLES = {
  weak: {domain: 'example.com', spf: 'v=spf1 a mx ptr include:_spf.mail.example.net ?all', dmarc: 'v=DMARC1; p=none', dkim: 'v=DKIM1; k=rsa; t=y; p=' + K1024},
  strong: {domain: 'example.com', spf: 'v=spf1 include:_spf.mail.example.net ip4:192.0.2.10 -all', dmarc: 'v=DMARC1; p=reject; sp=reject; adkim=s; aspf=r; rua=mailto:dmarc-reports@example.com; fo=1', dkim: 'v=DKIM1; k=rsa; p=' + K2048}
};

/* =========================================================
   2. Textes
   ========================================================= */
const S = {
 fr: {
  K: 'Boîte à outils', T: 'Vérificateur SPF, DKIM et DMARC',
  Lead: 'Collez les enregistrements DNS de votre domaine : une note de A à F, un verdict pour SPF, DKIM et DMARC, et les corrections à faire pour qu’un fraudeur ne puisse pas envoyer d’emails en votre nom. Rien n’est envoyé.',
  back: '← Tous les outils',
  domain: 'Domaine (facultatif)', domainHint: 'Sert seulement à personnaliser les propositions de correction et le rapport.', domainPh: 'example.com', domainBad: 'Ce domaine ne semble pas valide : il est ignoré.',
  spfL: 'Enregistrement SPF', spfH: 'Le TXT de votre domaine qui commence par v=spf1.',
  dmL: 'Enregistrement DMARC', dmH: 'Le TXT de _dmarc.votre-domaine, qui commence par v=DMARC1.',
  dkL: 'Clé publique DKIM (facultatif)', dkH: 'Le TXT de selecteur._domainkey.votre-domaine, qui contient p=…',
  run: 'Vérifier', clear: 'Effacer', exK: 'Charger un exemple', exWeak: 'Exemple faible', exStrong: 'Exemple solide',
  exNote: 'Exemples fictifs sur le domaine réservé example.com.',
  local: 'Tout se passe dans votre navigateur : aucune requête DNS, aucun envoi. Le texte collé n’est pas enregistré.',
  shortcut: 'Raccourci : Ctrl + Entrée (⌘ + Entrée sur Mac) dans une case lance la vérification.',
  helpT: 'Où trouver ces enregistrements ?',
  help: ['SPF : l’enregistrement TXT du domaine lui-même (par exemple example.com), celui qui commence par v=spf1.',
    'DMARC : l’enregistrement TXT de _dmarc.example.com, qui commence par v=DMARC1.',
    'DKIM : l’enregistrement TXT de selecteur._domainkey.example.com. Le sélecteur figure dans l’en-tête DKIM-Signature d’un email que vous avez envoyé (balise s=).'],
  helpCmd: 'La console de votre hébergeur DNS les affiche. Vous pouvez aussi les lire avec une commande :',
  helpPub: 'Ces enregistrements sont publics : les coller ici ne révèle rien de secret.',
  resT: 'Résultat', gradeLbl: 'Note', copy: 'Copier le rapport', copied: 'Rapport copié dans le presse-papiers.', copyFail: 'Copie automatique impossible : le rapport est sélectionné ci-dessous, copiez-le avec Ctrl + C (⌘ + C sur Mac).',
  sum: {A: 'Excellente configuration : votre domaine est bien protégé contre l’usurpation.',
    B: 'Bonne protection : il reste un réglage à durcir pour fermer complètement la porte.',
    C: 'Protection partielle : une partie des emails qui usurpent votre domaine peut encore passer.',
    D: 'Protection faible : les bases sont là, mais un fraudeur peut encore envoyer des emails à votre nom.',
    E: 'Protection très faible : plusieurs réglages laissent passer l’usurpation de votre domaine.',
    F: 'Protection absente ou cassée : un enregistrement manque ou contient une erreur bloquante.'},
  /* Synthèse construite à partir des constats (notes B à E) : ce que fait la politique DMARC, puis la prochaine étape */
  pol: {reject: 'DMARC fait refuser les emails qui usurpent votre domaine et échouent aux contrôles (p=reject).',
    rejectPct: n => `DMARC fait refuser ${n} % des emails qui usurpent votre domaine et échouent aux contrôles ; les autres vont en indésirables.`,
    quarantine: 'DMARC envoie en indésirables les emails qui usurpent votre domaine et échouent aux contrôles (p=quarantine) : ils ne sont pas refusés, mais n’arrivent pas dans la boîte de réception.',
    quarantinePct: n => `DMARC envoie en indésirables ${n} % des emails qui usurpent votre domaine et échouent aux contrôles ; les autres sont livrés normalement.`,
    none: 'DMARC est en observation (p=none) : les emails qui usurpent votre domaine sont livrés normalement.',
    rejectTest: 'DMARC est en mode test (t=y avec p=reject) : les emails qui usurpent votre domaine et échouent aux contrôles vont en indésirables, ils ne sont pas refusés.',
    quarantineTest: 'DMARC est en mode test (t=y avec p=quarantine) : les emails qui usurpent votre domaine sont livrés normalement.'},
  next: {issues: n => n > 1 ? `${n} enregistrements ont au moins un point à corriger : voir le détail ci-dessous.` : 'Un enregistrement a au moins un point à corriger : voir le détail ci-dessous.',
    pct: 'Prochaine étape : appliquer la politique à tous les messages (retirer pct, balise devenue historique).',
    test: 'Prochaine étape : retirer t=y pour appliquer la politique, une fois les rapports DMARC vérifiés.',
    quarantine: 'Prochaine étape : passer à p=reject une fois les rapports DMARC vérifiés.',
    none: 'Prochaine étape : passer à p=quarantine, puis p=reject, une fois les rapports DMARC vérifiés.',
    revoked: 'La clé DKIM collée est révoquée : vérifiez qu’un autre sélecteur actif signe vos emails.'},
  dkimSkipped: 'DKIM n’a pas été vérifié (aucune clé collée) : la note repose sur SPF et DMARC.',
  ann: (g, l) => `Note ${g}. ${l}.`,
  rec: {spf: ['SPF', 'Qui a le droit d’envoyer pour votre domaine'], dmarc: ['DMARC', 'Que faire des emails qui échouent'], dkim: ['DKIM', 'La signature de vos emails']},
  v: {good: 'Bon', ok: 'Acceptable', warn: 'À améliorer', fail: 'Problème', missing: 'Absent', na: 'Non vérifié'},
  sev: {fail: 'Problème', warn: 'À améliorer', minor: 'Acceptable', good: 'Bon point', info: 'À savoir'},
  readT: 'Enregistrement lu', findT: 'Constats', fixW: 'À faire', sugT: 'Proposition d’enregistrement',
  sugNote: 'À adapter avant publication : vérifiez d’abord que tous vos services d’envoi (messagerie, outil d’emailing, logiciel de facturation…) y figurent.',
  sugDom: 'Remplacez DOMAIN par votre domaine.',
  sugIp: 'Remplacez IP_ADDRESS par l’adresse de votre serveur d’envoi, ou par les include de vos services d’envoi : sans cela, cet enregistrement n’autorise aucun serveur et vos propres emails échoueraient au contrôle.',
  howT: 'Comment la note est calculée',
  how: ['La politique DMARC donne le point de départ : p=reject donne A, p=quarantine donne B, p=none donne D. Avec le mode test (t=y) ou pct en dessous de 100, on descend d’une lettre.',
    'Chaque enregistrement qui a au moins un point « À améliorer » (en dehors de la politique déjà comptée) fait perdre une lettre, sans descendre sous D si p=quarantine ou p=reject s’applique à 100 % des messages, ni sous E sinon.',
    'Un problème DKIM (clé illisible, trop courte ou inutilisable) limite la note à D. Une clé révoquée (p= vide) est signalée sans baisser la note : c’est normal après un changement de clé, si un autre sélecteur signe vos emails.',
    'F : SPF ou DMARC absent, ou en erreur (syntaxe, plusieurs enregistrements, plus de 10 requêtes DNS, +all, politique invalide).',
    'DKIM est facultatif ici : sans clé collée, la note repose sur SPF et DMARC.',
    'L’outil ne consulte pas le DNS : il ne voit ni le contenu des include, ni les autres sélecteurs DKIM, ni si vos emails passent réellement les contrôles. Les rapports DMARC (rua) sont là pour ça.'],
  whyK: 'Pourquoi c’est important', whyT: 'Ce que ces trois enregistrements empêchent',
  whyP: 'Dans une fraude au président, un email semble venir de la direction : « virement urgent et confidentiel ». Si votre domaine n’est pas protégé, le fraudeur peut utiliser votre adresse exacte comme expéditeur.',
  why: [['SPF', 'la liste des serveurs autorisés à envoyer des emails pour votre domaine.'],
    ['DKIM', 'une signature qui prouve que le message vient bien de chez vous et n’a pas été modifié en route.'],
    ['DMARC', 'relie SPF et DKIM à l’adresse que voit le destinataire, dit quoi faire des emails qui échouent (rien, indésirables ou rejet) et vous envoie des rapports.']],
  whyLimit: 'Limite : ces protections n’arrêtent pas un domaine sosie (entrepr1se.example au lieu de entreprise.example), ni un compte réellement piraté. Une procédure de vérification des virements reste indispensable.',
  whyRead: 'Lire : la fraude au président à l’heure des deepfakes', whyGame: 'S’entraîner à repérer le phishing', whyXray: 'Côté réception : radiographier un email suspect',
  emptyAll: 'Collez au moins un enregistrement (SPF ou DMARC), ou chargez un exemple.',
  addr: 'Vous avez collé un domaine ou une adresse, pas un enregistrement : aucune note. Cet outil ne consulte pas le DNS. Collez la valeur TXT (v=spf1…, v=DMARC1… ou v=DKIM1…), affichée par votre hébergeur DNS ou par :',
  repT: 'Vérification SPF, DKIM et DMARC', repDom: 'Domaine', repSug: 'Proposition', repFoot: 'Rapport produit localement dans le navigateur, à partir des enregistrements collés : aucune requête n’a été envoyée.',
  f: {
    wrongBox: p => `Ce texte ressemble à un enregistrement ${({spf: 'SPF', dmarc: 'DMARC', dkim: 'DKIM'})[p.w]} : collez-le dans la case prévue pour lui.`,
    spfEmpty: 'Aucun enregistrement SPF collé. Sans SPF, rien n’indique quels serveurs ont le droit d’envoyer des emails pour votre domaine.',
    spfNone: 'Aucune ligne ne commence par v=spf1 : les serveurs de réception ne reconnaîtront pas d’enregistrement SPF.',
    spfOther: p => `${p.n} autre${p.n > 1 ? 's' : ''} enregistrement${p.n > 1 ? 's' : ''} TXT ignoré${p.n > 1 ? 's' : ''} (vérification de domaine, par exemple) : seul SPF est analysé ici.`,
    spfMulti: p => `${p.n} enregistrements SPF trouvés. Un domaine ne doit en publier qu’un : avec plusieurs, la vérification SPF échoue (erreur permanente). Seul le premier est détaillé ci-dessous.`,
    spfSyntax: p => `Terme non reconnu ou mal écrit : « ${p.t} ». Une erreur de syntaxe fait échouer toute la vérification SPF.`,
    spfIp: p => `Adresse ou plage invalide : « ${p.t} ». Une erreur de syntaxe fait échouer toute la vérification SPF.`,
    spfWide: p => `« ${p.t} » autorise tout Internet à envoyer des emails en votre nom.`,
    spfBroad: p => `« ${p.t} » autorise une très large plage d’adresses : bien plus que vos serveurs d’envoi.`,
    spfAllFail: 'Se termine par -all : les serveurs non listés échouent au contrôle SPF. C’est le réglage le plus protecteur.',
    spfAllSoft: 'Se termine par ~all (échec atténué) : les serveurs non listés sont signalés comme suspects, sans rejet strict. C’est acceptable, surtout avec une politique DMARC stricte.',
    spfAllNeutral: 'Se termine par ?all (neutre) : SPF ne se prononce pas sur les serveurs non listés, il ne sert donc à rien contre l’usurpation.',
    spfAllPass: p => `Se termine par « ${p.t} » : n’importe quel serveur au monde peut envoyer en votre nom et réussir le contrôle SPF. C’est pire que de ne pas avoir de SPF.`,
    spfAllMissing: 'Ni « all » ni « redirect » : pour les serveurs non listés, le résultat est neutre par défaut, comme avec ?all.',
    spfRedirect: p => `La règle finale est déléguée au domaine « ${p.d} » (redirect) : c’est son propre « all » qui s’applique.`,
    spfRedirectIgnored: 'Le modificateur redirect est ignoré, car l’enregistrement contient déjà « all ».',
    spfAfterAll: p => `Termes placés après « all », jamais lus par les serveurs : ${p.l.join(', ')}.`,
    spfDupMod: p => `Le modificateur « ${p.n} » apparaît plusieurs fois : c’est une erreur de syntaxe.`,
    spfLookups: p => p.n > 10 ? `${p.n} requêtes DNS visibles (include, a, mx, ptr, exists, redirect) : au-delà de 10, la vérification SPF échoue (erreur permanente) et vos emails légitimes peuvent être refusés.`
      : p.n >= 8 ? `${p.n} requêtes DNS visibles sur les 10 autorisées (include, a, mx, ptr, exists, redirect) : vous êtes proche de la limite.`
      : `${p.n} requête${p.n > 1 ? 's' : ''} DNS visible${p.n > 1 ? 's' : ''} (include, a, mx, ptr, exists, redirect), sur un maximum de 10.`,
    spfNested: 'Un include en contient souvent d’autres : ces requêtes imbriquées comptent aussi dans la limite de 10, mais l’outil ne les voit pas, puisqu’il ne consulte pas le DNS.',
    spfPtr: 'Le mécanisme ptr est déconseillé par la norme (RFC 7208) : lent et peu fiable, il est ignoré par certains serveurs.',
    spfUnknownMod: p => `Modificateur${p.l.length > 1 ? 's' : ''} inconnu${p.l.length > 1 ? 's' : ''}, ignoré${p.l.length > 1 ? 's' : ''} par les serveurs : ${p.l.join(', ')}.`,
    spfNoSend: 'Avec seulement -all, ce domaine déclare qu’il n’envoie aucun email. C’est le bon réglage pour un domaine qui n’envoie rien.',
    spfLong: p => `Enregistrement de ${p.n} caractères : au-delà de 255, il doit être découpé en plusieurs chaînes entre guillemets dans le DNS. La plupart des hébergeurs le font pour vous.`,
    dmEmpty: 'Aucun enregistrement DMARC collé. Sans DMARC, rien n’empêche un fraudeur de mettre votre domaine exact dans l’adresse d’expédition que voit le destinataire.',
    dmNone: 'Aucune ligne ne contient v=DMARC1 : les serveurs de réception ne reconnaîtront pas d’enregistrement DMARC.',
    dmOther: p => `${p.n} autre${p.n > 1 ? 's' : ''} ligne${p.n > 1 ? 's' : ''} ignorée${p.n > 1 ? 's' : ''} : seul DMARC est analysé ici.`,
    dmMulti: p => `${p.n} enregistrements DMARC trouvés : avec plusieurs, les serveurs n’en appliquent aucun. Seul le premier est détaillé ci-dessous.`,
    dmFirst: 'v=DMARC1 doit être la toute première balise : sinon, l’enregistrement est ignoré.',
    dmVersion: p => `v=${p.v} : la valeur doit être exactement DMARC1, en majuscules, sinon l’enregistrement est ignoré.`,
    dmNoP: 'La balise p (la politique) est absente, alors qu’elle est obligatoire. Au mieux, les serveurs appliquent p=none ; sans adresse rua valide, ils ignorent l’enregistrement.',
    dmPBad: p => `p=${p.v} : valeur inconnue. Les seules valeurs possibles sont none, quarantine et reject.`,
    dmPNone: 'p=none : mode observation. Vous recevez des rapports (si rua est renseigné), mais les emails qui usurpent votre domaine sont livrés normalement.',
    dmPQuar: 'p=quarantine : les emails qui échouent à DMARC vont en courrier indésirable. Une bonne protection.',
    dmPReject: 'p=reject : les emails qui échouent à DMARC sont refusés. C’est la protection la plus forte contre l’usurpation de votre domaine.',
    dmSpNone: 'sp=none : vos sous-domaines (factures.votre-domaine, par exemple) ne sont pas protégés, alors que le domaine principal l’est.',
    dmSpWeaker: 'sp=quarantine : les sous-domaines sont un cran moins protégés que le domaine principal (p=reject).',
    dmSp: p => `sp=${p.v} : politique appliquée aux sous-domaines.`,
    dmSpBad: p => `sp=${p.v} : valeur inconnue, les serveurs appliquent alors la politique p aux sous-domaines.`,
    dmPct: p => `pct=${p.n} : la politique ne s’applique qu’à ${p.n} % des emails en échec. Les autres reçoivent la politique d’un cran inférieur (quarantine devient none, reject devient quarantine).`,
    dmPctBad: p => `pct=${p.v} : valeur invalide (un nombre entier de 0 à 100 est attendu).`,
    dmPctOld: 'pct est classé historique par la nouvelle norme DMARC (RFC 9989, mai 2026) : pour tester une politique avant de l’appliquer, elle prévoit t=y. Des serveurs anciens peuvent encore lire pct.',
    dmHist: p => `${p.l.join(' et ')} : balise${p.l.length > 1 ? 's' : ''} classée${p.l.length > 1 ? 's' : ''} historique${p.l.length > 1 ? 's' : ''} par RFC 9989, sans effet utile : vous pouvez ${p.l.length > 1 ? 'les' : 'la'} retirer.`,
    dmTest: p => `t=y : mode test. La politique p=${p.p} n’est pas appliquée telle quelle : les serveurs appliquent celle du cran inférieur (${p.p === 'reject' ? 'quarantine' : 'none'}). Les rapports, eux, continuent.`,
    dmTNone: 't=y n’a pas d’effet avec p=none : il n’y a rien à adoucir.',
    dmTBad: p => `t=${p.v} : valeur invalide (y ou n attendu). Sans valeur valide, la politique s’applique normalement.`,
    dmNp: p => `np=${p.v} : politique pour les sous-domaines qui n’existent pas (par exemple inconnu.votredomaine), une balise désormais inscrite dans la norme (RFC 9989).`,
    dmNpBad: p => `np=${p.v} : valeur inconnue (none, quarantine ou reject attendu).`,
    dmPsd: 'psd concerne les registres de domaines publics (comme ceux des extensions) : la plupart des organisations n’en ont pas besoin.',
    dmRuaMissing: 'Pas d’adresse rua : vous ne recevez aucun rapport. Impossible de savoir qui envoie en votre nom, ni de durcir la politique sans risque.',
    dmRuaBad: p => `Adresse de rapport invalide : « ${p.v} ». Elle doit avoir la forme mailto:adresse@domaine.`,
    dmRuaOk: p => `Rapports agrégés envoyés à : ${p.l.join(', ')}.`,
    dmRuaExt: p => `Les rapports partent vers un autre domaine (${p.d.join(', ')}) : ce domaine doit publier un enregistrement d’autorisation (${p.dom}._report._dmarc.${p.d[0]}), sinon les rapports ne sont pas envoyés. Les services d’analyse de rapports s’en chargent en général.`,
    dmRuf: 'ruf demande des rapports détaillés, message par message. Peu de fournisseurs les envoient, et ils peuvent contenir des extraits d’emails : à réserver à une boîte bien protégée.',
    dmAlign: p => `Alignement : DKIM ${p.adkim === 's' ? 'strict' : 'souple'} (adkim=${p.adkim}), SPF ${p.aspf === 's' ? 'strict' : 'souple'} (aspf=${p.aspf}). En mode souple, par défaut, un sous-domaine du même domaine suffit ; en mode strict, le domaine doit être identique. Le mode souple convient à la plupart des organisations.`,
    dmAlignBad: p => `${p.k}=${p.v} : valeur inconnue (r ou s attendu), le mode souple s’applique.`,
    dmUnknown: p => `Balise${p.l.length > 1 ? 's' : ''} non reconnue${p.l.length > 1 ? 's' : ''}, ignorée${p.l.length > 1 ? 's' : ''} : ${p.l.join(', ')}.`,
    dmSyntax: p => `Élément mal formé, ignoré : « ${p.t} » (attendu : balise=valeur, séparés par des points-virgules).`,
    dkEmpty: 'Aucune clé DKIM collée : DKIM n’est pas vérifié.',
    dkNotKey: 'Ce texte n’est pas une clé DKIM.',
    dkFirst: 'v=DKIM1 doit être la première balise de l’enregistrement.',
    dkVersion: p => `v=${p.v} : si la balise v est présente, elle doit valoir DKIM1.`,
    dkKUnknown: p => `k=${p.v} : type de clé inconnu. Les types reconnus sont rsa et ed25519.`,
    dkService: p => `s=${p.v} : cette clé n’est pas utilisable pour l’email (attendu : * ou email).`,
    dkSha1: p => `h=${p.v} : seul SHA-1 est accepté, alors qu’il ne doit plus être utilisé pour DKIM (RFC 8301).`,
    dkTest: 't=y : mode test. Les serveurs de réception peuvent traiter vos emails comme s’ils n’étaient pas signés.',
    dkStrict: 't=s : le domaine de l’identité (i=) doit être exactement celui de la signature, sans sous-domaine.',
    dkNoP: 'La balise p (la clé publique) est absente : l’enregistrement est inutilisable.',
    dkRevoked: 'p= est vide : la clé de ce sélecteur est révoquée, et les emails signés avec lui échouent à DKIM. C’est normal après un changement de clé, si un autre sélecteur actif signe vos emails (l’outil ne voit que la clé collée) : ce constat ne baisse pas la note.',
    dkB64: 'La clé (p=) n’est pas du base64 valide : elle a peut-être été tronquée au copier-coller.',
    dkEdLen: p => `Une clé Ed25519 fait 32 octets ; celle-ci en fait ${p.n}.`,
    dkEd: 'Clé Ed25519 (RFC 8463) : moderne et compacte, mais tous les serveurs ne la vérifient pas encore.',
    dkRsa: p => `Clé RSA de ${p.approx ? 'environ ' : ''}${p.n} bits : ${p.n < 1024 ? 'trop courte. Les serveurs de réception ignorent les signatures faites avec une clé de moins de 1024 bits (RFC 8301).' : p.n < 2048 ? 'encore acceptée, mais en dessous des 2048 bits recommandés (RFC 8301).' : 'conforme à la recommandation (2048 bits ou plus).'}`,
    dkRsaBig: p => `Clé RSA de ${p.approx ? 'environ ' : ''}${p.n} bits : au-delà de 4096 bits, certains serveurs ne savent pas vérifier la signature.`,
    dkLong: 'Clé de plus de 255 caractères : dans le DNS, elle est découpée en plusieurs chaînes entre guillemets. C’est normal, à condition de ne rien perdre au passage.'
  },
  fix: {
    spfEmpty: 'Publiez un enregistrement TXT sur votre domaine qui liste vos services d’envoi et se termine par -all, par exemple : v=spf1 include:(service d’envoi) -all.',
    spfNone: 'L’enregistrement doit commencer exactement par v=spf1, suivi d’une espace.',
    spfMulti: 'Fusionnez-les en un seul enregistrement qui reprend tous les mécanismes, avec un seul « all » à la fin.',
    spfSyntax: 'Corrigez ou supprimez ce terme. Mécanismes valides : all, include, a, mx, ptr, ip4, ip6, exists ; modificateurs : redirect et exp.',
    spfIp: 'Écrivez l’adresse sous la forme ip4:192.0.2.10 ou ip4:192.0.2.0/24 (ip6:2001:db8::/32 pour IPv6).',
    spfWide: 'Remplacez cette plage par les adresses précises de vos serveurs d’envoi.',
    spfBroad: 'Limitez-vous aux adresses réellement utilisées pour envoyer vos emails.',
    spfAllSoft: 'Quand vous êtes sûr d’avoir listé tous vos services d’envoi, passez à -all.',
    spfAllNeutral: 'Remplacez ?all par ~all, puis par -all une fois vos services d’envoi vérifiés.',
    spfAllPass: 'Remplacez-le par -all (ou ~all le temps de vérifier vos services d’envoi).',
    spfAllMissing: 'Ajoutez -all (ou ~all) à la fin de l’enregistrement.',
    spfAfterAll: 'Placez « all » en dernier et déplacez ces termes avant lui.',
    spfDupMod: 'Gardez-en un seul.',
    spfLookups: 'Retirez les services d’envoi qui ne servent plus, ou remplacez certains a et mx par les adresses ip4 ou ip6 correspondantes.',
    spfPtr: 'Remplacez ptr par les adresses ip4 ou ip6, ou par les include de vos services d’envoi.',
    dmEmpty: 'Publiez un TXT sur _dmarc.votre-domaine en commençant par p=none et une adresse rua pour recevoir des rapports, puis durcissez par étapes.',
    dmNone: 'L’enregistrement doit commencer exactement par v=DMARC1; (en majuscules).',
    dmMulti: 'Gardez un seul enregistrement DMARC sur _dmarc.votre-domaine.',
    dmFirst: 'Placez v=DMARC1 en tête, avant toutes les autres balises.',
    dmVersion: 'Écrivez v=DMARC1, en majuscules.',
    dmNoP: 'Ajoutez p=none pour commencer, puis passez à quarantine et à reject.',
    dmPBad: 'Corrigez la valeur : none, quarantine ou reject.',
    dmPNone: 'Après quelques semaines de rapports sans mauvaise surprise, passez à p=quarantine, puis à p=reject.',
    dmPQuar: 'Quand les rapports ne montrent plus d’envoi légitime en échec, passez à p=reject.',
    dmSpNone: 'Supprimez sp (les sous-domaines suivent alors p) ou mettez sp=reject.',
    dmSpBad: 'Corrigez la valeur (none, quarantine ou reject) ou supprimez sp.',
    dmPct: 'Retirez pct quand vous êtes prêt à tout appliquer ; pour une phase de test, la RFC 9989 prévoit plutôt t=y.',
    dmPctBad: 'Corrigez la valeur ou retirez pct (100 par défaut).',
    dmTest: 'Lisez les rapports DMARC, puis retirez t=y pour appliquer la politique.',
    dmTBad: 'Écrivez t=y pour tester, ou retirez t.',
    dmNpBad: 'Corrigez la valeur (none, quarantine ou reject) ou retirez np.',
    dmRuaMissing: 'Ajoutez rua=mailto:dmarc@votre-domaine (une boîte dédiée, ou l’adresse d’un service d’analyse des rapports).',
    dmRuaBad: 'Écrivez l’adresse sous la forme rua=mailto:dmarc@votre-domaine.',
    dmAlignBad: 'Mettez r (souple) ou s (strict), ou retirez la balise.',
    dmSyntax: 'Séparez chaque balise par un point-virgule : v=DMARC1; p=reject; rua=mailto:…',
    dkFirst: 'Placez v=DKIM1 en tête, ou retirez-le (il est facultatif).',
    dkVersion: 'Écrivez v=DKIM1, ou retirez la balise.',
    dkKUnknown: 'Utilisez k=rsa (le plus répandu) et régénérez la clé si besoin.',
    dkService: 'Retirez la balise s, ou mettez s=email.',
    dkSha1: 'Retirez h= (tous les algorithmes sont alors acceptés) ou mettez h=sha256.',
    dkTest: 'Retirez t=y une fois la signature vérifiée sur quelques envois.',
    dkNoP: 'Recopiez l’enregistrement complet fourni par votre service d’envoi.',
    dkRevoked: 'Si ce sélecteur sert encore, publiez une nouvelle clé ; sinon, vérifiez que votre service d’envoi signe avec un autre sélecteur actif.',
    dkB64: 'Recopiez la clé complète depuis la console de votre service d’envoi, sans coupure ni caractère ajouté.',
    dkEdLen: 'Recopiez la clé complète depuis la console de votre service d’envoi.',
    dkEd: 'Publiez-la en complément d’une clé RSA de 2048 bits, jamais seule.',
    dkRsa: 'Générez une clé de 2048 bits dans la console de votre service d’envoi, publiez-la sous un nouveau sélecteur, puis retirez l’ancienne.',
    dkRsaBig: 'Une clé de 2048 bits suffit et passe partout.'
  }
 },
 en: {
  K: 'Toolbox', T: 'SPF, DKIM and DMARC checker',
  Lead: 'Paste your domain’s DNS records: a grade from A to F, a verdict for SPF, DKIM and DMARC, and the fixes that stop a fraudster from sending emails in your name. Nothing is sent.',
  back: '← All tools',
  domain: 'Domain (optional)', domainHint: 'Only used to tailor the suggested fixes and the report.', domainPh: 'example.com', domainBad: 'This domain does not look valid: it is ignored.',
  spfL: 'SPF record', spfH: 'The TXT record of your domain that starts with v=spf1.',
  dmL: 'DMARC record', dmH: 'The TXT record of _dmarc.your-domain, starting with v=DMARC1.',
  dkL: 'DKIM public key (optional)', dkH: 'The TXT record of selector._domainkey.your-domain, which holds p=…',
  run: 'Check', clear: 'Clear', exK: 'Load an example', exWeak: 'Weak example', exStrong: 'Strong example',
  exNote: 'Fictional examples on the reserved domain example.com.',
  local: 'Everything happens in your browser: no DNS lookup, nothing sent. The pasted text is not saved.',
  shortcut: 'Shortcut: Ctrl + Enter (⌘ + Enter on a Mac) in any box runs the check.',
  helpT: 'Where to find these records',
  help: ['SPF: the TXT record of the domain itself (for example example.com), the one that starts with v=spf1.',
    'DMARC: the TXT record of _dmarc.example.com, which starts with v=DMARC1.',
    'DKIM: the TXT record of selector._domainkey.example.com. The selector is in the DKIM-Signature header of an email you sent (the s= tag).'],
  helpCmd: 'Your DNS host’s console shows them. You can also read them with a command:',
  helpPub: 'These records are public: pasting them here reveals nothing secret.',
  resT: 'Result', gradeLbl: 'Grade', copy: 'Copy the report', copied: 'Report copied to the clipboard.', copyFail: 'Automatic copy is not available: the report is selected below, copy it with Ctrl + C (⌘ + C on a Mac).',
  sum: {A: 'Excellent setup: your domain is well protected against spoofing.',
    B: 'Good protection: one setting is left to tighten to fully close the door.',
    C: 'Partial protection: some emails spoofing your domain can still get through.',
    D: 'Weak protection: the basics are there, but a fraudster can still send emails in your name.',
    E: 'Very weak protection: several settings let spoofing of your domain through.',
    F: 'Missing or broken protection: a record is absent or has a blocking error.'},
  pol: {reject: 'DMARC has emails that spoof your domain and fail the checks rejected (p=reject).',
    rejectPct: n => `DMARC has ${n}% of the emails that spoof your domain and fail the checks rejected; the others go to junk.`,
    quarantine: 'DMARC sends emails that spoof your domain and fail the checks to junk (p=quarantine): they are not rejected, but they do not reach the inbox.',
    quarantinePct: n => `DMARC sends ${n}% of the emails that spoof your domain and fail the checks to junk; the others are delivered normally.`,
    rejectTest: 'DMARC is in test mode (t=y with p=reject): emails that spoof your domain and fail the checks go to junk, they are not rejected.',
    quarantineTest: 'DMARC is in test mode (t=y with p=quarantine): emails that spoof your domain are delivered normally.',
    none: 'DMARC is in monitoring mode (p=none): emails that spoof your domain are delivered normally.'},
  next: {issues: n => n > 1 ? `${n} records have at least one point to fix: see the details below.` : 'One record has at least one point to fix: see the details below.',
    pct: 'Next step: apply the policy to every message (remove pct, now a historic tag).',
    test: 'Next step: remove t=y to apply the policy, once you have checked the DMARC reports.',
    quarantine: 'Next step: move to p=reject once you have checked the DMARC reports.',
    none: 'Next step: move to p=quarantine, then p=reject, once you have checked the DMARC reports.',
    revoked: 'The pasted DKIM key is revoked: check that another active selector signs your emails.'},
  dkimSkipped: 'DKIM was not checked (no key pasted): the grade is based on SPF and DMARC.',
  ann: (g, l) => `Grade ${g}. ${l}.`,
  rec: {spf: ['SPF', 'Who may send for your domain'], dmarc: ['DMARC', 'What to do with emails that fail'], dkim: ['DKIM', 'The signature on your emails']},
  v: {good: 'Good', ok: 'Acceptable', warn: 'Needs work', fail: 'Problem', missing: 'Missing', na: 'Not checked'},
  sev: {fail: 'Problem', warn: 'Needs work', minor: 'Acceptable', good: 'Good point', info: 'Good to know'},
  readT: 'Record read', findT: 'Findings', fixW: 'To do', sugT: 'Suggested record',
  sugNote: 'Adapt it before publishing: first check that all your sending services (email, mailing tool, invoicing software…) are in it.',
  sugDom: 'Replace DOMAIN with your domain.',
  sugIp: 'Replace IP_ADDRESS with your sending server’s address, or with the includes of your sending services: without it, this record authorises no server and your own emails would fail the check.',
  howT: 'How the grade is calculated',
  how: ['The DMARC policy sets the starting point: p=reject gives A, p=quarantine gives B, p=none gives D. With test mode (t=y) or pct below 100, it drops one letter.',
    'Each record with at least one “Needs work” point (apart from the policy already counted) costs one letter, never below D when p=quarantine or p=reject applies to 100% of messages, and never below E otherwise.',
    'A DKIM problem (unreadable, too short or unusable key) caps the grade at D. A revoked key (empty p=) is flagged without lowering the grade: that is normal after a key change, if another selector signs your emails.',
    'F: SPF or DMARC missing, or broken (syntax, several records, more than 10 DNS lookups, +all, invalid policy).',
    'DKIM is optional here: without a pasted key, the grade rests on SPF and DMARC.',
    'The tool does not query DNS: it cannot see inside includes, other DKIM selectors, or whether your emails actually pass the checks. DMARC reports (rua) are there for that.'],
  whyK: 'Why it matters', whyT: 'What these three records prevent',
  whyP: 'In CEO fraud, an email seems to come from the boss: “urgent and confidential transfer”. If your domain is not protected, the fraudster can use your exact address as the sender.',
  why: [['SPF', 'the list of servers allowed to send emails for your domain.'],
    ['DKIM', 'a signature proving the message really comes from you and was not changed on the way.'],
    ['DMARC', 'ties SPF and DKIM to the address the recipient sees, says what to do with emails that fail (nothing, junk or reject) and sends you reports.']],
  whyLimit: 'Limit: these protections do not stop a lookalike domain (cornpany.example instead of company.example), nor a genuinely hacked account. A procedure to verify payment requests is still essential.',
  whyRead: 'Read: CEO fraud in the deepfake era', whyGame: 'Practise spotting phishing', whyXray: 'On the receiving end: X-ray a suspicious email',
  emptyAll: 'Paste at least one record (SPF or DMARC), or load an example.',
  addr: 'You pasted a domain or an address, not a record: no grade. This tool does not query DNS. Paste the TXT value (v=spf1…, v=DMARC1… or v=DKIM1…), shown by your DNS host or by:',
  repT: 'SPF, DKIM and DMARC check', repDom: 'Domain', repSug: 'Suggestion', repFoot: 'Report produced locally in the browser from the pasted records: no request was sent.',
  f: {
    wrongBox: p => `This text looks like a ${({spf: 'SPF', dmarc: 'DMARC', dkim: 'DKIM'})[p.w]} record: paste it in the box meant for it.`,
    spfEmpty: 'No SPF record pasted. Without SPF, nothing says which servers may send emails for your domain.',
    spfNone: 'No line starts with v=spf1: receiving servers will not find an SPF record.',
    spfOther: p => `${p.n} other TXT record${p.n > 1 ? 's' : ''} ignored (domain verification, for example): only SPF is checked here.`,
    spfMulti: p => `${p.n} SPF records found. A domain must publish only one: with several, the SPF check fails (permanent error). Only the first one is detailed below.`,
    spfSyntax: p => `Unknown or badly written term: “${p.t}”. A syntax error makes the whole SPF check fail.`,
    spfIp: p => `Invalid address or range: “${p.t}”. A syntax error makes the whole SPF check fail.`,
    spfWide: p => `“${p.t}” lets the whole internet send emails in your name.`,
    spfBroad: p => `“${p.t}” allows a very wide range of addresses: far more than your sending servers.`,
    spfAllFail: 'Ends with -all: servers that are not listed fail the SPF check. This is the most protective setting.',
    spfAllSoft: 'Ends with ~all (soft fail): servers that are not listed are flagged as suspicious, without a hard fail. That is acceptable, especially with a strict DMARC policy.',
    spfAllNeutral: 'Ends with ?all (neutral): SPF says nothing about servers that are not listed, so it does nothing against spoofing.',
    spfAllPass: p => `Ends with “${p.t}”: any server in the world can send in your name and pass the SPF check. This is worse than having no SPF at all.`,
    spfAllMissing: 'No “all” and no “redirect”: for servers that are not listed, the result is neutral by default, as with ?all.',
    spfRedirect: p => `The final rule is handed over to the domain “${p.d}” (redirect): its own “all” applies.`,
    spfRedirectIgnored: 'The redirect modifier is ignored, because the record already has “all”.',
    spfAfterAll: p => `Terms placed after “all”, never read by servers: ${p.l.join(', ')}.`,
    spfDupMod: p => `The “${p.n}” modifier appears more than once: this is a syntax error.`,
    spfLookups: p => p.n > 10 ? `${p.n} visible DNS lookups (include, a, mx, ptr, exists, redirect): above 10, the SPF check fails (permanent error) and your genuine emails may be refused.`
      : p.n >= 8 ? `${p.n} visible DNS lookups out of the 10 allowed (include, a, mx, ptr, exists, redirect): you are close to the limit.`
      : `${p.n} visible DNS lookup${p.n === 1 ? '' : 's'} (include, a, mx, ptr, exists, redirect), out of a maximum of 10.`,
    spfNested: 'An include often holds others: those nested lookups also count towards the limit of 10, but the tool cannot see them, since it does not query DNS.',
    spfPtr: 'The ptr mechanism is discouraged by the standard (RFC 7208): slow and unreliable, some servers ignore it.',
    spfUnknownMod: p => `Unknown modifier${p.l.length > 1 ? 's' : ''}, ignored by servers: ${p.l.join(', ')}.`,
    spfNoSend: 'With only -all, this domain states that it sends no email. That is the right setting for a domain that sends nothing.',
    spfLong: p => `Record of ${p.n} characters: above 255, it has to be split into several quoted strings in DNS. Most DNS hosts do this for you.`,
    dmEmpty: 'No DMARC record pasted. Without DMARC, nothing stops a fraudster from putting your exact domain in the sender address the recipient sees.',
    dmNone: 'No line contains v=DMARC1: receiving servers will not find a DMARC record.',
    dmOther: p => `${p.n} other line${p.n > 1 ? 's' : ''} ignored: only DMARC is checked here.`,
    dmMulti: p => `${p.n} DMARC records found: with several, servers apply none of them. Only the first one is detailed below.`,
    dmFirst: 'v=DMARC1 must be the very first tag: otherwise the record is ignored.',
    dmVersion: p => `v=${p.v}: the value must be exactly DMARC1, in capitals, otherwise the record is ignored.`,
    dmNoP: 'The p tag (the policy) is missing, yet it is required. At best, servers apply p=none; without a valid rua address, they ignore the record.',
    dmPBad: p => `p=${p.v}: unknown value. The only possible values are none, quarantine and reject.`,
    dmPNone: 'p=none: monitoring mode. You get reports (if rua is set), but emails spoofing your domain are delivered as usual.',
    dmPQuar: 'p=quarantine: emails that fail DMARC go to the junk folder. Good protection.',
    dmPReject: 'p=reject: emails that fail DMARC are refused. This is the strongest protection against spoofing of your domain.',
    dmSpNone: 'sp=none: your subdomains (invoices.your-domain, for example) are not protected, while the main domain is.',
    dmSpWeaker: 'sp=quarantine: subdomains are one notch less protected than the main domain (p=reject).',
    dmSp: p => `sp=${p.v}: policy applied to subdomains.`,
    dmSpBad: p => `sp=${p.v}: unknown value, so servers apply the p policy to subdomains.`,
    dmPct: p => `pct=${p.n}: the policy applies to only ${p.n}% of failing emails. The others get the next weaker policy (quarantine becomes none, reject becomes quarantine).`,
    dmPctBad: p => `pct=${p.v}: invalid value (a whole number from 0 to 100 is expected).`,
    dmPctOld: 'pct is classed as historic by the new DMARC standard (RFC 9989, May 2026): to test a policy before applying it, the standard provides t=y. Older servers may still read pct.',
    dmHist: p => `${p.l.join(' and ')}: tag${p.l.length > 1 ? 's' : ''} classed as historic by RFC 9989, with no useful effect: you can remove ${p.l.length > 1 ? 'them' : 'it'}.`,
    dmTest: p => `t=y: test mode. The p=${p.p} policy is not applied as written: servers apply the next weaker one (${p.p === 'reject' ? 'quarantine' : 'none'}). Reports keep coming.`,
    dmTNone: 't=y has no effect with p=none: there is nothing to soften.',
    dmTBad: p => `t=${p.v}: invalid value (y or n expected). Without a valid value, the policy applies normally.`,
    dmNp: p => `np=${p.v}: policy for subdomains that do not exist (for example unknown.yourdomain), a tag now part of the standard (RFC 9989).`,
    dmNpBad: p => `np=${p.v}: unknown value (none, quarantine or reject expected).`,
    dmPsd: 'psd concerns public domain registries (such as those running extensions): most organisations do not need it.',
    dmRuaMissing: 'No rua address: you get no reports. You cannot tell who sends in your name, nor tighten the policy safely.',
    dmRuaBad: p => `Invalid report address: “${p.v}”. It must look like mailto:address@domain.`,
    dmRuaOk: p => `Aggregate reports sent to: ${p.l.join(', ')}.`,
    dmRuaExt: p => `Reports go to another domain (${p.d.join(', ')}): that domain must publish an authorisation record (${p.dom}._report._dmarc.${p.d[0]}), otherwise no reports are sent. Report analysis services usually handle this.`,
    dmRuf: 'ruf asks for detailed per-message reports. Few providers send them, and they can hold extracts of emails: keep them for a well-protected mailbox.',
    dmAlign: p => `Alignment: DKIM ${p.adkim === 's' ? 'strict' : 'relaxed'} (adkim=${p.adkim}), SPF ${p.aspf === 's' ? 'strict' : 'relaxed'} (aspf=${p.aspf}). In relaxed mode, the default, a subdomain of the same domain is enough; in strict mode, the domain must be identical. Relaxed mode suits most organisations.`,
    dmAlignBad: p => `${p.k}=${p.v}: unknown value (r or s expected), relaxed mode applies.`,
    dmUnknown: p => `Unrecognised tag${p.l.length > 1 ? 's' : ''}, ignored: ${p.l.join(', ')}.`,
    dmSyntax: p => `Malformed item, ignored: “${p.t}” (expected: tag=value, separated by semicolons).`,
    dkEmpty: 'No DKIM key pasted: DKIM is not checked.',
    dkNotKey: 'This text is not a DKIM key.',
    dkFirst: 'v=DKIM1 must be the first tag of the record.',
    dkVersion: p => `v=${p.v}: if the v tag is present, it must be DKIM1.`,
    dkKUnknown: p => `k=${p.v}: unknown key type. The recognised types are rsa and ed25519.`,
    dkService: p => `s=${p.v}: this key cannot be used for email (expected: * or email).`,
    dkSha1: p => `h=${p.v}: only SHA-1 is accepted, yet it must no longer be used for DKIM (RFC 8301).`,
    dkTest: 't=y: testing mode. Receiving servers may treat your emails as if they were not signed.',
    dkStrict: 't=s: the identity domain (i=) must be exactly the signing domain, with no subdomain.',
    dkNoP: 'The p tag (the public key) is missing: the record cannot be used.',
    dkRevoked: 'p= is empty: this selector’s key is revoked, and emails signed with it fail DKIM. That is normal after a key change, if another active selector signs your emails (the tool only sees the pasted key): this finding does not lower the grade.',
    dkB64: 'The key (p=) is not valid base64: it may have been cut off when copying.',
    dkEdLen: p => `An Ed25519 key is 32 bytes long; this one is ${p.n}.`,
    dkEd: 'Ed25519 key (RFC 8463): modern and compact, but not every server checks it yet.',
    dkRsa: p => `RSA key of ${p.approx ? 'about ' : ''}${p.n} bits: ${p.n < 1024 ? 'too short. Receiving servers ignore signatures made with a key under 1024 bits (RFC 8301).' : p.n < 2048 ? 'still accepted, but below the recommended 2048 bits (RFC 8301).' : 'in line with the recommendation (2048 bits or more).'}`,
    dkRsaBig: p => `RSA key of ${p.approx ? 'about ' : ''}${p.n} bits: above 4096 bits, some servers cannot check the signature.`,
    dkLong: 'Key longer than 255 characters: in DNS, it is split into several quoted strings. That is normal, as long as nothing is lost on the way.'
  },
  fix: {
    spfEmpty: 'Publish a TXT record on your domain that lists your sending services and ends with -all, for example: v=spf1 include:(sending service) -all.',
    spfNone: 'The record must start exactly with v=spf1, followed by a space.',
    spfMulti: 'Merge them into a single record holding all the mechanisms, with a single “all” at the end.',
    spfSyntax: 'Fix or remove this term. Valid mechanisms: all, include, a, mx, ptr, ip4, ip6, exists; modifiers: redirect and exp.',
    spfIp: 'Write the address as ip4:192.0.2.10 or ip4:192.0.2.0/24 (ip6:2001:db8::/32 for IPv6).',
    spfWide: 'Replace this range with the exact addresses of your sending servers.',
    spfBroad: 'Stick to the addresses actually used to send your emails.',
    spfAllSoft: 'Once you are sure every sending service is listed, move to -all.',
    spfAllNeutral: 'Replace ?all with ~all, then with -all once your sending services are checked.',
    spfAllPass: 'Replace it with -all (or ~all while you check your sending services).',
    spfAllMissing: 'Add -all (or ~all) at the end of the record.',
    spfAfterAll: 'Put “all” last and move these terms before it.',
    spfDupMod: 'Keep only one.',
    spfLookups: 'Remove sending services you no longer use, or replace some a and mx mechanisms with the matching ip4 or ip6 addresses.',
    spfPtr: 'Replace ptr with ip4 or ip6 addresses, or with the includes of your sending services.',
    dmEmpty: 'Publish a TXT record on _dmarc.your-domain, starting with p=none and a rua address to get reports, then tighten it step by step.',
    dmNone: 'The record must start exactly with v=DMARC1; (in capitals).',
    dmMulti: 'Keep a single DMARC record on _dmarc.your-domain.',
    dmFirst: 'Put v=DMARC1 first, before every other tag.',
    dmVersion: 'Write v=DMARC1, in capitals.',
    dmNoP: 'Add p=none to start, then move to quarantine and reject.',
    dmPBad: 'Fix the value: none, quarantine or reject.',
    dmPNone: 'After a few weeks of reports with no bad surprise, move to p=quarantine, then to p=reject.',
    dmPQuar: 'Once reports no longer show genuine mail failing, move to p=reject.',
    dmSpNone: 'Remove sp (subdomains then follow p) or set sp=reject.',
    dmSpBad: 'Fix the value (none, quarantine or reject) or remove sp.',
    dmPct: 'Remove pct when you are ready to apply everything; for a test phase, RFC 9989 provides t=y instead.',
    dmPctBad: 'Fix the value or remove pct (100 by default).',
    dmTest: 'Read the DMARC reports, then remove t=y to apply the policy.',
    dmTBad: 'Write t=y to test, or remove t.',
    dmNpBad: 'Fix the value (none, quarantine or reject) or remove np.',
    dmRuaMissing: 'Add rua=mailto:dmarc@your-domain (a dedicated mailbox, or the address of a report analysis service).',
    dmRuaBad: 'Write the address as rua=mailto:dmarc@your-domain.',
    dmAlignBad: 'Set r (relaxed) or s (strict), or remove the tag.',
    dmSyntax: 'Separate each tag with a semicolon: v=DMARC1; p=reject; rua=mailto:…',
    dkFirst: 'Put v=DKIM1 first, or remove it (it is optional).',
    dkVersion: 'Write v=DKIM1, or remove the tag.',
    dkKUnknown: 'Use k=rsa (the most widely supported) and generate a new key if needed.',
    dkService: 'Remove the s tag, or set s=email.',
    dkSha1: 'Remove h= (all algorithms are then accepted) or set h=sha256.',
    dkTest: 'Remove t=y once the signature has been checked on a few emails.',
    dkNoP: 'Copy the full record provided by your sending service.',
    dkRevoked: 'If this selector is still in use, publish a new key; otherwise, check that your sending service signs with another active selector.',
    dkB64: 'Copy the full key from your sending service’s console, with no cut and no added character.',
    dkEdLen: 'Copy the full key from your sending service’s console.',
    dkEd: 'Publish it alongside a 2048-bit RSA key, never on its own.',
    dkRsa: 'Generate a 2048-bit key in your sending service’s console, publish it under a new selector, then remove the old one.',
    dkRsaBig: 'A 2048-bit key is enough and works everywhere.'
  }
 }
};
const tr = v => typeof v === 'function' ? (...a) => typo(v(...a)) : Array.isArray(v) ? v.map(x => Array.isArray(x) ? x.map(typo) : typo(x)) : typo(v);
const s = k => tr(S[L()][k]);
const sep = () => L() === 'fr' ? ' : ' : ': ';
/* Synthèse : A et F gardent leur phrase ; de B à E, la phrase décrit ce que fait réellement la politique DMARC, puis la prochaine étape */
function sumOf(r){
  const T = S[L()], g = r.grade, D = r.dmarc;
  if (g === 'A' || g === 'F' || !D.p) return typo(T.sum[g]);
  const pol = D.p === 'none' ? T.pol.none : D.test ? T.pol[D.p + 'Test'] : D.pct < 100 ? T.pol[D.p + 'Pct'](D.pct) : T.pol[D.p];
  const out = [pol];
  if (r.issues) out.push(T.next.issues(r.issues));
  else if (D.p !== 'none' && D.test) out.push(T.next.test);
  else if (D.p !== 'none' && D.pct < 100) out.push(T.next.pct);
  else if (D.p !== 'reject') out.push(T.next[D.p]);
  if (r.dkim.revoked) out.push(T.next.revoked);
  return typo(out.join(' '));
}
const fText = x => { const v = S[L()].f[x.code]; return typo(typeof v === 'function' ? v(x.p || {}) : v); };
/* Une correction n’est proposée que pour ce qui pose problème ou peut être amélioré, et seulement pour la sévérité qui la justifie */
const fFix = x => {
  if (x.sev === 'good' || x.sev === 'info') return '';
  if (x.code === 'dkRsa' && x.p && x.p.n >= 2048) return '';
  const v = S[L()].fix[x.code]; return v ? typo(v) : '';
};

/* =========================================================
   3. Interface
   ========================================================= */
/* État gardé en mémoire seulement (jamais dans le stockage du navigateur) */
const STATE = {domain: '', spf: '', dmarc: '', dkim: '', done: false};
let LAST = null;
const V_CLS = {good: 'c1', ok: 'c2', warn: 'c3', fail: 'c4', missing: 'c4', na: 'c0'};
const SEV_CLS = {fail: 'c4', warn: 'c3', minor: 'c2', good: 'c1', info: 'c0'};
const SEV_MARK = {fail: '✕', warn: '!', minor: '~', good: '✓', info: 'i'};
const gradeCls = g => /^[AB]$/.test(g) ? 'c1' : g === 'C' ? 'c2' : g === 'D' ? 'c3' : 'c4';
const FIELDS = [['spf', 'spfL', 'spfH', 'v=spf1 include:_spf.example.net -all', 3], ['dmarc', 'dmL', 'dmH', 'v=DMARC1; p=reject; rua=mailto:dmarc@example.com', 3], ['dkim', 'dkL', 'dkH', 'v=DKIM1; k=rsa; p=MIIBIjANBgkqh…', 4]];

/* lot F6 : gabarit unique (v2/outil.js) : verdict en mot + icône, 1 à 3 actions ; calcul inchangé */
const F6 = {
 fr: {w: g => `Note ${g}`, todo: [['Corrigez d’abord les points marqués « Problème » dans les cartes SPF, DMARC et DKIM ci-dessus.'],
   ['Montez DMARC par étapes : p=none avec des rapports (rua), puis quarantine, puis reject quand tous vos expéditeurs légitimes (messagerie, outil d’emailing, logiciels métier…) sont authentifiés.'],
   ['Côté réception, apprenez à lire les en-têtes d’un email suspect.', '#outil-radiographie', 'Radiographie d’un email suspect']]},
 en: {w: g => `Grade ${g}`, todo: [['Fix the items marked “Problem” in the SPF, DMARC and DKIM cards above first.'],
   ['Raise DMARC step by step: p=none with reports (rua), then quarantine, then reject once all your legitimate senders (email, mailing tool, business software…) are authenticated.'],
   ['On the receiving side, learn to read the headers of a suspicious email.', '#outil-radiographie', 'Suspicious email X-ray']]}
};
const f6 = k => F6[L() === 'en' ? 'en' : 'fr'][k];
function view(){
  const help = s('help');
  return CY.tpage('outil-email', esc(s('T')), esc(s('Lead')), [
  `<section class="em-why" aria-labelledby="em-why-h"><h3 id="em-why-h">${esc(s('whyT'))}</h3>
   <p>${esc(s('whyP'))}</p>
   <ul class="em-why-l">${s('why').map(([n, d]) => `<li><b>${n}</b>${esc(sep())}${esc(d)}</li>`).join('')}</ul></section>
   <section class="em-help" aria-labelledby="em-help-h"><h3 id="em-help-h">${esc(s('helpT'))}</h3>
    <ol>${help.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <p>${esc(s('helpCmd'))}</p>
    <pre class="em-cmd mono"><code>nslookup -type=TXT _dmarc.example.com
dig +short TXT example.com</code></pre>
    <p class="note">${esc(s('helpPub'))}</p></section>`,
  `<form class="panelbox em-form em-tool" id="em-form" novalidate>
    <label for="em-domain">${esc(s('domain'))}<input id="em-domain" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="253" placeholder="${esc(s('domainPh'))}" value="${esc(STATE.domain)}" aria-describedby="em-domain-h"></label>
    <p class="note" id="em-domain-h">${esc(s('domainHint'))}</p>
    ${FIELDS.map(([k, lb, hn, ph, rows]) => `<label for="em-${k}">${esc(s(lb))}<textarea id="em-${k}" rows="${rows}" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="20000" placeholder="${esc(ph)}" aria-describedby="em-${k}-h em-local">${esc(STATE[k])}</textarea></label><p class="note" id="em-${k}-h">${esc(s(hn))}</p>`).join('')}
    <div id="em-errbox"></div>
    <div class="btns c-t6-bar"><button type="submit" class="glowb" id="em-run" data-t6-main>${esc(s('run'))}</button><button type="button" class="alt" id="em-clear">${esc(s('clear'))}</button></div>
    <div class="em-ex" role="group" aria-labelledby="em-exk"><span class="kicker" id="em-exk">${esc(s('exK'))}</span><div class="btns"><button type="button" class="alt" data-ex="weak">${esc(s('exWeak'))}</button><button type="button" class="alt" data-ex="strong">${esc(s('exStrong'))}</button></div><p class="note">${esc(s('exNote'))}</p></div>
    <p class="note" id="em-local">${esc(s('local'))}</p>
    <p class="note em-kbd">${esc(s('shortcut'))}</p>
   </form>`,
  `<div id="ao-slot" data-dyn></div>`,
  `<p class="em-sr" id="em-live" role="status" aria-live="polite"></p><div id="em-out"></div><div id="em-none">${CY.tpEmpty()}</div>`,
  `${howBox()}<div id="em-int"></div><p class="lim">${esc(s('whyLimit'))}</p>`,
  `<div id="em-act"></div>`], {todo: f6('todo')});
}

function finding(x){
  const fix = fFix(x);
  return `<li class="em-f sv-${x.sev}"><span class="em-mk ${SEV_CLS[x.sev]}" aria-hidden="true">${SEV_MARK[x.sev]}</span><div><p><span class="em-sr">${esc(S[L()].sev[x.sev])}${esc(sep())}</span>${esc(fText(x))}</p>${fix ? `<p class="em-fix"><b>${esc(s('fixW'))}${esc(sep())}</b>${esc(fix)}</p>` : ''}</div></li>`;
}
function card(r, domain){
  const [name, sub] = S[L()].rec[r.id];
  const sug = r.suggest ? `<h4 class="em-h4">${esc(s('sugT'))}</h4><pre class="em-val em-sug mono"><code>${esc(r.suggest)}</code></pre><p class="note">${esc(s('sugNote'))}${!domain && /DOMAIN/.test(r.suggest) ? ' ' + esc(s('sugDom')) : ''}${/IP_ADDRESS/.test(r.suggest) ? ' <strong class="em-sug-ip">' + esc(s('sugIp')) + '</strong>' : ''}</p>` : '';
  return `<article class="panelbox em-rec v-${r.verdict}" aria-labelledby="em-h-${r.id}">
   <div class="em-rec-h"><div><h3 id="em-h-${r.id}">${name}</h3><p class="note">${esc(sub)}</p></div><span class="pill ${V_CLS[r.verdict]}">${esc(S[L()].v[r.verdict])}</span></div>
   ${r.record ? `<h4 class="em-h4">${esc(s('readT'))}</h4><pre class="em-val mono"><code>${esc(r.record)}</code></pre>` : ''}
   <h4 class="em-h4">${esc(s('findT'))}</h4><ul class="em-fl">${r.f.map(finding).join('')}</ul>${sug}</article>`;
}
function howBox(){
  return `<details class="em-how"><summary>${esc(s('howT'))}</summary><div class="em-how-b"><ul>${s('how').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></details>`;
}
const vLine = r => ['spf', 'dmarc', 'dkim'].map(k => `${S[L()].rec[k][0]}${sep()}${S[L()].v[r[k].verdict].toLowerCase()}`).join(', ');

/* zones du gabarit : résultat, interprétation, action ; sans argument, état initial */
function zones(res, int, act){
  [['#em-out', res], ['#em-int', int], ['#em-act', act]].forEach(([k, h]) => { const el = $(k); if (el) el.innerHTML = h || ''; });
  const n = $('#em-none'); if (n) n.hidden = !!res;
}
function errs(on, keys, html){ ['spf', 'dmarc', 'dkim'].forEach(k => CY.tpField($('#em-' + k), 'em-err', on && (keys || ['spf', 'dmarc']).includes(k))); const b = $('#em-errbox'); if (b) b.innerHTML = on ? CY.tpAlert('err', 'em-err', html || esc(s('emptyAll'))) : ''; }
const addrCmd = (k, d) => `nslookup -type=TXT ${k === 'dmarc' ? '_dmarc.' : k === 'dkim' ? 'selecteur._domainkey.' : ''}${d || 'example.com'}`;
function run(announce){
  const out = $('#em-out'); if (!out) return;
  read();
  if (!STATE.spf.trim() && !STATE.dmarc.trim() && !STATE.dkim.trim()){
    LAST = null; STATE.done = false;
    zones(); errs(true); CY.tstate('erreur');
    if (announce) live(s('emptyAll'));
    return;
  }
  const addr = Core.addrFields(STATE);
  if (addr.length){
    LAST = null; STATE.done = false;
    zones(); errs(true, addr, `${esc(s('addr'))}${addr.map(k => `<br><code class="mono">${esc(addrCmd(k, Core.addrDomain(STATE[k])))}</code>`).join('')}`); CY.tstate('erreur');
    if (announce) live(s('addr'));
    return;
  }
  errs(false);
  const r = LAST = Core.analyse(STATE);
  STATE.done = true;
  const g = r.grade;
  zones(`<section class="em-res" id="em-res-h" aria-label="${esc(s('resT'))}">
   <div class="result em-sum"><p class="em-grade ${gradeCls(g)}"><span class="em-sr">${esc(s('gradeLbl'))} </span>${g}</p>
    <div class="em-sum-t"><p class="em-line">${esc(sumOf(r))}</p><p class="note">${esc(vLine(r))}</p>${r.dkim.verdict === 'na' ? `<p class="note">${esc(s('dkimSkipped'))}</p>` : ''}${r.domainBad ? `<p class="note">${esc(s('domainBad'))}</p>` : ''}</div></div></section>`,
   `<div class="em-recs">${['spf', 'dmarc', 'dkim'].map(k => card(r[k], r.domain)).join('')}</div>`,
   `<div class="btns"><button type="button" class="alt" id="em-copy">${esc(s('copy'))}</button></div>
   <p class="em-sr" id="em-copy-live" role="status" aria-live="polite"></p>
   <label class="em-sr" for="em-report">${esc(s('copy'))}</label><textarea id="em-report" class="em-report mono" rows="10" readonly hidden></textarea>`);
  $('#em-copy').addEventListener('click', copy);
  CY.tstate('ok');
  CY.tverdict(/^[AB]$/.test(g) ? 'ok' : g === 'C' ? 'warn' : 'bad', f6('w')(g), esc(sumOf(r)));
  if (announce){
    live(s('ann')(g, vLine(r)));
    const h = $('#t6-res'); if (h && h.scrollIntoView) h.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'});
  }
}
function live(msg){ const el = $('#em-live'); if (!el) return; el.textContent = ''; setTimeout(() => { if (document.body.contains(el)) el.textContent = msg; }, 60); }
function read(){ ['domain', 'spf', 'dmarc', 'dkim'].forEach(k => { const el = $('#em-' + k); if (el) STATE[k] = el.value; }); }

/* Rapport en texte brut */
function report(r){
  const site = CY.S ? CY.S('nomSite') : '', sp = sep();
  const L2 = [site ? `${s('repT')} · ${site}` : s('repT'), ''];
  if (r.domain) L2.push(`${s('repDom')}${sp}${r.domain}`);
  L2.push(`${s('gradeLbl')}${sp}${r.grade}`, sumOf(r));
  if (r.dkim.verdict === 'na') L2.push(s('dkimSkipped'));
  L2.push('');
  ['spf', 'dmarc', 'dkim'].forEach(k => {
    const x = r[k], [name, sub] = S[L()].rec[k];
    L2.push(`== ${name} (${typo(sub)})${sp}${S[L()].v[x.verdict]}`);
    if (x.record) L2.push(`   ${x.record}`);
    x.f.forEach(f => { L2.push(`  - [${S[L()].sev[f.sev]}] ${fText(f)}`); const fx = fFix(f); if (fx) L2.push(`    ${s('fixW')}${sp}${fx}`); });
    if (x.suggest) L2.push(`  ${s('repSug')}${sp}${x.suggest}`);
    L2.push('');
  });
  L2.push(s('repFoot'));
  return L2.join('\n');
}
function copy(){
  if (!LAST) return;
  const txt = report(LAST), msg = $('#em-copy-live'), ta = $('#em-report');
  const fail = () => { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); msg.textContent = s('copyFail'); };
  msg.textContent = '';
  if (navigator.clipboard && window.isSecureContext){
    navigator.clipboard.writeText(txt).then(() => { ta.hidden = true; msg.textContent = s('copied'); }, () => {
      try { ta.hidden = false; ta.value = txt; ta.select(); if (document.execCommand && document.execCommand('copy')){ ta.hidden = true; msg.textContent = s('copied'); return; } } catch(e){}
      fail();
    });
  } else {
    try { ta.hidden = false; ta.value = txt; ta.select(); if (document.execCommand && document.execCommand('copy')){ ta.hidden = true; msg.textContent = s('copied'); return; } } catch(e){}
    fail();
  }
}

function init(){
  const form = $('#em-form');
  form.addEventListener('submit', e => { e.preventDefault(); run(true); });
  form.addEventListener('input', read);
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.matches('textarea, input')){ e.preventDefault(); run(true); } });
  $('#em-clear').addEventListener('click', () => {
    ['domain', 'spf', 'dmarc', 'dkim'].forEach(k => { STATE[k] = ''; $('#em-' + k).value = ''; });
    STATE.done = false; LAST = null; zones(); errs(false); CY.tstate('vide'); live(''); $('#em-spf').focus();
  });
  document.querySelector('.em-ex').addEventListener('click', e => {
    const b = e.target.closest('[data-ex]'); if (!b) return;
    const ex = EXAMPLES[b.dataset.ex];
    ['domain', 'spf', 'dmarc', 'dkim'].forEach(k => { $('#em-' + k).value = ex[k]; });
    run(true);
  });
  if (STATE.done) run(false);
}
CY.emailCheck = Core;
CY.route('outil-email', view, init);
})();
