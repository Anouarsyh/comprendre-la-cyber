{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const main = $('#main');
const fmt = n => n.toLocaleString('fr-FR', {maximumFractionDigits:1});
const minutes = h => Math.max(1, Math.round(h.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length / 200));
const auteur = () => SITE.nom ? esc(SITE.nom) : 'l’auteur';

document.title = SITE.nomSite;
$('#site-name').textContent = SITE.nomSite;
$('#foot-name').textContent = SITE.nom ? SITE.nomSite + ' · ' + SITE.nom : SITE.nomSite;
$('#year').textContent = new Date().getFullYear();

const TOOLS = [
 {id:'outil-risques', t:'Registre et matrice des risques', d:'Notez vos risques, évaluez-les et voyez-les se placer sur une matrice 5 × 5.'},
 {id:'outil-vulns', t:'Cycle de gestion des vulnérabilités', d:'Explorez les six étapes et calculez la priorité réelle d’une faille.'},
 {id:'outil-mdp', t:'Force d’un mot de passe', d:'Mesurez l’entropie d’un mot de passe et le temps qu’il faudrait pour le deviner.'}
];
const GAMES = [
 {id:'jeu-phishing', t:'Phishing ou pas ?', d:'Huit emails, à vous de démasquer les faux. Chaque réponse est expliquée.'},
 {id:'jeu-attaque', t:'Arrêtez la chaîne d’attaque', d:'Une attaque en sept étapes : choisissez la bonne défense à chacune.'}
];

/* ---------- shared pieces ---------- */
const ICONS = {
 'outil-risques':'<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="5" rx="1"/><rect x="12" y="8" width="3" height="9" rx="1"/><rect x="17" y="5" width="3" height="12" rx="1"/>',
 'outil-vulns':'<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/><circle cx="12" cy="12" r="3"/>',
 'outil-mdp':'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.5"/>',
 'jeu-phishing':'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/><path d="M17 15.5h.01"/>',
 'jeu-attaque':'<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="M8.5 12h7M12 8.5v7"/>'
};
const icon = id => ICONS[id] ? `<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg></span>` : '';
const card = a => `<a class="card" href="#article-${a.slug}"><span class="kicker">${esc(a.cat)}</span><h3>${esc(a.titre)}</h3><p>${esc(a.chapo)}</p><span class="go">Lire · ${minutes(a.corps)} min</span></a>`;
const toolCard = (t, cls = '') => `<a class="card ${cls}" href="#${t.id}">${icon(t.id)}<h3>${esc(t.t)}</h3><p>${esc(t.d)}</p><span class="go">Ouvrir</span></a>`;
const head = (k, t, l) => `<div class="wrap page-h"><span class="kicker fade-up">${k}</span><h1 class="fade-up d1">${t}</h1>${l ? `<p class="lead fade-up d2">${l}</p>` : ''}</div>`;

function ring(active){
  const n = CYCLE.length, cx = 200, cy = 200, r1 = 112, r2 = 184, gap = 2;
  const pt = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  let segs = '', lbls = '';
  CYCLE.forEach((s, i) => {
    const a0 = -90 + i * 360 / n + gap, a1 = -90 + (i + 1) * 360 / n - gap;
    const [x0,y0] = pt(r2,a0), [x1,y1] = pt(r2,a1), [x2,y2] = pt(r1,a1), [x3,y3] = pt(r1,a0);
    segs += `<path class="seg${i === active ? ' on' : ''}" data-i="${i}" d="M${x0} ${y0}A${r2} ${r2} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r1} ${r1} 0 0 0 ${x3} ${y3}Z"><title>${esc(s.nom)}</title></path>`;
    const [lx,ly] = pt((r1 + r2) / 2, (a0 + a1) / 2);
    lbls += `<text class="lbl" x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle"><tspan x="${lx}" dy="-0.5em" font-size="11" font-family="JetBrains Mono, monospace" opacity=".7">0${i + 1}</tspan><tspan x="${lx}" dy="1.2em">${esc(s.nom)}</tspan></text>`;
  });
  return `<svg class="ring" viewBox="0 0 400 400" role="img" aria-label="Cycle de gestion des vulnérabilités en six étapes"><defs><linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7bff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><g class="spin"><circle class="orbit" cx="200" cy="200" r="196"/><circle cx="200" cy="4" r="3.5" fill="#22d3ee"/></g><circle class="orbit" cx="200" cy="200" r="100"/><g>${segs}</g>${lbls}<text class="mid" x="200" y="194" text-anchor="middle">Gestion des</text><text class="mid" x="200" y="220" text-anchor="middle">vulnérabilités</text><text class="mid2" x="200" y="246" text-anchor="middle">une boucle continue</text></svg>`;
}

/* ---------- pages ---------- */
function home(){
  const nT = TOOLS.length, nG = GAMES.length;
  const mini = [5,4,3,2,1].map(im => [1,2,3,4,5].map(p => `<i class="${lvl(p * im)[1]}"></i>`).join('')).join('');
  return `<section class="hero"><div class="wrap hero-g"><div>
  <a class="badge fade-up" href="#jeu-attaque"><b>Nouveau</b>Simulation : arrêtez la chaîne d’attaque <span class="arrow">→</span></a>
  <h1 class="fade-up d1">La cybersécurité,<br><em class="grad">enfin claire.</em></h1>
  <p class="lead fade-up d2">Articles, outils interactifs et petits jeux pour comprendre la sécurité informatique, la gestion des risques et des vulnérabilités, sans jargon inutile.</p>
  <div class="btns fade-up d3"><a class="btn glow" href="#articles">Lire les articles <span class="arrow">→</span></a><a class="btn alt" href="#outils">Essayer les outils</a></div>
  <div class="stats fade-up d4"><div><b>${ARTICLES.length}</b><span>articles de fond</span></div><div><b>${nT}</b><span>outils interactifs</span></div><div><b>${nG}</b><span>jeux et simulations</span></div><div><b>0</b><span>donnée envoyée</span></div></div>
  </div><a class="hero-art fade-up d2" href="#outil-vulns" aria-label="Ouvrir le cycle de gestion des vulnérabilités">${ring(2)}</a></div></section>
  <section class="band rv"><div class="wrap"><div class="sec-h"><div><span class="kicker">Le blog</span><h2>Derniers <em>articles</em></h2></div><a class="more" href="#articles">Tous les articles <span class="arrow">→</span></a></div><div class="cards">${ARTICLES.slice(0,3).map(card).join('')}</div></div></section>
  <section class="band panel rv"><div class="wrap"><div class="sec-h"><div><span class="kicker">Laboratoire</span><h2>Outils et <em>simulations</em></h2><p class="lead">Tout tourne dans votre navigateur. Rien n’est envoyé, rien n’est enregistré ailleurs que chez vous.</p></div></div>
  <div class="bento">
   <a class="card big" href="#outil-vulns">${icon('outil-vulns')}<h3>${esc(TOOLS[1].t)}</h3><p>${esc(TOOLS[1].d)}</p>
    <div class="term" style="margin-top:18px"><div class="term-h"><i></i><i></i><i></i><span>scan · réseau-demo</span></div><div class="term-b" id="term"></div></div><span class="go">Ouvrir la simulation</span></a>
   <a class="card" href="#outil-risques">${icon('outil-risques')}<h3>${esc(TOOLS[0].t)}</h3><p>${esc(TOOLS[0].d)}</p><div class="mini-heat" aria-hidden="true">${mini}</div><span class="go">Ouvrir</span></a>
   <a class="card" href="#outil-mdp">${icon('outil-mdp')}<h3>${esc(TOOLS[2].t)}</h3><p>${esc(TOOLS[2].d)}</p><span class="go">Ouvrir</span></a>
   ${GAMES.map(g => toolCard(g, 'w3')).join('')}
  </div></div></section>
  <section class="band rv"><div class="wrap"><div class="sec-h"><div><span class="kicker">Culture</span><h2>Au-delà de la <em>technique</em></h2><p class="lead">Histoire, philosophie et science éclairent aussi la sécurité.</p></div></div><div class="cards">${ARTICLES.slice(3).map(card).join('')}</div></div></section>
  <section class="band rv"><div class="wrap"><div class="cta"><span class="kicker">Accompagnement</span><h2>Un sujet vous <em>bloque</em> ?</h2><p>Politique de sécurité, analyse de risques, priorisation de vulnérabilités, usage de l’IA : je vous aide à comprendre, à débloquer la situation et à avancer avec un plan clair.</p><div class="btns"><a class="btn glow" href="#a-propos">Comment je peux aider <span class="arrow">→</span></a><a class="btn alt" href="#contact">Me contacter</a></div></div></div></section>`;
}

/* ---------- home terminal (fictional demo scan) ---------- */
const TERM = [
 ['<span class="pr">$</span> <span class="hi">inventaire --réseau demo</span>', 500],
 ['  42 actifs trouvés · 3 sans responsable', 700],
 ['<span class="pr">$</span> <span class="hi">scan --vulnérabilités</span>', 500],
 ['  <span class="ko">● CRITIQUE</span>  passerelle VPN   exploit actif · Internet', 650],
 ['  <span class="wa">● ÉLEVÉ</span>     serveur web      exploit public', 650],
 ['  <span class="ok">● FAIBLE</span>    poste de test    isolé', 650],
 ['<span class="pr">$</span> <span class="hi">prioriser --contexte</span>', 500],
 ['  <span class="ok">✓</span> P1 sous 7 jours : passerelle VPN', 2600]
];
let termTimer = null;
function runTerm(){
  clearTimeout(termTimer);
  const el = $('#term'); if (!el) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches){ el.innerHTML = TERM.map(l => l[0]).join('\n'); return; }
  let k = 0, out = [];
  const step = () => {
    if (!document.body.contains(el)) return;
    if (k >= TERM.length){ k = 0; out = []; }
    out.push(TERM[k][0]);
    el.innerHTML = out.join('\n') + ' <span class="cur"></span>';
    termTimer = setTimeout(step, TERM[k++][1]);
  };
  step();
}

