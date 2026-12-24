/* =========================================================
   Radiographie d’un email suspect (pédagogique, 100 % local).
   La personne colle les en-têtes bruts d’un email reçu : l’outil les lit et montre
   qui affiche l’envoi (From) face à qui l’a réellement envoyé (enveloppe, signature),
   ce que sa propre messagerie a conclu (SPF, DKIM, DMARC, ARC), le trajet des serveurs
   et les domaines sosies. Il relève des signaux à vérifier, sans jamais donner de feu vert.
   Aucune requête réseau, aucun stockage : le texte reste en mémoire dans la page, le corps du message est ignoré.
   Références : RFC 5322 (format des messages, 2008), RFC 5321 (SMTP, enveloppe et traces, 2008),
   RFC 2047 (mots encodés, 1996), RFC 8601 (Authentication-Results, 2019), RFC 7208 (SPF, 2014),
   RFC 6376 (DKIM, 2011), RFC 9989 (DMARC, mai 2026, remplace la RFC 7489), RFC 8617 (ARC, 2019, expérimentale),
   RFC 3492 (Punycode, 2003), Unicode UTS #39 (caractères confusables).
   Exemples fictifs : noms réservés (RFC 2606 : .example, example.com, example.net) et adresses IP
   de documentation (RFC 5737 : 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).
   ========================================================= */
(function(){
'use strict';

/* =========================================================
   1. Cœur (sans DOM, sans texte affiché : des codes et des paramètres)
   Tout ce qui vient du texte collé reste une donnée brute : l’interface l’échappe à l’affichage.
   ========================================================= */
const LIMITS = {chars: 200000, lines: 3000, value: 4000, label: 63};
const SEVS = ['alert', 'check', 'info', 'good'];

/* ---------- découpage des en-têtes (RFC 5322 §2.2 et §2.2.3) ---------- */
/* Lit jusqu’à la première ligne vide qui suit un en-tête : le corps est jeté sans être lu.
   Les lignes repliées (qui commencent par une espace ou une tabulation) sont recollées.
   Les lignes qui ne ressemblent pas à un en-tête (résumé d’une messagerie, texte copié en trop) sont comptées et ignorées. */
function parse(raw){
  let text = String(raw == null ? '' : raw);
  const out = {headers: [], junk: 0, body: false, truncated: false, size: text.length};
  if (text.length > LIMITS.chars){ text = text.slice(0, LIMITS.chars); out.truncated = true; }
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  if (lines.length > LIMITS.lines){ lines.length = LIMITS.lines; out.truncated = true; }
  let cur = null;
  for (const ln of lines){
    if (!ln.trim()){
      if (out.headers.length){ out.body = true; break; }
      cur = null; continue;
    }
    if (cur && /^[ \t]/.test(ln)){
      if (cur.value.length < LIMITS.value * 4) cur.value += ' ' + ln.trim();
      cur.folded = true; continue;
    }
    const m = /^([!-9;-~]{1,80}):[ \t]?(.*)$/.exec(ln);
    if (m){ cur = {name: m[1].toLowerCase(), raw: m[1], value: m[2].trim(), folded: false}; out.headers.push(cur); }
    else { cur = null; out.junk++; }
  }
  out.headers.forEach(h => { if (h.value.length > LIMITS.value) h.value = h.value.slice(0, LIMITS.value); });
  return out;
}
const all = (P, n) => P.headers.filter(h => h.name === n);
const first = (P, n) => (P.headers.find(h => h.name === n) || {}).value;

/* ---------- mots encodés (RFC 2047) : =?utf-8?B?…?= et =?iso-8859-1?Q?…?= ---------- */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function b64bytes(s){
  const out = []; let buf = 0, bits = 0;
  for (const c of s.replace(/=+$/, '')){
    const v = B64.indexOf(c); if (v < 0) throw new Error('b64');
    buf = (buf << 6) | v; bits += 6;
    if (bits >= 8){ bits -= 8; out.push((buf >> bits) & 255); }
  }
  return out;
}
function qbytes(s){
  const out = [];
  for (let i = 0; i < s.length; i++){
    const c = s[i];
    if (c === '_') out.push(32);
    else if (c === '=' && /^[0-9a-f]{2}$/i.test(s.slice(i + 1, i + 3))){ out.push(parseInt(s.slice(i + 1, i + 3), 16)); i += 2; }
    else out.push(c.charCodeAt(0) & 255);
  }
  return out;
}
function bytesToText(cs, bytes){
  const label = cs.toLowerCase().replace(/\*.*$/, '');
  if (typeof TextDecoder !== 'undefined'){
    try { return new TextDecoder(label).decode(new Uint8Array(bytes)); } catch (e){ /* jeu de caractères inconnu : lecture octet par octet */ }
  }
  if (/^utf-?8$/.test(label)){ try { return decodeURIComponent(bytes.map(b => '%' + (b < 16 ? '0' : '') + b.toString(16)).join('')); } catch (e){ /* UTF-8 invalide */ } }
  return String.fromCharCode(...bytes);
}
function decode2047(v){
  const s = String(v || '');
  if (s.indexOf('=?') < 0) return s;
  return s.replace(/(\?=)[ \t]+(?==\?)/g, '$1').replace(/=\?([^?\s]{1,40})\?([bBqQ])\?([^?\s]{0,1000})\?=/g, (m, cs, enc, txt) => {
    try { return bytesToText(cs, /b/i.test(enc) ? b64bytes(txt) : qbytes(txt)); } catch (e){ return m; }
  });
}

/* ---------- adresses (RFC 5322 §3.4) ---------- */
/* Coupe une liste d’adresses aux virgules qui ne sont ni entre guillemets, ni entre chevrons, ni en commentaire. */
function splitList(v){
  const out = []; let cur = '', q = false, ang = 0, par = 0;
  for (let i = 0; i < v.length; i++){
    const c = v[i];
    if (c === '\\' && q){ cur += c + (v[i + 1] || ''); i++; continue; }
    if (c === '"') q = !q;
    else if (!q && c === '<') ang++;
    else if (!q && c === '>') ang = Math.max(0, ang - 1);
    else if (!q && c === '(') par++;
    else if (!q && c === ')') par = Math.max(0, par - 1);
    if (c === ',' && !q && !ang && !par){ out.push(cur); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
const domOf = a => { const i = a.lastIndexOf('@'); return i > 0 ? a.slice(i + 1).toLowerCase().replace(/^\[|\]$/g, '').replace(/[.\s]+$/, '') : ''; };
function addr(v){
  const s = decode2047(String(v || '').slice(0, 1000)).trim();
  let a = '', name = '';
  const m = /<([^<>]{0,320})>\s*(?:\([^()]*\)\s*)?$/.exec(s);
  if (m){ a = m[1].trim(); name = s.slice(0, m.index).trim(); }
  else {
    const c = /\(([^()]{0,200})\)/.exec(s);
    const t = s.replace(/\([^()]*\)/g, ' ').trim();
    const mm = /[^\s<>"(),;:]{1,200}@[^\s<>"(),;:]{1,255}/.exec(t);
    a = mm ? mm[0] : t; name = c ? c[1].trim() : '';
  }
  name = name.replace(/^"([\s\S]*)"$/, '$1').replace(/\\(.)/g, '$1').trim();
  return {name, addr: a, domain: domOf(a)};
}
const addrList = v => splitList(decode2047(String(v || ''))).map(addr).filter(x => x.addr || x.name);
const ADDR_IN = /[a-z0-9._%+-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){1,8}/i;

/* ---------- domaines : Punycode (RFC 3492), alphabets (UTS #39), domaine organisationnel approché ---------- */
function punyDecode(input){
  const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700;
  if (input.length > LIMITS.label) throw new Error('long');
  const adapt = (delta, num, firstTime) => {
    delta = firstTime ? Math.floor(delta / damp) : delta >> 1;
    delta += Math.floor(delta / num);
    let k = 0;
    while (delta > ((base - tMin) * tMax) >> 1){ delta = Math.floor(delta / (base - tMin)); k += base; }
    return k + Math.floor((base - tMin + 1) * delta / (delta + skew));
  };
  const digit = cp => cp >= 48 && cp <= 57 ? cp - 22 : cp >= 65 && cp <= 90 ? cp - 65 : cp >= 97 && cp <= 122 ? cp - 97 : base;
  const out = [];
  let n = 128, i = 0, bias = 72, b = input.lastIndexOf('-');
  if (b < 0) b = 0;
  for (let j = 0; j < b; j++){ const c = input.charCodeAt(j); if (c >= 128) throw new Error('basic'); out.push(c); }
  for (let pos = b > 0 ? b + 1 : 0; pos < input.length;){
    const old = i;
    for (let w = 1, k = base; ; k += base){
      if (pos >= input.length) throw new Error('end');
      const d = digit(input.charCodeAt(pos++));
      if (d >= base) throw new Error('digit');
      i += d * w;
      const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
      if (d < t) break;
      w *= base - t;
      if (i > 0x7fffffff || w > 0x7fffffff) throw new Error('overflow');
    }
    bias = adapt(i - old, out.length + 1, old === 0);
    n += Math.floor(i / (out.length + 1)); i %= out.length + 1;
    if (n > 0x10ffff || out.length > LIMITS.label) throw new Error('range');
    out.splice(i++, 0, n);
  }
  return String.fromCodePoint(...out);
}
/* Forme lisible d’un domaine : chaque étiquette xn-- est décodée ; une étiquette invalide reste telle quelle. */
function toUnicode(d){
  return String(d || '').split('.').map(l => { if (!/^xn--/i.test(l)) return l; try { return punyDecode(l.slice(4).toLowerCase()); } catch (e){ return l; } }).join('.');
}
const SCRIPTS = [['Latin', /\p{Script=Latin}/u], ['Cyrillic', /\p{Script=Cyrillic}/u], ['Greek', /\p{Script=Greek}/u], ['Armenian', /\p{Script=Armenian}/u], ['Arabic', /\p{Script=Arabic}/u], ['Hebrew', /\p{Script=Hebrew}/u], ['Han', /\p{Script=Han}/u], ['Hiragana', /\p{Script=Hiragana}/u], ['Katakana', /\p{Script=Katakana}/u], ['Hangul', /\p{Script=Hangul}/u], ['Thai', /\p{Script=Thai}/u], ['Devanagari', /\p{Script=Devanagari}/u]];
function scriptsOf(label){
  const set = new Set();
  for (const ch of label){
    if (!/\p{L}/u.test(ch)) continue;
    const s = SCRIPTS.find(([, re]) => re.test(ch));
    set.add(s ? s[0] : 'Other');
  }
  return [...set];
}
/* Petit extrait des caractères confusables (UTS #39) : cyrillique et grec qui ressemblent au latin, puis ressemblances ASCII. */
const CONF = {'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','і':'i','ј':'j','ѕ':'s','һ':'h','ԁ':'d','ԛ':'q','ԝ':'w','ӏ':'l','к':'k','м':'m','т':'t','в':'b','н':'h','α':'a','ο':'o','ρ':'p','ν':'v','ι':'i','κ':'k','τ':'t','υ':'u','χ':'x','ɑ':'a','ɡ':'g','ı':'i'};
const latinLike = s => [...s.normalize('NFC').toLowerCase()].map(c => CONF[c] || c).join('');
const skeleton = s => latinLike(s).replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/cl/g, 'd').replace(/[0]/g, 'o').replace(/[1|i!]/g, 'l').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/@/g, 'a');
/* Suffixes publics à deux niveaux les plus courants : une approximation (la vraie liste, Public Suffix List, n’est pas embarquée). */
const MULTI = new Set('co.uk org.uk ac.uk gov.uk me.uk ltd.uk plc.uk net.uk com.au net.au org.au edu.au gov.au co.nz org.nz net.nz co.jp ne.jp or.jp ac.jp com.br net.br org.br com.cn net.cn org.cn com.mx co.za co.in net.in org.in co.kr com.tr com.sg com.hk com.tw com.ar co.il gouv.fr asso.fr nom.fr presse.fr com.fr gov.ma co.ma net.ma org.ma ac.ma press.ma com.tn com.dz gov.dz com.eg com.sa co.id com.my com.ph com.vn com.pl co.at or.at'.split(' '));
function orgDomain(d){
  const L = String(d || '').toLowerCase().replace(/\.$/, '').split('.').filter(Boolean);
  if (L.length <= 2) return L.join('.');
  const n = MULTI.has(L.slice(-2).join('.')) ? 3 : 2;
  return L.slice(-n).join('.');
}
/* Marques souvent imitées : seul le nom compte (pas de liste de domaines officiels). Un domaine est signalé si
   la marque apparaît ailleurs que dans le nom du domaine organisationnel, ou si ce nom l’imite sans l’être. */
const BRANDS = ['paypal', 'microsoft', 'office365', 'outlook', 'google', 'gmail', 'apple', 'icloud', 'amazon', 'netflix', 'facebook', 'instagram', 'whatsapp', 'linkedin', 'dhl', 'fedex', 'laposte', 'colissimo', 'chronopost', 'ameli', 'impots', 'docusign', 'dropbox', 'wetransfer', 'adobe', 'binance', 'coinbase'];
const FREE = /^(gmail\.com|googlemail\.com|outlook\.[a-z.]+|hotmail\.[a-z.]+|live\.[a-z.]+|msn\.com|yahoo\.[a-z.]+|ymail\.com|aol\.[a-z.]+|icloud\.com|me\.com|mac\.com|gmx\.[a-z.]+|web\.de|proton\.me|protonmail\.com|pm\.me|laposte\.net|orange\.fr|wanadoo\.fr|free\.fr|sfr\.fr|neuf\.fr|bbox\.fr|yandex\.[a-z.]+|mail\.ru|zoho\.com|tutanota\.com|tuta\.io)$/;

/* ---------- adresses IP vues dans le trajet ---------- */
function ipKind(ip){
  if (!ip) return '';
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (v4){
    const [a, b, c] = [+v4[1], +v4[2], +v4[3]];
    if ((a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113)) return 'doc';
    if (a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127)) return 'private';
    return 'public';
  }
  const x = ip.toLowerCase();
  if (/^2001:0?db8:/.test(x)) return 'doc';
  if (x === '::1' || /^f[cd][0-9a-f]{0,2}:/.test(x) || /^fe[89ab][0-9a-f]?:/.test(x)) return 'private';
  return /:/.test(x) ? 'public' : '';
}

/* ---------- dates (RFC 5322 §3.3, zones obsolètes comprises) ---------- */
const MONTHS = {jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11};
const ZONES = {ut:0, gmt:0, utc:0, z:0, est:-5, edt:-4, cst:-6, cdt:-5, mst:-7, mdt:-6, pst:-8, pdt:-7};
function parseDate(s){
  const m = /(\d{1,2})\s+([a-z]{3})[a-z]*\.?\s+(\d{2,4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([+-]\d{4}|[a-z]{1,5})?/i.exec(String(s || '').slice(0, 200));
  if (!m || !(m[2].toLowerCase() in MONTHS)) return NaN;
  let y = +m[3]; if (m[3].length === 2) y += y < 50 ? 2000 : 1900;
  let off = 0; const z = (m[7] || '').toLowerCase();
  if (/^[+-]\d{4}$/.test(z)) off = (z[0] === '-' ? -1 : 1) * (+z.slice(1, 3) * 60 + +z.slice(3, 5));
  else if (z in ZONES) off = ZONES[z] * 60;
  const t = Date.UTC(y, MONTHS[m[2].toLowerCase()], +m[1], +m[4], +m[5], +(m[6] || 0)) - off * 60000;
  return +m[1] > 31 || +m[4] > 23 || +m[5] > 59 ? NaN : t;
}

/* ---------- Received (RFC 5321 §4.4) ---------- */
function parseReceived(v){
  const s = String(v || '');
  const k = s.lastIndexOf(';');
  const main = k >= 0 ? s.slice(0, k) : s, when = k >= 0 ? s.slice(k + 1).replace(/\([^()]*\)/g, ' ').trim() : '';
  const flat = main.replace(/\([^()]*\)/g, ' ');
  const word = re => { const m = re.exec(flat); return m ? m[1].replace(/[;,]+$/, '') : ''; };
  const ipm = /\[(?:ipv6:)?([0-9a-f:.]{3,45})\]/i.exec(main) || /\(\s*(?:[^\s()]+\s+)?(\d{1,3}(?:\.\d{1,3}){3})\s*\)/.exec(main);
  const ts = parseDate(when);
  return {from: word(/\bfrom\s+(\S{1,255})/i), by: word(/\bby\s+(\S{1,255})/i), with: word(/\bwith\s+(\S{1,40})/i), ip: ipm ? ipm[1] : '', ipKind: ipm ? ipKind(ipm[1]) : '', date: when.slice(0, 80), ts};
}

/* ---------- Authentication-Results (RFC 8601) et ARC-Authentication-Results (RFC 8617) ---------- */
/* Coupe aux « ; » qui ne sont ni entre guillemets ni en commentaire ; garde les commentaires à part. */
function segments(v){
  const out = []; let cur = '', com = '', depth = 0, q = false; const coms = [];
  for (let i = 0; i < v.length; i++){
    const c = v[i];
    if (q){ cur += c; if (c === '\\'){ cur += v[i + 1] || ''; i++; } else if (c === '"') q = false; continue; }
    if (depth){ if (c === '(') depth++; else if (c === ')'){ depth--; if (!depth){ coms.push(com); com = ''; cur += ' '; continue; } } com += c; continue; }
    if (c === '"'){ q = true; cur += c; continue; }
    if (c === '('){ depth = 1; continue; }
    if (c === ';'){ out.push({text: cur.trim(), comments: coms.splice(0)}); cur = ''; continue; }
    cur += c;
  }
  out.push({text: cur.trim(), comments: coms.splice(0).concat(com ? [com] : [])});
  return out.filter(x => x.text || x.comments.length);
}
const unq = s => String(s || '').replace(/^"([\s\S]*)"$/, '$1');
function parseAR(v, arc){
  const segs = segments(String(v || ''));
  const r = {authserv: '', instance: null, results: [], none: false};
  if (arc && segs.length && /^\s*i\s*=\s*\d+\s*$/i.test(segs[0].text)){ r.instance = +segs[0].text.replace(/\D/g, ''); segs.shift(); }
  if (segs.length && !/^[a-z0-9_.-]+(\s*\/\s*\d+)?\s*=/i.test(segs[0].text)){ r.authserv = segs.shift().text.split(/\s+/)[0].toLowerCase(); }
  for (const sg of segs){
    if (/^none$/i.test(sg.text)){ r.none = true; continue; }
    const m = /^([a-z0-9_.-]{1,40})(?:\s*\/\s*\d+)?\s*=\s*([a-z0-9_-]{1,30})([\s\S]*)$/i.exec(sg.text);
    if (!m) continue;
    const props = {}, rest = m[3];
    for (const p of rest.matchAll(/([a-z0-9_-]{1,20})\.([a-z0-9_.-]{1,40})\s*=\s*("(?:[^"\\]|\\.)*"|[^\s;"]+)/gi)) props[(p[1] + '.' + p[2]).toLowerCase()] = unq(p[3]);
    const reason = /\breason\s*=\s*("(?:[^"\\]|\\.)*"|[^\s;]+)/i.exec(rest);
    const com = sg.comments.join(' ');
    const pol = /\bp\s*=\s*([a-z]+)/i.exec(com), dis = /\bdis\s*=\s*([a-z]+)/i.exec(com);
    r.results.push({method: m[1].toLowerCase(), result: m[2].toLowerCase(), props, reason: reason ? unq(reason[1]) : '', comment: com.trim().slice(0, 200), policy: pol ? pol[1].toLowerCase() : (props['policy.dmarc'] || '').toLowerCase(), dis: dis ? dis[1].toLowerCase() : ''});
  }
  return r;
}
const tagOf = (v, t) => { const m = new RegExp('(?:^|;)\\s*' + t + '\\s*=\\s*([^;\\s]{1,255})', 'i').exec(String(v || '')); return m ? m[1].toLowerCase() : ''; };

