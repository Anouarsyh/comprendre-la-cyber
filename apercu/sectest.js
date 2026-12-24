/* =========================================================
   Analyseur d’en-têtes de sécurité (pédagogique, 100 % local).
   Le visiteur colle les en-têtes de réponse HTTP d’un site qu’il gère
   (ou qu’il est autorisé à examiner) : l’outil lit seulement ce texte.
   Il ne contacte aucun site et n’envoie rien sur le réseau.
   1) Le cœur (lecture + notation) ne touche pas à la page : il est
      vérifié par tests/sectest.test.mjs et exposé en SecHeaders.
   2) L’interface (FR / EN) s’enregistre comme les autres outils (CY.route).
   ========================================================= */
(function(){
'use strict';

/* ---------------------------------------------------------
   1. Cœur : lecture du texte collé, contrôles et note
   --------------------------------------------------------- */
const Core = (() => {
  /* Noms d’en-têtes reconnus seuls sur une ligne (copie « nom » puis « valeur » depuis certains outils de développement) */
  const KNOWN = new Set(('content-security-policy content-security-policy-report-only strict-transport-security x-content-type-options x-frame-options ' +
    'referrer-policy permissions-policy feature-policy cross-origin-opener-policy cross-origin-embedder-policy cross-origin-resource-policy set-cookie ' +
    'server x-powered-by x-aspnet-version x-aspnetmvc-version x-xss-protection expect-ct public-key-pins content-type content-length content-encoding ' +
    'content-language date cache-control expires etag last-modified vary location connection keep-alive transfer-encoding age via alt-svc accept-ranges ' +
    'access-control-allow-origin access-control-allow-credentials report-to reporting-endpoints nel pragma').split(' '));
  const TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
  const HDR = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+)[ \t]*:[ \t]*(.*)$/;
  const STATUS = /^(HTTP\/\d(?:\.\d)?)[ \t]+(\d{3})(?:[ \t]+(.*))?$/i;
  const MAX_LINES = 3000;
  const SCHEMES = /^(https?|wss?|data|blob|mailto)$/i;
  const clean = v => String(v).replace(/[\s\u00a0\u2000-\u200b\u202f\u3000]+/g, ' ').trim();

  /* Lit le texte : en-têtes (noms en minuscules), ligne d’état, lignes ignorées.
     Si plusieurs réponses se suivent (redirections avec curl -L), seule la dernière est gardée. */
  function parse(text){
    const res = {status: null, headers: [], junk: [], responses: 0, dropped: 0, folded: 0, truncated: false};
    let lines = String(text ?? '').replace(/^﻿/, '').split(/\r\n|\r|\n/);
    if (lines.length > MAX_LINES){ lines = lines.slice(0, MAX_LINES); res.truncated = true; }
    let last = null, pending = null;
    const add = (name, value, n) => { last = {name: name.toLowerCase(), value: clean(value), line: n}; res.headers.push(last); };
    const newResponse = () => { res.responses++; if (res.headers.length){ res.dropped += res.headers.length; res.headers = []; } last = null; };
    lines.forEach((raw, i) => {
      const n = i + 1, line = raw.replace(/[\s\u00a0]+$/, ''), tr = clean(line);
      if (!tr){ last = null; return; }
      if (pending){
        const p = pending; pending = null;
        if (!HDR.test(tr) && !STATUS.test(tr) && !(TOKEN.test(tr) && KNOWN.has(tr.toLowerCase()))){ add(p.name, tr, p.line); return; }
        add(p.name, '', p.line); last = null;
      }
      let m;
      /* ligne repliée (commence par une espace) : suite de l’en-tête précédent,
         sauf si elle ressemble à un nouvel en-tête (texte collé avec un retrait) */
      if (/^[ \t\u00a0]/.test(line) && last && !((m = HDR.exec(tr)) && !SCHEMES.test(m[1])) && !STATUS.test(tr)){ last.value = clean(last.value + ' ' + tr); res.folded++; return; }
      if ((m = STATUS.exec(tr))){ newResponse(); res.status = {proto: m[1].toUpperCase(), code: +m[2], reason: (m[3] || '').trim()}; return; }
      if ((m = /^:status[ \t]*:?[ \t]*(\d{3})$/i.exec(tr))){ newResponse(); res.status = {proto: 'HTTP/2', code: +m[1], reason: ''}; return; }
      if ((m = HDR.exec(tr))){
        if (!m[2].trim()){ pending = {name: m[1], line: n}; last = null; return; }
        add(m[1], m[2], n); return;
      }
      if (TOKEN.test(tr) && KNOWN.has(tr.toLowerCase())){ pending = {name: tr, line: n}; last = null; return; }
      res.junk.push(n); last = null;
    });
    if (pending) add(pending.name, '', pending.line);
    return res;
  }
  const all = (p, name) => p.headers.filter(h => h.name === name).map(h => h.value);
  const one = (p, name) => { const v = all(p, name); return v.length ? v[0] : null; };

  /* ---------- Content-Security-Policy ---------- */
  function cspParse(v){
    const d = new Map(), dup = [];
    v.split(';').forEach(part => {
      const toks = part.trim().split(/\s+/).filter(Boolean);
      if (!toks.length) return;
      const name = toks[0].toLowerCase();
      if (d.has(name)){ dup.push(name); return; }
      d.set(name, toks.slice(1));
    });
    return {d, dup};
  }
  const low = a => (a || []).map(x => x.toLowerCase());
  function cspOne(v){
    const {d, dup} = cspParse(v), f = [];
    let pts = 25;
    const def = d.get('default-src'), scr = d.get('script-src') || def;
    if (!scr){ pts -= 12; f.push({code: 'cspNoScripts', sev: 'bad'}); }
    else {
      const L = low(scr);
      const nh = L.some(x => /^'(nonce-|sha256-|sha384-|sha512-)/.test(x)), sd = L.includes("'strict-dynamic'");
      if (L.includes("'unsafe-inline'")){
        if (nh) f.push({code: 'cspInlineIgnored', sev: 'info'});
        else { pts -= 8; f.push({code: 'cspUnsafeInline', sev: 'bad', p: d.has('script-src') ? 'script-src' : 'default-src'}); }
      }
      if (L.includes("'unsafe-eval'")){ pts -= 4; f.push({code: 'cspUnsafeEval', sev: 'bad'}); }
      const wild = scr.filter(x => x === '*' || /^(https?|data|blob|filesystem):$/i.test(x));
      if (wild.length && !(nh && sd)){ pts -= 8; f.push({code: 'cspWild', sev: 'bad', p: wild.join(' ')}); }
      else if (wild.length) f.push({code: 'cspStrictDynamic', sev: 'info'});
      if (!L.includes("'unsafe-inline'") && !L.includes("'unsafe-eval'") && !(wild.length && !(nh && sd))) f.push({code: 'cspScriptsOk', sev: 'good', p: d.has('script-src') ? 'script-src' : 'default-src'});
      if (!def){ pts -= 2; f.push({code: 'cspNoDefault', sev: 'warn'}); }
      else f.push({code: 'cspDefaultOk', sev: 'good'});
    }
    const obj = d.get('object-src') || def;
    if (obj && obj.length === 1 && obj[0].toLowerCase() === "'none'") f.push({code: 'cspObjectOk', sev: 'good'});
    else { pts -= 3; f.push({code: 'cspObjectNo', sev: 'warn'}); }
    if (d.has('base-uri')) f.push({code: 'cspBaseOk', sev: 'good'});
    else { pts -= 2; f.push({code: 'cspBaseNo', sev: 'warn'}); }
    f.push(d.has('frame-ancestors') ? {code: 'cspFaOk', sev: 'good'} : {code: 'cspFaNo', sev: 'info'});
    const sty = low(d.get('style-src') || def);
    if (sty.includes("'unsafe-inline'")) f.push({code: 'cspStyleInline', sev: 'info'});
    if (dup.length) f.push({code: 'cspDup', sev: 'info', p: [...new Set(dup)].join(', ')});
    return {pts: Math.max(0, pts), f, d};
  }
  function checkCsp(p){
    const enf = all(p, 'content-security-policy').filter(Boolean), ro = all(p, 'content-security-policy-report-only').filter(Boolean);
    const c = {id: 'csp', max: 25, pts: 0, f: [], value: enf.length ? enf.join(' | ') : ro.length ? ro.join(' | ') : null};
    if (!enf.length){
      if (ro.length){ c.status = 'warn'; c.f.push({code: 'cspReportOnly', sev: 'bad'}); }
      else { c.status = 'missing'; c.f.push({code: 'cspMissing', sev: 'bad'}, {code: 'cspMeta', sev: 'info'}); }
      return c;
    }
    /* plusieurs politiques appliquées : chacune doit être respectée, on montre la plus stricte */
    const best = enf.map(cspOne).sort((a, b) => b.pts - a.pts)[0];
    c.pts = best.pts; c.f = best.f; c._fa = enf.map(v => cspParse(v).d.get('frame-ancestors')).find(Boolean) || null;
    if (enf.length > 1) c.f.push({code: 'cspMulti', sev: 'info', p: enf.length});
    if (ro.length) c.f.push({code: 'cspAlsoRO', sev: 'info'});
    c.status = c.pts >= 25 ? 'good' : 'warn';
    return c;
  }

  /* ---------- Strict-Transport-Security ---------- */
  const HALF_YEAR = 15552000, YEAR = 31536000;
  function checkHsts(p){
    const v = one(p, 'strict-transport-security'), c = {id: 'hsts', max: 20, pts: 0, f: [], value: v};
    if (v === null){ c.status = 'missing'; c.f.push({code: 'hstsMissing', sev: 'bad'}); return c; }
    const m = /(?:^|;)\s*max-age\s*=\s*"?(\d+)"?\s*(?:;|$)/i.exec(v);
    const sub = /(?:^|;)\s*includesubdomains\s*(?:;|$)/i.test(v), pre = /(?:^|;)\s*preload\s*(?:;|$)/i.test(v);
    if (!m){ c.status = 'warn'; c.f.push({code: 'hstsInvalid', sev: 'bad'}); return c; }
    const age = +m[1];
    if (age === 0){ c.status = 'warn'; c.f.push({code: 'hstsZero', sev: 'bad'}); return c; }
    /* p = durée exacte en secondes : l’interface l’affiche en jours, heures, minutes et secondes */
    if (age >= HALF_YEAR){ c.pts += 16; c.f.push({code: 'hstsAgeOk', sev: 'good', p: age}); }
    else { c.pts += 8; c.f.push({code: 'hstsShort', sev: 'warn', p: age}); }
    if (sub){ c.pts += 3; c.f.push({code: 'hstsSubOk', sev: 'good'}); } else c.f.push({code: 'hstsSubNo', sev: 'warn'});
    if (pre){ c.pts += 1; c.f.push(sub && age >= YEAR ? {code: 'hstsPreOk', sev: 'good'} : {code: 'hstsPreBad', sev: 'warn'}); }
    else c.f.push({code: 'hstsPreNo', sev: 'info'});
    c.status = age >= HALF_YEAR && sub ? 'good' : 'warn';
    return c;
  }

  /* ---------- X-Content-Type-Options ---------- */
  function checkXcto(p){
    const v = one(p, 'x-content-type-options'), c = {id: 'xcto', max: 10, pts: 0, f: [], value: v};
    if (v === null){ c.status = 'missing'; c.f.push({code: 'xctoMissing', sev: 'bad'}); }
    else if (v.toLowerCase() === 'nosniff'){ c.status = 'good'; c.pts = 10; c.f.push({code: 'xctoOk', sev: 'good'}); }
    else { c.status = 'warn'; c.f.push({code: 'xctoBad', sev: 'bad'}); }
    return c;
  }

  /* ---------- Clickjacking : X-Frame-Options ou CSP frame-ancestors ---------- */
  function checkFrame(p, csp){
    const xfo = one(p, 'x-frame-options'), fa = csp._fa;
    const c = {id: 'frame', max: 10, pts: 0, f: [], value: [xfo !== null ? 'X-Frame-Options: ' + xfo : '', fa ? 'frame-ancestors ' + fa.join(' ') : ''].filter(Boolean).join(' | ') || null};
    let faPts = -1, xPts = -1;
    if (fa){
      const L = low(fa);
      if (!L.length || L.some(x => x === '*' || /^https?:$/.test(x))){ faPts = 0; c.f.push({code: 'faWild', sev: 'bad'}); }
      else if (L.length === 1 && L[0] === "'none'"){ faPts = 10; c.f.push({code: 'faNone', sev: 'good'}); }
      else { faPts = 10; c.f.push({code: 'faSome', sev: 'good', p: fa.join(' ')}); }
    }
    if (xfo !== null){
      const u = xfo.toUpperCase();
      if (u === 'DENY' || u === 'SAMEORIGIN'){ xPts = 10; c.f.push({code: 'xfoOk', sev: 'good', p: u}); }
      else if (/^ALLOW-FROM\b/.test(u)){ xPts = 3; c.f.push({code: 'xfoAllow', sev: 'warn'}); }
      else { xPts = 0; c.f.push({code: 'xfoBad', sev: 'bad'}); }
      if (fa) c.f.push({code: 'faWins', sev: 'info'});
    }
    if (faPts < 0 && xPts < 0){ c.status = 'missing'; c.f.push({code: 'frameMissing', sev: 'bad'}); return c; }
    /* les navigateurs récents suivent frame-ancestors quand il existe */
    c.pts = faPts >= 0 ? faPts : xPts;
    c.status = c.pts >= 10 ? 'good' : 'warn';
    return c;
  }

  /* ---------- Referrer-Policy ---------- */
  const REF_OK = ['no-referrer', 'same-origin', 'strict-origin', 'strict-origin-when-cross-origin'];
  const REF_ALL = [...REF_OK, 'origin', 'origin-when-cross-origin', 'no-referrer-when-downgrade', 'unsafe-url'];
  function checkRef(p){
    const v = one(p, 'referrer-policy'), c = {id: 'referrer', max: 10, pts: 0, f: [], value: v};
    if (v === null){ c.status = 'missing'; c.f.push({code: 'refMissing', sev: 'warn'}); return c; }
    /* le navigateur garde la dernière valeur qu’il comprend */
    const pol = v.split(',').map(x => x.trim().toLowerCase()).filter(x => REF_ALL.includes(x)).pop();
    if (!pol){ c.status = 'warn'; c.f.push({code: 'refInvalid', sev: 'bad'}); return c; }
    if (REF_OK.includes(pol)){ c.status = 'good'; c.pts = 10; c.f.push({code: 'refOk', sev: 'good', p: pol}); }
    else if (pol === 'origin' || pol === 'origin-when-cross-origin'){ c.status = 'warn'; c.pts = 6; c.f.push({code: 'refOrigin', sev: 'warn', p: pol}); }
    else if (pol === 'no-referrer-when-downgrade'){ c.status = 'warn'; c.pts = 2; c.f.push({code: 'refDowngrade', sev: 'bad'}); }
    else { c.status = 'warn'; c.f.push({code: 'refUnsafe', sev: 'bad'}); }
    return c;
  }

  /* ---------- Permissions-Policy ---------- */
  const SENSORS = ['camera', 'microphone', 'geolocation'];
  function ppParse(v){
    const m = new Map();
    v.split(/,(?![^()]*\))/).forEach(part => { const k = part.indexOf('='); if (k > 0) m.set(part.slice(0, k).trim().toLowerCase(), part.slice(k + 1).trim()); });
    return m;
  }
  function checkPerm(p){
    const v = one(p, 'permissions-policy'), fp = one(p, 'feature-policy'), c = {id: 'permissions', max: 5, pts: 0, f: [], value: v !== null ? v : fp !== null ? 'Feature-Policy: ' + fp : null};
    if (v === null){
      if (fp !== null){ c.status = 'warn'; c.pts = 1; c.f.push({code: 'ppOld', sev: 'warn'}); }
      else { c.status = 'missing'; c.f.push({code: 'ppMissing', sev: 'warn'}); }
      return c;
    }
    const m = ppParse(v), ok = [], open = [], unset = [];
    SENSORS.forEach(s => {
      if (!m.has(s)) unset.push(s);
      else if (/\*/.test(m.get(s))) open.push(s);
      else ok.push(s);
    });
    c.pts = Math.min(5, 2 + ok.length);
    if (ok.length) c.f.push({code: 'ppOk', sev: 'good', p: ok.join(', ')});
    if (open.length) c.f.push({code: 'ppOpen', sev: 'bad', p: open.join(', ')});
    if (unset.length) c.f.push({code: 'ppUnset', sev: 'warn', p: unset.join(', ')});
    c.status = ok.length === SENSORS.length ? 'good' : 'warn';
    return c;
  }

  /* ---------- Set-Cookie (noms seulement, jamais les valeurs) ---------- */
  function cookieParse(v){
    const parts = v.split(';'), nv = parts[0], k = nv.indexOf('=');
    let name = (k >= 0 ? nv.slice(0, k) : '').trim();
    if (name.length > 60) name = name.slice(0, 57) + '…';
    const at = new Map();
    parts.slice(1).forEach(x => { const j = x.indexOf('='); const a = (j >= 0 ? x.slice(0, j) : x).trim().toLowerCase(); if (a && !at.has(a)) at.set(a, j >= 0 ? x.slice(j + 1).trim() : ''); });
    const secure = at.has('secure'), httponly = at.has('httponly');
    const ssRaw = at.has('samesite') ? at.get('samesite').toLowerCase() : '';
    const samesite = ['strict', 'lax', 'none'].includes(ssRaw) ? ssRaw : ssRaw ? 'invalid' : '';
    const path = at.get('path'), domain = at.has('domain');
    let prefix = '', prefixOk = true;
    if (/^__Host-/.test(name)){ prefix = '__Host-'; prefixOk = secure && path === '/' && !domain; }
    else if (/^__Secure-/.test(name)){ prefix = '__Secure-'; prefixOk = secure; }
    const ss = samesite === 'strict' || samesite === 'lax' ? 1 : samesite === 'none' && secure ? 0.5 : 0;
    return {name, secure, httponly, samesite, prefix, prefixOk, score: (secure ? 1 : 0) + (httponly ? 1 : 0) + ss};
  }
  function checkCookies(p){
    const list = all(p, 'set-cookie').filter(Boolean).map(cookieParse), c = {id: 'cookies', max: 15, pts: 0, f: [], cookies: list, value: null};
    if (!list.length){ c.status = 'na'; c.max = 0; c.f.push({code: 'ckEmpty', sev: 'info'}); return c; }
    const avg = list.reduce((s, x) => s + x.score, 0) / list.length;
    c.pts = Math.round(avg / 3 * 15);
    const miss = k => list.filter(x => !x[k]).map(x => x.name || '?');
    const noSec = miss('secure'), noHttp = miss('httponly'), noSs = list.filter(x => !x.samesite || x.samesite === 'invalid').map(x => x.name || '?');
    const noneNoSec = list.filter(x => x.samesite === 'none' && !x.secure).map(x => x.name || '?');
    const none = list.filter(x => x.samesite === 'none' && x.secure).map(x => x.name || '?');
    const badPrefix = list.filter(x => x.prefix && !x.prefixOk).map(x => x.name);
    if (noSec.length) c.f.push({code: 'ckNoSecure', sev: 'bad', p: noSec.join(', ')});
    if (noHttp.length) c.f.push({code: 'ckNoHttpOnly', sev: 'warn', p: noHttp.join(', ')});
    if (noSs.length) c.f.push({code: 'ckNoSameSite', sev: 'warn', p: noSs.join(', ')});
    if (noneNoSec.length) c.f.push({code: 'ckNoneNoSecure', sev: 'bad', p: noneNoSec.join(', ')});
    if (none.length) c.f.push({code: 'ckNone', sev: 'info', p: none.join(', ')});
    if (badPrefix.length) c.f.push({code: 'ckBadPrefix', sev: 'bad', p: badPrefix.join(', ')});
    if (list.every(x => x.score === 3)) c.f.push({code: 'ckAllOk', sev: 'good', p: list.length});
    if (list.some(x => x.prefix === '__Host-' && x.prefixOk)) c.f.push({code: 'ckHost', sev: 'good'});
    c.status = list.every(x => x.score === 3) && !badPrefix.length ? 'good' : 'warn';
    return c;
  }

  /* ---------- Fuite d’informations : Server, X-Powered-By ---------- */
  function checkLeak(p){
    const c = {id: 'leak', max: 5, pts: 5, f: [], value: null};
    const srv = one(p, 'server'), xpb = all(p, 'x-powered-by'), asp = [...all(p, 'x-aspnet-version'), ...all(p, 'x-aspnetmvc-version')];
    const shown = [];
    if (srv !== null){
      shown.push('Server: ' + srv);
      if (/\d/.test(srv)){ c.pts -= 3; c.f.push({code: 'srvVer', sev: 'bad', p: srv}); }
      else c.f.push({code: 'srvOk', sev: 'info', p: srv});
    }
    xpb.forEach(v => { shown.push('X-Powered-By: ' + v); const ver = /\d/.test(v); c.pts -= ver ? 3 : 2; c.f.push({code: ver ? 'xpbVer' : 'xpb', sev: ver ? 'bad' : 'warn', p: v}); });
    if (asp.length){ shown.push('X-AspNet(Mvc)-Version: ' + asp.join(', ')); c.pts -= 3; c.f.push({code: 'aspVer', sev: 'bad', p: asp.join(', ')}); }
    if (!shown.length) c.f.push({code: 'leakNone', sev: 'good'});
    c.pts = Math.max(0, c.pts);
    c.value = shown.join(' | ') || null;
    c.status = c.pts === 5 ? 'good' : 'warn';
    return c;
  }

  /* ---------- CORS : Access-Control-Allow-Origin (constat sans points) ----------
     Absent : comportement par défaut, les autres sites ne lisent pas les réponses.
     « * » : n’importe quel site peut lire les réponses (acceptable seulement pour des ressources publiques sans authentification).
     Les navigateurs refusent « * » avec Access-Control-Allow-Credentials: true (pas de cookies dans ce cas). */
  function checkCors(p){
    const v = one(p, 'access-control-allow-origin'), cred = one(p, 'access-control-allow-credentials');
    const c = {id: 'cors', info: true, max: 0, pts: 0, f: [], value: v !== null ? v + (cred !== null ? ' | Access-Control-Allow-Credentials: ' + cred : '') : null};
    const credOn = cred !== null && cred.trim().toLowerCase() === 'true';
    if (v === null){ c.status = 'good'; c.f.push({code: 'corsAbsent', sev: 'good'}); return c; }
    const x = v.trim();
    if (x === '*'){
      c.status = 'warn'; c.f.push({code: 'corsWild', sev: 'warn'});
      if (credOn) c.f.push({code: 'corsWildCred', sev: 'info'});
    } else if (x.toLowerCase() === 'null'){
      c.status = 'warn'; c.f.push({code: 'corsNull', sev: 'bad'});
    } else {
      c.status = 'good'; c.f.push({code: 'corsOne', sev: 'good', p: x});
      if (credOn) c.f.push({code: 'corsCred', sev: 'info'});
    }
    return c;
  }

  /* ---------- Bonus : Cross-Origin-Opener-Policy ---------- */
  function checkCoop(p){
    const v = one(p, 'cross-origin-opener-policy'), c = {id: 'coop', bonus: true, max: 3, pts: 0, f: [], value: v};
    if (v === null){ c.status = 'missing'; c.f.push({code: 'coopMissing', sev: 'info'}); return c; }
    const x = v.toLowerCase().split(';')[0].trim();
    if (x === 'same-origin'){ c.status = 'good'; c.pts = 3; c.f.push({code: 'coopOk', sev: 'good'}); }
    else if (x === 'same-origin-allow-popups' || x === 'noopener-allow-popups'){ c.status = 'good'; c.pts = 2; c.f.push({code: 'coopPopups', sev: 'good', p: x}); }
    else { c.status = 'warn'; c.f.push({code: 'coopWeak', sev: 'warn', p: x}); }
    return c;
  }

  /* ---------- Obsolète : X-XSS-Protection (et autres anciens en-têtes) ---------- */
  const OLD = ['expect-ct', 'public-key-pins', 'public-key-pins-report-only', 'x-content-security-policy', 'x-webkit-csp'];
  function checkXxss(p){
    const v = one(p, 'x-xss-protection'), c = {id: 'xxss', penalty: true, max: 0, pts: 0, f: [], value: v};
    if (v === null){ c.status = 'good'; c.f.push({code: 'xxssAbsent', sev: 'good'}); }
    else if (/^0\b/.test(v.trim())){ c.status = 'good'; c.f.push({code: 'xxssZero', sev: 'good'}); }
    else { c.status = 'warn'; c.pts = -2; c.f.push({code: 'xxssOn', sev: 'warn'}); }
    const old = OLD.filter(n => one(p, n) !== null);
    if (old.length) c.f.push({code: 'oldHeaders', sev: 'info', p: old.join(', ')});
    return c;
  }

  /* ---------- Note ---------- */
  const GRADES = [['A+', 95], ['A', 85], ['B', 70], ['C', 55], ['D', 40], ['E', 25], ['F', 0]];
  const MAIN = ['csp', 'hsts', 'xcto', 'frame', 'referrer', 'permissions', 'cookies', 'leak'];
  function analyse(input){
    const p = typeof input === 'string' ? parse(input) : input;
    const csp = checkCsp(p);
    const checks = [csp, checkHsts(p), checkXcto(p), checkFrame(p, csp), checkRef(p), checkPerm(p), checkCookies(p), checkLeak(p), checkCors(p), checkCoop(p), checkXxss(p)];
    checks.forEach(c => { delete c._fa; });
    const main = checks.filter(c => MAIN.includes(c.id) && c.status !== 'na');
    const possible = main.reduce((s, c) => s + c.max, 0), earned = main.reduce((s, c) => s + c.pts, 0);
    const base = possible ? Math.round(earned / possible * 100) : 0;
    const host = checks.find(c => c.id === 'cookies').f.some(x => x.code === 'ckHost') ? 2 : 0;
    const bonus = checks.find(c => c.id === 'coop').pts + host;
    const penalty = -checks.find(c => c.id === 'xxss').pts;
    const score = Math.max(0, Math.min(100, base + bonus - penalty));
    let grade = GRADES.find(([, min]) => score >= min)[0];
    /* A+ seulement si aucun contrôle principal ne manque */
    if (grade === 'A+' && main.some(c => c.status === 'missing')) grade = 'A';
    /* lot 0 : pas de note sous 2 en-têtes reconnus, ni pour une adresse web ou un domaine collés */
    const known = p.headers.filter(h => KNOWN.has(h.name) || /^(x|sec|access-control|cross-origin)-/.test(h.name)).length;
    const raw = typeof input === 'string' ? input.trim() : '';
    const url = !!raw && raw.split(/\s+/).length <= 3 && raw.split(/\s+/).every(x => /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,63}\.?(?::\d{1,5})?(?:[\/?#]\S*)?$/i.test(x));
    const empty = !p.headers.length || url;
    const few = !empty && known < 2;
    const count = st => main.filter(c => c.status === st).length;
    /* protections présentes (même mal réglées) : le verdict F ne doit pas dire « aucune » s’il y en a.
       Un cookie ne compte que s’il porte au moins une protection ; la fuite d’informations n’est pas une protection. */
    const present = main.filter(c => c.id !== 'leak' && c.status !== 'missing' && (c.id !== 'cookies' || c.cookies.some(x => x.score > 0))).map(c => c.id);
    return {parsed: p, checks, possible, earned, base, bonus, host, penalty, score, grade: empty || few ? null : grade, empty, url, few, known, present,
      counts: {good: count('good'), warn: count('warn'), missing: count('missing')}};
  }
  return {parse, analyse, cspParse, cookieParse, GRADES, MAIN, HALF_YEAR};
})();
globalThis.SecHeaders = Core;

/* ---------------------------------------------------------
   2. Interface (seulement dans la page du site)
   --------------------------------------------------------- */
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, svgi} = CY;
const L = () => CY.LANG;
/* typographie française : espace insécable avant « : ; ! ? » et à l’intérieur des guillemets */
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : x;

/* Valeurs conseillées : identiques dans les deux langues, sauf celles qui contiennent du texte ({fr, en}) */
const ADVICE = {
  csp: "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
  hsts: 'max-age=31536000; includeSubDomains',
  xcto: 'nosniff',
  frame: "Content-Security-Policy: frame-ancestors 'none'\nX-Frame-Options: DENY",
  referrer: 'strict-origin-when-cross-origin',
  permissions: 'camera=(), microphone=(), geolocation=()',
  cookies: 'Set-Cookie: __Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax',
  leak: {fr: 'Server: (sans version)\nX-Powered-By: (à retirer)', en: 'Server: (no version)\nX-Powered-By: (remove)'},
  cors: 'Access-Control-Allow-Origin: https://app.example.com',
  coop: 'same-origin',
  xxss: '0'
};
const adviceOf = id => { const a = ADVICE[id]; return typeof a === 'object' ? a[L()] : a; };
const HEADER = {csp: 'Content-Security-Policy', hsts: 'Strict-Transport-Security', xcto: 'X-Content-Type-Options', referrer: 'Referrer-Policy', permissions: 'Permissions-Policy', coop: 'Cross-Origin-Opener-Policy', xxss: 'X-XSS-Protection'};

/* Exemples fictifs (hôtes et valeurs inventés) */
const EXAMPLES = {
  bad: `HTTP/1.1 200 OK
Date: Mon, 14 Dec 2026 09:12:44 GMT
Server: Apache/2.4.29 (Ubuntu)
X-Powered-By: PHP/7.2.24
Content-Type: text/html; charset=UTF-8
Set-Cookie: PHPSESSID=k3v9q2m7x1r8; path=/
Set-Cookie: panier=3; expires=Tue, 15 Dec 2026 09:12:44 GMT; path=/
X-XSS-Protection: 1; mode=block
Referrer-Policy: unsafe-url
Cache-Control: no-cache`,
  mid: `HTTP/2 200
date: Mon, 14 Dec 2026 09:15:02 GMT
content-type: text/html; charset=utf-8
server: nginx
strict-transport-security: max-age=2592000
x-content-type-options: nosniff
x-frame-options: SAMEORIGIN
referrer-policy: origin-when-cross-origin
permissions-policy: geolocation=(self)
content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.example.com; img-src 'self' data:
set-cookie: session=7Hq2LmZ0pW; Path=/; Secure; HttpOnly
set-cookie: langue=fr; Path=/; Max-Age=31536000
x-xss-protection: 0`,
  good: `HTTP/2 200
date: Mon, 14 Dec 2026 09:18:37 GMT
content-type: text/html; charset=utf-8
strict-transport-security: max-age=63072000; includeSubDomains; preload
content-security-policy: default-src 'self'; script-src 'self' 'nonce-Rk7s2Qx9'; style-src 'self'; img-src 'self' https://images.example.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests
x-content-type-options: nosniff
x-frame-options: DENY
referrer-policy: strict-origin-when-cross-origin
permissions-policy: camera=(), microphone=(), geolocation=(), payment=()
cross-origin-opener-policy: same-origin
set-cookie: __Host-session=Zp4Kw81nVb; Path=/; Secure; HttpOnly; SameSite=Lax
cache-control: no-store`
};

/* Durée exacte et lisible d’un nombre de secondes : « 5 minutes », « 1 jour et 6 heures », « 90 secondes » devient « 1 minute et 30 secondes » */
const DUR = {
  fr: [['jour', 'jours', 86400], ['heure', 'heures', 3600], ['minute', 'minutes', 60], ['seconde', 'secondes', 1]],
  en: [['day', 'days', 86400], ['hour', 'hours', 3600], ['minute', 'minutes', 60], ['second', 'seconds', 1]]
};
function dur(sec, lang){
  let rest = Math.max(0, Math.floor(sec));
  const parts = [], num = n => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB');
  DUR[lang].forEach(([one, many, u]) => { const n = Math.floor(rest / u); rest -= n * u; if (n) parts.push(`${num(n)} ${n > 1 ? many : one}`); });
  if (!parts.length) return lang === 'fr' ? '0 seconde' : '0 seconds';
  const and = lang === 'fr' ? ' et ' : ' and ';
  return parts.length === 1 ? parts[0] : parts.slice(0, -1).join(', ') + and + parts[parts.length - 1];
}
const secs = (sec, lang) => `${sec.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB')} ${lang === 'fr' ? (sec > 1 ? 'secondes' : 'seconde') : (sec > 1 ? 'seconds' : 'second')}`;
const durFull = (sec, lang) => sec < 60 ? secs(sec, lang) : `${dur(sec, lang)} (${secs(sec, lang)})`;

const S = {
 fr: {
  K: 'Boîte à outils', T: 'Analyseur d’<span class="se-nw">en-têtes</span> de sécurité',
  Lead: 'Collez les en-têtes de réponse HTTP d’un site que vous gérez : l’outil explique, en-tête par en-tête, ce qui protège vos visiteurs et ce qui manque. Il ne contacte aucun site : il lit seulement le texte collé, dans votre navigateur.',
  back: '← Tous les outils', label: 'En-têtes de réponse HTTP',
  hint: 'Un en-tête par ligne, au format Nom: valeur. La ligne d’état (HTTP/1.1 200 OK) est facultative. Ctrl + Entrée lance l’analyse.',
  ph: 'HTTP/2 200\ncontent-type: text/html; charset=utf-8\nstrict-transport-security: max-age=31536000\n…',
  run: 'Analyser', clear: 'Effacer', exK: 'Charger un exemple fictif', ex: {bad: 'Site mal protégé', mid: 'Site moyen', good: 'Site bien protégé'},
  local: 'Rien n’est envoyé ni enregistré : l’analyse se fait dans cette page.',
  helpT: 'Où trouver les <span class="se-nw">en-têtes</span> de votre site ?',
  help: ['Ouvrez votre site dans le navigateur, puis les outils de développement (touche F12, ou Cmd + Option + I sur Mac).',
    'Allez dans l’onglet « Réseau » (Network) et rechargez la page.',
    'Cliquez sur la première requête de la liste : celle du document de la page.',
    'Dans « En-têtes » (Headers), section « En-têtes de réponse » (Response Headers), activez l’affichage brut (Raw) s’il est proposé, puis copiez le tout ici.'],
  curl: 'En ligne de commande, la commande suivante affiche les en-têtes (elle envoie une requête HEAD ; certains serveurs répondent un peu différemment à une vraie visite) :',
  rule: 'N’examinez que des sites qui vous appartiennent ou que vous êtes autorisé à évaluer.',
  rule2: 'Les en-têtes peuvent contenir des cookies de session : l’outil n’en affiche que les noms et ne garde rien, mais ne les collez pas ailleurs.',
  resT: 'Résultat', gradeLbl: 'Note', outOf: 'sur 100', copy: 'Copier le rapport', copied: 'Rapport copié dans le presse-papiers.', copyFail: 'Copie automatique impossible : le rapport est affiché et sélectionné ci-dessous, copiez-le avec Ctrl + C.',
  openAll: 'Tout déplier', closeAll: 'Tout replier',
  st: {good: 'bon', warn: 'à améliorer', missing: 'manquant', na: 'sans objet'},
  stPl: {good: n => `${n} bon${n > 1 ? 's' : ''}`, warn: n => `${n} à améliorer`, missing: n => `${n} manquant${n > 1 ? 's' : ''}`},
  sum: {'A+': 'Excellente configuration : toutes les protections essentielles sont en place.', A: 'Très bonne configuration : il ne reste que des détails.', B: 'Bonne base, quelques réglages à affiner.', C: 'Protection partielle : plusieurs en-têtes importants manquent ou sont trop permissifs.', D: 'Protection faible : la plupart des défenses du navigateur manquent ou sont trop permissives.', E: 'Très peu de protections efficaces : la plupart des en-têtes de sécurité manquent ou sont mal réglés.', F: 'Aucune protection utile : le navigateur n’a aucune consigne de sécurité de la part du site.', Fsome: 'Protection inefficace : quelques en-têtes de sécurité sont présents, mais ils sont insuffisants ou mal réglés, et les autres manquent.'},
  empty: 'Aucun en-tête reconnu. Collez des lignes au format Nom: valeur, par exemple content-type: text/html.',
  announce: (g, s, c) => `Analyse terminée. Note ${g}, ${s} sur 100. ${c}.`,
  emptyAnn: 'Aucun en-tête reconnu.',
  url: 'Cet outil ne visite aucun site : il lit seulement les en-têtes que vous collez. Copiez-les depuis votre navigateur (voir plus haut) ou avec cette commande :',
  few: n => `${n ? 'Un seul en-tête reconnu' : 'Aucun en-tête reconnu'} : il en faut au moins 2 pour une note. Collez toute la réponse du serveur.`,
  notes: {
    status: (code, line) => `Ligne d’état lue : ${line}.`,
    redirect: code => `Code ${code} : c’est une redirection. Analysez aussi les en-têtes de la page finale, qui peuvent être différents.`,
    error: code => `Code ${code} : c’est une page d’erreur. Les en-têtes des pages normales peuvent être différents.`,
    multi: (n, d) => `${n} réponses détectées (redirections) : seule la dernière est analysée, ${d} en-tête${d > 1 ? 's' : ''} des précédentes ignoré${d > 1 ? 's' : ''}.`,
    junk: l => `Ligne${l.length > 1 ? 's' : ''} ${l.join(', ')} ignorée${l.length > 1 ? 's' : ''} : pas au format Nom: valeur.`,
    folded: n => `${n} ligne${n > 1 ? 's' : ''} repliée${n > 1 ? 's' : ''} rattachée${n > 1 ? 's' : ''} à l’en-tête précédent.`,
    read: n => `${n} en-tête${n > 1 ? 's' : ''} lu${n > 1 ? 's' : ''}.`,
    truncated: 'Texte très long : seules les 3 000 premières lignes sont lues.'
  },
  howT: 'Comment la note est calculée',
  howL: 'Chaque contrôle rapporte des points. La note vient du pourcentage obtenu sur les contrôles qui s’appliquent :',
  howCols: ['Contrôle', 'Points'],
  howRules: ['Sans cookie dans les en-têtes, le contrôle des cookies est retiré du total (sans objet).',
    'Dans chaque contrôle, une faiblesse retire des points : par exemple, pour la CSP, « unsafe-inline » dans les scripts retire 8 points sur 25.',
    'Bonus : jusqu’à +3 pour Cross-Origin-Opener-Policy et +2 pour un cookie au préfixe __Host- bien posé.',
    'Retrait : −2 si X-XSS-Protection est encore activé.',
    'CORS (Access-Control-Allow-Origin) donne un constat sans points : son bon réglage dépend de ce que la ressource contient.',
    'Non évalués par l’outil : Cross-Origin-Resource-Policy, Cross-Origin-Embedder-Policy et Cache-Control (utile sur les pages après connexion).',
    'Barème : A+ à partir de 95 (et aucun contrôle principal manquant), A dès 85, B dès 70, C dès 55, D dès 40, E dès 25, F en dessous.'],
  bonus: 'bonus', penaltyW: 'retrait', noPts: 'sans points',
  name: {csp: 'Content-Security-Policy', hsts: 'Strict-Transport-Security', xcto: 'X-Content-Type-Options', frame: 'Protection contre le détournement de clic', referrer: 'Referrer-Policy', permissions: 'Permissions-Policy', cookies: 'Cookies (Set-Cookie)', leak: 'Fuite d’informations (Server, X-Powered-By)', cors: 'Partage entre origines (CORS)', coop: 'Cross-Origin-Opener-Policy (bonus)', xxss: 'X-XSS-Protection (obsolète)'},
  sub: {frame: 'X-Frame-Options ou CSP frame-ancestors', cors: 'Access-Control-Allow-Origin, constat sans points'},
  what: {
    csp: 'Indique au navigateur d’où la page a le droit de charger scripts, images, styles ou cadres. C’est la meilleure défense contre l’injection de script (XSS) : même si un attaquant glisse du code dans la page, le navigateur refuse de l’exécuter.',
    hsts: 'Oblige le navigateur à n’utiliser que HTTPS pour ce site pendant la durée indiquée. Cela empêche un attaquant placé sur le réseau (Wi-Fi public, par exemple) de forcer une connexion non chiffrée et de lire ou modifier les échanges.',
    xcto: 'Interdit au navigateur de « deviner » le type d’un fichier. Sans lui, un fichier envoyé comme texte ou image peut être interprété comme un script.',
    frame: 'Empêche un autre site d’afficher le vôtre dans un cadre invisible pour piéger les clics de vos visiteurs (clickjacking) : un bouton « Valider » ou « Supprimer » cliqué à leur insu.',
    referrer: 'Règle ce que le navigateur révèle de l’adresse de la page quand le visiteur suit un lien vers un autre site. Une adresse complète peut contenir des informations privées (identifiant, recherche, jeton).',
    permissions: 'Désactive les fonctions sensibles du navigateur dont le site n’a pas besoin (caméra, micro, position…). Si une publicité ou un script tiers est compromis, il ne pourra pas les demander.',
    cookies: 'Chaque cookie peut porter trois protections : Secure (envoyé seulement en HTTPS), HttpOnly (illisible pour le JavaScript de la page, donc pour un script injecté) et SameSite (pas envoyé depuis un autre site, ce qui limite la falsification de requête, CSRF).',
    leak: 'Annoncer le logiciel du serveur et sa version exacte aide un attaquant à chercher directement les failles connues de cette version. Ce n’est pas une faille en soi, mais un renseignement gratuit.',
    cors: 'Par défaut, le navigateur empêche un autre site de lire les réponses du vôtre. Access-Control-Allow-Origin lève cette barrière pour les origines indiquées : le JavaScript de ces sites peut alors lire le contenu des réponses.',
    coop: 'Isole la fenêtre de votre site des fenêtres ouvertes par d’autres sites. Cela bloque certaines attaques entre onglets et des fuites d’informations par canal auxiliaire.',
    xxss: 'Ancien filtre anti-XSS des navigateurs, abandonné car il pouvait lui-même créer des fuites. Les navigateurs actuels l’ignorent : la CSP le remplace.'
  },
  adviceT: 'Valeur conseillée', currentT: 'Valeur actuelle', findT: 'Constats',
  adviceNote: {
    csp: 'Point de départ à adapter : listez uniquement les domaines dont le site a vraiment besoin, et préférez des nonces ou des empreintes (hash) à « unsafe-inline ». Testez d’abord avec Content-Security-Policy-Report-Only.',
    hsts: 'Ajoutez « preload » seulement quand tous les sous-domaines sont en HTTPS, puis inscrivez le domaine sur la liste de préchargement des navigateurs.',
    frame: 'L’un ou l’autre suffit ; frame-ancestors est la version moderne, X-Frame-Options couvre les très vieux navigateurs.',
    permissions: '() signifie « personne », (self) « seulement ce site ». Ajoutez les autres fonctions inutilisées : payment, usb, bluetooth…',
    cookies: 'HttpOnly ne convient pas à un cookie que le JavaScript de la page doit lire (une préférence d’affichage, par exemple), mais il est indispensable pour un cookie de session.',
    cors: 'Indiquez seulement l’origine qui en a besoin (exemple fictif ci-dessus). « * » n’est acceptable que pour des ressources vraiment publiques, servies sans cookie ni authentification.',
    leak: 'Réglez le serveur pour ne plus annoncer sa version (server_tokens off pour nginx, ServerTokens Prod pour Apache, expose_php = Off pour PHP).'
  },
  cookieCols: ['Cookie (nom seulement)', 'Secure', 'HttpOnly', 'SameSite'], yes: 'oui', no: 'non', ssMissing: 'absent', ssInvalid: 'invalide',
  sev: {good: 'Bon point', warn: 'À améliorer', bad: 'Problème', info: 'À savoir'},
  f: {
    cspMissing: 'Aucune Content-Security-Policy : le navigateur exécute tout script présent dans la page, y compris un script injecté.',
    cspMeta: 'Une CSP peut aussi être posée par une balise <meta> dans la page : elle n’apparaît pas dans les en-têtes, et ne permet pas frame-ancestors.',
    cspReportOnly: 'Seulement Content-Security-Policy-Report-Only : la politique signale les problèmes mais ne bloque rien. Utile pour tester, mais elle ne protège pas encore.',
    cspNoScripts: 'Ni script-src ni default-src : les scripts peuvent venir de n’importe où.',
    cspUnsafeInline: d => `« unsafe-inline » est autorisé pour les scripts (${d}) : un script injecté dans la page serait exécuté. C’est ce qui annule l’essentiel de la protection.`,
    cspInlineIgnored: '« unsafe-inline » est présent, mais un nonce ou une empreinte est aussi indiqué : les navigateurs récents l’ignorent alors (il ne sert qu’aux anciens).',
    cspUnsafeEval: '« unsafe-eval » est autorisé : du texte peut être transformé en code (eval), une porte d’entrée classique pour les injections.',
    cspWild: w => `Sources de scripts trop larges (${w}) : un script pourrait venir de n’importe quel site, voire d’une adresse de type « data: ».`,
    cspStrictDynamic: 'Des sources larges sont listées, mais « strict-dynamic » avec un nonce les fait ignorer par les navigateurs récents.',
    cspScriptsOk: d => `Les scripts sont limités (${d}) sans « unsafe-inline », « unsafe-eval » ni joker.`,
    cspNoDefault: 'Pas de default-src : les types de ressources non listés (polices, cadres, connexions…) ne sont pas limités.',
    cspDefaultOk: 'default-src est défini : il sert de règle par défaut pour tout ce qui n’est pas listé.',
    cspObjectOk: 'object-src vaut « none » : les anciens plugins (Flash, applets) sont bloqués.',
    cspObjectNo: 'object-src n’est pas « none » : les anciens plugins restent autorisés. Ajoutez object-src \'none\'.',
    cspBaseOk: 'base-uri est défini : un attaquant ne peut pas changer l’adresse de base des liens et scripts relatifs.',
    cspBaseNo: 'base-uri manque (il n’hérite pas de default-src) : une balise <base> injectée pourrait rediriger les scripts relatifs.',
    cspFaOk: 'frame-ancestors est défini (voir la protection contre le détournement de clic).',
    cspFaNo: 'frame-ancestors n’est pas défini dans la CSP (voir la protection contre le détournement de clic).',
    cspStyleInline: '« unsafe-inline » est autorisé pour les styles : risque plus faible que pour les scripts, mais à réduire à terme.',
    cspDup: d => `Directive répétée (${d}) : seule la première est prise en compte.`,
    cspMulti: n => `${n} politiques appliquées : le navigateur les respecte toutes, la plus stricte est détaillée ici.`,
    cspAlsoRO: 'Une politique Report-Only existe aussi : elle sert à tester une future règle, sans rien bloquer.',
    hstsMissing: 'Absent : la première visite (ou un lien en http://) peut passer en clair et être détournée. Cet en-tête n’est pris en compte que s’il arrive en HTTPS.',
    hstsInvalid: 'max-age manque ou est mal écrit : le navigateur ignore l’en-tête.',
    hstsZero: 'max-age=0 : cette valeur demande au navigateur d’oublier la règle HTTPS.',
    hstsShort: d => `Durée courte : ${durFull(d, 'fr')}. Visez au moins 6 mois (15552000 secondes), idéalement un an.`,
    hstsAgeOk: d => `Durée suffisante : ${durFull(d, 'fr')}.`,
    hstsSubOk: 'includeSubDomains : les sous-domaines sont aussi forcés en HTTPS.',
    hstsSubNo: 'includeSubDomains manque : un sous-domaine en http:// pourrait servir à poser un cookie piégé.',
    hstsPreOk: 'preload : le domaine peut être inscrit dans la liste intégrée aux navigateurs, protégeant même la toute première visite.',
    hstsPreBad: 'preload est demandé, mais la liste de préchargement exige includeSubDomains et une durée d’au moins un an.',
    hstsPreNo: 'preload est facultatif : il protège dès la première visite, mais engage tous les sous-domaines.',
    xctoMissing: 'Absent : le navigateur peut deviner le type des fichiers.',
    xctoOk: 'nosniff : le navigateur respecte le type déclaré.',
    xctoBad: 'Valeur non reconnue : seule « nosniff » existe.',
    faNone: 'frame-ancestors \'none\' : aucun site ne peut afficher le vôtre dans un cadre.',
    faSome: l => `frame-ancestors limite les sites autorisés à afficher le vôtre dans un cadre : ${l}.`,
    faWild: 'frame-ancestors autorise n’importe quel site : la protection est annulée.',
    xfoOk: v => `X-Frame-Options: ${v} protège l’affichage dans un cadre.`,
    xfoAllow: 'X-Frame-Options ALLOW-FROM est obsolète : les navigateurs actuels l’ignorent. Utilisez frame-ancestors.',
    xfoBad: 'Valeur de X-Frame-Options non reconnue : seules DENY et SAMEORIGIN fonctionnent.',
    faWins: 'Quand frame-ancestors existe, les navigateurs récents ignorent X-Frame-Options.',
    frameMissing: 'Ni X-Frame-Options ni frame-ancestors : le site peut être affiché dans un cadre par n’importe qui.',
    refMissing: 'Absent : les navigateurs récents appliquent strict-origin-when-cross-origin par défaut, mais pas tous. Mieux vaut le dire explicitement.',
    refInvalid: 'Valeur non reconnue : le navigateur garde son réglage par défaut.',
    refOk: v => `${v} : seule l’origine du site (ou rien) est transmise aux autres sites.`,
    refOrigin: v => `${v} : l’origine est envoyée même d’une page HTTPS vers une page HTTP. Préférez strict-origin-when-cross-origin.`,
    refDowngrade: 'no-referrer-when-downgrade : l’adresse complète des pages est envoyée à tous les sites en HTTPS.',
    refUnsafe: 'unsafe-url : l’adresse complète des pages est envoyée à tout le monde, même en clair.',
    ppMissing: 'Absent : les fonctions sensibles restent disponibles pour tout script de la page qui les demande.',
    ppOld: 'Seulement Feature-Policy, l’ancien nom : les navigateurs actuels attendent Permissions-Policy.',
    ppOk: l => `Restreint : ${l}.`,
    ppOpen: l => `Ouvert à tous les sites (*) : ${l}.`,
    ppUnset: l => `Non réglé : ${l}.`,
    ckEmpty: 'Aucun cookie dans ces en-têtes : rien à vérifier ici.',
    ckNone: l => `SameSite=None (envoyé depuis d’autres sites) : ${l}. Justifié seulement pour un usage intégré à d’autres sites.`,
    ckNoSecure: l => `Sans Secure (peut partir en clair) : ${l}.`,
    ckNoHttpOnly: l => `Sans HttpOnly (lisible par un script injecté) : ${l}.`,
    ckNoSameSite: l => `Sans SameSite valable : ${l}. Chrome et Edge appliquent alors Lax par défaut, pas tous les navigateurs.`,
    ckNoneNoSecure: l => `SameSite=None sans Secure : ${l}. Les navigateurs rejettent ce cookie.`,
    ckBadPrefix: l => `Préfixe mal respecté (le navigateur refuse le cookie) : ${l}. __Host- exige Secure, Path=/ et aucun Domain ; __Secure- exige Secure.`,
    ckAllOk: n => n > 1 ? `Les ${n} cookies ont Secure, HttpOnly et SameSite.` : 'Le cookie a Secure, HttpOnly et SameSite.',
    ckHost: 'Bonus : préfixe __Host- bien utilisé (cookie lié à ce seul domaine, impossible à écraser depuis un sous-domaine).',
    srvVer: v => `Server annonce une version : « ${v} ».`,
    srvOk: v => `Server annonce le logiciel (« ${v} ») mais pas sa version : acceptable.`,
    xpb: v => `X-Powered-By révèle la technologie utilisée : « ${v} ». Cet en-tête ne sert à rien au visiteur.`,
    xpbVer: v => `X-Powered-By révèle la technologie et sa version : « ${v} ».`,
    aspVer: v => `La version du cadriciel est annoncée : « ${v} ».`,
    leakNone: 'Aucun en-tête n’annonce le logiciel ou sa version.',
    corsAbsent: 'Absent : comportement par défaut, les autres sites ne peuvent pas lire les réponses de celui-ci.',
    corsWild: 'Access-Control-Allow-Origin: * autorise n’importe quel site à lire les réponses. Acceptable seulement pour des ressources vraiment publiques, servies sans authentification ; à éviter sur une page ou une API qui renvoie des données propres à un utilisateur.',
    corsWildCred: '« * » avec Access-Control-Allow-Credentials: true : les navigateurs refusent cette combinaison, les requêtes avec cookies échouent donc.',
    corsNull: 'Access-Control-Allow-Origin: null : l’origine « null » peut être obtenue par n’importe quel site (cadre isolé, fichier local). Ne l’utilisez pas.',
    corsOne: v => `Seule l’origine indiquée peut lire les réponses : ${v}.`,
    corsCred: 'Access-Control-Allow-Credentials: true : cette origine peut lire les réponses avec les cookies du visiteur. Vérifiez qu’elle est de confiance et que l’origine renvoyée n’est pas simplement recopiée de la requête.',
    coopMissing: 'Absent : facultatif, mais recommandé pour isoler la fenêtre du site.',
    coopOk: 'same-origin : la fenêtre est isolée des autres sites.',
    coopPopups: v => `${v} : isolation partielle, qui garde le lien avec les fenêtres que le site ouvre lui-même (connexion par un service tiers, par exemple).`,
    coopWeak: v => `${v} : aucune isolation.`,
    xxssAbsent: 'Absent : c’est très bien, le filtre est obsolète.',
    xxssZero: 'Valeur 0 : le filtre est désactivé, c’est la recommandation actuelle.',
    xxssOn: 'Le filtre est activé : il est obsolète et a pu créer des fuites dans d’anciens navigateurs. Mettez 0 ou retirez l’en-tête, et comptez sur la CSP.',
    oldHeaders: l => `Autres en-têtes obsolètes présents, à retirer : ${l}.`
  },
  reportH: 'Analyse des en-têtes de sécurité', reportFoot: 'Analyse faite localement à partir des en-têtes collés : aucune requête n’a été envoyée.',
  lessons: 'À retenir', lessonsL: ['Les en-têtes de sécurité ne corrigent pas une faille : ils limitent ce qu’un attaquant peut en faire dans le navigateur.',
    'La Content-Security-Policy et HSTS sont les deux réglages qui protègent le plus.',
    'Testez toute nouvelle règle en mode Report-Only ou sur un site de test avant de l’appliquer.',
    'Les cookies de session doivent toujours être Secure, HttpOnly et SameSite.'],
  vulns: 'Voir le cycle de gestion des vulnérabilités'
 },
 en: {
  K: 'Toolbox', T: 'Security headers checker',
  Lead: 'Paste the HTTP response headers of a site you run: the tool explains, header by header, what protects your visitors and what is missing. It contacts no site: it only reads the pasted text, in your browser.',
  back: '← All tools', label: 'HTTP response headers',
  hint: 'One header per line, as Name: value. The status line (HTTP/1.1 200 OK) is optional. Ctrl + Enter runs the check.',
  ph: 'HTTP/2 200\ncontent-type: text/html; charset=utf-8\nstrict-transport-security: max-age=31536000\n…',
  run: 'Check', clear: 'Clear', exK: 'Load a fictional example', ex: {bad: 'Poorly protected site', mid: 'Average site', good: 'Well protected site'},
  local: 'Nothing is sent or saved: the check runs in this page.',
  helpT: 'Where do I find my site’s headers?',
  help: ['Open your site in the browser, then the developer tools (F12, or Cmd + Option + I on a Mac).',
    'Go to the Network tab and reload the page.',
    'Click the first request in the list: the one for the page document.',
    'Under Headers, in the Response Headers section, switch on the Raw view if offered, then copy everything here.'],
  curl: 'From a terminal, this command prints the headers (it sends a HEAD request; some servers answer a real visit slightly differently):',
  rule: 'Only examine sites you own or are authorised to assess.',
  rule2: 'Headers can contain session cookies: the tool only shows their names and keeps nothing, but don’t paste them anywhere else.',
  resT: 'Result', gradeLbl: 'Grade', outOf: 'out of 100', copy: 'Copy the report', copied: 'Report copied to the clipboard.', copyFail: 'Automatic copy is not available: the report is shown and selected below, copy it with Ctrl + C.',
  openAll: 'Expand all', closeAll: 'Collapse all',
  st: {good: 'good', warn: 'needs work', missing: 'missing', na: 'not applicable'},
  stPl: {good: n => `${n} good`, warn: n => `${n} need${n > 1 ? '' : 's'} work`, missing: n => `${n} missing`},
  sum: {'A+': 'Excellent setup: every essential protection is in place.', A: 'Very good setup: only details remain.', B: 'A good base, with a few settings to fine-tune.', C: 'Partial protection: several important headers are missing or too permissive.', D: 'Weak protection: most of the browser’s defences are missing or too permissive.', E: 'Very little effective protection: most security headers are missing or poorly set.', F: 'No useful protection: the browser gets no security instructions from the site.', Fsome: 'Ineffective protection: a few security headers are present, but they are insufficient or poorly set, and the others are missing.'},
  empty: 'No header recognised. Paste lines formatted as Name: value, for example content-type: text/html.',
  announce: (g, s, c) => `Check complete. Grade ${g}, ${s} out of 100. ${c}.`,
  emptyAnn: 'No header recognised.',
  url: 'This tool does not visit any site: it only reads the headers you paste. Copy them from your browser (see above) or with this command:',
  few: n => `${n ? 'Only one header recognised' : 'No header recognised'}: at least 2 are needed for a grade. Paste the server’s whole response.`,
  notes: {
    status: (code, line) => `Status line read: ${line}.`,
    redirect: code => `Code ${code}: this is a redirect. Also check the headers of the final page, which may differ.`,
    error: code => `Code ${code}: this is an error page. Normal pages may send different headers.`,
    multi: (n, d) => `${n} responses detected (redirects): only the last one is checked, ${d} header${d > 1 ? 's' : ''} from the earlier ones ignored.`,
    junk: l => `Line${l.length > 1 ? 's' : ''} ${l.join(', ')} ignored: not formatted as Name: value.`,
    folded: n => `${n} folded line${n > 1 ? 's' : ''} joined to the previous header.`,
    read: n => `${n} header${n > 1 ? 's' : ''} read.`,
    truncated: 'Very long text: only the first 3,000 lines are read.'
  },
  howT: 'How the grade is calculated',
  howL: 'Each check earns points. The grade comes from the percentage earned on the checks that apply:',
  howCols: ['Check', 'Points'],
  howRules: ['With no cookie in the headers, the cookie check is left out of the total (not applicable).',
    'Within each check, a weakness costs points: for the CSP, for instance, “unsafe-inline” for scripts costs 8 points out of 25.',
    'Bonus: up to +3 for Cross-Origin-Opener-Policy and +2 for a correctly set cookie with the __Host- prefix.',
    'Deduction: −2 if X-XSS-Protection is still switched on.',
    'CORS (Access-Control-Allow-Origin) gets a finding without points: the right setting depends on what the resource holds.',
    'Not assessed by the tool: Cross-Origin-Resource-Policy, Cross-Origin-Embedder-Policy and Cache-Control (useful on signed-in pages).',
    'Scale: A+ from 95 (and no main check missing), A from 85, B from 70, C from 55, D from 40, E from 25, F below.'],
  bonus: 'bonus', penaltyW: 'deduction', noPts: 'no points',
  name: {csp: 'Content-Security-Policy', hsts: 'Strict-Transport-Security', xcto: 'X-Content-Type-Options', frame: 'Clickjacking protection', referrer: 'Referrer-Policy', permissions: 'Permissions-Policy', cookies: 'Cookies (Set-Cookie)', leak: 'Information leakage (Server, X-Powered-By)', cors: 'Cross-origin sharing (CORS)', coop: 'Cross-Origin-Opener-Policy (bonus)', xxss: 'X-XSS-Protection (obsolete)'},
  sub: {frame: 'X-Frame-Options or CSP frame-ancestors', cors: 'Access-Control-Allow-Origin, finding without points'},
  what: {
    csp: 'Tells the browser where the page may load scripts, images, styles or frames from. It is the best defence against script injection (XSS): even if an attacker slips code into the page, the browser refuses to run it.',
    hsts: 'Forces the browser to use only HTTPS for this site for the given time. This stops an attacker on the network (public Wi-Fi, for example) from forcing an unencrypted connection to read or change the traffic.',
    xcto: 'Stops the browser from “guessing” a file’s type. Without it, a file sent as text or an image could be run as a script.',
    frame: 'Stops another site from showing yours in an invisible frame to hijack your visitors’ clicks (clickjacking): a “Confirm” or “Delete” button clicked without their knowledge.',
    referrer: 'Controls what the browser reveals of the page address when a visitor follows a link to another site. A full address can hold private information (an identifier, a search, a token).',
    permissions: 'Switches off sensitive browser features the site does not need (camera, microphone, location…). If an ad or third-party script is compromised, it cannot ask for them.',
    cookies: 'Each cookie can carry three protections: Secure (sent over HTTPS only), HttpOnly (unreadable by the page’s JavaScript, so by an injected script) and SameSite (not sent from another site, which limits cross-site request forgery, CSRF).',
    leak: 'Announcing the server software and its exact version helps an attacker look up the known flaws of that version directly. It is not a flaw in itself, but free intelligence.',
    cors: 'By default, the browser stops another site from reading your site’s responses. Access-Control-Allow-Origin lifts that barrier for the listed origins: those sites’ JavaScript can then read the content of the responses.',
    coop: 'Isolates your site’s window from windows opened by other sites. This blocks some cross-tab attacks and side-channel information leaks.',
    xxss: 'An old browser anti-XSS filter, dropped because it could itself create leaks. Current browsers ignore it: the CSP replaces it.'
  },
  adviceT: 'Suggested value', currentT: 'Current value', findT: 'Findings',
  adviceNote: {
    csp: 'A starting point to adapt: list only the domains the site really needs, and prefer nonces or hashes to “unsafe-inline”. Try it first with Content-Security-Policy-Report-Only.',
    hsts: 'Add “preload” only once every subdomain is on HTTPS, then submit the domain to the browsers’ preload list.',
    frame: 'Either one is enough; frame-ancestors is the modern form, X-Frame-Options covers very old browsers.',
    permissions: '() means “nobody”, (self) “this site only”. Add the other features you do not use: payment, usb, bluetooth…',
    cookies: 'HttpOnly does not suit a cookie the page’s JavaScript must read (a display preference, for example), but it is essential for a session cookie.',
    cors: 'List only the origin that needs it (fictional example above). “*” is only acceptable for truly public resources, served without cookies or authentication.',
    leak: 'Set the server not to announce its version (server_tokens off for nginx, ServerTokens Prod for Apache, expose_php = Off for PHP).'
  },
  cookieCols: ['Cookie (name only)', 'Secure', 'HttpOnly', 'SameSite'], yes: 'yes', no: 'no', ssMissing: 'missing', ssInvalid: 'invalid',
  sev: {good: 'Good point', warn: 'Needs work', bad: 'Problem', info: 'Good to know'},
  f: {
    cspMissing: 'No Content-Security-Policy: the browser runs any script in the page, including an injected one.',
    cspMeta: 'A CSP can also be set with a <meta> tag in the page: it does not show in the headers, and it cannot set frame-ancestors.',
    cspReportOnly: 'Only Content-Security-Policy-Report-Only: the policy reports problems but blocks nothing. Useful for testing, but it does not protect yet.',
    cspNoScripts: 'Neither script-src nor default-src: scripts may come from anywhere.',
    cspUnsafeInline: d => `“unsafe-inline” is allowed for scripts (${d}): a script injected into the page would run. This cancels most of the protection.`,
    cspInlineIgnored: '“unsafe-inline” is present, but a nonce or hash is also given: recent browsers then ignore it (it only serves old ones).',
    cspUnsafeEval: '“unsafe-eval” is allowed: text can be turned into code (eval), a classic way in for injections.',
    cspWild: w => `Script sources too broad (${w}): a script could come from any site, or even a “data:” address.`,
    cspStrictDynamic: 'Broad sources are listed, but “strict-dynamic” with a nonce makes recent browsers ignore them.',
    cspScriptsOk: d => `Scripts are restricted (${d}) with no “unsafe-inline”, “unsafe-eval” or wildcard.`,
    cspNoDefault: 'No default-src: resource types that are not listed (fonts, frames, connections…) are not restricted.',
    cspDefaultOk: 'default-src is set: it is the default rule for everything not listed.',
    cspObjectOk: 'object-src is “none”: old plug-ins (Flash, applets) are blocked.',
    cspObjectNo: 'object-src is not “none”: old plug-ins are still allowed. Add object-src \'none\'.',
    cspBaseOk: 'base-uri is set: an attacker cannot change the base address of relative links and scripts.',
    cspBaseNo: 'base-uri is missing (it does not inherit from default-src): an injected <base> tag could redirect relative scripts.',
    cspFaOk: 'frame-ancestors is set (see clickjacking protection).',
    cspFaNo: 'frame-ancestors is not set in the CSP (see clickjacking protection).',
    cspStyleInline: '“unsafe-inline” is allowed for styles: a lower risk than for scripts, but worth reducing over time.',
    cspDup: d => `Repeated directive (${d}): only the first one counts.`,
    cspMulti: n => `${n} enforced policies: the browser applies them all; the strictest one is detailed here.`,
    cspAlsoRO: 'A Report-Only policy is also present: it tests a future rule without blocking anything.',
    hstsMissing: 'Missing: the first visit (or an http:// link) can go unencrypted and be hijacked. This header only counts when it arrives over HTTPS.',
    hstsInvalid: 'max-age is missing or malformed: the browser ignores the header.',
    hstsZero: 'max-age=0: this value tells the browser to forget the HTTPS rule.',
    hstsShort: d => `Short duration: ${durFull(d, 'en')}. Aim for at least 6 months (15552000 seconds), ideally a year.`,
    hstsAgeOk: d => `Long enough: ${durFull(d, 'en')}.`,
    hstsSubOk: 'includeSubDomains: subdomains are forced to HTTPS too.',
    hstsSubNo: 'includeSubDomains is missing: an http:// subdomain could be used to plant a rigged cookie.',
    hstsPreOk: 'preload: the domain can be added to the list built into browsers, protecting even the very first visit.',
    hstsPreBad: 'preload is requested, but the preload list requires includeSubDomains and a duration of at least one year.',
    hstsPreNo: 'preload is optional: it protects from the first visit, but commits every subdomain.',
    xctoMissing: 'Missing: the browser may guess file types.',
    xctoOk: 'nosniff: the browser respects the declared type.',
    xctoBad: 'Unrecognised value: “nosniff” is the only one.',
    faNone: 'frame-ancestors \'none\': no site can show yours in a frame.',
    faSome: l => `frame-ancestors limits which sites may show yours in a frame: ${l}.`,
    faWild: 'frame-ancestors allows any site: the protection is cancelled.',
    xfoOk: v => `X-Frame-Options: ${v} protects against framing.`,
    xfoAllow: 'X-Frame-Options ALLOW-FROM is obsolete: current browsers ignore it. Use frame-ancestors.',
    xfoBad: 'Unrecognised X-Frame-Options value: only DENY and SAMEORIGIN work.',
    faWins: 'When frame-ancestors is present, recent browsers ignore X-Frame-Options.',
    frameMissing: 'Neither X-Frame-Options nor frame-ancestors: anyone can show the site in a frame.',
    refMissing: 'Missing: recent browsers default to strict-origin-when-cross-origin, but not all of them. Better to say it explicitly.',
    refInvalid: 'Unrecognised value: the browser keeps its default.',
    refOk: v => `${v}: only the site’s origin (or nothing) is passed to other sites.`,
    refOrigin: v => `${v}: the origin is sent even from an HTTPS page to an HTTP one. Prefer strict-origin-when-cross-origin.`,
    refDowngrade: 'no-referrer-when-downgrade: the full page address is sent to every HTTPS site.',
    refUnsafe: 'unsafe-url: the full page address is sent to everyone, even unencrypted.',
    ppMissing: 'Missing: sensitive features stay available to any script in the page that asks for them.',
    ppOld: 'Only Feature-Policy, the old name: current browsers expect Permissions-Policy.',
    ppOk: l => `Restricted: ${l}.`,
    ppOpen: l => `Open to every site (*): ${l}.`,
    ppUnset: l => `Not set: ${l}.`,
    ckEmpty: 'No cookie in these headers: nothing to check here.',
    ckNone: l => `SameSite=None (sent from other sites): ${l}. Only justified for use embedded in other sites.`,
    ckNoSecure: l => `Without Secure (may travel unencrypted): ${l}.`,
    ckNoHttpOnly: l => `Without HttpOnly (readable by an injected script): ${l}.`,
    ckNoSameSite: l => `Without a valid SameSite: ${l}. Chrome and Edge then default to Lax, not every browser does.`,
    ckNoneNoSecure: l => `SameSite=None without Secure: ${l}. Browsers reject this cookie.`,
    ckBadPrefix: l => `Prefix rules not met (the browser refuses the cookie): ${l}. __Host- requires Secure, Path=/ and no Domain; __Secure- requires Secure.`,
    ckAllOk: n => n > 1 ? `All ${n} cookies have Secure, HttpOnly and SameSite.` : 'The cookie has Secure, HttpOnly and SameSite.',
    ckHost: 'Bonus: __Host- prefix used correctly (cookie bound to this exact domain, cannot be overwritten from a subdomain).',
    srvVer: v => `Server announces a version: “${v}”.`,
    srvOk: v => `Server names the software (“${v}”) but not its version: acceptable.`,
    xpb: v => `X-Powered-By reveals the technology in use: “${v}”. This header is of no use to visitors.`,
    xpbVer: v => `X-Powered-By reveals the technology and its version: “${v}”.`,
    aspVer: v => `The framework version is announced: “${v}”.`,
    leakNone: 'No header announces the software or its version.',
    corsAbsent: 'Missing: default behaviour, other sites cannot read this site’s responses.',
    corsWild: 'Access-Control-Allow-Origin: * lets any site read the responses. Only acceptable for truly public resources served without authentication; avoid it on a page or API that returns user-specific data.',
    corsWildCred: '“*” with Access-Control-Allow-Credentials: true: browsers reject this combination, so requests with cookies fail.',
    corsNull: 'Access-Control-Allow-Origin: null: any site can obtain the “null” origin (sandboxed frame, local file). Do not use it.',
    corsOne: v => `Only the listed origin can read the responses: ${v}.`,
    corsCred: 'Access-Control-Allow-Credentials: true: this origin can read the responses with the visitor’s cookies. Check that it is trusted and that the returned origin is not simply copied from the request.',
    coopMissing: 'Missing: optional, but recommended to isolate the site’s window.',
    coopOk: 'same-origin: the window is isolated from other sites.',
    coopPopups: v => `${v}: partial isolation, keeping the link to windows the site opens itself (signing in through a third-party service, for example).`,
    coopWeak: v => `${v}: no isolation.`,
    xxssAbsent: 'Missing: that is fine, the filter is obsolete.',
    xxssZero: 'Value 0: the filter is switched off, which is the current advice.',
    xxssOn: 'The filter is switched on: it is obsolete and could create leaks in old browsers. Set 0 or remove the header, and rely on the CSP.',
    oldHeaders: l => `Other obsolete headers present, to remove: ${l}.`
  },
  reportH: 'Security headers check', reportFoot: 'Check run locally from the pasted headers: no request was sent.',
  lessons: 'Key points', lessonsL: ['Security headers do not fix a flaw: they limit what an attacker can do with it in the browser.',
    'The Content-Security-Policy and HSTS are the two settings that protect the most.',
    'Try any new rule in Report-Only mode or on a test site before enforcing it.',
    'Session cookies should always be Secure, HttpOnly and SameSite.'],
  vulns: 'See the vulnerability management lifecycle'
 }
};
const tr = v => typeof v === 'function' ? (...a) => typo(v(...a)) : Array.isArray(v) ? v.map(typo) : typo(v);
const s = k => tr(S[L()][k]);
const sub = (k, x) => tr(S[L()][k][x]);
const sep = () => L() === 'fr' ? '\u00a0: ' : ': ';

/* État gardé en mémoire seulement (jamais dans le stockage du navigateur : le texte peut contenir des cookies) */
const STATE = {text: '', done: false};
const ST_CLS = {good: 'c1', warn: 'c2', missing: 'c4', na: 'c0'};
const gradeCls = g => !g ? 'c0' : /^[AB]/.test(g) ? 'c1' : g === 'C' ? 'c2' : g === 'D' ? 'c3' : 'c4';
const pts = c => c.status === 'na' || c.info ? '—' : c.penalty ? (c.pts ? '−' + (-c.pts) : '0') : c.bonus ? '+' + c.pts : `${c.pts} / ${c.max}`;

/* lot F6 : gabarit unique (v2/outil.js) : verdict en mot + icône, 1 à 3 actions ; calcul inchangé */
const F6 = {
 fr: {w: g => `Note ${g}`, todo: [['Commencez par les protections marquées « manquant » : chaque fiche ci-dessus donne la ligne à ajouter.'],
   ['Essayez d’abord une politique CSP en mode Content-Security-Policy-Report-Only : une politique trop stricte peut casser des pages.'],
   ['Ces en-têtes limitent les dégâts mais ne corrigent pas une faille : gardez aussi vos logiciels à jour.', '#outil-vulns', 'Prioriser une faille']]},
 en: {w: g => `Grade ${g}`, todo: [['Start with the protections marked “missing”: each item above gives the line to add.'],
   ['Try a CSP first in Content-Security-Policy-Report-Only mode: a policy that is too strict can break pages.'],
   ['These headers limit the damage but do not fix a flaw: keep your software up to date too.', '#outil-vulns', 'Prioritise a flaw']]}
};
const f6 = k => F6[L() === 'en' ? 'en' : 'fr'][k];
function view(){
  const ex = s('ex'), help = s('help');
  return CY.tpage('outil-entetes', s('T'), s('Lead'), [
  `<div class="se-help"><h3 id="se-help-h">${s('helpT')}</h3>
    <ol>${help.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <p>${esc(s('curl'))}</p><pre class="se-cmd mono"><code>curl -I https://www.example.com</code></pre>
    <p class="se-rule"><strong>${esc(s('rule'))}</strong> ${esc(s('rule2'))}</p></div>`,
  `<div class="panelbox se">
    <label for="se-in">${s('label')}</label>
    <p class="note" id="se-hint">${s('hint')}</p>
    <textarea id="se-in" rows="6" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="200000" aria-describedby="se-hint se-local" placeholder="${esc(s('ph'))}">${esc(STATE.text)}</textarea>
    <div id="se-errbox"></div>
    <div class="btns c-t6-bar"><button type="button" class="glowb" id="se-run" data-t6-main>${s('run')}</button><button type="button" class="alt" id="se-clear">${s('clear')}</button></div>
    <div class="se-ex" role="group" aria-labelledby="se-exk"><span class="kicker" id="se-exk">${s('exK')}</span><div class="btns">${['bad', 'mid', 'good'].map(k => `<button type="button" class="alt" data-ex="${k}">${ex[k]}</button>`).join('')}</div></div>
    <p class="note" id="se-local">${s('local')}</p></div>`,
  `<div id="se-an"></div>`,
  `<p class="se-sr" id="se-live" role="status" aria-live="polite"></p><div id="se-out"></div><div id="se-none">${CY.tpEmpty()}</div>`,
  `${howTable()}<div id="ap-slot" data-dyn></div><div id="se-int"></div>`,
  `<div id="se-act"></div><div class="box"><span class="kicker">${s('lessons')}</span><ul>${s('lessonsL').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`], {todo: f6('todo')});
}

function notes(p){
  const N = k => sub('notes', k), out = [];
  if (p.status){
    const line = `${p.status.proto} ${p.status.code}${p.status.reason ? ' ' + p.status.reason : ''}`;
    out.push(N('status')(p.status.code, line));
    if (p.status.code >= 300 && p.status.code < 400) out.push(N('redirect')(p.status.code));
    else if (p.status.code >= 400) out.push(N('error')(p.status.code));
  }
  if (p.responses > 1) out.push(N('multi')(p.responses, p.dropped));
  out.push(N('read')(p.headers.length));
  if (p.folded) out.push(N('folded')(p.folded));
  if (p.junk.length){ const j = p.junk.length > 12 ? [...p.junk.slice(0, 12), '…'] : p.junk; out.push(N('junk')(j)); }
  if (p.truncated) out.push(N('truncated'));
  return out;
}
const fText = x => { const v = sub('f', x.code); return typeof v === 'function' ? v(x.p) : v; };
/* F avec des protections présentes : « présentes mais insuffisantes », pas « aucune » */
const sumKey = r => r.grade === 'F' && r.present && r.present.length ? 'Fsome' : r.grade;
const countLine = r => ['good', 'warn', 'missing'].filter(k => r.counts[k]).map(k => sub('stPl', k)(r.counts[k])).join(', ');

function cookieTable(list){
  const C = s('cookieCols'), yn = b => `<span class="pill ${b ? 'c1' : 'c4'}">${b ? s('yes') : s('no')}</span>`;
  const ss = x => x.samesite === 'strict' || x.samesite === 'lax' ? `<span class="pill c1">${cap(x.samesite)}</span>` : x.samesite === 'none' ? `<span class="pill ${x.secure ? 'c2' : 'c4'}">None</span>` : `<span class="pill c4">${x.samesite === 'invalid' ? s('ssInvalid') : s('ssMissing')}</span>`;
  return `<table class="stack se-ck"><thead><tr>${C.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${list.map(x => `<tr><td class="mono">${esc(x.name || '?')}</td><td>${yn(x.secure)}</td><td>${yn(x.httponly)}</td><td>${ss(x)}</td></tr>`).join('')}</tbody></table>`;
}
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
const trunc = (v, n = 400) => v.length > n ? v.slice(0, n - 1) + '…' : v;

function item(c){
  const name = sub('name', c.id), sb = S[L()].sub[c.id] ? sub('sub', c.id) : '', note = S[L()].adviceNote[c.id] ? sub('adviceNote', c.id) : '';
  const adv = adviceOf(c.id), hdr = HEADER[c.id];
  const advText = hdr && !adv.includes(':') ? `${hdr}: ${adv}` : adv;
  return `<li><details class="se-item st-${c.status}"><summary><span class="se-n"><b>${esc(name)}</b>${sb ? `<small>${esc(sb)}</small>` : ''}</span><span class="se-meta"><span class="pill ${ST_CLS[c.status]}">${s('st')[c.status]}</span><span class="se-pts mono">${esc(pts(c))}${c.bonus ? ` <small>${s('bonus')}</small>` : c.info ? ` <small>${s('noPts')}</small>` : c.penalty && c.pts ? ` <small>${s('penaltyW')}</small>` : ''}</span></span></summary>
   <div class="se-body"><p>${esc(sub('what', c.id))}</p>
   <h3 class="se-h3">${s('findT')}</h3><ul class="se-f">${c.f.map(x => `<li class="sv-${x.sev}"><span class="se-sr">${s('sev')[x.sev]}${sep()}</span>${esc(fText(x))}</li>`).join('')}</ul>
   ${c.cookies && c.cookies.length ? cookieTable(c.cookies) : ''}
   ${c.value ? `<h3 class="se-h3">${s('currentT')}</h3><pre class="se-val mono"><code>${esc(trunc(c.value))}</code></pre>` : ''}
   ${c.status !== 'good' || c.id === 'csp' ? `<h3 class="se-h3">${s('adviceT')}</h3><pre class="se-val se-adv mono"><code>${esc(advText)}</code></pre>${note ? `<p class="note">${esc(note)}</p>` : ''}` : ''}
   </div></details></li>`;
}

function howTable(){
  const rows = Core.MAIN.map(id => [sub('name', id), ({csp: 25, hsts: 20, xcto: 10, frame: 10, referrer: 10, permissions: 5, cookies: 15, leak: 5})[id]]);
  return `<details class="se-how"><summary>${s('howT')}</summary><div class="se-body"><p>${esc(s('howL'))}</p>
   <table class="se-how-t"><thead><tr>${s('howCols').map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(([n, m]) => `<tr><td>${esc(n)}</td><td class="mono">${m}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="mono"><b>100</b></td></tr></tbody></table>
   <ul>${s('howRules').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></details>`;
}

let LAST = null;
/* zones du gabarit : analyse, résultat, interprétation, action ; « null » les vide (état initial) */
function zones(an, res, int, act){
  [['#se-an', an], ['#se-out', res], ['#se-int', int], ['#se-act', act]].forEach(([k, h]) => { const el = $(k); if (el) el.innerHTML = h || ''; });
  const n = $('#se-none'); if (n) n.hidden = !!res;
}
function analyse(announce){
  const ta = $('#se-in'); if (!ta) return;
  STATE.text = ta.value;
  const r = LAST = Core.analyse(ta.value);
  STATE.done = true;
  const err = $('#se-errbox');
  if (r.empty || r.few){
    /* état « erreur » : message relié au champ, notes de lecture dessous */
    const u = r.url ? (/^https?:\/\//i.test(ta.value.trim()) ? ta.value.trim().split(/\s+/)[0] : 'https://' + ta.value.trim().split(/\s+/)[0]) : '';
    const msg = r.url ? `${esc(s('url'))}<br><code class="mono">curl -I ${esc(u)}</code>` : r.few ? esc(s('few')(r.known)) : esc(s('empty'));
    err.innerHTML = CY.tpAlert('err', 'se-err', msg) + (!r.url && r.parsed.junk.length ? `<ul class="se-notes note">${notes(r.parsed).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    CY.tpField(ta, 'se-err', true); zones(); CY.tstate('erreur');
    if (announce) live(r.url ? s('url') : r.few ? s('few')(r.known) : s('emptyAnn'));
    return;
  }
  err.innerHTML = ''; CY.tpField(ta, 'se-err', false);
  const g = r.grade, cl = countLine(r);
  zones(`<ul class="se-notes note">${notes(r.parsed).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`,
   `<section class="se-res" id="se-res-h" aria-label="${esc(s('resT'))}">
   <div class="result se-sum"><p class="se-grade ${gradeCls(g)}"><span class="se-sr">${s('gradeLbl')} </span>${g}</p>
    <div class="se-sum-t"><p class="se-score"><b>${r.score}</b> <span class="muted">${s('outOf')}</span></p><p class="se-line">${esc(sub('sum', sumKey(r)))}</p><p class="note">${esc(cl)}</p></div></div></section>`,
   `<div class="btns se-tools"><button type="button" class="alt" id="se-all" aria-controls="se-list">${s('openAll')}</button></div>
   <ul class="se-list" id="se-list">${r.checks.map(item).join('')}</ul>`,
   `<div class="btns"><button type="button" class="alt" id="se-copy">${s('copy')}</button></div>
   <p class="se-sr" id="se-copy-live" role="status" aria-live="polite"></p>
   <textarea id="se-report" class="se-report mono" rows="10" readonly hidden aria-label="${esc(s('copy'))}"></textarea>`);
  $('#se-copy').addEventListener('click', copy);
  $('#se-all').addEventListener('click', toggleAll);
  CY.tstate('ok');
  CY.tverdict(/^[AB]/.test(g) ? 'ok' : g === 'C' ? 'warn' : 'bad', f6('w')(g), esc(sub('sum', sumKey(r))));
  if (announce) live(s('announce')(g, r.score, cl));
}
function live(msg){ const el = $('#se-live'); if (!el) return; el.textContent = ''; setTimeout(() => { if (document.body.contains(el)) el.textContent = msg; }, 60); }
function toggleAll(){
  const items = [...document.querySelectorAll('#se-list details')], open = !items.every(d => d.open);
  items.forEach(d => { d.open = open; });
  $('#se-all').textContent = open ? s('closeAll') : s('openAll');
}

/* Rapport en texte brut : noms des cookies seulement, jamais leurs valeurs */
function report(r){
  const site = CY.S('nomSite');
  const lines = [site ? `${s('reportH')} · ${site}` : s('reportH'), '', `${s('gradeLbl')}${sep()}${r.grade} (${r.score}/100)`, sub('sum', sumKey(r)), countLine(r), ''];
  notes(r.parsed).forEach(x => lines.push('· ' + x));
  lines.push('');
  r.checks.forEach(c => {
    lines.push(`[${s('st')[c.status]}] ${sub('name', c.id)} (${pts(c)})`);
    c.f.forEach(x => lines.push('  - ' + fText(x)));
    if (c.cookies && c.cookies.length) c.cookies.forEach(x => lines.push(`  · ${x.name || '?'}${sep()}Secure ${x.secure ? s('yes') : s('no')}, HttpOnly ${x.httponly ? s('yes') : s('no')}, SameSite ${x.samesite ? (x.samesite === 'invalid' ? s('ssInvalid') : cap(x.samesite)) : s('ssMissing')}`));
    if (c.value) lines.push(`  ${s('currentT')}${sep()}${trunc(c.value)}`);
    if (c.status !== 'good' || c.id === 'csp'){
      const adv = adviceOf(c.id), hdr = HEADER[c.id];
      lines.push(`  ${s('adviceT')}${sep()}${(hdr && !adv.includes(':') ? `${hdr}: ${adv}` : adv).replace(/\n/g, ' | ')}`);
    }
    lines.push('');
  });
  lines.push(s('reportFoot'));
  return lines.join('\n');
}
function copy(){
  if (!LAST || LAST.empty) return;
  const txt = report(LAST), msg = $('#se-copy-live'), ta = $('#se-report');
  const fail = () => { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); msg.textContent = s('copyFail'); };
  msg.textContent = '';
  if (navigator.clipboard && window.isSecureContext){
    navigator.clipboard.writeText(txt).then(() => { ta.hidden = true; msg.textContent = s('copied'); }, fail);
  } else fail();
}

function init(){
  const ta = $('#se-in');
  ta.addEventListener('input', () => { STATE.text = ta.value; });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); analyse(true); } });
  $('#se-run').addEventListener('click', () => analyse(true));
  $('#se-clear').addEventListener('click', () => { ta.value = ''; STATE.text = ''; STATE.done = false; LAST = null; $('#se-errbox').innerHTML = ''; CY.tpField(ta, 'se-err', false); zones(); CY.tstate('vide'); live(''); ta.focus(); });
  document.querySelector('.se-ex').addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (!b) return; ta.value = EXAMPLES[b.dataset.ex]; analyse(true); });
  if (STATE.done && STATE.text.trim()) analyse(false);
}
CY.route('outil-entetes', view, init);
})();
