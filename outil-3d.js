/* =========================================================
   Outil « Défenses en 3D » (pédagogique, 100 % local).
   Deux scènes : la défense en profondeur (six couches autour de vos données,
   huit attaques fictives qui s'arrêtent à la première couche capable de les arrêter)
   et un réseau segmenté (une attaque type rançongiciel et trois mesures à activer).
   Ce fichier porte les textes, la logique et la version sans 3D (schéma SVG et listes),
   toujours lisible au clavier et par un lecteur d'écran. La vue 3D (scene3d.js et
   vendor/three-r187.min.js, ≈ 140 Ko compressés) n'est chargée que sur cette page,
   tout de suite sur ordinateur, sur demande sur mobile ou en mode économie de données.
   Aucune requête vers un autre site. Les scénarios sont illustratifs, pas des statistiques.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, head} = CY;
const L = () => CY.LANG;
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, '\u202f$1').replace(/« /g, '«\u202f') : x;
const mq = q => window.matchMedia && matchMedia(q).matches;
const calm = () => mq('(prefers-reduced-motion: reduce)');
const KEY = 'cyber-3d';

/* ---------- textes ---------- */
const TX = {
fr: {
  K: 'Outil', T: 'Défenses en 3D', back: '← Tous les outils',
  Lead: 'Faites tourner deux maquettes en 3D pour voir comment les protections s’empilent, et ce qui se passe quand on en retire une.',
  tabs: 'Choisir la maquette', tDid: 'Défense en profondeur', tNet: 'Réseau segmenté',
  view: 'Affichage', v3d: 'Vue 3D', v2d: 'Vue simple', pause: 'Mettre en pause', offline: 'La vue 3D n’est pas disponible hors ligne : la vue simple montre la même chose.',
  load: 'Afficher la vue 3D', loadNote: n => `Environ ${n} Ko à télécharger, une seule fois.`, loading: 'Chargement de la vue 3D…',
  no3d: 'Votre navigateur n’affiche pas la 3D : la vue simple montre la même chose.', fail: 'La vue 3D n’a pas pu démarrer : la vue simple montre la même chose.',
  help: 'Faites glisser pour tourner. Au clavier, sélectionnez la maquette puis utilisez les flèches.',
  sceneLbl: 'Maquette en 3D, décrite par la liste à côté',
  illus: 'Scénarios fictifs et simplifiés, à but pédagogique : aucune protection n’est parfaite, et ces proportions ne sont pas des statistiques.',
  didH: 'Six couches autour de vos données', didLead: 'Chaque attaque fictive s’arrête à la première couche active capable de la stopper ou d’en limiter les dégâts. Désactivez une couche pour voir ce qui passe.',
  core: 'Vos données', layersH: 'Les couches, de l’extérieur vers le centre', threatsH: 'Huit attaques fictives',
  on: 'Active', off: 'Retirée', allOn: 'Tout activer',
  stopBy: n => `Arrêtée par la couche ${n}`, reach: 'Atteint vos données',
  score: (k, n) => k === 0 ? `Aucune des ${n} attaques n’atteint vos données.` : `${k} attaque${k > 1 ? 's' : ''} sur ${n} ${k > 1 ? 'atteignent' : 'atteint'} vos données.`,
  layers: [
    ['Personnes', 'Savoir reconnaître un message piégé et le signaler tout de suite, sans crainte d’être blâmé.'],
    ['Identités', 'Double authentification, de préférence résistante au phishing (clé de sécurité, passkey), et le moins de droits possible pour chaque compte.'],
    ['Réseau', 'Pare-feu, aucun service exposé à Internet sans raison, et des zones séparées pour qu’un appareil infecté ne voie pas tout.'],
    ['Appareils', 'Mises à jour appliquées vite, réglages durcis et un outil de détection sur les postes et les serveurs.'],
    ['Applications', 'Logiciels à jour, configuration sûre, et tout ce qu’un formulaire reçoit traité comme de simples données (requêtes préparées) et vérifié.'],
    ['Données', 'Chiffrement des disques et des fichiers sensibles, et au moins une sauvegarde hors ligne, testée régulièrement.']
  ],
  threats: [
    ['Faux lien de connexion', 'Un email imite votre messagerie pour voler un mot de passe. Le repérer l’arrête ; sinon, une double authentification résistante au phishing rend le mot de passe volé inutilisable.'],
    ['Pièce jointe piégée', 'Un document infecté arrive par email. Ne pas l’ouvrir et le signaler l’arrête ; sinon, l’outil de détection et les mises à jour du poste peuvent le bloquer.'],
    ['Mot de passe déjà fuité', 'Un mot de passe réutilisé circule après la fuite d’un autre site. La double authentification l’empêche de suffire.'],
    ['Faille connue sur un service exposé', 'Un service visible depuis Internet a une faille publiée. Ne pas l’exposer l’arrête ; sinon, le correctif la ferme.'],
    ['Injection dans un formulaire', 'Un formulaire du site transmet du code à la base de données. Une application qui traite ces saisies comme de simples données (requêtes préparées) l’arrête.'],
    ['Rançongiciel qui se propage', 'Un logiciel malveillant passe d’une machine à l’autre. Des comptes sans droits d’administration et des zones séparées le freinent ; un outil de détection peut l’arrêter sur l’appareil.'],
    ['Ordinateur portable volé', 'Un portable est oublié dans un train. Si son disque est chiffré et l’appareil verrouillé, ses données restent illisibles.'],
    ['Données chiffrées par une attaque', 'Vos fichiers sont rendus illisibles. Une sauvegarde hors ligne et testée permet de les restaurer tels qu’ils étaient lors de cette sauvegarde.']
  ],
  netH: 'Une attaque type rançongiciel', netLead: 'Suivez l’attaque d’une étape à l’autre. Activez une mesure pour voir où elle s’arrête.',
  meas: 'Mesures', stepsH: 'Les étapes de l’attaque',
  m: [['priv', 'Double authentification et moindre privilège', 'Les comptes du quotidien n’ont pas de droits d’administration, et les accès sensibles demandent une double authentification.'],
      ['seg', 'Segmentation du réseau', 'Un pare-feu sépare les postes de travail des serveurs : seuls les échanges nécessaires passent.'],
      ['bak', 'Sauvegarde hors ligne', 'Une copie des données est déconnectée du réseau ou ne peut pas être modifiée, ses accès ne passent pas par l’annuaire des comptes, et sa restauration est testée.']],
  zones: {inet: 'Internet', dmz: 'Zone exposée', off: 'Postes de travail', srv: 'Serveurs', bk: 'Sauvegardes'},
  nodes: {inet: 'Attaquant', mail: 'Messagerie', web: 'Site web', pc1: 'Poste A', pc2: 'Poste B', pc3: 'Poste C', ad: 'Annuaire des comptes', files: 'Fichiers partagés', bak: 'Sauvegardes'},
  steps: [
    'Un email piégé arrive dans la messagerie.',
    'Une personne ouvre la pièce jointe : le poste A est infecté.',
    'L’attaquant vole des identifiants sur le poste A et passe sur le poste B.',
    'Depuis le poste B, il atteint les serveurs et prend la main sur l’annuaire des comptes.',
    'Il chiffre les fichiers partagés.',
    'Il efface ou chiffre les sauvegardes encore reliées au réseau.'
  ],
  stepBlock: {2: 'Bloqué : sans droits d’administration et avec la double authentification, les identifiants volés ne suffisent pas.', 3: 'Bloqué : le pare-feu entre les postes et les serveurs ne laisse pas passer.', 5: 'Bloqué : la sauvegarde hors ligne reste hors d’atteinte.'},
  done: 'Réussie', blocked: 'Bloquée', notReached: 'Pas atteinte',
  out: [
    'L’attaque reste sur le poste A : un seul appareil à nettoyer.',
    'L’attaque reste dans les postes de travail : l’annuaire des comptes et les serveurs sont intacts.',
    'Les fichiers sont chiffrés, mais la sauvegarde hors ligne est intacte : vous pouvez restaurer.',
    'Fichiers et sauvegardes perdus : c’est le pire cas.'
  ],
  netNote: 'Aucune de ces mesures ne rend une attaque impossible : elles la ralentissent et limitent les dégâts. Même arrêtée tôt, l’attaque peut chiffrer les dossiers partagés que le compte piégé peut modifier. La détection, un plan de réponse et la sauvegarde restent indispensables.',
  more: 'Pour aller plus loin', plan: 'Préparer la première heure d’une attaque', bakArt: 'Lire : sauvegardes et rançongiciels', mfaArt: 'Lire : passkeys et double authentification',
},
en: {
  K: 'Tool', T: 'Cyber defences in 3D', back: '← All tools',
  Lead: 'Turn two 3D models to see how protections stack up, and what happens when you take one away.',
  tabs: 'Choose the model', tDid: 'Defence in depth', tNet: 'Segmented network',
  view: 'Display', v3d: '3D view', v2d: 'Simple view', pause: 'Pause', offline: 'The 3D view is not available offline: the simple view shows the same thing.',
  load: 'Show the 3D view', loadNote: n => `About ${n} KB to download, only once.`, loading: 'Loading the 3D view…',
  no3d: 'Your browser does not display 3D: the simple view shows the same thing.', fail: 'The 3D view could not start: the simple view shows the same thing.',
  help: 'Drag to turn. With a keyboard, select the model, then use the arrow keys.',
  sceneLbl: '3D model, described by the list next to it',
  illus: 'Fictional, simplified scenarios for learning: no protection is perfect, and these proportions are not statistics.',
  didH: 'Six layers around your data', didLead: 'Each fictional attack stops at the first active layer able to stop it or limit the damage. Turn a layer off to see what gets through.',
  core: 'Your data', layersH: 'The layers, from the outside in', threatsH: 'Eight fictional attacks',
  on: 'On', off: 'Removed', allOn: 'Turn all on',
  stopBy: n => `Stopped by layer ${n}`, reach: 'Reaches your data',
  score: (k, n) => k === 0 ? `None of the ${n} attacks reaches your data.` : `${k} of ${n} attack${n > 1 ? 's' : ''} reach${k > 1 ? '' : 'es'} your data.`,
  layers: [
    ['People', 'Knowing how to spot a trapped message and reporting it straight away, without fear of blame.'],
    ['Identities', 'Multi-factor authentication, ideally phishing-resistant (security key, passkey), and as few rights as possible for each account.'],
    ['Network', 'Firewalls, no service exposed to the internet without a reason, and separate zones so an infected device cannot see everything.'],
    ['Devices', 'Updates applied quickly, hardened settings and a detection tool on workstations and servers.'],
    ['Applications', 'Up-to-date software, secure configuration, and everything a form receives handled as plain data (prepared statements) and checked.'],
    ['Data', 'Encrypted disks and sensitive files, and at least one offline backup, tested regularly.']
  ],
  threats: [
    ['Fake sign-in link', 'An email imitates your mailbox to steal a password. Spotting it stops it; otherwise, phishing-resistant MFA makes the stolen password useless.'],
    ['Trapped attachment', 'An infected document arrives by email. Not opening it and reporting it stops it; otherwise, the device’s detection tool and updates can block it.'],
    ['Password already leaked', 'A reused password circulates after another site’s breach. MFA means it is no longer enough.'],
    ['Known flaw in an exposed service', 'A service visible from the internet has a published flaw. Not exposing it stops it; otherwise, the patch closes it.'],
    ['Injection through a form', 'A form on the site passes code to the database. An application that handles this input as plain data (prepared statements) stops it.'],
    ['Ransomware spreading', 'Malware moves from one machine to the next. Accounts without admin rights and separate zones slow it down; a detection tool can stop it on the device.'],
    ['Stolen laptop', 'A laptop is left on a train. If its disk is encrypted and the device is locked, its data stays unreadable.'],
    ['Data encrypted by an attack', 'Your files are made unreadable. A tested, offline backup lets you restore them as they were when it was made.']
  ],
  netH: 'A typical ransomware attack', netLead: 'Follow the attack from one step to the next. Turn a measure on to see where it stops.',
  meas: 'Measures', stepsH: 'The steps of the attack',
  m: [['priv', 'MFA and least privilege', 'Everyday accounts have no admin rights, and sensitive access requires multi-factor authentication.'],
      ['seg', 'Network segmentation', 'A firewall separates workstations from servers: only the traffic that is needed gets through.'],
      ['bak', 'Offline backup', 'A copy of the data is disconnected from the network or cannot be changed, its access does not go through the account directory, and restoring it is tested.']],
  zones: {inet: 'Internet', dmz: 'Exposed zone', off: 'Workstations', srv: 'Servers', bk: 'Backups'},
  nodes: {inet: 'Attacker', mail: 'Mail', web: 'Website', pc1: 'PC A', pc2: 'PC B', pc3: 'PC C', ad: 'Account directory', files: 'Shared files', bak: 'Backups'},
  steps: [
    'A trapped email arrives in the mailbox.',
    'Someone opens the attachment: PC A is infected.',
    'The attacker steals credentials on PC A and moves to PC B.',
    'From PC B, they reach the servers and take over the account directory.',
    'They encrypt the shared files.',
    'They delete or encrypt the backups still connected to the network.'
  ],
  stepBlock: {2: 'Blocked: without admin rights and with MFA, the stolen credentials are not enough.', 3: 'Blocked: the firewall between workstations and servers does not let it through.', 5: 'Blocked: the offline backup stays out of reach.'},
  done: 'Succeeded', blocked: 'Blocked', notReached: 'Not reached',
  out: [
    'The attack stays on PC A: one device to clean.',
    'The attack stays among the workstations: the account directory and the servers are intact.',
    'The files are encrypted, but the offline backup is intact: you can restore.',
    'Files and backups lost: this is the worst case.'
  ],
  netNote: 'None of these measures makes an attack impossible: they slow it down and limit the damage. Even when stopped early, the attack can encrypt the shared folders that the trapped account can change. Detection, a response plan and backups are still essential.',
  more: 'Go further', plan: 'Prepare the first hour of an attack', bakArt: 'Read: backups and ransomware', mfaArt: 'Read: passkeys and MFA',
}};
const s = (k, ...a) => { const v = (TX[L()] || TX.fr)[k]; return typeof v === 'function' ? typo(v(...a)) : typeof v === 'string' ? typo(v) : v; };