/* ---------- mots pressants dans l’objet (FR/EN) ---------- */
const URGENT = /\b(urgent|urgence|imm[ée]diat\w*|suspendu\w*|suspension|bloqu[ée]\w*|d[ée]sactiv\w*|dernier rappel|derni[eè]re relance|action requise|sous 24\s?h|24\s?heures|v[ée]rifie[rz]|confirme[rz]|expire\w*|immediately|suspended|locked|blocked|final notice|action required|verify|confirm|within 24 hours|expir\w*)\b/i;

/* ---------- analyse complète ---------- */
function analyse(raw, opts){
  const now = (opts && typeof opts.now === 'number') ? opts.now : Date.now();
  const P = parse(raw);
  const R = {empty: !P.headers.length, truncated: P.truncated, size: P.size, count: P.headers.length, junk: P.junk, body: P.body, signals: []};
  if (R.empty) return Object.assign(R, {counts: {alert: 0, check: 0, info: 0, good: 0}});
  const sig = (sev, code, p, ref) => R.signals.push({sev, code, p: p || {}, ref: ref || ''});
  if (P.truncated) sig('info', 'truncated', {max: LIMITS.chars});

  /* identité affichée */
  const froms = all(P, 'from');
  const F = froms.length ? addr(froms[0].value) : {name: '', addr: '', domain: ''};
  R.from = Object.assign(F, {count: froms.length, udomain: toUnicode(F.domain)});
  R.replyTo = all(P, 'reply-to').flatMap(h => addrList(h.value)).slice(0, 10).map(a => Object.assign(a, {udomain: toUnicode(a.domain)}));
  const rp = first(P, 'return-path');
  R.returnPath = rp == null ? null : (x => Object.assign(x, {udomain: toUnicode(x.domain), nullPath: /^<\s*>$/.test(rp.trim())}))(addr(rp));
  R.sender = first(P, 'sender') ? addr(first(P, 'sender')) : null;
  R.subject = decode2047(first(P, 'subject') || '').slice(0, 500);
  R.date = (first(P, 'date') || '').slice(0, 120);
  R.dateTs = parseDate(R.date);
  R.messageId = (first(P, 'message-id') || '').slice(0, 300);
  R.messageIdDomain = (/@([^>\s]{1,255})>?\s*$/.exec(R.messageId) || [])[1] || '';
  R.messageIdDomain = R.messageIdDomain.toLowerCase();
  R.dkimSigs = all(P, 'dkim-signature').slice(0, 10).map(h => ({d: tagOf(h.value, 'd'), s: tagOf(h.value, 's')}));

  /* ce que la messagerie a conclu : on lit l’Authentication-Results le plus haut (le dernier ajouté) */
  const ars = all(P, 'authentication-results').slice(0, 20).map(h => parseAR(h.value, false));
  R.auth = {count: ars.length, top: ars[0] || null, others: ars.slice(1)};
  const top = ars[0];
  const pick = m => top ? top.results.filter(x => x.method === m) : [];
  const spfR = pick('spf')[0];
  const mf = spfR ? (spfR.props['smtp.mailfrom'] || '') : '';
  R.spf = spfR ? {result: spfR.result, domain: (mf ? domOf(mf) || mf.toLowerCase() : '') || (R.returnPath && R.returnPath.domain) || '', helo: spfR.props['smtp.helo'] || ''} : null;
  R.dkim = pick('dkim').map(x => ({result: x.result, d: (x.props['header.d'] || domOf(x.props['header.i'] || '') || '').toLowerCase(), s: x.props['header.s'] || ''}));
  const dm = pick('dmarc')[0];
  R.dmarc = dm ? {result: dm.result, from: (dm.props['header.from'] || '').toLowerCase(), policy: dm.policy, dis: dm.dis} : null;
  R.otherMethods = top ? top.results.filter(x => !['spf', 'dkim', 'dmarc'].includes(x.method)).map(x => ({method: x.method, result: x.result})).slice(0, 8) : [];

  /* alignement DMARC (RFC 9989) calculé ici, de façon approchée : domaine organisationnel sans la vraie liste des suffixes */
  const fd = R.from.domain, fo = orgDomain(fd);
  const al = d => !d || !fd ? 'na' : d === fd ? 'strict' : orgDomain(d) === fo ? 'relaxed' : 'no';
  R.align = {
    spf: R.spf ? (R.spf.result === 'pass' ? al(R.spf.domain) : 'fail') : 'na',
    dkim: R.dkim.length ? (R.dkim.filter(x => x.result === 'pass').map(x => al(x.d)).sort((a, b) => ['strict', 'relaxed', 'no', 'na'].indexOf(a) - ['strict', 'relaxed', 'no', 'na'].indexOf(b))[0] || 'fail') : 'na'
  };
  R.align.calc = !fd ? 'na' : ['strict', 'relaxed'].includes(R.align.spf) || ['strict', 'relaxed'].includes(R.align.dkim) ? 'pass' : (R.spf || R.dkim.length) ? 'fail' : 'na';

  /* ARC (RFC 8617), lecture simple : nombre de maillons, état de la chaîne au dernier maillon, avis de chaque intermédiaire */
  const seals = all(P, 'arc-seal').slice(0, 50).map(h => ({i: +tagOf(h.value, 'i') || 0, cv: tagOf(h.value, 'cv')}));
  const aars = all(P, 'arc-authentication-results').slice(0, 50).map(h => parseAR(h.value, true));
  R.arc = {sets: Math.max(0, ...seals.map(x => x.i), ...aars.map(x => x.instance || 0)), cv: (seals.sort((a, b) => b.i - a.i)[0] || {}).cv || '', hops: aars.sort((a, b) => (a.instance || 0) - (b.instance || 0)).map(a => ({i: a.instance, authserv: a.authserv, spf: (a.results.find(x => x.method === 'spf') || {}).result || '', dkim: (a.results.find(x => x.method === 'dkim') || {}).result || '', dmarc: (a.results.find(x => x.method === 'dmarc') || {}).result || ''}))};

  /* trajet : les Received sont empilés en tête, on les remet dans l’ordre chronologique */
  const hops = all(P, 'received').slice(0, 60).map(h => parseReceived(h.value)).reverse();
  hops.forEach((h, k) => { const p = hops[k - 1]; h.delta = p && !isNaN(h.ts) && !isNaN(p.ts) ? Math.round((h.ts - p.ts) / 1000) : null; });
  R.hops = hops;

  /* ---------- signaux ---------- */
  if (!froms.length) sig('alert', 'noFrom', {}, '5322');
  else if (froms.length > 1) sig('alert', 'multiFrom', {n: froms.length}, '5322');
  const inName = R.from.name && ADDR_IN.exec(R.from.name);
  if (inName && inName[0].toLowerCase() !== R.from.addr.toLowerCase()) sig('alert', 'nameAddr', {shown: inName[0], real: R.from.addr}, '5322');

  /* authentification */
  if (!top) sig('check', 'noAuth', {}, '8601');
  else {
    if (ars.length > 1) sig('info', 'multiAuth', {n: ars.length, id: top.authserv}, '8601');
    if (!R.spf) sig('check', 'spfMissing', {}, '7208');
    else if (R.spf.result === 'pass') sig(R.align.spf === 'no' ? 'info' : 'good', R.align.spf === 'no' ? 'spfPassOther' : 'spfPass', {d: R.spf.domain, f: fd, al: R.align.spf}, '7208');
    else if (R.spf.result === 'fail') sig('alert', 'spfFail', {d: R.spf.domain}, '7208');
    else if (R.spf.result === 'softfail') sig('check', 'spfSoft', {d: R.spf.domain}, '7208');
    else sig('check', 'spfOther', {r: R.spf.result, d: R.spf.domain}, '7208');
    const dPass = R.dkim.filter(x => x.result === 'pass');
    if (!R.dkim.length) sig('check', 'dkimMissing', {}, '6376');
    else if (dPass.length) sig(R.align.dkim === 'no' ? 'info' : 'good', R.align.dkim === 'no' ? 'dkimPassOther' : 'dkimPass', {d: dPass.map(x => x.d).join(', '), f: fd, al: R.align.dkim}, '6376');
    else if (R.dkim.some(x => x.result === 'none')) sig('check', 'dkimNone', {}, '6376');
    else sig('alert', 'dkimFail', {r: R.dkim[0].result, d: R.dkim[0].d}, '6376');
    if (!R.dmarc) sig('check', 'dmarcMissing', {calc: R.align.calc}, 'dmarc');
    else if (R.dmarc.result === 'pass' || R.dmarc.result === 'bestguesspass') sig('good', 'dmarcPass', {d: R.dmarc.from || fd}, 'dmarc');
    else if (R.dmarc.result === 'fail') sig('alert', 'dmarcFail', {d: R.dmarc.from || fd, p: R.dmarc.policy}, 'dmarc');
    else if (R.dmarc.result === 'none') sig('check', 'dmarcNone', {d: R.dmarc.from || fd}, 'dmarc');
    else sig('check', 'dmarcOther', {r: R.dmarc.result}, 'dmarc');
    if (R.dmarc && R.dmarc.from && fd && R.dmarc.from !== fd) sig('check', 'dmarcOtherFrom', {d: R.dmarc.from, f: fd}, 'dmarc');
  }
  if (R.arc.sets) sig('info', 'arc', {n: R.arc.sets, cv: R.arc.cv}, '8617');

  /* expéditeur réel, réponses */
  const rpd = R.returnPath && R.returnPath.domain;
  if (rpd && fd && orgDomain(rpd) !== fo) sig('info', 'rpDiff', {rp: rpd, f: fd}, '5321');
  const rtOther = R.replyTo.filter(a => a.domain && fd && orgDomain(a.domain) !== fo);
  if (rtOther.length) sig('check', 'replyDiff', {rt: rtOther.map(a => a.addr).join(', '), f: fd}, '5322');
  if (fd && FREE.test(fd)) sig('info', 'freeMail', {d: fd});

  /* domaines : Punycode, alphabets mélangés, marques imitées ou placées en sous-domaine */
  const seen = new Set(), domains = [['from', fd], ...R.replyTo.map(a => ['replyTo', a.domain]), ['returnPath', rpd], ...R.dkim.map(x => ['dkim', x.d])];
  let lookalike = false;
  for (const [where, d] of domains){
    if (!d || seen.has(d)) continue;
    seen.add(d);
    const u = toUnicode(d), org = orgDomain(d), uorg = toUnicode(org), orgLabel = uorg.split('.')[0];
    if (u !== d) sig('check', 'puny', {d, u, where}, '3492');
    const mixed = u.split('.').map(scriptsOf).filter(s => s.length > 1);
    const nonLatin = u.split('.').map(scriptsOf).some(s => s.some(x => x !== 'Latin'));
    if (mixed.length){ sig('alert', 'mixed', {d, u, looks: latinLike(u), where, scripts: [...new Set(mixed.flat())].join(' + ')}, 'uts39'); lookalike = true; }
    else if (nonLatin && latinLike(u) !== u.toLowerCase() && /^[a-z0-9.-]+$/.test(latinLike(u))){ sig('alert', 'mixed', {d, u, looks: latinLike(u), where, scripts: [...new Set(u.split('.').map(scriptsOf).flat())].join(' + ')}, 'uts39'); lookalike = true; }
    const subs = uorg === u ? [] : u.slice(0, u.length - uorg.length - 1).split('.');
    for (const b of BRANDS){
      if (orgLabel === b) continue;
      const sb = skeleton(b);
      if (skeleton(orgLabel) === sb){ sig('alert', 'confusable', {d, u, b, where}, 'uts39'); lookalike = true; break; }
      if (subs.some(l => l === b || skeleton(l) === sb)){ sig('alert', 'brandSub', {d, u, b, org: uorg, where}, 'uts39'); lookalike = true; break; }
      if (b.length >= 5 && orgLabel.split(/[-_]/).some(p => p === b || skeleton(p) === sb)){ sig('check', 'brandIn', {d, u, b, org: uorg, where}, 'uts39'); break; }
    }
  }
  /* nom affiché qui cite une marque absente du domaine */
  const nm = (R.from.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nb = BRANDS.find(b => new RegExp('(^|[^a-z])' + b + '([^a-z]|$)').test(nm.replace(/\s+/g, ' ')) || (b === 'laposte' && /\bla poste\b/.test(nm)));
  if (nb && fd && !orgDomain(fd).split('.')[0].includes(nb)) sig('check', 'nameBrand', {b: nb, d: fd}, '5322');
  /* une authentification réussie ne dit rien de l’honnêteté du domaine */
  if (lookalike && R.dmarc && R.dmarc.result === 'pass') sig('alert', 'passLook', {d: R.dmarc.from || fd}, 'dmarc');

  /* objet et dates */
  const u = URGENT.exec(R.subject || '');
  if (u) sig('check', 'urgent', {w: u[0]});
  if (!isNaN(R.dateTs) && R.dateTs > now + 15 * 60000) sig('check', 'dateFuture', {d: R.date}, '5322');
  if (!R.date) sig('info', 'noDate', {}, '5322');
  if (!hops.length) sig('info', 'noHops', {}, '5321');
  if (hops.some(h => !isNaN(h.ts) && h.ts > now + 15 * 60000)) sig('check', 'hopFuture', {}, '5321');
  const back = hops.filter(h => h.delta != null && h.delta < -300).length;
  if (back) sig('info', 'hopOrder', {n: back}, '5321');
  const gap = Math.max(0, ...hops.map(h => h.delta || 0));
  if (gap > 3600) sig('info', 'hopGap', {s: gap}, '5321');
  if (hops.some(h => h.ipKind === 'doc')) sig('info', 'docIp', {});

  R.signals.sort((a, b) => SEVS.indexOf(a.sev) - SEVS.indexOf(b.sev));
  R.counts = {alert: 0, check: 0, info: 0, good: 0};
  R.signals.forEach(s => R.counts[s.sev]++);
  return R;
}

/* ---------- trois exemples fictifs (noms réservés .example, adresses IP de documentation) ---------- */
function examples(lang){
  const en = lang === 'en';
  /* objets encodés comme le font les messageries (RFC 2047, UTF-8 en « Q ») : l’outil les décode */
  const legitSubj = en ? '=?UTF-8?Q?Your_November_statement_is_available?=' : '=?UTF-8?Q?Votre_relev=C3=A9_de_novembre_est_disponible?=';
  const spoofSubj = en ? 'URGENT: your account will be suspended within 24 hours' : 'URGENT : votre compte sera suspendu sous 24 h';
  const lookSubj = en ? 'Please confirm your details' : '=?UTF-8?B?Q29uZmlybWV6IHZvcyBjb29yZG9ubsOpZXM=?=';
  const bank = en ? 'Example Bank' : 'Banque Exemple';
  return {
    legit: `Delivered-To: camille@example.net
Received: by mx.example.net (Postfix, from userid 0) id 4F2A1C0003; Tue, 15 Dec 2026 09:14:05 +0100 (CET)
Authentication-Results: mx.example.net;
	spf=pass (example.net: domain of rebond@notifications.banque-exemple.example designates 198.51.100.25 as permitted sender) smtp.mailfrom=rebond@notifications.banque-exemple.example;
	dkim=pass header.d=banque-exemple.example header.s=s2026 header.b=Ab3dEf;
	dmarc=pass (p=REJECT sp=REJECT dis=NONE) header.from=banque-exemple.example
Received: from envoi1.banque-exemple.example (envoi1.banque-exemple.example [198.51.100.25])
	by mx.example.net (Postfix) with ESMTPS id 4F2A1C0003
	for <camille@example.net>; Tue, 15 Dec 2026 09:14:03 +0100 (CET)
Received: from app.banque-exemple.example (app.banque-exemple.example [203.0.113.10])
	by envoi1.banque-exemple.example with ESMTP id 7781AB; Tue, 15 Dec 2026 08:14:01 +0000
Return-Path: <rebond@notifications.banque-exemple.example>
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=banque-exemple.example; s=s2026;
	h=from:to:subject:date:message-id; bh=Zm9vYmFy; b=Ab3dEfGh
From: ${bank} <informations@banque-exemple.example>
To: camille@example.net
Subject: ${legitSubj}
Date: Tue, 15 Dec 2026 08:13:58 +0000
Message-ID: <20261215081358.12345@banque-exemple.example>
MIME-Version: 1.0
Content-Type: text/plain; charset=utf-8

${en ? 'Body of the message: ignored by the tool.' : 'Corps du message : ignoré par l’outil.'}`,
    spoof: `Delivered-To: camille@example.net
Authentication-Results: mx.example.net;
	spf=pass (example.net: domain of envoi@relais-promo.example designates 192.0.2.45 as permitted sender) smtp.mailfrom=envoi@relais-promo.example;
	dkim=none (message not signed);
	dmarc=fail (p=REJECT sp=REJECT dis=QUARANTINE) header.from=banque-exemple.example
Received: from relais-promo.example (unknown [192.0.2.45])
	by mx.example.net (Postfix) with ESMTP id 9C11D20001
	for <camille@example.net>; Wed, 16 Dec 2026 02:41:17 +0100 (CET)
Received: from localhost (localhost [127.0.0.1])
	by relais-promo.example with SMTP id 001; Wed, 16 Dec 2026 01:41:12 +0000
Return-Path: <envoi@relais-promo.example>
From: "${en ? 'Example Bank Customer Service' : 'Service Client Banque Exemple'}" <securite@banque-exemple.example>
Reply-To: <conseiller.banque@example.com>
To: camille@example.net
Subject: ${spoofSubj}
Date: Wed, 16 Dec 2026 01:41:10 +0000
Message-ID: <a81f-77@relais-promo.example>

${en ? 'Body of the message: ignored by the tool.' : 'Corps du message : ignoré par l’outil.'}`,
    lookalike: `Delivered-To: camille@example.net
Authentication-Results: mx.example.net;
	spf=pass smtp.mailfrom=bounce@xn--bnque-exemple-w1k.example;
	dkim=pass header.d=xn--bnque-exemple-w1k.example header.s=k1;
	dmarc=pass (p=NONE sp=NONE dis=NONE) header.from=xn--bnque-exemple-w1k.example
Received: from mail.xn--bnque-exemple-w1k.example (mail.xn--bnque-exemple-w1k.example [203.0.113.77])
	by mx.example.net (Postfix) with ESMTPS id 5DE0F30002
	for <camille@example.net>; Thu, 17 Dec 2026 18:02:44 +0100 (CET)
Return-Path: <bounce@xn--bnque-exemple-w1k.example>
DKIM-Signature: v=1; a=rsa-sha256; d=xn--bnque-exemple-w1k.example; s=k1; h=from:to:subject; bh=YmFy; b=Zz9y
From: ${bank} <alerte@xn--bnque-exemple-w1k.example>
To: camille@example.net
Subject: ${lookSubj}
Date: Thu, 17 Dec 2026 17:02:40 +0000
Message-ID: <k1-9931@xn--bnque-exemple-w1k.example>

${en ? 'Body of the message: ignored by the tool.' : 'Corps du message : ignoré par l’outil.'}`
  };
}

const Core = {parse, analyse, decode2047, punyDecode, toUnicode, orgDomain, skeleton, latinLike, scriptsOf, addr, addrList, parseAR, parseReceived, parseDate, ipKind, examples, LIMITS};
globalThis.MailXray = Core;

/* =========================================================
   2. Textes FR/EN
   ========================================================= */
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc} = CY;
const L = () => CY.LANG;
/* typographie française des textes de l’outil (les données collées sont affichées dans <code>, jamais retouchées) */
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, '\u00A0$1').replace(/« /g, '«\u00A0') : x;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Chaque explication de signal reçoit v (valeurs à afficher, déjà prêtes) et p (valeurs brutes, pour la logique).
   Références : clé de REFS, affichée sous l’explication. */
