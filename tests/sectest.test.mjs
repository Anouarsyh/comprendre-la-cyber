/* Tests du cœur de l’analyseur d’en-têtes (sectest.js), sans dépendance.
   Lancer depuis la racine du site : node tests/sectest.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../sectest.js', import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);   // pas de window ni de CY : seul le cœur se charge
const H = ctx.SecHeaders;
assert.ok(H && typeof H.analyse === 'function', 'SecHeaders.analyse is exposed');
const example = k => new RegExp(k + ': `([\\s\\S]*?)`').exec(src)[1];
const check = (r, id) => r.checks.find(c => c.id === id);
const codes = (r, id) => check(r, id).f.map(x => x.code);

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('parse: status line, case-insensitive names, repeated Set-Cookie', () => {
  const p = H.parse('HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nSET-COOKIE: a=1; Secure\r\nset-cookie: b=2\r\n');
  assert.equal(p.status.code, 200);
  assert.equal(p.status.reason, 'OK');
  assert.equal(p.headers.length, 3);
  assert.deepEqual([...p.headers.filter(h => h.name === 'set-cookie').map(h => h.value)], ['a=1; Secure', 'b=2']);
});
test('parse: folded lines and odd whitespace', () => {
  const p = H.parse("Content-Security-Policy:   default-src 'self';\n\tscript-src   'self'\n  X-Frame-Options : DENY ");
  assert.equal(p.headers[0].value, "default-src 'self'; script-src 'self'");
  assert.equal(p.folded, 1);
  assert.equal(p.headers.find(h => h.name === 'x-frame-options').value, 'DENY');
});
test('parse: an indented paste is not mistaken for folded lines, URL continuations are', () => {
  const p = H.parse("  HTTP/1.1 200 OK\n  Server: nginx\n  Content-Security-Policy: default-src 'self';\n    script-src 'self'\n    https://cdn.example.com\n  X-Content-Type-Options: nosniff");
  assert.equal(p.status.code, 200);
  assert.equal(p.headers.length, 3);
  assert.equal(p.headers[1].value, "default-src 'self'; script-src 'self' https://cdn.example.com");
});
test('parse: junk lines are ignored and reported by line number', () => {
  const p = H.parse('<html>\nServer: nginx\nthis is not a header\n');
  assert.deepEqual([...p.junk], [1, 3]);
  assert.equal(p.headers.length, 1);
});
test('parse: several responses (redirects) keep only the last one', () => {
  const p = H.parse('HTTP/1.1 301 Moved Permanently\nLocation: https://example.com/\n\nHTTP/2 200\nx-content-type-options: nosniff\n');
  assert.equal(p.responses, 2);
  assert.equal(p.dropped, 1);
  assert.equal(p.status.code, 200);
  assert.equal(p.headers.length, 1);
});
test('parse: HTTP/2 pseudo status and name/value on separate lines', () => {
  const p = H.parse(':status: 204\nstrict-transport-security\nmax-age=31536000\n');
  assert.equal(p.status.code, 204);
  assert.equal(p.headers[0].name, 'strict-transport-security');
  assert.equal(p.headers[0].value, 'max-age=31536000');
});
test('empty or junk-only input gives no grade', () => {
  assert.equal(H.analyse('').grade, null);
  assert.equal(H.analyse('hello\nworld').empty, true);
});
test('example « Site mal protégé » is graded D or worse', () => {
  const r = H.analyse(example('bad'));
  assert.ok(['D', 'E', 'F'].includes(r.grade), r.grade);
  assert.ok(codes(r, 'leak').includes('srvVer') && codes(r, 'leak').includes('xpbVer'));
  assert.equal(check(r, 'xxss').status, 'warn');
});
test('example « Site moyen » sits in the middle', () => {
  const r = H.analyse(example('mid'));
  assert.ok(['B', 'C', 'D'].includes(r.grade), r.grade);
  assert.ok(codes(r, 'csp').includes('cspUnsafeInline'));
  assert.ok(codes(r, 'hsts').includes('hstsShort'));
});
test('example « Site bien protégé » gets A or A+', () => {
  const r = H.analyse(example('good'));
  assert.ok(['A', 'A+'].includes(r.grade), r.grade);
  assert.equal(r.counts.missing, 0);
  assert.ok(codes(r, 'cookies').includes('ckHost'));
});
test('CSP: unsafe-inline, unsafe-eval and wildcards are flagged; nonce neutralises unsafe-inline', () => {
  let r = H.analyse("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: data:");
  assert.ok(['cspUnsafeInline', 'cspUnsafeEval', 'cspWild'].every(c => codes(r, 'csp').includes(c)));
  r = H.analyse("Content-Security-Policy: script-src 'nonce-abc' 'unsafe-inline'; object-src 'none'; base-uri 'none'");
  assert.ok(codes(r, 'csp').includes('cspInlineIgnored'));
  assert.ok(!codes(r, 'csp').includes('cspUnsafeInline'));
  assert.ok(codes(r, 'csp').includes('cspNoDefault'));
});
test('CSP: Report-Only alone does not protect', () => {
  const r = H.analyse("Content-Security-Policy-Report-Only: default-src 'self'");
  assert.equal(check(r, 'csp').status, 'warn');
  assert.equal(check(r, 'csp').pts, 0);
});
test('HSTS: duration, includeSubDomains, preload', () => {
  assert.equal(check(H.analyse('Strict-Transport-Security: max-age=15552000; includeSubDomains'), 'hsts').status, 'good');
  assert.ok(codes(H.analyse('Strict-Transport-Security: max-age=86400'), 'hsts').includes('hstsShort'));
  assert.ok(codes(H.analyse('Strict-Transport-Security: max-age=0'), 'hsts').includes('hstsZero'));
  assert.ok(codes(H.analyse('Strict-Transport-Security: max-age=15552000; preload'), 'hsts').includes('hstsPreBad'));
});
test('clickjacking: frame-ancestors or X-Frame-Options', () => {
  assert.equal(check(H.analyse('X-Frame-Options: sameorigin'), 'frame').status, 'good');
  assert.equal(check(H.analyse("Content-Security-Policy: frame-ancestors 'none'"), 'frame').status, 'good');
  assert.ok(codes(H.analyse('X-Frame-Options: ALLOW-FROM https://example.com'), 'frame').includes('xfoAllow'));
  assert.equal(check(H.analyse('Server: nginx'), 'frame').status, 'missing');
});
test('Referrer-Policy: last recognised value wins, unsafe values flagged', () => {
  assert.equal(check(H.analyse('Referrer-Policy: unsafe-url, strict-origin-when-cross-origin'), 'referrer').status, 'good');
  assert.ok(codes(H.analyse('Referrer-Policy: no-referrer-when-downgrade'), 'referrer').includes('refDowngrade'));
  assert.ok(codes(H.analyse('Referrer-Policy: unsafe-url'), 'referrer').includes('refUnsafe'));
});
test('Permissions-Policy: camera, microphone, geolocation', () => {
  assert.equal(check(H.analyse('Permissions-Policy: camera=(), microphone=(), geolocation=(self "https://example.com")'), 'permissions').status, 'good');
  const r = H.analyse('Permissions-Policy: camera=*, geolocation=()');
  assert.ok(codes(r, 'permissions').includes('ppOpen') && codes(r, 'permissions').includes('ppUnset'));
});
test('cookies: names only, flags and __Host- prefix rules', () => {
  const r = H.analyse('Set-Cookie: sid=TOPSECRETVALUE; Path=/; HttpOnly\nSet-Cookie: __Host-id=x; Path=/; Secure; HttpOnly; SameSite=Strict\nSet-Cookie: __Host-bad=y; Secure; Domain=example.com');
  const c = check(r, 'cookies');
  assert.deepEqual([...c.cookies.map(x => x.name)], ['sid', '__Host-id', '__Host-bad']);
  assert.ok(!JSON.stringify(c).includes('TOPSECRETVALUE'), 'cookie values never kept');
  assert.ok(codes(r, 'cookies').includes('ckNoSecure') && codes(r, 'cookies').includes('ckBadPrefix'));
  assert.equal(check(H.analyse('Server: nginx'), 'cookies').status, 'na');
});
test('information leakage and obsolete X-XSS-Protection', () => {
  let r = H.analyse('Server: nginx\nX-XSS-Protection: 0');
  assert.equal(check(r, 'leak').status, 'good');
  assert.equal(check(r, 'xxss').status, 'good');
  r = H.analyse('Server: nginx/1.18.0\nX-Powered-By: Express\nX-XSS-Protection: 1; mode=block');
  assert.ok(codes(r, 'leak').includes('srvVer') && codes(r, 'leak').includes('xpb'));
  assert.equal(r.penalty, 2);
});
test('grade bounds and A+ rule', () => {
  const g = H.analyse(example('good'));
  assert.ok(g.score <= 100 && g.score >= 0);
  const noPerm = H.analyse(example('good').replace(/^permissions-policy:.*$/m, ''));
  assert.notEqual(noPerm.grade, 'A+');   // a missing main check prevents A+
});

let fail = 0;
for (const [name, fn] of tests){
  try { fn(); console.log('ok   ' + name); }
  catch (e){ fail++; console.log('FAIL ' + name + '\n     ' + e.message); }
}
console.log(`\n${tests.length - fail}/${tests.length} tests passed`);
process.exit(fail ? 1 : 0);
