/* =========================================================
   Service worker : lecture hors ligne des pages déjà ouvertes.
   Enregistré par pwa.js avec la version de la publication : sw.js?v=<version>.
   - Pages (navigations) : réseau d'abord ; sans réseau, la copie gardée, sinon une petite page « hors ligne ».
   - Scripts, styles, images, polices du site : la copie gardée d'abord, sinon le réseau.
     Leurs adresses portent ?v=… : une nouvelle publication change l'adresse, donc jamais de vieux fichier.
   - Deux caches par version (pages, fichiers) ; à l'activation, les caches des versions précédentes sont effacés.
   - Rien d'autre n'est gardé : seulement le site lui-même (même origine, dans son dossier, hors aperçu caché /apercu/), en GET,
     sans paramètre inconnu dans l'adresse (utm_…, fbclid… : jamais gardés), jamais un autre site.
   - Taille bornée : nombre d'entrées limité par cache, fichiers de plus de 5 Mo ignorés.
   Rien n'est envoyé nulle part : tout reste dans le navigateur du visiteur.
   Lot 3 de la V3 : page « hors ligne » aux couleurs V3 (ivoire et encre, sombre si l'appareil l'est) ; précache lu dans index.html (coque V3 comprise).
   ========================================================= */
'use strict';
const VER = (new URL(self.location.href).searchParams.get('v') || '0').replace(/[^\w.-]/g, '').slice(0, 40) || '0';
const PREFIX = 'cyber-';
const PAGES = PREFIX + 'pages-' + VER, FILES = PREFIX + 'files-' + VER;
const MAX = {[PAGES]: 60, [FILES]: 160}, MAX_BYTES = 5 * 1024 * 1024;
const SCOPE = new URL('./', self.location.href).href;           // dossier du site, ex. https://…/comprendre-la-cyber/
const APERCU = new URL('apercu/', SCOPE).pathname;              // aperçu caché de la refonte : jamais intercepté ni gardé
const KEEP_PARAMS = new Set(['v', 'lang']);                       // seuls paramètres admis dans une adresse gardée
const FILE_RE = /\.(?:js|css|woff2?|png|svg|jpe?g|webp|gif|ico|webmanifest)$/i;
const FILE_DEST = new Set(['script', 'style', 'image', 'font', 'worker', 'manifest']);

/* l'adresse peut-elle être gardée ? */
function keepable(u) {
  if (u.origin !== self.location.origin || !u.href.startsWith(SCOPE)) return false;
  if (u.pathname.startsWith(APERCU)) return false;
  if (/\/sw\.js$/.test(u.pathname)) return false;
  for (const k of u.searchParams.keys()) if (!KEEP_PARAMS.has(k)) return false;
  return true;
}
/* la réponse peut-elle être gardée ? */
function keepableRes(res) {
  if (!res || res.status !== 200 || res.type !== 'basic' || res.redirected) return false;
  if (/no-store|private/i.test(res.headers.get('cache-control') || '')) return false;
  const n = Number(res.headers.get('content-length') || 0);
  return !(n > MAX_BYTES);
}
async function put(name, key, res) {
  try {
    const c = await caches.open(name);
    await c.put(key, res);
    const keys = await c.keys();
    for (let i = 0; i < keys.length - (MAX[name] || 50); i++) await c.delete(keys[i]);   // les plus anciennes d'abord
  } catch (e) { /* stockage plein ou refusé : on continue sans copie */ }
}
const keyOf = u => { const k = new URL(u.href); k.hash = ''; return k.href; };