const S = {
 fr: {
  K:'Boîte à outils', T:'Radiographie d’un email suspect',
  Lead:'Collez les en-têtes d’un email reçu : l’outil montre qui prétend l’envoyer, qui l’a vraiment envoyé, ce qu’en a conclu votre messagerie et le chemin parcouru. Tout est analysé dans votre navigateur : rien n’est envoyé ni gardé.',
  back:'← Tous les outils',
  inL:'En-têtes de l’email (texte brut)', inPh:'Delivered-To: …\nReceived: from …\nAuthentication-Results: …\nFrom: …\nSubject: …',
  inH:'Collez tout, du début jusqu’au corps du message : l’outil s’arrête à la première ligne vide et ignore le corps.',
  run:'Radiographier', clear:'Effacer',
  exK:'Exemples fictifs', exLegit:'Email légitime', exSpoof:'Usurpation grossière', exLook:'Domaine sosie',
  exNote:'Banque et adresses inventées (domaines réservés .example, adresses IP de documentation).',
  local:'Analyse 100 % locale : le texte n’est ni envoyé, ni enregistré, et disparaît quand vous quittez la page. Vous pouvez remplacer vos propres adresses par des x avant de coller.',
  shortcut:'Raccourci : Ctrl + Entrée (ou Cmd + Entrée) lance l’analyse depuis la zone de texte.',
  helpT:'Où trouver les en-têtes ?',
  help:['Ouvrez l’email dans votre messagerie, sur ordinateur de préférence.', 'Cherchez, souvent dans le menu « ⋮ », « … » ou « Plus », une option du type « Afficher l’original », « Afficher la source », « Afficher le message brut » ou « En-têtes ». Le nom exact change d’une messagerie à l’autre.', 'Copiez le texte depuis la première ligne (souvent Delivered-To, Received ou Return-Path) jusqu’au corps du message, puis collez-le ici.'],
  helpWarn:'N’ouvrez ni lien ni pièce jointe pour trouver ces informations : les en-têtes suffisent.',
  resT:'Résultat de la radiographie', empty:'Collez des en-têtes (ou chargez un exemple) puis lancez l’analyse.', noHead:'Aucun en-tête reconnu. Collez les lignes du type « Nom: valeur » qui précèdent le corps du message.',
  essT:'L’essentiel',
  claims:'Se présente comme', sentBy:'Envoyé techniquement par', verdictBy:'Avis de votre messagerie',
  noName:'(sans nom affiché)', unknown:'inconnu', envL:'enveloppe', sigL:'signature DKIM', noAuthShort:'aucun résultat d’authentification trouvé',
  cnt:(a, c) => `${a} signal${a > 1 ? 'aux' : ''} d’alerte, ${c} point${c > 1 ? 's' : ''} à vérifier`,
  concAlert:'Des signaux d’alerte : traitez ce message comme une tentative d’hameçonnage tant que vous ne l’avez pas vérifié par un autre moyen.',
  concCheck:'Pas de signal d’alerte, mais des points à vérifier : restez prudent et contrôlez-les avant d’agir.',
  concNone:'Aucun signal d’alerte dans les en-têtes. Ce n’est pas un feu vert : les en-têtes ne disent rien des liens, des pièces jointes ni du texte du message.',
  doT:'Les bons réflexes',
  do:['Ne cliquez sur aucun lien et n’ouvrez aucune pièce jointe tant que vous avez un doute.', 'Vérifiez par un autre canal : l’application officielle, le site tapé à la main, ou un numéro que vous connaissez déjà (jamais celui donné dans le message).', 'Signalez-le : bouton « Signaler comme spam » ou « hameçonnage » de votre messagerie ; en France, aussi sur signal-spam.fr. Puis supprimez-le.', 'Si vous avez déjà cliqué ou donné un code : changez le mot de passe concerné depuis le site officiel et prévenez votre banque si de l’argent est en jeu.'],
  detT:'Le détail',
  idT:'Identité de l’expéditeur', idL:['Nom affiché', 'Adresse affichée (From)', 'Répondre à (Reply-To)', 'Adresse de retour (Return-Path)', 'Domaine de signature (DKIM d=)', 'Objet', 'Date', 'Domaine du Message-ID'],
  none:'aucun', nullPath:'vide (message de retour automatique)',
  authT:'Ce qu’a conclu la messagerie', authBy:id => `Contrôles inscrits par le serveur ${id}.`, authByNone:'Le serveur qui a inscrit ces contrôles ne s’est pas nommé.',
  authNo:'Aucun en-tête Authentication-Results n’a été trouvé.', authTop:n => `${n} en-têtes Authentication-Results : seul le plus haut est lu.`,
  mSpf:'SPF', mDkim:'DKIM', mDmarc:'DMARC', mDesc:{spf:'serveur autorisé par le domaine de l’enveloppe', dkim:'signature du domaine, message intact', dmarc:'le domaine affiché est-il celui authentifié ?'},
  alT:'Alignement avec le domaine affiché (calcul approché)', al:{strict:'aligné (même domaine)', relaxed:'aligné (même domaine organisationnel)', no:'non aligné', fail:'pas de réussite à aligner', na:'non évaluable'},
  alNote:'L’outil compare les domaines sans la liste officielle des suffixes publics : c’est une approximation. Le résultat DMARC de votre messagerie fait foi.',
  otherM:'Autres contrôles inscrits',
  arcT:'Chaîne ARC (intermédiaires)', arcRow:(i, id) => `Maillon ${i}${id ? ` (${id})` : ''}`,
  hopT:'Trajet des serveurs', hopL:'Du premier serveur (en haut) à votre messagerie (en bas). Seules les dernières lignes, écrites par votre messagerie, sont fiables : celles du début peuvent être inventées.',
  hopFrom:'de', hopBy:'reçu par', hopWith:'protocole', hopNoDate:'date illisible', hopNone:'Aucun en-tête Received.',
  ipK:{doc:'adresse de documentation', private:'réseau interne', public:'adresse publique'},
  sigT:'Signaux relevés', sev:{alert:'Signal d’alerte', check:'À vérifier', info:'Pour information', good:'Bon signe'}, sevPl:{alert:'Signaux d’alerte', check:'À vérifier', info:'Pour information', good:'Bons signes'},
  refW:'Référence', noSig:'Aucun signal.',
  limT:'Ce que l’outil ne voit pas',
  lim:['Les liens, les pièces jointes et le texte du message : le corps est ignoré.', 'Si un en-tête du haut a été ajouté par votre propre messagerie : l’outil le suppose. Vérifiez que le serveur nommé dans Authentication-Results est bien celui de votre fournisseur.', 'La réputation d’un domaine ou d’une adresse IP : aucune base n’est consultée, rien ne sort de votre navigateur.', 'Un compte légitime piraté : un vrai collègue dont la boîte a été prise passe tous les contrôles.'],
  copy:'Copier le rapport', mask:'Masquer les adresses dans le rapport', copied:'Rapport copié.', copyFail:'Copie impossible : le rapport est affiché ci-dessous, sélectionnez-le et copiez-le.',
  repT:'Radiographie d’un email', repFoot:'Analyse locale, sans verdict : des signaux à vérifier, pas une garantie.',
  ann:(a, c) => `Analyse terminée : ${a} signal${a > 1 ? 'aux' : ''} d’alerte, ${c} point${c > 1 ? 's' : ''} à vérifier.`,
  truncNote:'Texte tronqué à la limite de l’outil.', junkNote:n => `${n} ligne${n > 1 ? 's' : ''} qui ne ressemblai${n > 1 ? 'ent' : 't'} pas à un en-tête ont été ignorée${n > 1 ? 's' : ''}.`,
  whyK:'Pour aller plus loin', whyT:'Lire un email comme un analyste',
  whyP:'Un nom affiché ne prouve rien : n’importe qui peut écrire « Votre banque ». Les en-têtes ajoutés par votre messagerie, eux, disent quel serveur a remis le message et si le domaine affiché a été authentifié. Mais un fraudeur peut acheter un domaine qui ressemble au vrai et le configurer parfaitement : SPF, DKIM et DMARC réussissent alors, pour son domaine à lui.',
  whyRead:'Lire : repérer un phishing', whyTool:'Vérifier SPF, DKIM et DMARC de son domaine', whyGame:'Jouer : phishing ou pas ?',
  srcT:'Sources', srcNote:'Normes publiques consultées en décembre 2026.',
  src:[['RFC 5322, format des messages (IETF, 2008)', 'From, Reply-To, Date, Message-ID'], ['RFC 5321, SMTP (IETF, 2008)', 'enveloppe, Return-Path et Received'], ['RFC 8601, Authentication-Results (IETF, 2019)', 'résultats inscrits par la messagerie'], ['RFC 7208, SPF (IETF, 2014)', 'serveurs autorisés'], ['RFC 6376, DKIM (IETF, 2011)', 'signature du domaine'], ['RFC 9989, DMARC (IETF, mai 2026)', 'alignement et politique ; remplace la RFC 7489 de 2015'], ['RFC 8617, ARC (IETF, 2019, expérimentale)', 'avis des intermédiaires'], ['RFC 3492, Punycode (IETF, 2003)', 'noms de domaine internationaux'], ['Unicode UTS #39, mécanismes de sécurité', 'caractères confusables'], ['Cybermalveillance.gouv.fr, fiche réflexe hameçonnage (2026)', 'ne pas cliquer, vérifier, signaler à Signal Spam']]
 },
 en: {
  K:'Toolbox', T:'Suspicious email X-ray',
  Lead:'Paste the headers of an email you received: the tool shows who claims to send it, who really sent it, what your email provider concluded and the route it took. Everything is analysed in your browser: nothing is sent or kept.',
  back:'← All tools',
  inL:'Email headers (raw text)', inPh:'Delivered-To: …\nReceived: from …\nAuthentication-Results: …\nFrom: …\nSubject: …',
  inH:'Paste everything from the top down to the message body: the tool stops at the first blank line and ignores the body.',
  run:'X-ray it', clear:'Clear',
  exK:'Fictitious examples', exLegit:'Legitimate email', exSpoof:'Crude spoofing', exLook:'Lookalike domain',
  exNote:'Made-up bank and addresses (reserved .example domains, documentation IP addresses).',
  local:'100% local analysis: the text is neither sent nor saved, and disappears when you leave the page. You can replace your own addresses with x before pasting.',
  shortcut:'Shortcut: Ctrl + Enter (or Cmd + Enter) runs the analysis from the text box.',
  helpT:'Where are the headers?',
  help:['Open the email in your mail app, ideally on a computer.', 'Look, often in the “⋮”, “…” or “More” menu, for an option such as “Show original”, “View source”, “View raw message” or “Headers”. The exact name varies from one email service to another.', 'Copy the text from the first line (often Delivered-To, Received or Return-Path) down to the message body, then paste it here.'],
  helpWarn:'Do not open any link or attachment to find this information: the headers are enough.',
  resT:'X-ray result', empty:'Paste some headers (or load an example), then run the analysis.', noHead:'No header recognised. Paste the “Name: value” lines that come before the message body.',
  essT:'The essentials',
  claims:'Presents itself as', sentBy:'Technically sent by', verdictBy:'Your email provider’s view',
  noName:'(no display name)', unknown:'unknown', envL:'envelope', sigL:'DKIM signature', noAuthShort:'no authentication result found',
  cnt:(a, c) => `${a} warning sign${a === 1 ? '' : 's'}, ${c} point${c === 1 ? '' : 's'} to check`,
  concAlert:'Warning signs found: treat this message as a phishing attempt until you have checked it some other way.',
  concCheck:'No warning sign, but some points to check: stay careful and check them before acting.',
  concNone:'No warning sign in the headers. This is not a green light: headers say nothing about the links, attachments or text of the message.',
  doT:'Good habits',
  do:['Do not click any link or open any attachment while in doubt.', 'Check through another channel: the official app, the website typed by hand, or a phone number you already know (never the one given in the message).', 'Report it: use your email service’s “Report spam” or “Report phishing” button (in France, also on signal-spam.fr), then delete it.', 'If you already clicked or gave a code: change the password concerned from the official website, and warn your bank if money is involved.'],
  detT:'The details',
  idT:'Sender identity', idL:['Display name', 'Displayed address (From)', 'Reply to (Reply-To)', 'Return address (Return-Path)', 'Signing domain (DKIM d=)', 'Subject', 'Date', 'Message-ID domain'],
  none:'none', nullPath:'empty (automatic bounce message)',
  authT:'What your email provider concluded', authBy:id => `Checks written by the server ${id}.`, authByNone:'The server that wrote these checks did not name itself.',
  authNo:'No Authentication-Results header was found.', authTop:n => `${n} Authentication-Results headers: only the top one is read.`,
  mSpf:'SPF', mDkim:'DKIM', mDmarc:'DMARC', mDesc:{spf:'server authorised by the envelope domain', dkim:'domain signature, message unchanged', dmarc:'is the displayed domain the authenticated one?'},
  alT:'Alignment with the displayed domain (approximate calculation)', al:{strict:'aligned (same domain)', relaxed:'aligned (same organisational domain)', no:'not aligned', fail:'no pass to align', na:'cannot be assessed'},
  alNote:'The tool compares domains without the official public suffix list: this is an approximation. Your email provider’s DMARC result is what counts.',
  otherM:'Other checks recorded',
  arcT:'ARC chain (intermediaries)', arcRow:(i, id) => `Link ${i}${id ? ` (${id})` : ''}`,
  hopT:'Server route', hopL:'From the first server (top) to your email provider (bottom). Only the last lines, written by your provider, can be trusted: the first ones can be made up.',
  hopFrom:'from', hopBy:'received by', hopWith:'protocol', hopNoDate:'unreadable date', hopNone:'No Received header.',
  ipK:{doc:'documentation address', private:'internal network', public:'public address'},
  sigT:'Signals found', sev:{alert:'Warning sign', check:'To check', info:'For information', good:'Good sign'}, sevPl:{alert:'Warning signs', check:'To check', info:'For information', good:'Good signs'},
  refW:'Reference', noSig:'No signal.',
  limT:'What the tool cannot see',
  lim:['The links, attachments and text of the message: the body is ignored.', 'Whether a top header was really added by your own email provider: the tool assumes so. Check that the server named in Authentication-Results belongs to your provider.', 'The reputation of a domain or IP address: no database is queried, nothing leaves your browser.', 'A hacked legitimate account: a real colleague whose mailbox was taken over passes every check.'],
  copy:'Copy the report', mask:'Hide addresses in the report', copied:'Report copied.', copyFail:'Copy failed: the report is shown below; select it and copy it.',
  repT:'Email X-ray', repFoot:'Local analysis with no verdict: signals to check, not a guarantee.',
  ann:(a, c) => `Analysis complete: ${a} warning sign${a === 1 ? '' : 's'}, ${c} point${c === 1 ? '' : 's'} to check.`,
  truncNote:'Text cut at the tool’s limit.', junkNote:n => `${n} line${n === 1 ? ' that did' : 's that did'} not look like a header ${n === 1 ? 'was' : 'were'} ignored.`,
  whyK:'Going further', whyT:'Reading an email like an analyst',
  whyP:'A display name proves nothing: anyone can write “Your bank”. The headers added by your email provider, however, say which server delivered the message and whether the displayed domain was authenticated. But a fraudster can buy a domain that looks like the real one and configure it perfectly: SPF, DKIM and DMARC then pass, for the fraudster’s own domain.',
  whyRead:'Read: spotting phishing', whyTool:'Check your domain’s SPF, DKIM and DMARC', whyGame:'Play: phishing or not?',
  srcT:'Sources', srcNote:'Public standards consulted in December 2026.',
  src:[['RFC 5322, Internet Message Format (IETF, 2008)', 'From, Reply-To, Date, Message-ID'], ['RFC 5321, SMTP (IETF, 2008)', 'envelope, Return-Path and Received'], ['RFC 8601, Authentication-Results (IETF, 2019)', 'results written by the email provider'], ['RFC 7208, SPF (IETF, 2014)', 'authorised servers'], ['RFC 6376, DKIM (IETF, 2011)', 'domain signature'], ['RFC 9989, DMARC (IETF, May 2026)', 'alignment and policy; replaces RFC 7489 from 2015'], ['RFC 8617, ARC (IETF, 2019, experimental)', 'intermediaries’ view'], ['RFC 3492, Punycode (IETF, 2003)', 'internationalised domain names'], ['Unicode UTS #39, Security Mechanisms', 'confusable characters'], ['Cybermalveillance.gouv.fr, phishing quick guide (2026, French)', 'do not click, check, report to Signal Spam']]
 }
};
const REFS = {'5322':'RFC 5322', '5321':'RFC 5321', '8601':'RFC 8601', '7208':'RFC 7208 (SPF)', '6376':'RFC 6376 (DKIM)', 'dmarc':'RFC 9989 (DMARC)', '8617':'RFC 8617 (ARC)', '3492':'RFC 3492 (Punycode)', 'uts39':'Unicode UTS #39'};
const durFr = s => s < 90 ? `${s} s` : s < 5400 ? `${Math.round(s / 60)} min` : s < 172800 ? `${Math.round(s / 360) / 10} h` : `${Math.round(s / 8640) / 10} j`;
const durEn = s => s < 90 ? `${s} s` : s < 5400 ? `${Math.round(s / 60)} min` : s < 172800 ? `${Math.round(s / 360) / 10} h` : `${Math.round(s / 8640) / 10} days`;
const SIG = {
 fr: {
  truncated:v => `Le texte collé dépasse ${v.max} caractères : seule la première partie a été lue.`,
  noFrom:'Aucun en-tête From : un email normal en a exactement un. Le message a peut-être été fabriqué, ou mal copié.',
  multiFrom:v => `${v.n} en-têtes From, alors que la norme n’en autorise qu’un : une messagerie peut afficher l’un et en contrôler un autre.`,
  nameAddr:v => `Le nom affiché contient une adresse (${v.shown}) qui n’est pas l’adresse réelle (${v.real}). Ruse fréquente : beaucoup de messageries n’affichent que le nom.`,
  noAuth:'Aucun en-tête Authentication-Results : la messagerie n’en a pas ajouté, ou il manque à la copie. Sans lui, on ne sait pas si SPF, DKIM et DMARC ont réussi.',
  multiAuth:(v, p) => `${v.n} en-têtes Authentication-Results. Seul le plus haut est lu (ajouté en dernier, normalement par votre messagerie${p.id ? ', ici ' + v.id : ''}) : ceux du dessous viennent d’intermédiaires ou ont pu être écrits par l’expéditeur.`,
  spfMissing:'Pas de résultat SPF dans l’en-tête lu.',
  spfPass:(v, p) => `SPF réussi pour ${v.d} : le serveur qui a remis le message est autorisé par ce domaine, ${p.al === 'strict' ? 'qui est exactement le domaine affiché' : p.al === 'relaxed' ? 'qui appartient au même domaine que l’adresse affichée' : 'mais l’outil n’a pas pu le comparer au domaine affiché'}.`,
  spfPassOther:v => `SPF réussi, mais pour ${v.d}, pas pour le domaine affiché (${v.f}). Cela prouve seulement que ce serveur peut envoyer pour ${v.d}.`,
  spfFail:(v, p) => `SPF en échec${p.d ? ' pour ' + v.d : ''} : le serveur qui a remis le message n’est pas autorisé par ce domaine.`,
  spfSoft:(v, p) => `SPF « softfail »${p.d ? ' pour ' + v.d : ''} : le domaine indique que ce serveur n’est probablement pas le sien, sans demander de rejet.`,
  spfOther:(v, p) => `SPF : résultat « ${v.r} »${p.d ? ' pour ' + v.d : ''}. Pas de conclusion possible (domaine sans SPF, erreur temporaire ou enregistrement invalide).`,
  dkimMissing:'Pas de résultat DKIM dans l’en-tête lu.',
  dkimPass:(v, p) => `Signature DKIM valide de ${v.d} : le message n’a pas changé depuis que ce domaine l’a signé, ${p.al === 'strict' ? 'et c’est le domaine affiché' : p.al === 'relaxed' ? 'du même domaine que l’adresse affichée' : 'mais l’outil n’a pas pu le comparer au domaine affiché'}.`,
  dkimPassOther:v => `Signature DKIM valide, mais de ${v.d}, pas du domaine affiché (${v.f}). Un service d’envoi peut signer pour son client : à elle seule, cette signature ne relie pas le message au domaine affiché.`,
  dkimNone:'Message non signé (DKIM : aucun) : rien ne garantit qu’il vient du domaine affiché ni qu’il n’a pas été modifié en route.',
  dkimFail:(v, p) => `Signature DKIM en échec (« ${v.r} »${p.d ? ', ' + v.d : ''}) : message modifié après signature, ou signature fausse.`,
  dmarcMissing:(v, p) => `Pas de résultat DMARC dans l’en-tête lu. Calcul approché de l’outil : ${p.calc === 'pass' ? 'un contrôle réussi est aligné sur le domaine affiché' : p.calc === 'fail' ? 'aucun contrôle réussi n’est aligné sur le domaine affiché' : 'rien à comparer'}.`,
  dmarcPass:v => `DMARC réussi pour ${v.d} : le domaine affiché est bien celui qui a été authentifié (par SPF ou DKIM). Cela ne dit rien de l’honnêteté de ce domaine.`,
  dmarcFail:(v, p) => `DMARC en échec pour ${v.d} : le domaine affiché n’a été authentifié ni par SPF ni par DKIM. C’est le signe typique d’une usurpation${p.p ? ' (politique publiée par le domaine : ' + v.p + ')' : ''}.`,
  dmarcNone:v => `DMARC : pas de politique publiée pour ${v.d}. Ce domaine ne protège pas son nom : rien n’empêche un tiers de l’afficher.`,
  dmarcOther:v => `DMARC : résultat « ${v.r} » (erreur temporaire ou enregistrement invalide). Pas de conclusion possible.`,
  dmarcOtherFrom:v => `Le résultat DMARC porte sur ${v.d}, alors que l’adresse affichée lue ici est sur ${v.f} : avez-vous collé les en-têtes d’un seul et même message ?`,
  arc:(v, p) => `Chaîne ARC de ${v.n} maillon${p.n > 1 ? 's' : ''}${p.cv ? ', état « ' + v.cv + ' » au dernier' : ''} : des intermédiaires (liste de diffusion, transfert) ont noté ce qu’ils ont vu. Votre messagerie décide si elle leur fait confiance.`,
  rpDiff:v => `L’adresse de retour (enveloppe, Return-Path) est sur ${v.rp}, un autre domaine que ${v.f}. C’est courant quand une entreprise passe par un service d’envoi : à lire avec le reste.`,
  replyDiff:v => `Les réponses partiront vers ${v.rt}, pas vers ${v.f}. Si vous répondez, ce n’est pas l’expéditeur affiché qui vous lira.`,
  freeMail:v => `Adresse de messagerie gratuite (${v.d}) : normal pour un particulier, inhabituel pour une banque, une administration ou une entreprise.`,
  puny:v => `Domaine international : ${v.d} s’affiche « ${v.u} ». Des lettres d’autres alphabets peuvent imiter un nom connu.`,
  mixed:v => `Domaine sosie : « ${v.u} » mélange plusieurs alphabets (${v.scripts}) et imite « ${v.looks} ». À l’écran, la différence est presque invisible.`,
  confusable:v => `Domaine sosie : ${v.u} imite le nom « ${v.b} » avec des caractères qui se ressemblent (rn pour m, 0 pour o, 1 pour l…).`,
  brandSub:v => `Sous-domaine trompeur : « ${v.b} » apparaît au début de ${v.u}, mais le domaine qui compte est ${v.org}.`,
  brandIn:v => `Le nom « ${v.b} » fait partie de ${v.org} sans en être le nom exact : à vérifier.`,
  nameBrand:v => `Le nom affiché cite « ${v.b} », mais l’adresse est sur ${v.d}.`,
  passLook:v => `SPF, DKIM et DMARC peuvent réussir pour un domaine sosie : le fraudeur a simplement bien configuré son propre domaine (${v.d}). Ces contrôles prouvent l’origine, pas l’honnêteté.`,
  urgent:v => `L’objet pousse à agir vite (« ${v.w} ») : la pression du temps est le ressort principal de l’hameçonnage.`,
  dateFuture:v => `La date de l’email (${v.d}) est dans le futur.`,
  noDate:'Pas d’en-tête Date : un email normal en a toujours un.',
  noHops:'Aucun en-tête Received : le trajet des serveurs est inconnu (copie partielle ?).',
  hopFuture:'Un serveur du trajet indique une heure dans le futur.',
  hopOrder:(v, p) => `${v.n} étape${p.n > 1 ? 's' : ''} du trajet remonte${p.n > 1 ? 'nt' : ''} le temps de plus de 5 minutes : horloge mal réglée, ou lignes inventées (celles du début peuvent être écrites par l’expéditeur).`,
  hopGap:(v, p) => `Une étape du trajet a pris ${durFr(p.s)} : souvent une file d’attente ou un filtrage, rarement un signal à lui seul.`,
  docIp:'Adresses IP de documentation (réservées aux exemples) : normal pour un exemple fictif.'
 },
 en: {
  truncated:v => `The pasted text exceeds ${v.max} characters: only the first part was read.`,
  noFrom:'No From header: a normal email has exactly one. The message may have been forged, or badly copied.',
  multiFrom:v => `${v.n} From headers, while the standard allows only one: an email app may display one and check another.`,
  nameAddr:v => `The display name contains an address (${v.shown}) that is not the real address (${v.real}). A common trick: many email apps show only the name.`,
  noAuth:'No Authentication-Results header: your provider did not add one, or it is missing from the copy. Without it, there is no way to know whether SPF, DKIM and DMARC passed.',
  multiAuth:(v, p) => `${v.n} Authentication-Results headers. Only the top one is read (added last, normally by your provider${p.id ? ', here ' + v.id : ''}): the lower ones come from intermediaries or may have been written by the sender.`,
  spfMissing:'No SPF result in the header read.',
  spfPass:(v, p) => `SPF passed for ${v.d}: the server that delivered the message is authorised by this domain, ${p.al === 'strict' ? 'which is exactly the displayed domain' : p.al === 'relaxed' ? 'which belongs to the same domain as the displayed address' : 'but the tool could not compare it with the displayed domain'}.`,
  spfPassOther:v => `SPF passed, but for ${v.d}, not for the displayed domain (${v.f}). It only proves that this server may send for ${v.d}.`,
  spfFail:(v, p) => `SPF failed${p.d ? ' for ' + v.d : ''}: the server that delivered the message is not authorised by this domain.`,
  spfSoft:(v, p) => `SPF “softfail”${p.d ? ' for ' + v.d : ''}: the domain says this server is probably not its own, without asking for rejection.`,
  spfOther:(v, p) => `SPF: result “${v.r}”${p.d ? ' for ' + v.d : ''}. No conclusion possible (domain without SPF, temporary error or invalid record).`,
  dkimMissing:'No DKIM result in the header read.',
  dkimPass:(v, p) => `Valid DKIM signature from ${v.d}: the message has not changed since this domain signed it, ${p.al === 'strict' ? 'and it is the displayed domain' : p.al === 'relaxed' ? 'from the same domain as the displayed address' : 'but the tool could not compare it with the displayed domain'}.`,
  dkimPassOther:v => `Valid DKIM signature, but from ${v.d}, not from the displayed domain (${v.f}). A sending service can sign for its customer: on its own, this signature does not tie the message to the displayed domain.`,
  dkimNone:'Unsigned message (DKIM: none): nothing shows that it comes from the displayed domain or that it was not altered on the way.',
  dkimFail:(v, p) => `DKIM signature failed (“${v.r}”${p.d ? ', ' + v.d : ''}): message altered after signing, or forged signature.`,
  dmarcMissing:(v, p) => `No DMARC result in the header read. The tool’s approximate calculation: ${p.calc === 'pass' ? 'a passing check is aligned with the displayed domain' : p.calc === 'fail' ? 'no passing check is aligned with the displayed domain' : 'nothing to compare'}.`,
  dmarcPass:v => `DMARC passed for ${v.d}: the displayed domain is indeed the one that was authenticated (by SPF or DKIM). It says nothing about whether this domain is honest.`,
  dmarcFail:(v, p) => `DMARC failed for ${v.d}: the displayed domain was authenticated by neither SPF nor DKIM. This is the typical sign of spoofing${p.p ? ' (policy published by the domain: ' + v.p + ')' : ''}.`,
  dmarcNone:v => `DMARC: no policy published for ${v.d}. This domain does not protect its name: nothing stops a third party from displaying it.`,
  dmarcOther:v => `DMARC: result “${v.r}” (temporary error or invalid record). No conclusion possible.`,
  dmarcOtherFrom:v => `The DMARC result is about ${v.d}, while the displayed address read here is on ${v.f}: did you paste the headers of one single message?`,
  arc:(v, p) => `ARC chain of ${v.n} link${p.n > 1 ? 's' : ''}${p.cv ? ', status “' + v.cv + '” at the last one' : ''}: intermediaries (mailing list, forwarding) recorded what they saw. Your provider decides whether to trust them.`,
  rpDiff:v => `The return address (envelope, Return-Path) is on ${v.rp}, a different domain from ${v.f}. This is common when a company uses a sending service: read it together with the rest.`,
  replyDiff:v => `Replies will go to ${v.rt}, not to ${v.f}. If you reply, it is not the displayed sender who will read you.`,
  freeMail:v => `Free email address (${v.d}): normal for an individual, unusual for a bank, a public body or a company.`,
  puny:v => `International domain: ${v.d} displays as “${v.u}”. Letters from other alphabets can imitate a well-known name.`,
  mixed:v => `Lookalike domain: “${v.u}” mixes several alphabets (${v.scripts}) and imitates “${v.looks}”. On screen, the difference is almost invisible.`,
  confusable:v => `Lookalike domain: ${v.u} imitates the name “${v.b}” with characters that look alike (rn for m, 0 for o, 1 for l…).`,
  brandSub:v => `Misleading subdomain: “${v.b}” appears at the start of ${v.u}, but the domain that counts is ${v.org}.`,
  brandIn:v => `The name “${v.b}” is part of ${v.org} without being its exact name: check it.`,
  nameBrand:v => `The display name mentions “${v.b}”, but the address is on ${v.d}.`,
  passLook:v => `SPF, DKIM and DMARC can pass for a lookalike domain: the fraudster simply configured their own domain properly (${v.d}). These checks prove the origin, not honesty.`,
  urgent:v => `The subject pushes you to act fast (“${v.w}”): time pressure is the main lever of phishing.`,
  dateFuture:v => `The email’s date (${v.d}) is in the future.`,
  noDate:'No Date header: a normal email always has one.',
  noHops:'No Received header: the server route is unknown (partial copy?).',
  hopFuture:'A server on the route shows a time in the future.',
  hopOrder:(v, p) => `${v.n} step${p.n > 1 ? 's' : ''} of the route go${p.n > 1 ? '' : 'es'} back in time by more than 5 minutes: a badly set clock, or made-up lines (the first ones can be written by the sender).`,
  hopGap:(v, p) => `One step of the route took ${durEn(p.s)}: often a queue or filtering, rarely a signal on its own.`,
  docIp:'Documentation IP addresses (reserved for examples): normal for a fictitious example.'
 }
};
const s = k => { const v = S[L()][k]; return typeof v === 'function' ? (...a) => typo(v(...a)) : Array.isArray(v) ? v.map(x => Array.isArray(x) ? x.map(typo) : typo(x)) : typeof v === 'string' ? typo(v) : v; };
const sep = () => L() === 'fr' ? '\u00A0: ' : ': ';

