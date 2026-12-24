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
 /* lot 6 de la V3 : textes dans tool-email-fr.js et tool-email-en.js (chacun chargé dans sa langue seulement) */
 get fr(){ return (window.CY_TX || {})['emailFr'] || {}; },
 get en(){ return (window.CY_TX || {})['emailEn'] || this.fr; }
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
 fr: {intro: ['Contrôler les enregistrements SPF, DKIM et DMARC qui protègent votre domaine contre l’usurpation.', 'Une note de A à F, un avis par enregistrement et les corrections proposées.', 'Rien n’est envoyé, aucune requête DNS : le texte collé reste dans cette page.'], w: g => `Note ${g}`, todo: [['Corrigez d’abord les points marqués « Problème » dans les cartes SPF, DMARC et DKIM ci-dessus.'],
   ['Montez DMARC par étapes : p=none avec des rapports (rua), puis quarantine, puis reject quand tous vos expéditeurs légitimes (messagerie, outil d’emailing, logiciels métier…) sont authentifiés.'],
   ['Côté réception, apprenez à lire les en-têtes d’un email suspect.', '#outil-radiographie', 'Radiographie d’un email suspect']]},
 en: {intro: ['Check the SPF, DKIM and DMARC records that protect your domain against spoofing.', 'A grade from A to F, an opinion on each record and the suggested fixes.', 'Nothing is sent, no DNS lookup: the pasted text stays in this page.'], w: g => `Grade ${g}`, todo: [['Fix the items marked “Problem” in the SPF, DMARC and DKIM cards above first.'],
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
  `<div id="em-act"></div>`], {intro: f6('intro'), todo: f6('todo')});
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
  /* lot 6 de la V3 : échelle des notes F → A sous le verdict (affichage seulement) */
  if (CY.tvue){ const N = ['F', 'E', 'D', 'C', 'B', 'A']; CY.tvue({type: 'echelle', pas: N, i: N.indexOf(g), ton: /^[AB]$/.test(g) ? 'ok' : g === 'C' ? 'warn' : 'bad'}); }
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
