/* Tests de la « Radiographie d’un email suspect » (tool-radiographie.js), sans dépendance.
   Lancer depuis la racine du site : node tests/radiographie.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../tool-radiographie.js', import.meta.url), 'utf8');
/* 1) le cœur seul, sans window ni CY */
const ctx = {TextDecoder, TextEncoder}; vm.createContext(ctx); vm.runInContext(src, ctx);
const X = ctx.MailXray;
assert.ok(X && typeof X.analyse === 'function', 'MailXray.analyse is exposed');
/* 2) le fichier complet avec un CY minimal, pour tester le rendu HTML (échappement) */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fakeCY = {LANG: 'fr', $: () => null, esc, head: () => '', route(){}};
/* lot 6 de la V3 : les textes de l'outil sont dans tool-radiographie-fr.js et tool-radiographie-en.js (chargés avec le fichier) */
const ui = {TextDecoder, TextEncoder, CY: fakeCY, window: {CY: fakeCY}, matchMedia: () => ({matches: true})}; vm.createContext(ui);
['tool-radiographie-fr.js', 'tool-radiographie-en.js'].forEach(f => vm.runInContext(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ui)); vm.runInContext(src, ui);
const UIX = fakeCY.mailXray;
assert.ok(UIX && typeof UIX.resultHtml === 'function', 'CY.mailXray.resultHtml is exposed');

const NOW = Date.UTC(2026, 11, 18, 12);
const codes = (r, sev) => r.signals.filter(x => !sev || x.sev === sev).map(x => x.code);
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

for (const lang of ['fr', 'en']){
  const E = X.examples(lang);
  test(`example ${lang}: legitimate email has no warning sign and passes DMARC`, () => {
    const r = X.analyse(E.legit, {now: NOW});
    assert.equal(r.counts.alert, 0); assert.equal(r.counts.check, 0);
    assert.equal(r.dmarc.result, 'pass');
    assert.equal(r.align.spf, 'relaxed'); assert.equal(r.align.dkim, 'strict'); assert.equal(r.align.calc, 'pass');
    assert.equal(r.from.addr, 'informations@banque-exemple.example');
    assert.ok(r.subject.length > 10 && !/=\?/.test(r.subject), 'encoded subject decoded');
    assert.equal(r.hops.length, 3);
    assert.deepEqual([...r.hops.map(h => h.delta)], [null, 2, 2]);
    assert.ok(r.body, 'body detected and ignored');
  });
  test(`example ${lang}: spoofing shows DMARC fail, different Reply-To and urgency`, () => {
    const r = X.analyse(E.spoof, {now: NOW});
    assert.ok(codes(r, 'alert').includes('dmarcFail'));
    assert.ok(codes(r, 'check').includes('replyDiff'));
    assert.ok(codes(r, 'check').includes('urgent'));
    assert.ok(codes(r, 'check').includes('dkimNone'));
    assert.ok(codes(r, 'info').includes('spfPassOther'), 'SPF pass for another domain is not a good sign');
    assert.equal(r.align.spf, 'no'); assert.equal(r.align.calc, 'fail');
    assert.equal(r.replyTo[0].domain, 'example.com');
    assert.equal(r.returnPath.domain, 'relais-promo.example');
  });
  test(`example ${lang}: punycode lookalike passes SPF/DKIM/DMARC but is flagged`, () => {
    const r = X.analyse(E.lookalike, {now: NOW});
    assert.equal(r.dmarc.result, 'pass');
    assert.ok(codes(r, 'alert').includes('mixed'));
    assert.ok(codes(r, 'alert').includes('passLook'));
    assert.ok(codes(r, 'check').includes('puny'));
    const m = r.signals.find(x => x.code === 'mixed');
    assert.equal(m.p.u, 'b\u0430nque-exemple.example');
    assert.equal(m.p.looks, 'banque-exemple.example');
    assert.equal(r.from.udomain, 'b\u0430nque-exemple.example');
  });
  test(`example ${lang}: rendered result never gives a green light`, () => {
    fakeCY.LANG = lang;
    for (const k of ['legit', 'spoof', 'lookalike']){
      const html = UIX.resultHtml(X.analyse(E[k], {now: NOW}));
      const txt = html.replace(/<[^>]+>/g, ' ');
      assert.ok(!/\bsûre?s?\b|\bsafe(ly)?\b|sans danger|aucun risque|no risk/i.test(txt), `no reassuring verdict in ${k}`);
      assert.ok(/feu vert|green light|hameçonnage|phishing|vérifier|check/i.test(txt));
    }
    fakeCY.LANG = 'fr';
  });
}