/* ---------- page « hors ligne » (aucun script, aucune ressource externe) ---------- */
function offline() {
  const home = new URL('./', SCOPE).pathname;
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="theme-color" content="#F7F6F2"><title>Hors ligne · Comprendre la cyber</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F7F6F2;color:#171D29;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:34rem;padding:32px 22px}h1{font-size:1.5rem;line-height:1.3;margin:0 0 .6em;font-weight:600}p{margin:0 0 1em;color:#4A5163}a{color:#4259B5;font-weight:600}a:focus-visible{outline:3px solid #3B51A8;outline-offset:2px}hr{border:0;border-top:1px solid #DEDBD2;margin:1.6em 0}@media(prefers-color-scheme:dark){body{background:#12161F;color:#EEECE6}p{color:#B7BCC7}a{color:#93A6EC}a:focus-visible{outline-color:#B4C3F5}hr{border-top-color:#2A3142}}</style></head>
<body><main>
<h1>Vous êtes hors ligne</h1>
<p>Cette page n’a pas encore été ouverte sur cet appareil, elle n’est donc pas disponible sans connexion. Les pages que vous avez déjà lues restent accessibles.</p>
<p><a href="${home}">Retour à l’accueil</a></p>
<hr>
<div lang="en"><h1>You are offline</h1>
<p>This page has not been opened on this device yet, so it is not available without a connection. The pages you have already read are still available.</p>
<p><a href="${home}">Back to the home page</a></p></div>
</main></body></html>`;
  return new Response(html, {status: 200, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}});
}

/* ---------- pages : réseau d'abord ---------- */
async function page(e, req, u) {
  try {
    const res = await fetch(req);
    if (keepable(u) && keepableRes(res)) e.waitUntil(put(PAGES, keyOf(u), res.clone()));
    return res;
  } catch (e) {
    const c = await caches.open(PAGES);
    const opt = {ignoreVary: true};
    const alt = new URL(u.href); alt.search = ''; alt.hash = '';
    const twin = new URL(alt.href); twin.pathname = /\/index\.html$/.test(alt.pathname) ? alt.pathname.replace(/index\.html$/, '') : alt.pathname.endsWith('/') ? alt.pathname + 'index.html' : alt.pathname;
    return (await c.match(keyOf(u), opt)) || (await c.match(alt.href, opt)) || (await c.match(twin.href, opt)) || offline();
  }
}

/* ---------- fichiers : copie gardée d'abord ---------- */
async function file(e, req, u) {
  const c = await caches.open(FILES);
  const hit = await c.match(keyOf(u), {ignoreVary: true});
  if (hit) return hit;
  const res = await fetch(req);
  if (keepableRes(res)) e.waitUntil(put(FILES, keyOf(u), res.clone()));
  return res;
}

/* ---------- au premier passage : l'accueil et les fichiers qu'il charge ---------- */
async function precache() {
  const res = await fetch(new Request(SCOPE, {cache: 'no-cache', credentials: 'same-origin'}));
  if (!keepableRes(res)) return;
  const html = await res.clone().text();
  await put(PAGES, SCOPE, res);
  const urls = new Set();
  /* lot F6 : fichiers chargés à chaque visite d'abord, modules à la demande (text/x-lazy) ensuite, dans la limite de 80 */
  const tags = [...html.matchAll(/<[^>]*\s(?:src|href)="([^"#]+)"[^>]*>/g)];
  /* lot 5 de la V3 : le texte de chaque article est dans son propre fichier (data-corps) ; ils sont tous gardés, en plus
     de la limite de 80, pour que les articles restent lisibles hors ligne comme quand leur texte était dans data.js */
  const corps = new Set();
  for (const m of [...tags.filter(t => !/text\/x-lazy/.test(t[0])), ...tags.filter(t => /text\/x-lazy/.test(t[0]))]) {
    let u; try { u = new URL(m[1], SCOPE); } catch (e) { continue; }
    if (!keepable(u) || !FILE_RE.test(u.pathname)) continue;
    if (/\sdata-corps[\s>]/.test(m[0])) corps.add(keyOf(u)); else urls.add(keyOf(u));
  }
  await Promise.all([...[...urls].slice(0, 80), ...corps].map(async k => {
    try { const r = await fetch(k, {credentials: 'same-origin'}); if (keepableRes(r)) await put(FILES, k, r); } catch (e) {}
  }));
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(precache().catch(() => {}));   // sans réseau, l'installation se fait quand même
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = new Set([PAGES, FILES]);
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && !keep.has(name)) await caches.delete(name);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                                   // jamais de POST ni d'autre méthode
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;
  let u; try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== self.location.origin || !u.href.startsWith(SCOPE)) return;   // autre site : le navigateur s'en charge
  if (u.pathname.startsWith(APERCU)) return;                         // aperçu caché /apercu/ : le navigateur s'en charge, rien n'est gardé
  if (req.headers && req.headers.get('range')) return;
  if (req.mode === 'navigate') { e.respondWith(page(e, req, u)); return; }
  if (!keepable(u)) return;                                           // paramètres inconnus : pas de copie
  if (FILE_DEST.has(req.destination) || FILE_RE.test(u.pathname)) e.respondWith(file(e, req, u));
});
