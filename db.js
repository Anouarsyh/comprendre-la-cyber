/* =========================================================
   Connexion facultative à la base Supabase (API REST, sans librairie).
   Si config.js est vide, le site reste 100 % statique.
   ========================================================= */
{
const cfg = window.CYBER_DB || {};
const url = String(cfg.url || '').replace(/\/+$/, ''), key = cfg.anonKey || '';
const on = typeof fetch === 'function' && /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) && key.length > 20;
/* New Supabase keys (sb_publishable_…) are not JWTs: they go only in the apikey header. Legacy anon keys (eyJ…) also go in Authorization. */
const hdr = extra => Object.assign({apikey: key}, /^eyJ/.test(key) ? {Authorization: 'Bearer ' + key} : {}, extra || {});
const req = (path, opt) => fetch(url + '/rest/v1/' + path, Object.assign({headers: hdr()}, opt)).then(r => { if (!r.ok) throw new Error(r.status); return r.status === 201 || r.status === 204 ? null : r.json(); });
const SORT = {serpent: 'score.desc', cassecode: 'score.asc', memoire: 'score.asc'};
CY.db = {
  on,
  top: jeu => req(`scores?select=pseudo,score&jeu=eq.${encodeURIComponent(jeu)}&order=${SORT[jeu] || 'score.desc'},created_at.asc&limit=5`),
  add: (jeu, pseudo, score) => fetch(url + '/rest/v1/scores', {method: 'POST', headers: hdr({'Content-Type': 'application/json', Prefer: 'return=minimal'}), body: JSON.stringify({jeu, pseudo: String(pseudo).slice(0, 20), score: Math.round(score)})}).then(r => { if (!r.ok) throw new Error(r.status); })
};
if (on){
  req('article_images?select=slug,image_url').then(rows => {
    (rows || []).forEach(r => { if (/^https:\/\//.test(r.image_url)) CY.COVERS[r.slug] = r.image_url; });
    const h = CY.here ? CY.here() : (location.hash.slice(1) || 'accueil');
    if (rows && rows.length && (h === 'accueil' || h === 'articles' || h.startsWith('article-'))) CY.render(true);
  }).catch(() => {});
}
}