/* ---------- logique : qui arrête quoi (indices des couches, de l'extérieur vers le centre) ---------- */
const BY = [[0, 1], [0, 3], [1], [2, 3, 4], [4], [1, 2, 3], [5], [5]];
const st = { tab: 'did', on: [1, 1, 1, 1, 1, 1], m: {priv: 0, seg: 0, bak: 0} };
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') { if (v.tab === 'net') st.tab = 'net'; if (Array.isArray(v.on) && v.on.length === 6) st.on = v.on.map(x => x ? 1 : 0); if (v.m) ['priv', 'seg', 'bak'].forEach(k => st.m[k] = v.m[k] ? 1 : 0); if (v.view === '2d') st.view = '2d'; } } catch(e){}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){} };
const stopOf = i => { for (let k = 0; k < 6; k++) if (st.on[k] && BY[i].includes(k)) return k; return -1; };
/* réseau : nombre d'étapes réussies (0 à 6) */
const reach = () => !st.m.priv ? (!st.m.seg ? (!st.m.bak ? 6 : 5) : 3) : 2;
const outcome = r => r === 2 ? 0 : r === 3 ? 1 : r === 5 ? 2 : 3;

/* ---------- données des scènes ---------- */
const NET = {
  zones: [['inet', -4.7, 0, 1.6, 2.4], ['dmz', -2.4, 0, 1.8, 3], ['off', 0.6, 0, 3, 3.4], ['srv', 3.8, -0.8, 2.2, 2], ['bk', 3.8, 1.6, 2.2, 1.4]],
  nodes: [['inet', 'inet', -4.9, 0, 'cloud'], ['mail', 'dmz', -2.4, -0.9, 'srv'], ['web', 'dmz', -2.4, 1.0, 'srv'], ['pc1', 'off', -0.3, -0.9, 'pc'], ['pc2', 'off', 1.5, -0.9, 'pc'], ['pc3', 'off', 0.6, 1, 'pc'], ['ad', 'srv', 3.3, -1.2, 'srv'], ['files', 'srv', 4.3, -0.4, 'srv'], ['bak', 'bk', 3.8, 1.6, 'srv']],
  links: [['inet', 'mail'], ['inet', 'web'], ['mail', 'pc1'], ['mail', 'pc2'], ['mail', 'pc3'], ['pc1', 'pc2'], ['pc2', 'pc3'], ['pc2', 'ad'], ['pc3', 'files'], ['ad', 'files'], ['files', 'bak'], ['ad', 'bak']],
  walls: [{x: -3.55, z: 0, w: 3, rot: Math.PI / 2, fixed: 1}, {x: -1.2, z: 0, w: 3.2, rot: Math.PI / 2, fixed: 1}, {x: 2.4, z: -0.8, w: 2.2, rot: Math.PI / 2, k: 'seg'}],
  path: [['inet', 'mail'], ['mail', 'pc1'], ['pc1', 'pc2'], ['pc2', 'ad'], ['ad', 'files'], ['files', 'bak']]
};
const didData = () => ({ core: s('core'), layers: s('layers').map(([n], i) => ({name: n, on: !!st.on[i]})), threats: s('threats').map(([n], i) => ({name: n, stop: stopOf(i)})) });
const netData = () => ({
  zones: NET.zones.map(([id, x, z, w, d]) => ({id, name: s('zones')[id], x, z, w, d})),
  nodes: NET.nodes.map(([id, zone, x, z, kind]) => ({id, zone, x, z, kind, name: s('nodes')[id]})),
  links: NET.links, walls: NET.walls.map(w => ({...w, on: w.k ? !!st.m[w.k] : true})),
  path: NET.path, reach: reach(), offline: !!st.m.bak, backup: 'bak'
});