/* Texte d’un signal. En HTML, les valeurs venues du texte collé sont échappées et placées dans <code>,
   après la typographie (qui ne touche donc jamais aux données). En texte brut, rien n’est échappé. */
function sigText(x, html){
  const f = SIG[L()][x.code];
  if (typeof f !== 'function') return html ? esc(typo(f || x.code)) : typo(f || x.code);
  const p = x.p || {};
  if (!html) return typo(f(p, p));
  const keys = Object.keys(p), tok = {};
  keys.forEach((k, i) => { tok[k] = '\u0001' + i + '\u0002'; });
  return esc(typo(f(tok, p))).replace(/\u0001(\d+)\u0002/g, (m, i) => `<code class="rx-v">${esc(String(p[keys[+i]]))}</code>`);
}

/* =========================================================
   3. Interface
   ========================================================= */
/* État gardé en mémoire seulement (jamais dans le stockage du navigateur) */
const STATE = {raw: '', done: false, mask: true};
let LAST = null;
const SEV_CLS = {alert: 'c4', check: 'c3', info: 'c0', good: 'c1'};
const SEV_MARK = {alert: '!', check: '?', info: 'i', good: '✓'};
const RES_CLS = r => r === 'pass' || r === 'bestguesspass' ? 'c1' : r === 'fail' || r === 'permerror' ? 'c4' : r ? 'c3' : 'c0';
const code = v => `<code class="rx-v">${esc(v)}</code>`;
const dash = () => `<span class="rx-none">${esc(s('none'))}</span>`;