test('folded header lines (CRLF + space or tab) are unfolded', () => {
  const r = X.analyse('From: "Service\r\n  Client" <a@exemple.example>\r\nSubject: =?UTF-8?Q?Re=C3=A7u?=\r\n =?UTF-8?Q?_votre_colis?=\r\nAuthentication-Results: mx.example.net;\r\n\tspf=fail smtp.mailfrom=b@other.example;\r\n\tdmarc=fail header.from=exemple.example\r\n', {now: NOW});
  assert.equal(r.from.name, 'Service Client');
  assert.equal(r.subject, 'Reçu votre colis');
  assert.equal(r.spf.result, 'fail'); assert.equal(r.dmarc.result, 'fail');
});
test('header names and AR values are case-insensitive', () => {
  const r = X.analyse('FROM: Bob <BOB@Example.COM>\nAUTHENTICATION-RESULTS: MX.EXAMPLE.NET; SPF=PASS SMTP.MAILFROM=bob@example.com; DKIM=PASS HEADER.D=EXAMPLE.COM; DMARC=PASS HEADER.FROM=EXAMPLE.COM', {now: NOW});
  assert.equal(r.from.domain, 'example.com');
  assert.equal(r.auth.top.authserv, 'mx.example.net');
  assert.equal(r.spf.result, 'pass'); assert.equal(r.dkim[0].d, 'example.com'); assert.equal(r.dmarc.result, 'pass');
  assert.equal(r.align.dkim, 'strict');
});
test('several Authentication-Results: only the top one is read', () => {
  const r = X.analyse('Authentication-Results: mx.example.net; dmarc=fail header.from=bank.example\nAuthentication-Results: fake.example; dmarc=pass header.from=bank.example\nFrom: x@bank.example', {now: NOW});
  assert.equal(r.auth.count, 2);
  assert.equal(r.dmarc.result, 'fail');
  assert.ok(codes(r, 'info').includes('multiAuth'));
});
test('Microsoft-style AR without authserv-id, with comments', () => {
  const r = X.analyse('Authentication-Results: spf=pass (sender IP is 198.51.100.2) smtp.mailfrom=example.com; dkim=pass (signature was verified) header.d=example.com;dmarc=pass action=none header.from=example.com;compauth=pass reason=100\nFrom: a@example.com', {now: NOW});
  assert.equal(r.auth.top.authserv, '');
  assert.equal(r.spf.result, 'pass'); assert.equal(r.dmarc.result, 'pass');
  assert.deepEqual([...r.otherMethods.map(x => x.method)], ['compauth']);
});
test('ARC is read in simple mode', () => {
  const r = X.analyse('ARC-Seal: i=2; a=rsa-sha256; cv=pass; d=list.example; s=a; b=x\nARC-Authentication-Results: i=2; list.example; spf=pass smtp.mailfrom=a@example.com; dkim=pass header.d=example.com; dmarc=pass\nARC-Seal: i=1; a=rsa-sha256; cv=none; d=relay.example; s=a; b=y\nARC-Authentication-Results: i=1; relay.example; spf=pass; dkim=pass; dmarc=pass\nFrom: a@example.com', {now: NOW});
  assert.equal(r.arc.sets, 2); assert.equal(r.arc.cv, 'pass');
  assert.deepEqual([...r.arc.hops.map(h => h.i)], [1, 2]);
  assert.equal(r.arc.hops[1].authserv, 'list.example');
  assert.ok(codes(r, 'info').includes('arc'));
});
test('empty, blank and non-header input', () => {
  for (const v of ['', '   \n\n  ', null, undefined, 'Bonjour, ceci est un texte sans en-tête.']){
    const r = X.analyse(v, {now: NOW});
    assert.equal(r.empty, true); assert.equal(r.counts.alert, 0);
  }
});
test('huge input is cut, stays fast and does not hang on long lines', () => {
  const big = 'Received: from a.example by b.example; Tue, 15 Dec 2026 09:00:00 +0000\n'.repeat(5000);
  let t = Date.now(), r = X.analyse(big, {now: NOW});
  assert.equal(r.truncated, true); assert.ok(r.hops.length <= 60);
  const long = 'From: ' + 'a'.repeat(150000) + '\nSubject: ' + 'x '.repeat(40000) + '\nAuthentication-Results: ' + '('.repeat(20000) + ';'.repeat(20000);
  r = X.analyse(long, {now: NOW});
  assert.equal(r.empty, false);
  assert.ok(Date.now() - t < 3000, 'analysis under 3 s');
});
test('HTML injection in a header comes out escaped', () => {
  const raw = 'From: "<script>alert(1)</script>" <x@evil.example>\nSubject: <img src=x onerror=alert(1)>\nReply-To: "\\"><svg onload=alert(1)>" <y@other.example>\nAuthentication-Results: <b>mx</b>; spf=pass smtp.mailfrom=<i>a</i>@e.example\nReceived: from <iframe> by x; Tue, 15 Dec 2026 09:00:00 +0000';
  fakeCY.LANG = 'fr';
  /* lot R8 : la synthèse (resultHtml) et le détail (detailHtml) vont dans deux blocs du gabarit : on contrôle les deux */
  const rr = X.analyse(raw, {now: NOW}), html = UIX.resultHtml(rr) + UIX.detailHtml(rr);
  assert.ok(!/<script|<img|<svg|<iframe|<b>|<i>|onerror=|onload=/i.test(html.replace(/&lt;[\s\S]*?&gt;/g, '')), 'no live markup from the paste');
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!/<a\s[^>]*href="mailto:/i.test(html), 'addresses are never rendered as links');
});
test('report masks addresses by default', () => {
  const r = X.analyse(X.examples('fr').spoof, {now: NOW});
  const masked = UIX.report(r, true), plain = UIX.report(r, false);
  assert.ok(!masked.includes('securite@') && masked.includes('s…@banque-exemple.example'));
  assert.ok(plain.includes('securite@banque-exemple.example'));
});
test('RFC 2047: base64, quoted-printable, Latin-1, adjacent words', () => {
  assert.equal(X.decode2047('=?UTF-8?B?w4l0w6kgMjAyNg==?='), 'Été 2026');
  assert.equal(X.decode2047('=?ISO-8859-1?Q?Fran=E7ois?= Dupont'), 'François Dupont');
  assert.equal(X.decode2047('=?utf-8?q?a?= =?utf-8?q?b?='), 'ab');
  assert.equal(X.decode2047('=?bad?B?***?='), '=?bad?B?***?=');
});
test('Punycode (RFC 3492 samples) and domain helpers', () => {
  assert.equal(X.punyDecode('egbpdaj6bu4bxfgehfvwxn'), 'ليهمابتكلموشعربي؟');
  assert.equal(X.punyDecode('3B-ww4c5e180e575a65lsy2b'), '3年B組金八先生');
  assert.equal(X.toUnicode('xn--bnque-exemple-w1k.example'), 'b\u0430nque-exemple.example');
  assert.equal(X.toUnicode('xn--ab!c.example'), 'xn--ab!c.example', 'invalid label left as is');
  assert.equal(X.toUnicode('xn--' + 'a'.repeat(80) + '.example'), 'xn--' + 'a'.repeat(80) + '.example', 'over-long label left as is');
  assert.equal(X.orgDomain('a.b.shop.example.co.uk'), 'example.co.uk');
  assert.equal(X.orgDomain('mail.banque-exemple.example'), 'banque-exemple.example');
  assert.deepEqual([...X.scriptsOf('b\u0430nque')].sort(), ['Cyrillic', 'Latin']);
});
test('lookalikes: digits/rn, brand in a subdomain, address hidden in the display name', () => {
  let r = X.analyse('From: Support <help@rnicr0soft.example>', {now: NOW});
  assert.ok(codes(r, 'alert').includes('confusable'));
  r = X.analyse('From: PayPal <service@paypal.com.secure-login.example>', {now: NOW});
  assert.ok(codes(r, 'alert').includes('brandSub'));
  assert.ok(codes(r, 'check').includes('nameBrand'));
  r = X.analyse('From: "support@banque-exemple.example" <x@other.example>', {now: NOW});
  assert.ok(codes(r, 'alert').includes('nameAddr'));
  r = X.analyse('From: Microsoft <no-reply@microsoft.com>', {now: NOW});
  assert.ok(!codes(r).some(c => ['confusable', 'brandSub', 'brandIn', 'nameBrand'].includes(c)), 'the real brand domain is not flagged');
});
test('route: chronological order, delays, clock going backwards, dates in the future', () => {
  const r = X.analyse('Received: by c.example; Tue, 15 Dec 2026 10:00:00 +0000\nReceived: from b.example (b.example [203.0.113.5]) by c.example; Tue, 15 Dec 2026 11:00:00 +0000\nReceived: from a.example ([10.0.0.2]) by b.example; Tue, 15 Dec 2026 09:00:00 +0000\nDate: Tue, 29 Dec 2026 09:00:00 +0000\nFrom: a@a.example', {now: NOW});
  assert.deepEqual([...r.hops.map(h => h.by)], ['b.example', 'c.example', 'c.example']);
  assert.deepEqual([...r.hops.map(h => h.delta)], [null, 7200, -3600]);
  assert.equal(r.hops[0].ipKind, 'private'); assert.equal(r.hops[1].ipKind, 'doc');
  assert.ok(codes(r, 'info').includes('hopOrder') && codes(r, 'info').includes('hopGap'));
  assert.ok(codes(r, 'check').includes('dateFuture'));
  assert.ok(isNaN(X.parseDate('not a date')));
  assert.equal(X.parseDate('Tue, 15 Dec 2026 09:00:00 PST'), Date.UTC(2026, 11, 15, 17));
});
test('the source sends nothing and stores nothing', () => {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const re of [/\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /WebSocket/, /localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/, /\beval\s*\(/, /new Function/]) assert.ok(!re.test(code), 'forbidden: ' + re);
  assert.ok(!/https?:\/\//.test(code.replace(/\/\/[^\n]*/g, '')), 'no external address in the code');
});

let fail = 0;
for (const [name, fn] of tests){
  try { fn(); console.log('ok   ' + name); }
  catch (e){ fail++; console.log('FAIL ' + name + '\n     ' + e.message); }
}
console.log(`\n${tests.length - fail}/${tests.length} tests passed`);
process.exit(fail ? 1 : 0);