/* ---------- vue simple (SVG) : les couches en anneaux, les attaques posées là où elles s'arrêtent ---------- */
function didSvg(){
  const cx = 160, cy = 160, R = [150, 128, 106, 84, 62, 40];
  const rings = R.map((r, i) => `<circle class="d3-ring${st.on[i] ? '' : ' off'}" style="--k:${i}" cx="${cx}" cy="${cy}" r="${r}"/><text class="d3-rn${st.on[i] ? '' : ' off'}" x="${cx}" y="${cy - r + 13}" text-anchor="middle">${i + 1}</text>`).join('');
  const dots = BY.map((_, i) => { const k = stopOf(i), a = (-90 + 22 + i * 45) * Math.PI / 180, r = k < 0 ? 18 : R[k] + 0; return `<g class="d3-dot${k < 0 ? ' hit' : ''}"><circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="6"/><text x="${(cx + r * Math.cos(a)).toFixed(1)}" y="${(cy + r * Math.sin(a) + 3.5).toFixed(1)}" text-anchor="middle">${String.fromCharCode(65 + i)}</text></g>`; }).join('');
  return `<svg viewBox="0 0 320 320" class="d3-svg" aria-hidden="true">${rings}<circle class="d3-core${BY.some((_, i) => stopOf(i) < 0) ? ' hit' : ''}" cx="${cx}" cy="${cy}" r="16"/>${dots}</svg>`;
}
function netSvg(){
  const r = reach(), X = x => 175 + x * 36, Y = z => 110 + z * 36;
  const hit = new Set(NET.path.slice(0, r).map(p => p[1]));
  const zones = NET.zones.map(([id, x, z, w, d]) => `<rect class="d3-zone" x="${X(x - w / 2)}" y="${Y(z - d / 2)}" width="${w * 36}" height="${d * 36}" rx="8"/><text class="d3-zn" x="${X(x - w / 2) + 6}" y="${Y(z + d / 2) - 6}">${esc(s('zones')[id])}</text>`).join('');
  const P = Object.fromEntries(NET.nodes.map(n => [n[0], [X(n[2]), Y(n[3])]]));
  const links = NET.links.map(([a, b]) => `<line class="d3-link${st.m.bak && (a === 'bak' || b === 'bak') ? ' cut' : ''}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('');
  const path = NET.path.slice(0, r).map(([a, b]) => `<line class="d3-atk" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('');
  const walls = NET.walls.filter(w => w.fixed || st.m[w.k]).map(w => `<line class="d3-wall" x1="${X(w.x)}" y1="${Y(w.z - w.w / 2)}" x2="${X(w.x)}" y2="${Y(w.z + w.w / 2)}"/>`).join('');
  const nodes = NET.nodes.map(([id]) => `<circle class="d3-node${hit.has(id) ? ' hit' : ''}${id === 'bak' && st.m.bak ? ' safe' : ''}" cx="${P[id][0]}" cy="${P[id][1]}" r="7"/>`).join('');
  return `<svg viewBox="0 0 350 220" class="d3-svg net" aria-hidden="true">${zones}${links}${path}${walls}${nodes}</svg>`;
}

/* ---------- listes (la version accessible, toujours affichée) ---------- */
function didPanel(){
  const hits = BY.filter((_, i) => stopOf(i) < 0).length;
  return `<h2 class="d3-h">${s('didH')}</h2><p class="muted">${s('didLead')}</p>
  <p class="d3-score${hits ? ' bad' : ''}" id="d3-score">${s('score', hits, BY.length)}</p>
  <h3 class="d3-sh">${s('layersH')}</h3>
  <ul class="d3-layers">${s('layers').map(([n, d], i) => `<li><button type="button" class="d3-tog" data-l="${i}" aria-pressed="${!!st.on[i]}"><span class="d3-n" aria-hidden="true">${i + 1}</span><span><b>${esc(typo(n))}</b><small>${esc(typo(d))}</small></span><span class="d3-st">${st.on[i] ? s('on') : s('off')}</span></button></li>`).join('')}</ul>
  ${st.on.some(x => !x) ? `<p><button type="button" class="alt d3-all" id="d3-all">${s('allOn')}</button></p>` : ''}
  <h3 class="d3-sh">${s('threatsH')}</h3>
  <ol class="d3-threats">${s('threats').map(([n, d], i) => { const k = stopOf(i); return `<li class="${k < 0 ? 'hit' : ''}"><span class="d3-ab" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span><b>${esc(typo(n))}</b> <span class="d3-res">${k < 0 ? s('reach') : s('stopBy', k + 1) + ' (' + esc(typo(s('layers')[k][0])) + ')'}</span><small>${esc(typo(d))}</small></span></li>`; }).join('')}</ol>`;
}
function netPanel(){
  const r = reach();
  return `<h2 class="d3-h">${s('netH')}</h2><p class="muted">${s('netLead')}</p>
  <p class="d3-score${r === 6 ? ' bad' : ''}" id="d3-score">${s('out')[outcome(r)]}</p>
  <h3 class="d3-sh">${s('meas')}</h3>
  <ul class="d3-layers">${s('m').map(([k, n, d]) => `<li><button type="button" class="d3-tog" data-m="${k}" aria-pressed="${!!st.m[k]}"><span><b>${esc(typo(n))}</b><small>${esc(typo(d))}</small></span><span class="d3-st">${st.m[k] ? s('on') : s('off')}</span></button></li>`).join('')}</ul>
  <h3 class="d3-sh">${s('stepsH')}</h3>
  <ol class="d3-steps">${s('steps').map((x, i) => { const b = i === r && r < 6, done = i < r; return `<li class="${done ? 'hit' : b ? 'stop' : 'no'}"><span class="d3-ab" aria-hidden="true">${i + 1}</span><span>${esc(typo(x))} <span class="d3-res">${done ? s('done') : b ? s('blocked') : s('notReached')}</span>${b ? `<small>${esc(typo(s('stepBlock')[i]))}</small>` : ''}</span></li>`; }).join('')}</ol>
  <p class="muted d3-note">${s('netNote')}</p>`;
}

/* ---------- vue ---------- */
function view(){
  return head(s('K'), s('T'), s('Lead'), 'outil-3d') + `<div class="wrap d3-wrap"><p><a class="back" href="#outils">${s('back')}</a></p>
  <div class="d3-bar">
    <div class="d3-tabs" role="tablist" aria-label="${esc(s('tabs'))}">${[['did', s('tDid')], ['net', s('tNet')]].map(([k, n]) => `<button type="button" role="tab" id="d3-tab-${k}" data-t="${k}" aria-controls="d3-panel" aria-selected="${st.tab === k}" tabindex="${st.tab === k ? 0 : -1}">${esc(n)}</button>`).join('')}</div>
    <div class="d3-view" role="group" aria-label="${esc(s('view'))}" id="d3-view" hidden><button type="button" data-v="3d" aria-pressed="true">${s('v3d')}</button><button type="button" data-v="2d" aria-pressed="false">${s('v2d')}</button><button type="button" id="d3-pause" aria-pressed="false">${s('pause')}</button></div>
  </div>
  <div class="d3-grid" id="d3-panel" role="tabpanel" aria-labelledby="d3-tab-${st.tab}">
    <div class="d3-stage-col">
      <div class="d3-stage" id="d3-stage"><div class="d3-flat" id="d3-flat">${st.tab === 'did' ? didSvg() : netSvg()}</div></div>
      <div class="d3-load" id="d3-load" hidden><button type="button" class="btn" id="d3-go">${s('load')}</button><small id="d3-weight"></small></div>
      <p class="d3-help muted" id="d3-help">${s('help')}</p>
      <p class="d3-msg" id="d3-msg" role="status"></p>
      <p class="sr" id="d3-live" aria-live="polite"></p>
      <p class="d3-illus">${s('illus')}</p>
    </div>
    <div class="d3-side" id="d3-side">${st.tab === 'did' ? didPanel() : netPanel()}</div>
  </div>
  <div class="d3-more"><h2 class="d3-sh">${s('more')}</h2><div class="btns"><a class="btn alt" href="#outil-plan">${s('plan')}</a><a class="btn alt" href="#article-sauvegarde-rancongiciel">${s('bakArt')}</a><a class="btn alt" href="#article-passkeys-mfa">${s('mfaArt')}</a></div></div>
  </div>`;
}

/* ---------- chargement de la 3D ---------- */
const KB = 140;
let api = null, loadP = null, obs = null;
/* test fait une seule fois, et son contexte est rendu tout de suite (le navigateur n'en garde que quelques-uns) */
let gl2 = null;
const webgl = () => { if (gl2 !== null) return gl2; try { const g = window.WebGL2RenderingContext && document.createElement('canvas').getContext('webgl2'); gl2 = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch(e){ gl2 = false; } return gl2; };
const saveData = () => !!(navigator.connection && navigator.connection.saveData) || mq('(prefers-reduced-data: reduce)');
const small = () => mq('(max-width: 720px)') || mq('(pointer: coarse)');
function dispose(){ if (api){ try { api.dispose(); } catch(e){} api = null; } if (obs){ obs.disconnect(); obs = null; } }
function msg(x){ const m = $('#d3-msg'); if (m) m.textContent = x || ''; }
function flat(){ const f = $('#d3-flat'); if (f){ f.hidden = !!api; f.innerHTML = st.tab === 'did' ? didSvg() : netSvg(); } }
function start3d(){
  const stage = $('#d3-stage'); if (!stage || api) return;
  $('#d3-load').hidden = true; msg(s('loading'));
  loadP = loadP || import('./scene3d.js?v=' + (document.querySelector('script[src*="outil-3d.js"]')?.src.split('v=')[1] || '1'));
  loadP.then(mod => {
    const st2 = $('#d3-stage'); if (!st2 || api || st.view === '2d') return;
    const me = mod.mount(st2, { calm: calm(), low: small(), onLost: () => { if (api !== me) return; dispose(); stage3d(false); flat(); msg(s('fail')); } });
    api = me; api.show(st.tab, st.tab === 'did' ? didData() : netData());
    stage3d(true); flat(); msg(''); setView(true); paused = false; pauseBtn();
    obs = new MutationObserver(() => api && api.theme()); obs.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  }).catch(e => { console.error('[outil-3d]', e); loadP = null; dispose(); flat(); msg(navigator.onLine === false ? s('offline') : s('fail')); });
}
/* la scène n'est un arrêt de tabulation (flèches pour tourner) que si la 3D est affichée */
function stage3d(on){
  const el = $('#d3-stage'); if (!el) return;
  el.classList.toggle('is3d', on);
  if (on){ el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', s('sceneLbl')); }
  else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
}
let paused = false;
function pauseBtn(){ const b = $('#d3-pause'); if (b){ b.hidden = !api || calm(); b.setAttribute('aria-pressed', String(paused)); } }
function setView(is3d){
  const v = $('#d3-view'); if (!v) return; v.hidden = false;
  v.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.v === '3d') === is3d)));
  $('#d3-help').hidden = !is3d;
  pauseBtn();
}
function refresh(rebuild, say){
  const side = $('#d3-side'); if (!side) return;
  const f = document.activeElement && document.activeElement.closest('#d3-side') ? (document.activeElement.dataset.l != null ? '[data-l="' + document.activeElement.dataset.l + '"]' : document.activeElement.dataset.m ? '[data-m="' + document.activeElement.dataset.m + '"]' : document.activeElement.id ? '#' + document.activeElement.id : '') : '';
  side.innerHTML = st.tab === 'did' ? didPanel() : netPanel();
  if (f){ const el = side.querySelector(f) || side.querySelector('.d3-tog'); if (el) el.focus(); }
  flat();
  if (api) rebuild ? api.show(st.tab, st.tab === 'did' ? didData() : netData()) : api.update(st.tab === 'did' ? didData() : netData());
  /* annonce du résultat pour les lecteurs d'écran (zone hors du panneau réécrit) */
  if (say){ const lv = $('#d3-live'), sc = $('#d3-score'); if (lv && sc){ lv.textContent = ''; setTimeout(() => { lv.textContent = sc.textContent; }, 60); } }
  save();
}