/* lot F6 : gabarit unique (v2/outil.js) : verdict en mot + icône (des signaux, jamais « sûr »), 1 à 3 actions ; analyse inchangée */
const F6 = {
 fr: {aW: n => `${n} signal${n > 1 ? 'aux' : ''} d’alerte`, cW: n => `${n} point${n > 1 ? 's' : ''} à vérifier`, nW: 'Aucun signal d’alerte repéré', aS: 'Ne cliquez sur rien avant d’avoir vérifié par un autre canal.',
  nS: 'Ce n’est pas une garantie : un email peut passer tous les contrôles et rester une arnaque. Au moindre doute, vérifiez par un autre canal.', all: 'Ça m’arrive : que faire maintenant ?'},
 en: {aW: n => `${n} warning sign${n === 1 ? '' : 's'}`, cW: n => `${n} point${n === 1 ? '' : 's'} to check`, nW: 'No warning sign found', aS: 'Do not click anything before checking through another channel.',
  nS: 'This is no guarantee: an email can pass every check and still be a scam. If in any doubt, check through another channel.', all: 'It’s happening to me: what do I do now?'}
};
const f6 = k => F6[L() === 'en' ? 'en' : 'fr'][k];
function view(){
  return CY.tpage('outil-radiographie', esc(s('T')), esc(s('Lead')), [
  `<section class="rx-why" aria-labelledby="rx-why-h"><h3 id="rx-why-h">${esc(s('whyT'))}</h3><p>${esc(s('whyP'))}</p></section>
   <section class="rx-help" aria-labelledby="rx-help-h"><h3 id="rx-help-h">${esc(s('helpT'))}</h3>
    <ol>${s('help').map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <p class="note">${esc(s('helpWarn'))}</p></section>`,
  `<form class="panelbox rx-form" id="rx-form" novalidate>
    <label for="rx-in">${esc(s('inL'))}</label>
    <textarea id="rx-in" rows="6" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="${LIMITS.chars}" placeholder="${esc(s('inPh'))}" aria-describedby="rx-in-h rx-local">${esc(STATE.raw)}</textarea>
    <p class="note" id="rx-in-h">${esc(s('inH'))}</p>
    <div id="rx-errbox"></div>
    <div class="btns c-t6-bar"><button type="submit" class="glowb" id="rx-run" data-t6-main>${esc(s('run'))}</button><button type="button" class="alt" id="rx-clear">${esc(s('clear'))}</button></div>
    <div class="rx-ex" role="group" aria-labelledby="rx-exk"><span class="kicker" id="rx-exk">${esc(s('exK'))}</span><div class="btns"><button type="button" class="alt" data-ex="legit">${esc(s('exLegit'))}</button><button type="button" class="alt" data-ex="spoof">${esc(s('exSpoof'))}</button><button type="button" class="alt" data-ex="lookalike">${esc(s('exLook'))}</button></div><p class="note">${esc(s('exNote'))}</p></div>
    <p class="note" id="rx-local">${esc(s('local'))}</p>
    <p class="note rx-kbd">${esc(s('shortcut'))}</p>
   </form>`,
  `<div id="rx-out"></div>`,
  `<p class="rx-sr" id="rx-live" role="status" aria-live="polite"></p><div id="rx-sum"></div><div id="rx-none">${CY.tpEmpty()}</div>`,
  `<section class="lim rx-lim" aria-labelledby="rx-lim-h"><h3 id="rx-lim-h">${esc(s('limT'))}</h3><ul>${s('lim').map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
   <h3 class="rx-h3">${esc(s('srcT'))}</h3>
   <ul class="rx-src">${s('src').map(([n, d]) => `<li><b>${esc(n)}</b>${esc(sep())}${esc(d)}</li>`).join('')}</ul>
   <p class="note">${esc(s('srcNote'))}</p>`,
  `<p class="pw-tip">${esc(s('do')[0])}</p><div id="rx-act"></div>`], {todo: [[esc(s('do')[1])], [esc(s('do')[2])], [esc(s('do')[3]), '#aide', f6('all')]]});
}