let catF = 'Tous';
function articles(){
  const cats = ['Tous', ...new Set(ARTICLES.map(a => a.cat))];
  const list = ARTICLES.filter(a => catF === 'Tous' || a.cat === catF);
  return head('Blog', 'Articles', 'Cybersécurité, GRC, et quelques détours par l’histoire, la philosophie et la science.') +
  `<div class="wrap" style="padding-bottom:48px"><div class="chips" id="cats">${cats.map(c => `<button class="${c === catF ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="cards">${list.map(card).join('')}</div></div>`;
}
function initArticles(){
  $('#cats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; catF = b.dataset.c; render(); });
}

function article(slug){
  const i = ARTICLES.findIndex(a => a.slug === slug);
  if (i < 0) return notFound();
  const a = ARTICLES[i], nx = ARTICLES[(i + 1) % ARTICLES.length];
  return `<article class="art"><p class="crumb fade-up"><a href="#articles">Articles</a> / ${esc(a.cat)}</p>
  <h1 class="fade-up d1">${esc(a.titre)}</h1><p class="chapo fade-up d2">${esc(a.chapo)}</p>
  <div class="meta"><span>Par ${auteur()}</span><span>·</span><span>${minutes(a.corps)} min de lecture</span><span>·</span><span>${esc(a.cat)}</span></div>
  ${a.corps}
  ${a.outil ? `<div class="box"><span class="kicker">À essayer</span><h3>Passez à la pratique</h3><a class="btn glow" href="${a.outil[0]}">${esc(a.outil[1])}</a></div>` : ''}
  <p class="crumb" style="padding-top:8px">Article suivant</p><a class="card" href="#article-${nx.slug}"><span class="kicker">${esc(nx.cat)}</span><h3>${esc(nx.titre)}</h3><span class="go">Lire</span></a></article>`;
}

function outils(){
  return head('Boîte à outils', 'Outils', 'Des outils simples pour pratiquer. Tout fonctionne dans votre navigateur : rien n’est envoyé.') +
  `<div class="wrap" style="padding-bottom:48px"><div class="cards">${TOOLS.map(toolCard).join('')}</div></div>`;
}
function jeux(){
  return head('Apprendre en jouant', 'Jeux et simulations', 'Quelques minutes pour s’entraîner aux bons réflexes.') +
  `<div class="wrap" style="padding-bottom:48px"><div class="cards">${GAMES.map(toolCard).join('')}</div></div>`;
}

/* ---------- tool: risk register ---------- */
const RK = 'cyber-risques-v1';
const RISK_EX = [
 {id:1, nom:'Rançongiciel sur le serveur de fichiers', actif:'Serveur de fichiers', p:3, i:5, t:'Réduire', own:'Responsable IT', act:'Sauvegardes hors ligne testées chaque mois'},
 {id:2, nom:'Fuite de données clients par email', actif:'Messagerie', p:3, i:4, t:'Réduire', own:'Délégué à la protection des données', act:'Chiffrement des envois sensibles'},
 {id:3, nom:'Panne prolongée du fournisseur cloud', actif:'Application de facturation', p:2, i:4, t:'Transférer', own:'Direction', act:'Clause de disponibilité et plan de continuité'},
 {id:4, nom:'Mot de passe faible sur le VPN', actif:'Accès VPN', p:4, i:4, t:'Réduire', own:'Responsable IT', act:'Activer la double authentification'},
 {id:5, nom:'Vol d’un ordinateur portable', actif:'Postes nomades', p:3, i:2, t:'Réduire', own:'Responsable IT', act:'Chiffrement des disques'},
 {id:6, nom:'Défiguration du site vitrine', actif:'Site web', p:2, i:2, t:'Accepter', own:'Communication', act:'Revue annuelle'}
];
const lvl = s => s >= 17 ? ['Critique','c4'] : s >= 10 ? ['Élevé','c3'] : s >= 5 ? ['Modéré','c2'] : ['Faible','c1'];
let risks = [], editId = null, lastDel = null, rq = '';

function viewRisks(){
  const opt = (n, sel) => [1,2,3,4,5].map(v => `<option value="${v}"${v === sel ? ' selected' : ''}>${v}</option>`).join('');
  return head('Outil GRC', 'Registre et matrice des risques', 'Ajoutez un risque, notez sa probabilité et son impact de 1 à 5 : il se place sur la matrice. Vos données restent dans votre navigateur.') +
  `<div class="wrap" style="padding-bottom:48px"><div class="tool">
  <form class="panelbox form" id="rf"><h3 class="full" id="rf-t">Nouveau risque</h3>
   <label class="full">Risque<input id="r-nom" required placeholder="Ex. : rançongiciel sur le serveur de fichiers"></label>
   <label>Actif concerné<input id="r-actif"></label>
   <label>Responsable<input id="r-own"></label>
   <label>Probabilité (1 à 5)<select id="r-p">${opt(5,3)}</select></label>
   <label>Impact (1 à 5)<select id="r-i">${opt(5,3)}</select></label>
   <label>Traitement<select id="r-t">${['Réduire','Transférer','Éviter','Accepter'].map(t => `<option>${t}</option>`).join('')}</select></label>
   <label class="full">Action prévue<input id="r-act"></label>
   <div class="full btns"><button type="submit" id="r-save">Ajouter</button><button type="button" class="alt" id="r-cancel" hidden>Annuler</button></div>
  </form>
  <div class="panelbox"><h3>Matrice</h3><div class="heat" id="heat"></div><p class="note" style="margin-top:8px">Score = probabilité × impact. Faible 1 à 4, modéré 5 à 9, élevé 10 à 16, critique 17 à 25.</p></div>
  </div>
  <h2 style="margin-top:36px">Registre</h2>
  <div class="toolbar"><input id="r-q" type="search" placeholder="Rechercher" aria-label="Rechercher un risque"><button type="button" class="alt" id="r-undo" hidden>Annuler la suppression</button><button type="button" class="alt" id="r-csv">Copier en CSV</button><button type="button" class="ghost" id="r-reset">Recharger l’exemple</button></div>
  <p class="note">Les six risques de départ sont des exemples. Cliquez sur une ligne pour la modifier.</p>
  <div id="r-table"></div><textarea id="r-out" rows="6" hidden readonly aria-label="Registre au format CSV"></textarea></div>`;
}
function drawRisks(){
  const cells = [];
  for (let im = 5; im >= 1; im--){
    cells.push(`<div class="ax">${im}</div>`);
    for (let p = 1; p <= 5; p++){
      const here = risks.filter(r => r.p === p && r.i === im);
      cells.push(`<div class="cell ${lvl(p * im)[1]}" title="Probabilité ${p}, impact ${im}">${here.map(r => `<span class="tag">R${r.id}</span>`).join('')}</div>`);
    }
  }
  cells.push('<div class="ax"></div>', ...[1,2,3,4,5].map(p => `<div class="ax">${p}</div>`));
  $('#heat').innerHTML = cells.join('') + `<div class="ax" style="grid-column:2/-1">Probabilité →</div>`;
  const q = rq.toLowerCase();
  const rows = risks.filter(r => !q || (r.nom + r.actif + r.own + r.act).toLowerCase().includes(q)).sort((a, b) => b.p * b.i - a.p * a.i);
  $('#r-table').innerHTML = rows.length ? `<table class="stack"><thead><tr><th>N°</th><th>Risque</th><th>Actif</th><th>Score</th><th>Traitement</th><th>Responsable</th><th>Action</th><th></th></tr></thead><tbody>${rows.map(r => { const [l,c] = lvl(r.p * r.i); return `<tr class="click" data-id="${r.id}"><td>R${r.id}</td><td>${esc(r.nom)}</td><td>${esc(r.actif)}</td><td><span class="pill ${c}">${r.p * r.i} · ${l}</span></td><td>${esc(r.t)}</td><td>${esc(r.own)}</td><td>${esc(r.act)}</td><td><button type="button" class="ghost" data-del="${r.id}" aria-label="Supprimer R${r.id}">Supprimer</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">Aucun risque ne correspond.</p>';
  $('#r-undo').hidden = !lastDel;
  store.set(RK, risks);
}
function resetForm(){
  editId = null; $('#rf').reset(); $('#r-p').value = 3; $('#r-i').value = 3;
  $('#rf-t').textContent = 'Nouveau risque'; $('#r-save').textContent = 'Ajouter'; $('#r-cancel').hidden = true;
}
function initRisks(){
  risks = store.get(RK, null) || JSON.parse(JSON.stringify(RISK_EX));
  $('#rf').addEventListener('submit', e => {
    e.preventDefault();
    const v = {nom:$('#r-nom').value.trim(), actif:$('#r-actif').value.trim(), own:$('#r-own').value.trim(), p:+$('#r-p').value, i:+$('#r-i').value, t:$('#r-t').value, act:$('#r-act').value.trim()};
    if (!v.nom) return;
    if (editId) Object.assign(risks.find(r => r.id === editId), v);
    else risks.push({id: risks.reduce((m, r) => Math.max(m, r.id), 0) + 1, ...v});
    resetForm(); drawRisks();
  });
  $('#r-cancel').addEventListener('click', resetForm);
  $('#r-table').addEventListener('click', e => {
    const d = e.target.closest('[data-del]');
    if (d){ const id = +d.dataset.del; const k = risks.findIndex(r => r.id === id); lastDel = {r: risks[k], k}; risks.splice(k, 1); if (editId === id) resetForm(); drawRisks(); return; }
    const tr = e.target.closest('tr[data-id]'); if (!tr) return;
    const r = risks.find(x => x.id === +tr.dataset.id); editId = r.id;
    $('#r-nom').value = r.nom; $('#r-actif').value = r.actif; $('#r-own').value = r.own; $('#r-p').value = r.p; $('#r-i').value = r.i; $('#r-t').value = r.t; $('#r-act').value = r.act;
    $('#rf-t').textContent = 'Modifier R' + r.id; $('#r-save').textContent = 'Enregistrer'; $('#r-cancel').hidden = false;
    $('#rf').scrollIntoView({behavior:'smooth', block:'start'});
  });
  $('#r-undo').addEventListener('click', () => { if (lastDel){ risks.splice(lastDel.k, 0, lastDel.r); lastDel = null; drawRisks(); } });
  $('#r-q').addEventListener('input', e => { rq = e.target.value; drawRisks(); });
  $('#r-reset').addEventListener('click', () => { risks = JSON.parse(JSON.stringify(RISK_EX)); lastDel = null; resetForm(); drawRisks(); });
  $('#r-csv').addEventListener('click', () => {
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const csv = ['N°;Risque;Actif;Probabilité;Impact;Score;Niveau;Traitement;Responsable;Action', ...risks.map(r => ['R' + r.id, r.nom, r.actif, r.p, r.i, r.p * r.i, lvl(r.p * r.i)[0], r.t, r.own, r.act].map(q).join(';'))].join('\n');
    const out = $('#r-out'), b = $('#r-csv');
    const show = () => { out.hidden = false; out.value = csv; out.select(); b.textContent = 'Copiez le texte ci-dessous'; };
    if (navigator.clipboard) navigator.clipboard.writeText(csv).then(() => { b.textContent = 'Copié'; setTimeout(() => b.textContent = 'Copier en CSV', 1800); }, show); else show();
  });
  drawRisks();
}

/* ---------- tool: vulnerability lifecycle ---------- */
const EXPO = {internet:['Exposée sur Internet',1], interne:['Réseau interne',0.75], isole:['Isolée',0.5]};
const CRIT = {critique:['Critique',1.2], important:['Important',1], standard:['Standard',0.8]};
const EXPL = {aucun:['Aucun exploit connu',0], public:['Exploit public',1.5], actif:['Exploitée activement',3]};
function prio(v){
  const s = v.cvss * EXPO[v.expo][1] * CRIT[v.crit][1] + EXPL[v.expl][1];
  const p = (v.expl === 'actif' && v.expo === 'internet') || s >= 10 ? 1 : s >= 7 ? 2 : s >= 4 ? 3 : 4;
  return {s, p, d:['', 'sous 7 jours', 'sous 30 jours', 'sous 90 jours', 'à la prochaine maintenance'][p], c:['', 'c4', 'c3', 'c2', 'c1'][p]};
}
let stage = 2;
function viewVulns(){
  const sel = (id, o, v) => `<select id="${id}">${Object.entries(o).map(([k, x]) => `<option value="${k}"${k === v ? ' selected' : ''}>${x[0]}</option>`).join('')}</select>`;
  return head('Simulation', 'Le cycle de gestion des vulnérabilités', 'Cliquez sur une étape pour voir ce qu’elle produit, puis testez la priorisation sur une file d’attente d’exemple.') +
  `<div class="wrap" style="padding-bottom:48px"><div class="tool"><div id="ring-box">${ring(stage)}</div><div class="panelbox" id="stage" aria-live="polite"></div></div>
  <h2 style="margin-top:40px">Calculer une priorité</h2>
  <div class="tool"><div class="panelbox form" id="pf">
   <label>Score CVSS (0 à 10)<input id="v-cvss" type="number" min="0" max="10" step="0.1" value="8.1"></label>
   <label>Exploitation${sel('v-expl', EXPL, 'public')}</label>
   <label>Exposition${sel('v-expo', EXPO, 'internet')}</label>
   <label>Criticité de l’actif${sel('v-crit', CRIT, 'important')}</label>
  </div><div><div class="result" id="v-res" aria-live="polite"></div><p class="note" style="margin-top:10px">Exemple de politique, à adapter : score = CVSS × exposition × criticité + bonus d’exploitation. Une faille exploitée et exposée sur Internet est toujours en priorité 1.</p></div></div>
  <h2 style="margin-top:40px">File d’attente d’exemple</h2><p>Triée par priorité calculée. Comparez avec le classement par score CVSS seul.</p><div id="backlog"></div></div>`;
}
function drawStage(){
  const s = CYCLE[stage];
  $('#stage').innerHTML = `<span class="kicker">Étape ${stage + 1} sur ${CYCLE.length}</span><h3>${esc(s.nom)}</h3><p>${esc(s.quoi)}</p><p><strong>Ce qu’on obtient :</strong> ${esc(s.sortie)}</p><p><strong>Indicateur utile :</strong> ${esc(s.kpi)}</p><div class="btns"><button type="button" class="alt" id="st-prev">Étape précédente</button><button type="button" id="st-next">Étape suivante</button></div>`;
  $('#ring-box').innerHTML = ring(stage);
}
function drawPrio(){
  const v = {cvss: Math.min(10, Math.max(0, +$('#v-cvss').value || 0)), expl:$('#v-expl').value, expo:$('#v-expo').value, crit:$('#v-crit').value};
  const r = prio(v);
  $('#v-res').innerHTML = `<span class="pill ${r.c}" style="font-size:18px;padding:6px 14px">Priorité ${r.p}</span><div><div class="big">${fmt(r.s)}</div><div class="note">score calculé</div></div><div>Correction <strong>${r.d}</strong></div>`;
}
function drawBacklog(){
  const byCvss = [...BACKLOG].sort((a, b) => b.cvss - a.cvss).map(x => x.id);
  const rows = BACKLOG.map(x => ({...x, r: prio(x)})).sort((a, b) => a.r.p - b.r.p || b.r.s - a.r.s);
  $('#backlog').innerHTML = `<table class="stack"><thead><tr><th>Rang</th><th>Faille</th><th>CVSS</th><th>Contexte</th><th>Priorité</th><th>Rang si CVSS seul</th></tr></thead><tbody>${rows.map((x, k) => `<tr><td>${k + 1}</td><td>${esc(x.nom)}</td><td>${fmt(x.cvss)}</td><td>${EXPL[x.expl][0]} · ${EXPO[x.expo][0]} · actif ${CRIT[x.crit][0].toLowerCase()}</td><td><span class="pill ${x.r.c}">P${x.r.p} · ${x.r.d}</span></td><td>${byCvss.indexOf(x.id) + 1}</td></tr>`).join('')}</tbody></table><p class="note">Failles fictives, pour l’exercice.</p>`;
}
function initVulns(){
  $('#ring-box').addEventListener('click', e => { const p = e.target.closest('[data-i]'); if (p){ stage = +p.dataset.i; drawStage(); } });
  $('#stage').addEventListener('click', e => {
    if (e.target.id === 'st-next') stage = (stage + 1) % CYCLE.length;
    else if (e.target.id === 'st-prev') stage = (stage + CYCLE.length - 1) % CYCLE.length;
    else return;
    drawStage();
  });
  $('#pf').addEventListener('input', drawPrio);
  drawStage(); drawPrio(); drawBacklog();
}

/* ---------- tool: password ---------- */
const COMMON = ['123456','123456789','12345678','password','motdepasse','azerty','azertyuiop','qwerty','111111','000000','admin','bonjour','soleil','iloveyou','password1','abc123','1234567890','marrakech','casablanca','maroc'];
const REFS = [['8 caractères aléatoires', 8 * Math.log2(94)], ['12 minuscules aléatoires', 12 * Math.log2(26)], ['4 mots Diceware', 4 * Math.log2(7776)], ['6 mots Diceware', 6 * Math.log2(7776)], ['16 caractères aléatoires', 16 * Math.log2(94)]];
function dur(bits){
  const s = Math.pow(2, bits - 1) / 1e10;
  if (s < 1) return 'moins d’une seconde';
  const u = [[31557600e9, 'milliards d’années'], [31557600e6, 'millions d’années'], [31557600, 'ans'], [86400, 'jours'], [3600, 'heures'], [60, 'minutes'], [1, 'secondes']];
  if (s > 31557600 * 1.38e10) return 'plus que l’âge de l’univers';
  const [d, n] = u.find(([d]) => s >= d);
  return fmt(Math.round(s / d * 10) / 10) + ' ' + n;
}
function viewPwd(){
  return head('Outil', 'Force d’un mot de passe', 'Tapez un mot de passe pour voir son entropie et le temps moyen pour le deviner. Le calcul se fait dans votre navigateur : rien n’est envoyé ni enregistré.') +
  `<div class="wrap" style="padding-bottom:48px"><div class="tool"><div class="panelbox"><label>Mot de passe à tester<input id="pw" type="password" autocomplete="off" spellcheck="false" value="soleil2026!"></label><label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:400"><input type="checkbox" id="pw-show" style="width:22px;min-height:22px"> Afficher</label><div class="result" id="pw-res" aria-live="polite"></div></div>
  <div class="panelbox"><h3>Comparaison</h3><div class="bars" id="pw-bars"></div><p class="note">Hypothèse : un attaquant hors ligne qui teste 10 milliards de combinaisons par seconde. La formule suppose un tirage au hasard : un mot de passe inventé par un humain est souvent bien plus faible.</p><a href="#article-mots-de-passe-longs">Lire l’explication</a></div></div></div>`;
}
function drawPwd(){
  const v = $('#pw').value;
  let pool = 0;
  if (/[a-z]/.test(v)) pool += 26;
  if (/[A-Z]/.test(v)) pool += 26;
  if (/[0-9]/.test(v)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(v)) pool += 33;
  const len = [...v].length;
  let bits = pool ? len * Math.log2(pool) : 0, warn = '';
  const base = v.toLowerCase().replace(/[^a-z]/g, '');
  if (COMMON.includes(v.toLowerCase())){ bits = Math.min(bits, 10); warn = 'Ce mot de passe figure parmi les plus courants : il serait deviné immédiatement.'; }
  else if (base.length >= 4 && COMMON.some(c => base.includes(c.replace(/[^a-z]/g, '')) && c.replace(/[^a-z]/g, '').length >= 4)) warn = 'Il contient un mot très courant : les logiciels de cassage l’essaieront en premier, sa force réelle est plus faible.';
  else if (/^[A-Za-z]+[0-9]+[^A-Za-z0-9]?$/.test(v)) warn = 'Mot suivi de chiffres et d’un symbole : un schéma très prévisible.';
  const c = bits < 40 ? 'c4' : bits < 60 ? 'c3' : bits < 80 ? 'c2' : 'c1';
  $('#pw-res').innerHTML = len ? `<div><div class="big">${Math.round(bits)} bits</div><div class="note">${len} caractères, alphabet de ${pool} symboles</div></div><div>Temps moyen pour le deviner : <span class="pill ${c}">${dur(bits)}</span></div>${warn ? `<p style="margin:0;flex-basis:100%">${warn}</p>` : ''}` : '<p style="margin:0">Tapez un mot de passe.</p>';
  const all = [...REFS, ['Votre mot de passe', bits]];
  $('#pw-bars').innerHTML = all.map(([n, b], k) => `<div class="bar${k === all.length - 1 ? ' you' : ''}"><span>${n}</span><div class="tr"><div class="fill" style="width:${Math.min(100, b / 128 * 100)}%"></div></div><span>${Math.round(b)} bits</span></div>`).join('');
}
function initPwd(){
  $('#pw').addEventListener('input', drawPwd);
  $('#pw-show').addEventListener('change', e => { $('#pw').type = e.target.checked ? 'text' : 'password'; });
  drawPwd();
}

/* ---------- game: phishing ---------- */
let pIdx = 0, pScore = 0, pDone = false;
function viewPhish(){
  return head('Jeu', 'Phishing ou pas ?', 'Lisez chaque email et décidez : légitime ou phishing ? Les entreprises et adresses sont fictives.') + `<div class="wrap" style="padding-bottom:48px" id="pg"></div>`;
}
function drawPhish(){
  const g = $('#pg');
  if (pIdx >= PHISH.length){
    const m = pScore === PHISH.length ? 'Sans faute. Vos réflexes sont solides.' : pScore >= 6 ? 'Très bien. Relisez les explications des emails manqués.' : 'Les fraudeurs sont doués : relisez l’article sur le phishing et rejouez.';
    g.innerHTML = `<div class="result"><div class="big">${pScore} / ${PHISH.length}</div><div>${m}</div></div><div class="btns" style="margin-top:16px"><button type="button" id="p-again">Rejouer</button><a class="btn alt" href="#article-reperer-phishing">Lire l’article</a></div>`;
    return;
  }
  const e = PHISH[pIdx];
  g.innerHTML = `<p class="small muted">Email ${pIdx + 1} sur ${PHISH.length} · score ${pScore}</p><div class="prog"><div style="width:${pIdx / PHISH.length * 100}%"></div></div>
  <div class="mail"><div class="mail-h"><span><span class="muted">De :</span> ${esc(e.de)}</span><b>${esc(e.objet)}</b></div><div class="mail-b">${e.corps}${e.pj ? `\n<span class="att">Pièce jointe : ${esc(e.pj)}</span>` : ''}</div></div>
  ${pDone ? '' : '<div class="btns" style="margin-top:16px"><button type="button" class="alt" data-a="0">Légitime</button><button type="button" data-a="1">Phishing</button></div>'}<div id="p-fb"></div>`;
}
function initPhish(){
  pIdx = 0; pScore = 0; pDone = false;
  $('#pg').addEventListener('click', ev => {
    if (ev.target.id === 'p-again'){ pIdx = 0; pScore = 0; pDone = false; drawPhish(); return; }
    if (ev.target.id === 'p-next'){ pIdx++; pDone = false; drawPhish(); return; }
    const b = ev.target.closest('[data-a]'); if (!b || pDone) return;
    const e = PHISH[pIdx], good = (b.dataset.a === '1') === e.piege;
    if (good) pScore++;
    pDone = true; drawPhish();
    $('#p-fb').innerHTML = `<div class="fb${good ? '' : ' bad'}"><strong>${good ? 'Bonne réponse' : 'Raté'} : c’était ${e.piege ? 'du phishing' : 'un email légitime'}.</strong><ul>${e.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><button type="button" id="p-next">${pIdx + 1 < PHISH.length ? 'Email suivant' : 'Voir mon score'}</button></div>`;
    $('#p-next').focus();
  });
  drawPhish();
}

/* ---------- game: attack chain ---------- */
let cIdx = 0, cPicks = [];
function viewChain(){
  return head('Simulation', 'Arrêtez la chaîne d’attaque', 'Une PME fictive est visée. À chacune des sept étapes de la chaîne d’attaque, choisissez la défense la plus utile.') + `<div class="wrap" style="padding-bottom:48px" id="cg"></div>`;
}
function drawChain(){
  const nodes = CHAIN.map((s, k) => `<div class="${k < cPicks.length ? (cPicks[k] ? 'ok' : 'ko') : k === cIdx ? 'now' : ''}">${k + 1}. ${esc(s.etape)}</div>`).join('');
  const g = $('#cg');
  if (cIdx >= CHAIN.length){
    const n = cPicks.filter(Boolean).length, first = cPicks.indexOf(true);
    g.innerHTML = `<div class="chain">${nodes}</div><div class="result"><div class="big">${n} / ${CHAIN.length}</div><div>${first < 0 ? 'L’attaque est allée jusqu’au bout. Rejouez pour trouver les bonnes défenses.' : `Avec vos choix, l’attaque aurait pu être arrêtée dès l’étape ${first + 1} (${esc(CHAIN[first].etape)}). Chaque bonne défense supplémentaire est une seconde chance : c’est la défense en profondeur.`}</div></div><div class="btns" style="margin-top:16px"><button type="button" id="c-again">Rejouer</button></div>`;
    return;
  }
  const s = CHAIN[cIdx], answered = cPicks.length > cIdx;
  g.innerHTML = `<div class="chain">${nodes}</div><span class="kicker">Étape ${cIdx + 1} : ${esc(s.etape)}</span><p style="font-size:19px;max-width:60ch">${esc(s.sc)}</p>
  ${answered ? '' : `<div class="choices">${s.ch.map((c, k) => `<button type="button" data-k="${k}">${esc(c)}</button>`).join('')}</div>`}<div id="c-fb"></div>`;
}
function initChain(){
  cIdx = 0; cPicks = [];
  $('#cg').addEventListener('click', ev => {
    if (ev.target.id === 'c-again'){ cIdx = 0; cPicks = []; drawChain(); return; }
    if (ev.target.id === 'c-next'){ cIdx++; drawChain(); return; }
    const b = ev.target.closest('[data-k]'); if (!b || cPicks.length > cIdx) return;
    const s = CHAIN[cIdx], good = +b.dataset.k === s.ok;
    cPicks.push(good); drawChain();
    $('#c-fb').innerHTML = `<div class="fb${good ? '' : ' bad'}"><strong>${good ? 'Bonne défense.' : 'Ce n’était pas le meilleur choix.'}</strong> La réponse : ${esc(s.ch[s.ok])}.<p style="margin:8px 0 12px">${esc(s.ex)}</p><button type="button" id="c-next">${cIdx + 1 < CHAIN.length ? 'Étape suivante' : 'Voir le bilan'}</button></div>`;
    $('#c-next').focus();
  });
  drawChain();
}

/* ---------- about & contact ---------- */
function about(){
  const facts = [['Titre', SITE.titre], ['Basé à', SITE.ville], ['Expérience', SITE.experience]].filter(f => f[1]);
  const certs = SITE.certifications.length ? `<h3>Certifications</h3><ul>${SITE.certifications.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '';
  const side = (SITE.photo ? `<div class="photo"><img src="${esc(SITE.photo)}" alt="Photo de ${esc(SITE.nom)}"></div>` : '') + (facts.length ? `<p class="small" style="margin-top:14px">${facts.map(f => `<strong>${f[0]} :</strong> ${esc(f[1])}`).join('<br>')}</p>` : '') + certs;
  return head('À propos', SITE.nom ? esc(SITE.nom) : 'À propos', SITE.titre ? esc(SITE.titre) : '') +
  `<div class="wrap" style="padding-bottom:48px"><div class="${side ? 'about' : ''}">${side ? `<div>${side}</div>` : ''}
  <div>${SITE.bio ? `<p class="lead">${esc(SITE.bio)}</p>` : ''}
  <h2>Comment je peux vous aider</h2>
  <div class="three"><div><h3>Comprendre</h3><p>Expliquer clairement un sujet de sécurité, une norme ou un outil d’IA : ce qu’il faut savoir, ce qui compte vraiment pour vous, ce qu’on peut ignorer.</p></div>
  <div><h3>Débloquer</h3><p>Un regard extérieur sur ce qui coince : une politique à rédiger, une analyse de risques, une file de vulnérabilités à prioriser, un audit à préparer.</p></div>
  <div><h3>Avancer</h3><p>Repartir avec un plan d’action concret, des modèles de documents adaptés et, si besoin, une sensibilisation pour votre équipe.</p></div></div>
  <h2 style="margin-top:36px">Domaines</h2>
  <ul><li>Gouvernance, risque et conformité (GRC) : registre des risques, politiques de sécurité, préparation ISO 27001.</li><li>Gestion des vulnérabilités : organisation du cycle, priorisation, indicateurs.</li><li>Sensibilisation : phishing, mots de passe, bonnes pratiques au quotidien.</li><li>Intelligence artificielle : automatiser des tâches répétitives et utiliser l’IA en sécurité.</li></ul>
  <h2>Formats</h2>
  <ul><li>Session individuelle en visio, pour répondre à vos questions ou débloquer un point précis.</li><li>Accompagnement sur un projet, sur quelques semaines.</li><li>Atelier de sensibilisation pour une petite équipe.</li></ul>
  ${SITE.tarif ? `<p><strong>Tarif :</strong> ${esc(SITE.tarif)}</p>` : ''}
  <div class="btns"><a class="btn glow" href="#contact">Me contacter <span class="arrow">→</span></a></div>
  <p class="note" style="margin-top:20px">Les contenus de ce site sont personnels et ne représentent aucune organisation.</p></div></div></div>`;
}
function contact(){
  const items = [['Email', SITE.email ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ''], ['LinkedIn', SITE.linkedin ? `<a href="${esc(SITE.linkedin)}" rel="noopener">${esc(SITE.linkedin)}</a>` : ''], ['GitHub', SITE.github ? `<a href="${esc(SITE.github)}" rel="noopener">${esc(SITE.github)}</a>` : '']].filter(x => x[1]);
  return head('Contact', 'Parlons de votre besoin', 'Décrivez en quelques lignes votre contexte et ce qui vous bloque. Je vous réponds avec une première piste et la meilleure façon de travailler ensemble.') +
  `<div class="wrap" style="padding-bottom:56px">${items.length ? `<div class="three">${items.map(x => `<div class="panelbox"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>` : '<p class="muted">Les coordonnées de contact arrivent bientôt.</p>'}
  <div class="box"><h3>Pour un premier échange efficace</h3><ol><li>Votre activité et la taille de votre équipe.</li><li>Ce que vous voulez obtenir.</li><li>Ce qui vous bloque aujourd’hui.</li><li>Votre délai.</li></ol></div></div>`;
}
const notFound = () => head('Oups', 'Page introuvable', '') + `<div class="wrap" style="padding-bottom:48px"><a class="btn" href="#accueil">Retour à l’accueil</a></div>`;

/* ---------- router ---------- */
const ROUTES = {
  'accueil': [home], 'articles': [articles, initArticles], 'outils': [outils], 'jeux': [jeux],
  'outil-risques': [viewRisks, initRisks], 'outil-vulns': [viewVulns, initVulns], 'outil-mdp': [viewPwd, initPwd],
  'jeu-phishing': [viewPhish, initPhish], 'jeu-attaque': [viewChain, initChain],
  'a-propos': [about], 'contact': [contact]
};
let last = '';
function render(){
  const h = location.hash.slice(1) || 'accueil';
  const r = h.startsWith('article-') ? [() => article(h.slice(8))] : ROUTES[h] || [notFound];
  main.innerHTML = r[0]();
  if (r[1]) r[1]();
  document.querySelectorAll('.stack').forEach(t => { const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent); t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => c.dataset.l = hs[i] || '')); });
  const sec = h.startsWith('article') ? 'articles' : h.startsWith('outil') ? 'outils' : h.startsWith('jeu') ? 'jeux' : h;
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + sec));
  if (h !== last) window.scrollTo(0, 0);
  last = h;
  reveal(); runTerm(); readProgress();
}
/* ---------- polish: reveal, spotlight, reading bar, theme ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin:'0px 0px -8% 0px'}) : null;
function reveal(){ document.querySelectorAll('.rv:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in')); }
document.addEventListener('pointermove', e => {
  const c = e.target.closest && e.target.closest('.card'); if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, {passive:true});
function readProgress(){
  const bar = $('#readbar'), art = document.querySelector('.art');
  if (!art){ bar.style.width = '0'; return; }
  const max = art.offsetTop + art.offsetHeight - innerHeight;
  bar.style.width = Math.min(100, Math.max(0, (scrollY - art.offsetTop + 80) / Math.max(1, max - art.offsetTop + 80) * 100)) + '%';
}
addEventListener('scroll', readProgress, {passive:true});
$('#theme').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('cyber-theme', t); } catch(e){}
  document.querySelector('meta[name=theme-color]').content = t === 'light' ? '#f6f7fb' : '#06080d';
});
new MutationObserver(() => document.querySelectorAll('.stack tbody td:not([data-l])').forEach(c => { const t = c.closest('table'); c.dataset.l = t.rows[0].cells[c.cellIndex]?.textContent || ''; })).observe(main, {childList:true, subtree:true});
window.addEventListener('hashchange', render);
render();
}