function init(){
  dispose();
  const tabs = [...document.querySelectorAll('.d3-tabs [role=tab]')];
  const pick = k => { st.tab = k; tabs.forEach(b => { const on = b.dataset.t === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); $('#d3-panel').setAttribute('aria-labelledby', 'd3-tab-' + k); refresh(true); };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(b.dataset.t));
    b.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n.dataset.t); });
  });
  $('#d3-side').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l != null){ const i = +b.dataset.l; st.on[i] = st.on[i] ? 0 : 1; refresh(false, true); }
    else if (b.dataset.m){ st.m[b.dataset.m] = st.m[b.dataset.m] ? 0 : 1; refresh(false, true); }
    else if (b.id === 'd3-all'){ st.on = [1, 1, 1, 1, 1, 1]; refresh(false, true); const f = $('#d3-side .d3-tog'); if (f) f.focus(); }
  });
  $('#d3-view').addEventListener('click', e => {
    if (e.target.closest('#d3-pause')){ paused = !paused; if (api) api.pause(paused); pauseBtn(); return; }
    const b = e.target.closest('[data-v]'); if (!b) return;
    if (b.dataset.v === '2d'){ st.view = '2d'; dispose(); stage3d(false); flat(); setView(false); }
    else { delete st.view; start3d(); }
    save();
  });
  $('#d3-go').addEventListener('click', () => { delete st.view; save(); start3d(); });
  if (!webgl()){ msg(s('no3d')); return; }
  if (st.view === '2d'){ setView(false); return; }
  if (saveData() || small()){ $('#d3-load').hidden = false; $('#d3-weight').textContent = s('loadNote', KB); $('#d3-help').hidden = true; return; }
  start3d();
}
CY.route('outil-3d', view, init);
/* quitter la page libère la carte graphique */
CY.hooks.push(h => { if (h !== 'outil-3d') dispose(); });
})();