/* ---------- résultat (une chaîne HTML : toute valeur collée passe par esc) ---------- */
function who(a){
  if (!a || !a.addr) return dash();
  return `${a.name ? code(a.name) + ' ' : ''}${code('<' + a.addr + '>')}${a.udomain && a.udomain !== a.domain ? ` <span class="rx-u">${esc(L() === 'fr' ? 's’affiche' : 'shows as')} ${code(a.udomain)}</span>` : ''}`;
}
function essentials(r){
  const T = S[L()];
  const env = r.returnPath && r.returnPath.domain ? `${code(r.returnPath.domain)} <span class="rx-dim">(${esc(T.envL)})</span>` : '';
  const sigd = [...new Set(r.dkim.filter(x => x.result === 'pass' && x.d).map(x => x.d).concat(r.dkim.length ? [] : r.dkimSigs.map(x => x.d).filter(Boolean)))];
  const sg = sigd.length ? `${sigd.map(code).join(', ')} <span class="rx-dim">(${esc(T.sigL)})</span>` : '';
  const sent = [env, sg].filter(Boolean).join(' · ') || esc(T.unknown);
  const pills = r.auth.top ? [['spf', r.spf && r.spf.result], ['dkim', r.dkim.length ? (r.dkim.find(x => x.result === 'pass') || r.dkim[0]).result : ''], ['dmarc', r.dmarc && r.dmarc.result]].map(([k, v]) => `<span class="pill ${RES_CLS(v)}">${k.toUpperCase()}${esc(sep())}${esc(v || T.none)}</span>`).join(' ') : esc(typo(T.noAuthShort));
  const c = r.counts, conc = c.alert ? 'concAlert' : c.check ? 'concCheck' : 'concNone';
  return `<section class="panelbox rx-ess rx-${c.alert ? 'alert' : c.check ? 'check' : 'calm'}" aria-labelledby="rx-ess-h"><h4 id="rx-ess-h">${esc(s('essT'))}</h4>
   <dl class="rx-dl">
    <div><dt>${esc(s('claims'))}</dt><dd>${r.from.addr ? (r.from.name ? code(r.from.name) : `<span class="rx-dim">${esc(T.noName)}</span>`) + ' ' + code('<' + r.from.addr + '>') + (r.from.udomain !== r.from.domain ? ` <span class="rx-u">${esc(L() === 'fr' ? 's’affiche' : 'shows as')} ${code(r.from.udomain)}</span>` : '') : dash()}</dd></div>
    <div><dt>${esc(s('sentBy'))}</dt><dd>${sent}</dd></div>
    <div><dt>${esc(s('verdictBy'))}</dt><dd class="rx-pills">${pills}</dd></div>
   </dl>
   <p class="rx-count"><span class="pill ${c.alert ? 'c4' : c.check ? 'c3' : 'c0'}">${esc(s('cnt')(c.alert, c.check))}</span></p>
   <p class="rx-conc">${esc(s(conc))}</p>
  </section>`;
}
function identity(r){
  const T = S[L()], l = s('idL');
  const rp = !r.returnPath ? dash() : r.returnPath.nullPath ? esc(T.nullPath) : who(r.returnPath);
  const dk = [...new Set([...r.dkim.map(x => x.d), ...r.dkimSigs.map(x => x.d)].filter(Boolean))];
  const rows = [[l[0], r.from.name ? code(r.from.name) : dash()], [l[1], r.from.addr ? who({addr: r.from.addr, domain: r.from.domain, udomain: r.from.udomain}) : dash()], [l[2], r.replyTo.length ? r.replyTo.map(who).join('<br>') : dash()], [l[3], rp], [l[4], dk.length ? dk.map(d => code(d) + (MailXray.toUnicode(d) !== d ? ` <span class="rx-u">${code(MailXray.toUnicode(d))}</span>` : '')).join(', ') : dash()], [l[5], r.subject ? code(r.subject) : dash()], [l[6], r.date ? code(r.date) : dash()], [l[7], r.messageIdDomain ? code(r.messageIdDomain) : dash()]];
  return `<section class="panelbox rx-card" aria-labelledby="rx-id-h"><h3 id="rx-id-h">${esc(s('idT'))}</h3><dl class="rx-dl">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl></section>`;
}
function auth(r){
  const T = S[L()];
  if (!r.auth.top) return `<section class="panelbox rx-card" aria-labelledby="rx-au-h"><h3 id="rx-au-h">${esc(s('authT'))}</h3><p>${esc(s('authNo'))}</p></section>`;
  const top = r.auth.top;
  const row = (k, res, detail) => `<li><span class="pill ${RES_CLS(res)}">${esc(T['m' + k[0].toUpperCase() + k.slice(1)])}${esc(sep())}${esc(res || T.none)}</span><span class="rx-dim">${esc(typo(T.mDesc[k]))}</span>${detail ? `<span class="rx-det">${detail}</span>` : ''}</li>`;
  const dk = r.dkim.length ? r.dkim.map(x => row('dkim', x.result, x.d ? 'd=' + code(x.d) + (x.s ? ' s=' + code(x.s) : '') : '')).join('') : row('dkim', '', '');
  const al = k => esc(T.al[r.align[k]] || T.al.na);
  const arc = r.arc.sets ? `<h4 class="rx-h4">${esc(s('arcT'))}</h4><ul class="rx-arc">${r.arc.hops.map(h => `<li>${esc(typo(T.arcRow(h.i || '?', '')))}${h.authserv ? ' ' + code(h.authserv) : ''}${esc(sep())}${['spf', 'dkim', 'dmarc'].map(k => `${k.toUpperCase()} ${esc(h[k] || T.none)}`).join(', ')}</li>`).join('')}</ul>` : '';
  return `<section class="panelbox rx-card" aria-labelledby="rx-au-h"><h3 id="rx-au-h">${esc(s('authT'))}</h3>
   <p class="note">${top.authserv ? esc(s('authBy')('\u0001')).replace('\u0001', code(top.authserv)) : esc(s('authByNone'))}${r.auth.count > 1 ? ' ' + esc(s('authTop')(r.auth.count)) : ''}</p>
   <ul class="rx-auth">${row('spf', r.spf && r.spf.result, r.spf && r.spf.domain ? code(r.spf.domain) : '')}${dk}${row('dmarc', r.dmarc && r.dmarc.result, r.dmarc ? (r.dmarc.from ? code(r.dmarc.from) : '') + (r.dmarc.policy ? ' p=' + code(r.dmarc.policy) : '') : '')}</ul>
   ${r.otherMethods.length ? `<p class="note">${esc(s('otherM'))}${esc(sep())}${r.otherMethods.map(x => code(x.method + '=' + x.result)).join(' ')}</p>` : ''}
   <h4 class="rx-h4">${esc(s('alT'))}</h4>
   <ul class="rx-al"><li>SPF${esc(sep())}${al('spf')}</li><li>DKIM${esc(sep())}${al('dkim')}</li></ul>
   <p class="note">${esc(s('alNote'))}</p>${arc}</section>`;
}
function fmtDelta(d){ if (d == null) return ''; const a = Math.abs(d), t = L() === 'fr' ? durFr(a) : durEn(a); return (d < 0 ? '−' : '+') + t; }
function route(r){
  const T = S[L()];
  if (!r.hops.length) return `<section class="panelbox rx-card" aria-labelledby="rx-hop-h"><h3 id="rx-hop-h">${esc(s('hopT'))}</h3><p>${esc(s('hopNone'))}</p></section>`;
  return `<section class="panelbox rx-card rx-route" aria-labelledby="rx-hop-h"><h3 id="rx-hop-h">${esc(s('hopT'))}</h3><p class="note">${esc(s('hopL'))}</p>
   <ol class="rx-hops">${r.hops.map(h => `<li><p>${h.from ? `${esc(T.hopFrom)} ${code(h.from)}${h.ip ? ` [${code(h.ip)}${h.ipKind ? ', ' + esc(T.ipK[h.ipKind]) : ''}]` : ''} ` : ''}<span class="rx-arrow" aria-hidden="true">→</span> ${esc(T.hopBy)} ${h.by ? code(h.by) : esc(T.unknown)}${h.with ? ` · ${esc(T.hopWith)} ${code(h.with)}` : ''}</p><p class="rx-dim">${h.date && !isNaN(h.ts) ? code(new Date(h.ts).toISOString().replace('T', ' ').replace(/\.\d+Z$/, ' UTC')) : esc(T.hopNoDate)}${h.delta != null ? ` <span class="pill ${h.delta < -300 || h.delta > 3600 ? 'c3' : 'c0'}">${esc(fmtDelta(h.delta))}</span>` : ''}</p></li>`).join('')}</ol></section>`;
}
function signals(r){
  const T = S[L()];
  const groups = ['alert', 'check', 'info', 'good'].map(sv => [sv, r.signals.filter(x => x.sev === sv)]).filter(([, l]) => l.length);
  return `<section class="rx-sigs" aria-labelledby="rx-sig-h"><h3 id="rx-sig-h">${esc(s('sigT'))}</h3>${groups.length ? groups.map(([sv, l]) => `<h4 class="rx-h4">${esc(T.sevPl[sv])} (${l.length})</h4><ul class="rx-fl">${l.map(x => `<li class="rx-f sv-${sv}"><span class="rx-mk ${SEV_CLS[sv]}" aria-hidden="true">${SEV_MARK[sv]}</span><div><p><span class="rx-sr">${esc(T.sev[sv])}${esc(sep())}</span>${sigText(x, true)}</p>${x.ref ? `<p class="rx-ref">${esc(s('refW'))}${esc(sep())}${esc(REFS[x.ref] || x.ref)}</p>` : ''}</div></li>`).join('')}</ul>`).join('') : `<p>${esc(s('noSig'))}</p>`}</section>`;
}
/* Lot R8 : le résultat (synthèse) et l'analyse (détail) vont dans deux blocs du gabarit ; resultHtml rend la synthèse,
   detailHtml le détail ; les limites et les bons réflexes sont fixes (blocs Interprétation et Action). */
function resultHtml(r){
  if (r.empty) return '';
  const notes = [r.truncated ? s('truncNote') : '', r.junk ? s('junkNote')(r.junk) : ''].filter(Boolean);
  return `<section class="rx-res" aria-labelledby="rx-res-h"><h3 id="rx-res-h" tabindex="-1">${esc(s('resT'))}</h3>
   ${essentials(r)}
   ${notes.length ? `<p class="note">${notes.map(esc).join(' ')}</p>` : ''}
  </section>`;
}
const detailHtml = r => r.empty ? '' : `<div class="rx-grid">${identity(r)}${auth(r)}</div>${route(r)}${signals(r)}`;
const actHtml = () => `<div class="rx-copy"><label class="rx-chk"><input type="checkbox" id="rx-mask"${STATE.mask ? ' checked' : ''}> ${esc(s('mask'))}</label><button type="button" class="alt" id="rx-copy">${esc(s('copy'))}</button></div>
   <p class="rx-sr" id="rx-copy-live" role="status" aria-live="polite"></p>
   <label class="rx-sr" for="rx-report">${esc(s('copy'))}</label><textarea id="rx-report" class="rx-report mono" rows="10" readonly hidden></textarea>`;

/* ---------- rapport en texte brut (adresses masquées par défaut) ---------- */
const maskAddr = a => String(a).replace(/([^\s<>"(),;:@]{1,64})@/g, (m, u) => u[0] + '…@');
function report(r, mask){
  const T = S[L()], sp = sep(), M = x => mask ? maskAddr(x) : x;
  const out = [typo(T.repT), ''];
  out.push(`${typo(T.claims)}${sp}${M((r.from.name ? r.from.name + ' ' : '') + (r.from.addr ? '<' + r.from.addr + '>' : T.unknown))}`);
  if (r.replyTo.length) out.push(`${typo(T.idL[2])}${sp}${r.replyTo.map(a => M(a.addr)).join(', ')}`);
  if (r.returnPath && r.returnPath.addr) out.push(`${typo(T.idL[3])}${sp}${M(r.returnPath.addr)}`);
  if (r.subject) out.push(`${typo(T.idL[5])}${sp}${r.subject}`);
  out.push(`${typo(T.verdictBy)}${sp}${r.auth.top ? `SPF ${r.spf ? r.spf.result : T.none}, DKIM ${r.dkim.length ? (r.dkim.find(x => x.result === 'pass') || r.dkim[0]).result : T.none}, DMARC ${r.dmarc ? r.dmarc.result : T.none}` : typo(T.noAuthShort)}`);
  out.push(typo(T.cnt(r.counts.alert, r.counts.check)), '');
  ['alert', 'check', 'info', 'good'].forEach(sv => r.signals.filter(x => x.sev === sv).forEach(x => out.push(`- [${typo(T.sev[sv])}] ${mask ? maskAddr(sigText(x, false)) : sigText(x, false)}${x.ref ? ` (${REFS[x.ref] || x.ref})` : ''}`)));
  out.push('', typo(T.repFoot));
  return out.join('\n');
}

function run(announce){
  const out = $('#rx-out'); if (!out) return;
  STATE.raw = $('#rx-in').value;
  const r = LAST = Core.analyse(STATE.raw);
  STATE.done = !r.empty;
  out.innerHTML = detailHtml(r);
  $('#rx-sum').innerHTML = resultHtml(r); $('#rx-act').innerHTML = r.empty ? '' : actHtml(); $('#rx-none').hidden = !r.empty;
  /* rien de reconnu : état « erreur », message relié au champ */
  const msg = s(STATE.raw.trim() ? 'noHead' : 'empty');
  CY.tpField($('#rx-in'), 'rx-err', r.empty); $('#rx-errbox').innerHTML = r.empty ? CY.tpAlert('err', 'rx-err', esc(msg)) : '';
  CY.tstate(r.empty ? 'erreur' : 'ok');
  if (!r.empty){ const a = r.counts.alert, c = r.counts.check; CY.tverdict(a ? 'bad' : c ? 'warn' : 'info', a ? f6('aW')(a) : c ? f6('cW')(c) : f6('nW'), a || c ? esc(s('cnt')(a, c)) + '. ' + f6('aS') : f6('nS')); }
  if (!r.empty){
    $('#rx-copy').addEventListener('click', copy);
    $('#rx-mask').addEventListener('change', e => { STATE.mask = e.target.checked; const ta = $('#rx-report'); if (!ta.hidden) ta.value = report(LAST, STATE.mask); });
  }
  if (announce){
    live(r.empty ? msg : s('ann')(r.counts.alert, r.counts.check));
    const h = r.empty ? $('#rx-in') : $('#rx-res-h');
    if (h){ if (h.scrollIntoView) h.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'}); h.focus({preventScroll: true}); }
  }
}
function live(msg){ const el = $('#rx-live'); if (!el) return; el.textContent = ''; setTimeout(() => { if (document.body.contains(el)) el.textContent = msg; }, 60); }
function copy(){
  if (!LAST) return;
  const txt = report(LAST, STATE.mask), msg = $('#rx-copy-live'), ta = $('#rx-report');
  const show = () => { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); msg.textContent = s('copyFail'); };
  msg.textContent = '';
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => { ta.hidden = true; msg.textContent = s('copied'); }, show);
  else show();
}

function init(){
  const form = $('#rx-form');
  form.addEventListener('submit', e => { e.preventDefault(); run(true); });
  $('#rx-in').addEventListener('input', e => { STATE.raw = e.target.value; });
  $('#rx-in').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); run(true); } });
  $('#rx-clear').addEventListener('click', () => { STATE.raw = ''; STATE.done = false; LAST = null; $('#rx-in').value = ''; ['#rx-out', '#rx-sum', '#rx-act', '#rx-errbox'].forEach(k => { $(k).innerHTML = ''; }); $('#rx-none').hidden = false; CY.tpField($('#rx-in'), 'rx-err', false); CY.tstate('vide'); live(''); $('#rx-in').focus(); });
  document.querySelector('.rx-ex').addEventListener('click', e => {
    const b = e.target.closest('[data-ex]'); if (!b) return;
    $('#rx-in').value = Core.examples(L())[b.dataset.ex] || '';
    run(true);
  });
  if (STATE.done) run(false);
}
CY.mailXray = {core: Core, resultHtml, detailHtml, report, sigText};
CY.route('outil-radiographie', view, init);
})();
