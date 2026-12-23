/* Outil Vulnérabilités (#outil-vulns), sorti d'app.js au lot R8, sur le gabarit commun (outil.js). Seul changement de
   comportement : un score CVSS vide n'est plus lu comme 0 (règle n° 5 de calc-prio.js, signalée « Donnée manquante »). */
(() => {
if (!window.CY) return;
/* textes de l'outil (lot R8 : déplacés tels quels d'ui-text.js et d'app.js, chargés avec l'outil seulement) */
Object.assign(CY.UI.fr, {
  CRIT:{critique:'Critique', important:'Important', standard:'Standard'},
  EXPL:{aucun:'Aucun exploit connu', public:'Exploit public', actif:'Exploitée activement'},
  EXPO:{internet:'Exposée sur Internet', interne:'Réseau interne', isole:'Isolée'},
  bcCrit:c => `Actif ${c.toLowerCase()}`,
  bcExpl:[
    ['CVSS', 'Le <em>Common Vulnerability Scoring System</em>, tenu par le FIRST (le forum international des équipes de réponse aux incidents), note de 0 à 10 la gravité technique d’une faille : comment on l’atteint, s’il faut des droits ou un clic de l’utilisateur, ce qu’elle permet. Le score de base ne sait pas si la faille est exploitée, ni ce que vaut l’actif touché.'],
    ['Probabilité d’exploitation (type EPSS)', 'L’EPSS (<em>Exploit Prediction Scoring System</em>), publié lui aussi par le FIRST, estime chaque jour la probabilité qu’une faille fasse l’objet de tentatives d’exploitation dans les 30 jours. C’est une prévision statistique, pas une certitude : 5 % n’est pas zéro.'],
    ['Catalogue des failles exploitées', 'Il recense les failles dont l’exploitation réelle est prouvée. Le plus connu, le catalogue KEV (<em>Known Exploited Vulnerabilities</em>), est publié par l’agence américaine CISA ; les administrations fédérales américaines doivent corriger ces failles dans des délais imposés.'],
    ['CVSS 3.1 ou 4.0 ?', 'La version 4.0, publiée fin 2023, garde l’échelle de 0 à 10 mais affine les critères : elle ajoute les « conditions d’attaque » (ce qui doit être vrai chez la cible), distingue le système vulnérable des systèmes touchés par rebond, et demande d’indiquer les groupes de critères utilisés (CVSS-B pour la base seule, CVSS-BT avec la menace, CVSS-BTE avec l’environnement). Un 8,1 en 3.1 et un 8,1 en 4.0 ne se comparent donc pas directement.']
  ],
  bcExplT:'Comprendre les signaux',
  bcFict:'Toutes les données de cette section sont fictives (identifiants DEMO-…) : aucune donnée réelle n’est chargée et la page ne contacte aucun service.',
  bcKev:'exploitée activement',
  bcL:'Six failles fictives, quatre façons de les classer. Changez de méthode : la même file se réordonne, et chaque vue montre ce qu’elle voit… ou ce qu’elle manque.',
  bcMove:d => d > 0 ? ['▲ ' + d, `${d} place${d > 1 ? 's' : ''} plus haut qu’avec le CVSS seul`] : d < 0 ? ['▼ ' + -d, `${-d} place${d < -1 ? 's' : ''} plus bas qu’avec le CVSS seul`] : ['=', 'même rang qu’avec le CVSS seul'],
  bcNames:{'DEMO-2026-0001':'Débordement de mémoire dans un module de messagerie interne inutilisé','DEMO-2026-0002':'Contournement d’authentification sur la passerelle d’accès à distance','DEMO-2026-0003':'Injection de commandes dans l’interface d’administration du pare-feu','DEMO-2026-0004':'Exécution de code via le lecteur de documents des postes','DEMO-2026-0005':'Script intersite (XSS) sur le site vitrine','DEMO-2026-0006':'Élévation de privilèges sur le serveur de fichiers'},
  bcProb:p => `Probabilité d’exploitation ${p} %`,
  bcRank:n => `Rang ${n}`,
  bcT:'Au-delà du score CVSS',
  bcTabs:'Méthode de tri',
  bcViews:[['cvss','Par CVSS seul'],['epss','Par probabilité d’exploitation'],['kev','Catalogue des failles exploitées d’abord'],['combo','Combinaison recommandée']],
  bcWhy:{
    cvss:'Le CVSS mesure la gravité technique d’une faille, pas la menace réelle. Ici, la mieux notée dort sur un module interne inutilisé, tandis que trois failles déjà exploitées attendent derrière elle.',
    epss:'La probabilité d’exploitation fait remonter ce que les attaquants visent vraiment en ce moment. Mais c’est une moyenne mondiale qui ignore votre contexte : DEMO-2026-0006, peu probable « en général », est pourtant exploitée.',
    kev:'Commencer par les failles dont l’exploitation est prouvée est un excellent réflexe. Mais le catalogue ne connaît que ce qui a déjà été observé, et ne dit rien de l’exposition ni de l’importance de vos actifs.',
    combo:'Ordre retenu : d’abord les failles exploitées activement, puis la probabilité d’exploitation, l’exposition sur Internet et la criticité de l’actif ; le CVSS ne sert qu’à départager. C’est un exemple de règle, à adapter à votre politique.'
  },
  cvBad:'Ce vecteur ne peut pas être lu :',
  cvEx:[['log4shell','Log4Shell'],['heartbleed','Heartbleed'],['local','Faille locale'],['unreported','Sans exploitation connue']],
  cvExL:'Exemples officiels du FIRST',
  cvHelp:'Collez le vecteur d’un avis de sécurité : chaque critère est expliqué et la note est calculée selon la spécification du FIRST (version 4.0, 2023). Rien n’est envoyé.',
  cvLoading:'Chargement du lecteur CVSS…',
  cvNoLib:'Le lecteur CVSS n’a pas pu être chargé : rechargez la page.',
  cvNote:n => `Note ${n} reportée dans le champ « Score CVSS ». La maturité d’exploitation (E) du vecteur règle aussi le champ « Exploitation ». Attention : « réseau » (AV:N) veut dire « attaquable à distance », pas « exposé sur Internet » : l’exposition dépend de chez vous.`,
  cvVec:'Vecteur CVSS 4.0 (facultatif)',
  delays:['sous 24 à 72 h, avec contournement immédiat', 'sous 7 jours', 'sous 30 jours', 'sous 90 jours', 'à la prochaine maintenance'],
  injAdded:'Faille ajoutée à la file de traitement ci-dessous.',
  injAsset:'Actif touché',
  injBadge:'injectée',
  injBtn:'Injecter dans le cycle',
  injDesc:'Description',
  injDue:'à corriger avant le',
  injEmpty:'Remplissez au moins le nom de la faille.',
  injId:'Identifiant (fictif)',
  injL:'Créez une faille fictive et regardez-la traverser les six étapes du cycle, de sa découverte à sa clôture. Tout reste dans votre navigateur.',
  injName:'Nom de la faille',
  injPreset:'Exemple de départ',
  injPresets:[['', 'Faille vierge'], ['sql','Injection SQL sur un portail client'], ['log','Composant de journalisation vulnérable'], ['tls','Ancienne version de TLS sur une imprimante']],
  injReset:'Vider les failles injectées',
  injT:'Bac à sable : injecter une vulnérabilité',
  injWalk:(v, r, due) => [
    `L’actif « ${v.asset} » est déjà dans l’inventaire, avec un responsable. Sans cela, la faille n’aurait été rattachée à personne.`,
    `La faille ${v.id} est remontée par le scan hebdomadaire ou un bulletin d’éditeur : CVSS ${v.cvss}, ${v.explL.toLowerCase()}.`,
    `Score de contexte ${v.score} : priorité P${r.p}. L’exposition (${v.expoL.toLowerCase()}) et la criticité de l’actif (${v.critL.toLowerCase()}) comptent autant que le CVSS.`,
    `Un ticket est ouvert pour le responsable de l’actif. Correctif ${r.d}, soit avant le ${due}. Si c’est impossible, une mesure de contournement ou une acceptation formelle du risque est documentée.`,
    `Une fois le correctif posé, on rescanne l’actif. La faille n’est clôturée que si le nouveau scan ne la retrouve plus.`,
    `Le délai réel est comparé au délai cible dans le tableau de bord mensuel. Un retard est expliqué et remonté à la direction.`
  ],
  ringAria:'Cycle de gestion des vulnérabilités en six étapes',
  ringM1:'Gestion des',
  ringM2:'vulnérabilités',
  ringM3:'une boucle continue',
  vAsset:'actif',
  vCalc:'Calculer une priorité',
  vCols:['Rang','Faille','CVSS','Contexte','Priorité','Rang si CVSS seul'],
  vCrit:'Criticité de l’actif',
  vCvss:'Score CVSS (0 à 10)',
  vExpl:'Exploitation',
  vExpo:'Exposition',
  vFict:'Failles fictives, pour l’exercice.',
  vFix:'Correction',
  vGet:'Ce qu’on obtient :',
  vKpi:'Indicateur utile :',
  vNext:'Étape suivante',
  vPolicy:'Modèle pédagogique du site, pas une norme : score = CVSS × exposition × criticité + bonus d’exploitation. Une faille exploitée activement (par exemple inscrite au catalogue KEV de la CISA) ne descend jamais sous la priorité 1 (7 jours), même sur le réseau interne : un attaquant déjà entré s’en sert pour rebondir. La CISA impose d’ailleurs aux agences fédérales américaines de corriger les failles du catalogue en deux semaines, sans distinguer Internet et réseau interne. Exploitée et exposée sur Internet, elle passe en urgence : contournement tout de suite, correctif sous 24 à 72 h, dans l’esprit de la décision « Act » de l’arbre SSVC de la CISA. Chaque organisation fixe ses propres délais.',
  vPrev:'Étape précédente',
  vPrio:'Priorité',
  vQueue:'File d’attente d’exemple',
  vQueueP:'Triée par priorité calculée. Comparez avec le classement par score CVSS seul.',
  vScore:'score calculé',
  vStep:(a,b)=>`Phase ${a} du cycle, sur ${b}`,
  vUrgent:'Urgence'
});
Object.assign(CY.UI.en, {
  CRIT:{critique:'Critical', important:'Important', standard:'Standard'},
  EXPL:{aucun:'No known exploit', public:'Public exploit', actif:'Actively exploited'},
  EXPO:{internet:'Exposed to the Internet', interne:'Internal network', isole:'Isolated'},
  bcCrit:c => `${c} asset`,
  bcExpl:[
    ['CVSS', 'The <em>Common Vulnerability Scoring System</em>, maintained by FIRST (the international Forum of Incident Response and Security Teams), rates the technical severity of a flaw from 0 to 10: how it is reached, whether it needs privileges or a user click, what it allows. The base score does not know whether the flaw is exploited, or what the affected asset is worth.'],
    ['Exploitation probability (EPSS style)', 'EPSS (<em>Exploit Prediction Scoring System</em>), also published by FIRST, estimates every day the probability that a flaw will see exploitation attempts in the next 30 days. It is a statistical forecast, not a certainty: 5% is not zero.'],
    ['Known-exploited catalogue', 'It lists flaws whose real-world exploitation is proven. The best known, the KEV catalogue (<em>Known Exploited Vulnerabilities</em>), is published by the US agency CISA; US federal agencies must fix those flaws within set deadlines.'],
    ['CVSS 3.1 or 4.0?', 'Version 4.0, published in late 2023, keeps the 0 to 10 scale but refines the criteria: it adds “attack requirements” (what must be true on the target), separates the vulnerable system from the systems hit in a knock-on effect, and asks you to state which metric groups were used (CVSS-B for the base alone, CVSS-BT with threat, CVSS-BTE with environment). So an 8.1 in 3.1 and an 8.1 in 4.0 are not directly comparable.']
  ],
  bcExplT:'Understanding the signals',
  bcFict:'All data in this section is fictional (DEMO-… identifiers): no real data is loaded and the page contacts no service.',
  bcKev:'actively exploited',
  bcL:'Six fictional flaws, four ways to rank them. Switch methods: the same queue reorders, and each view shows what it sees… or what it misses.',
  bcMove:d => d > 0 ? ['▲ ' + d, `${d} place${d > 1 ? 's' : ''} higher than with CVSS alone`] : d < 0 ? ['▼ ' + -d, `${-d} place${d < -1 ? 's' : ''} lower than with CVSS alone`] : ['=', 'same rank as with CVSS alone'],
  bcNames:{'DEMO-2026-0001':'Memory overflow in an unused internal messaging module','DEMO-2026-0002':'Authentication bypass on the remote access gateway','DEMO-2026-0003':'Command injection in the firewall admin interface','DEMO-2026-0004':'Code execution through the workstations’ document reader','DEMO-2026-0005':'Cross-site scripting (XSS) on the public website','DEMO-2026-0006':'Privilege escalation on the file server'},
  bcProb:p => `Exploitation probability ${p}%`,
  bcRank:n => `Rank ${n}`,
  bcT:'Beyond the CVSS score',
  bcTabs:'Sorting method',
  bcViews:[['cvss','By CVSS alone'],['epss','By exploitation probability'],['kev','Known-exploited catalogue first'],['combo','Recommended combination']],
  bcWhy:{
    cvss:'CVSS measures how technically severe a flaw is, not the real threat. Here the top-rated flaw sits on an unused internal module, while three flaws that are already being exploited wait behind it.',
    epss:'Exploitation probability brings up what attackers are really going after right now. But it is a worldwide average that ignores your context: DEMO-2026-0006 looks unlikely “in general”, yet it is being exploited.',
    kev:'Starting with flaws whose exploitation is proven is an excellent habit. But the catalogue only knows what has already been seen, and says nothing about exposure or how important your assets are.',
    combo:'Order used: actively exploited flaws first, then exploitation probability, exposure to the Internet and asset criticality; CVSS only breaks ties. This is a sample rule, to adapt to your own policy.'
  },
  cvBad:'This vector cannot be read:',
  cvEx:[['log4shell','Log4Shell'],['heartbleed','Heartbleed'],['local','Local flaw'],['unreported','No known exploitation']],
  cvExL:'Official FIRST examples',
  cvHelp:'Paste the vector from a security advisory: each metric is explained and the score is calculated according to the FIRST specification (version 4.0, 2023). Nothing is sent.',
  cvLoading:'Loading the CVSS reader…',
  cvNoLib:'The CVSS reader could not be loaded: reload the page.',
  cvNote:n => `${n} score copied into the “CVSS score” field. The vector’s exploit maturity (E) also sets the “Exploitation” field. Note: “network” (AV:N) means “attackable remotely”, not “exposed to the Internet”: exposure depends on your setup.`,
  cvVec:'CVSS 4.0 vector (optional)',
  delays:['within 24 to 72 hours, with an immediate workaround', 'within 7 days', 'within 30 days', 'within 90 days', 'at the next maintenance'],
  injAdded:'Flaw added to the remediation queue below.',
  injAsset:'Affected asset',
  injBadge:'injected',
  injBtn:'Inject into the lifecycle',
  injDesc:'Description',
  injDue:'fix before',
  injEmpty:'Fill in at least the flaw name.',
  injId:'Identifier (fictional)',
  injL:'Create a fictional flaw and watch it go through the six steps of the lifecycle, from discovery to closure. Everything stays in your browser.',
  injName:'Flaw name',
  injPreset:'Starting example',
  injPresets:[['', 'Blank flaw'], ['sql','SQL injection on a customer portal'], ['log','Vulnerable logging component'], ['tls','Old TLS version on a printer']],
  injReset:'Clear injected flaws',
  injT:'Sandbox: inject a vulnerability',
  injWalk:(v, r, due) => [
    `The asset “${v.asset}” is already in the inventory, with an owner. Without that, nobody would be responsible for the flaw.`,
    `Flaw ${v.id} is reported by the weekly scan or a vendor advisory: CVSS ${v.cvss}, ${v.explL.toLowerCase()}.`,
    `Context score ${v.score}: priority P${r.p}. Exposure (${v.expoL.toLowerCase()}) and asset criticality (${v.critL.toLowerCase()}) matter as much as CVSS.`,
    `A ticket is opened for the asset owner. Fix ${r.d}, so before ${due}. If that is impossible, a workaround or a formal risk acceptance is documented.`,
    `Once the fix is in, the asset is rescanned. The flaw is only closed when the new scan no longer finds it.`,
    `The actual delay is compared with the target in the monthly dashboard. Any delay is explained and escalated to management.`
  ],
  ringAria:'Six-step vulnerability management lifecycle',
  ringM1:'Vulnerability',
  ringM2:'management',
  ringM3:'a continuous loop',
  vAsset:'asset',
  vCalc:'Calculate a priority',
  vCols:['Rank','Flaw','CVSS','Context','Priority','Rank by CVSS alone'],
  vCrit:'Asset criticality',
  vCvss:'CVSS score (0 to 10)',
  vExpl:'Exploitation',
  vExpo:'Exposure',
  vFict:'Fictional flaws, for practice.',
  vFix:'Fix',
  vGet:'What you get:',
  vKpi:'Useful indicator:',
  vNext:'Next step',
  vPolicy:'The site’s teaching model, not a standard: score = CVSS × exposure × criticality + exploitation bonus. An actively exploited flaw (for example listed in CISA’s KEV catalogue) never drops below priority 1 (7 days), even on the internal network: an attacker who is already inside uses it to move further. CISA requires US federal agencies to fix catalogue flaws within two weeks, with no distinction between the Internet and the internal network. If it is exploited and exposed to the Internet, it becomes urgent: a workaround right away, a fix within 24 to 72 hours, in the spirit of the “Act” decision in CISA’s SSVC tree. Each organisation sets its own deadlines.',
  vPrev:'Previous step',
  vPrio:'Priority',
  vQueue:'Sample queue',
  vQueueP:'Sorted by calculated priority. Compare with the ranking by CVSS score alone.',
  vScore:'calculated score',
  vStep:(a,b)=>`Lifecycle phase ${a} of ${b}`,
  vUrgent:'Urgent'
});
const {$, esc, store, t, D, fmt, svgi, calm} = CY;
const X = k => ({fr: {cvE: 'Score CVSS manquant : saisissez une valeur de 0 à 10.'}, en: {cvE: 'Missing CVSS score: enter a value from 0 to 10.'}})[CY.LANG === 'en' ? 'en' : 'fr'][k];

function ring(active, still){
  const C = D().CYCLE, n = C.length, cx = 200, cy = 200, r1 = 112, r2 = 184, gap = 2;
  const pt = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  let segs = '', lbls = '';
  C.forEach((s, i) => {
    const a0 = -90 + i * 360 / n + gap, a1 = -90 + (i + 1) * 360 / n - gap;
    const [x0,y0] = pt(r2,a0), [x1,y1] = pt(r2,a1), [x2,y2] = pt(r1,a1), [x3,y3] = pt(r1,a0);
    segs += `<path class="seg${i === active ? ' on' : ''}" data-i="${i}"${still ? '' : ` tabindex="0" role="button" aria-pressed="${i === active}" aria-label="${i + 1}. ${esc(s.nom)}"`} d="M${x0} ${y0}A${r2} ${r2} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r1} ${r1} 0 0 0 ${x3} ${y3}Z"><title>${esc(s.nom)}</title></path>`;
    const [lx,ly] = pt((r1 + r2) / 2, (a0 + a1) / 2);
    lbls += `<text class="lbl${i === active ? ' on' : ''}" x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle"><tspan x="${lx}" dy="-0.5em" font-size="11" font-family="JetBrains Mono, monospace" opacity=".7">0${i + 1}</tspan><tspan x="${lx}" dy="1.2em">${esc(s.nom)}</tspan></text>`;
  });
  return `<svg class="ring" viewBox="0 0 400 400" role="${still ? 'img' : 'group'}" aria-label="${t('ringAria')}"><defs><linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a1)"/><stop offset="1" style="stop-color:var(--a2)"/></linearGradient></defs><g class="spin"><circle class="orbit" cx="200" cy="200" r="196"/><circle cx="200" cy="4" r="3.5" style="fill:var(--a2)"/></g><circle class="orbit" cx="200" cy="200" r="100"/><g>${segs}</g>${lbls}<text class="mid" x="200" y="194" text-anchor="middle">${t('ringM1')}</text><text class="mid" x="200" y="220" text-anchor="middle">${t('ringM2')}</text><text class="mid2" x="200" y="246" text-anchor="middle">${t('ringM3')}</text></svg>`;
}

/* ---------- tool: vulnerability lifecycle ---------- */
/* Lot 0-bis : la règle de priorité est dans calc-prio.js (chargé à la demande avec cette page, testé par tests/prio.test.mjs).
   Une faille exploitée activement ne descend jamais sous P1 ; exploitée et exposée sur Internet : P0 (urgence). */
function prio(v){
  const r = CYPrio.prio(v);
  return {...r, d: t('delays')[r.p], c:['c4 urgent', 'c4', 'c3', 'c2', 'c1'][r.p]};
}
const vulnRead = () => window.CYPrio ? CYPrio.migrate(store.get(IK, null)) : [];
const prioWhy = r => { const T = CYPrio.TXT[CY.LANG === 'en' ? 'en' : 'fr']; return [r.why === 'floor' || r.why === 'epss' ? T[r.why] : '', r.missing.length ? T.missing : ''].filter(Boolean).join(' '); };
const prioName = p => p === 0 ? t('vUrgent') : t('vPrio') + ' ' + p;
let stage = 2;
function viewVulns(){
  const sel = (id, key, v) => `<select id="${id}">${Object.entries(t(key)).map(([k, x]) => `<option value="${k}"${k === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  return CY.tpage('outil-vulns', t('vT'), t('vL'), [
  `<div class="tool" data-dyn><div id="ring-box">${ring(stage)}</div><div class="panelbox" id="stage" aria-live="polite"></div></div>`,
  `<h3>${t('vCalc')}</h3><div class="panelbox form" id="pf">
   <label class="full">${t('cvVec')}<input id="v-vec" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="400" placeholder="CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N" aria-describedby="v-vec-h"></label>
   <p class="full note" id="v-vec-h">${t('cvHelp')}</p>
   <div class="full btns cv-ex" role="group" aria-label="${t('cvExL')}">${t('cvEx').map(([k, x]) => `<button type="button" class="ghost" data-cv="${k}">${x}</button>`).join('')}</div>
   <label>${t('vCvss')}<input id="v-cvss" type="number" min="0" max="10" step="0.1" value="8.1"></label>
   <label>${t('vExpl')}${sel('v-expl', 'EXPL', 'public')}</label>
   <label>${t('vExpo')}${sel('v-expo', 'EXPO', 'internet')}</label>
   <label>${t('vCrit')}${sel('v-crit', 'CRIT', 'important')}</label>
  </div>
  <h3>${svgi('inject')} ${t('injT')}</h3><p>${t('injL')}</p>
  <div class="panelbox form" id="inj">
   <label class="full">${t('injPreset')}<select id="i-pre">${t('injPresets').map(([k, x]) => `<option value="${k}">${x}</option>`).join('')}</select></label>
   <label class="full">${t('injName')}<input id="i-name" maxlength="90"></label>
   <label>${t('injId')}<input id="i-id" maxlength="24"></label>
   <label>${t('injAsset')}<input id="i-asset" maxlength="60"></label>
   <label>${t('vCvss')}<input id="i-cvss" type="number" min="0" max="10" step="0.1" value="7.5"></label>
   <label>${t('vExpl')}${sel('i-expl', 'EXPL', 'public')}</label>
   <label>${t('vExpo')}${sel('i-expo', 'EXPO', 'internet')}</label>
   <label>${t('vCrit')}${sel('i-crit', 'CRIT', 'important')}</label>
   <label class="full">${t('injDesc')}<textarea id="i-desc" rows="3" maxlength="400"></textarea></label>
   <div class="full" id="i-err"></div>
   <div class="btns full"><button type="button" class="glowb" id="i-go">${t('injBtn')}</button><button type="button" class="alt" id="i-clear">${t('injReset')}</button></div>
  </div>`,
  `<div class="cv-out" id="v-vec-out" aria-live="polite"></div><div class="tp-eq" id="v-eq"></div>`,
  `<div class="result" id="v-res" role="status" aria-live="polite"></div><div class="panelbox walk" id="i-walk" aria-live="polite" hidden></div>`,
  `<p class="lim">${t('vPolicy')}</p>${viewBeyond()}`,
  `<h3>${t('vQueue')}</h3><p>${t('vQueueP')}</p><div id="backlog"></div>`]);
}
function drawStage(){
  const C = D().CYCLE, s = C[stage];
  $('#stage').innerHTML = `<span class="kicker">${t('vStep')(stage + 1, C.length)}</span><h3>${esc(s.nom)}</h3><p>${esc(s.quoi)}</p><p><strong>${t('vGet')}</strong> ${esc(s.sortie)}</p><p><strong>${t('vKpi')}</strong> ${esc(s.kpi)}</p><div class="btns"><button type="button" class="alt" id="st-prev">${t('vPrev')}</button><button type="button" id="st-next">${t('vNext')}</button></div>`;
  $('#ring-box').innerHTML = ring(stage);
}
/* Lot R8 : un score CVSS vide n'est plus lu comme 0 : la règle de calc-prio.js (n° 5) retient l'hypothèse prudente
   (CVSS 10) et le résultat le dit (« Donnée manquante »). Une valeur saisie reste ramenée dans 0-10, comme avant. */
const cvIn = el => { const x = el.value.trim(); return x === '' ? '' : Math.min(10, Math.max(0, +x || 0)); };
function drawPrio(){
  const v = {cvss: cvIn($('#v-cvss')), expl:$('#v-expl').value, expo:$('#v-expo').value, crit:$('#v-crit').value};
  const r = prio(v), P = CYPrio, miss = r.missing.includes('cvss'), c = miss ? 10 : v.cvss, x = r.exploited ? 'actif' : v.expl;
  const why = [r.why === 'floor' || r.why === 'epss' ? P.TXT[CY.LANG === 'en' ? 'en' : 'fr'][r.why] : ''].filter(Boolean).join(' ');
  $('#v-res').innerHTML = `<span class="pill ${r.c}">${prioName(r.p)}</span>${miss ? `<span class="badge warn">${t('tpMiss')}</span>` : ''}<div><div class="big">${fmt(r.s)}</div><div class="note">${t('vScore')}</div></div><div>${t('vFix')} <strong>${r.d}</strong></div>${why ? `<p class="note v-why">${why}</p>` : ''}${miss ? CY.tpAlert('warn', 'v-miss', P.TXT[CY.LANG === 'en' ? 'en' : 'fr'].missing + ` (CVSS ${fmt(10)})`) : ''}`;
  const n = (x, l) => `<span>${fmt(x)}<small>${l}</small></span>`;
  $('#v-eq').innerHTML = `${n(c, miss ? 'CVSS · ' + t('tpMiss') : 'CVSS')} × ${n(P.EXPO[v.expo], t('EXPO')[v.expo])} × ${n(P.CRIT[v.crit], t('CRIT')[v.crit])} + ${n(P.EXPL[x], t('EXPL')[x])} = ${n(r.s, t('vScore'))}`;
  CY.tpField($('#v-cvss'), 'v-miss', miss);
  CY.tstate(miss ? 'manque' : 'ok');
}
/* ---------- lecteur de vecteur CVSS 4.0 (moteur dans cvss4.js, chargé à la demande) ---------- */
const cvLib = () => typeof CVSS4 !== 'undefined' ? CVSS4 : null;
function loadCvss(){
  if (cvLib()) return Promise.resolve(cvLib());
  const tag = window.CYLazy && document.querySelector('script[type="text/x-lazy"][data-lib="cvss4"]');
  return tag ? CYLazy.load(tag).then(cvLib) : Promise.resolve(null);
}
const CV_EXPL = {A:'actif', P:'public', U:'aucun'};
function drawVec(){
  const out = $('#v-vec-out'), raw = $('#v-vec').value.trim(); if (!out) return;
  out.removeAttribute('aria-busy'); CY.tpField($('#v-vec'), 'v-vec-out', false);
  if (!raw){ out.innerHTML = ''; drawPrio(); return; }
  const C = cvLib();
  if (!C){ out.setAttribute('aria-busy', 'true'); out.innerHTML = `<p class="note">${t('cvLoading')}</p>`; loadCvss().then(c => { if (c) drawVec(); else { out.removeAttribute('aria-busy'); out.innerHTML = `<p class="note">${t('cvNoLib')}</p>`; } }); return; }
  const T = C.TXT[CY.LANG], r = C.parse(raw);
  if (!r.ok){
    CY.tpField($('#v-vec'), 'v-vec-out', true); CY.tstate('erreur');
    const msg = e => { const f = T.err[e.code]; return typeof f === 'function' ? f(e.metric || e.value || '', e.value || '') : f; };
    out.innerHTML = `<div class="cv-err" role="alert"><strong>${t('cvBad')}</strong><ul>${r.errors.slice(0, 6).map(e => `<li>${esc(msg(e))}</li>`).join('')}</ul></div>`;
    return;
  }
  const sc = C.score(r.metrics), sev = C.severity(sc), sevC = {none:'c1', low:'c1', medium:'c2', high:'c3', critical:'c4'}[sev];
  const rows = C.ORDER.filter(k => r.metrics[k] && (C.GROUP(k) === 'base' || r.metrics[k] !== 'X'));
  const groups = ['base', 'threat', 'env', 'supp'].map(g => [g, rows.filter(k => C.GROUP(k) === g)]).filter(([, l]) => l.length);
  out.innerHTML = `<div class="cv-sum"><span class="pill ${sevC}">${fmt(sc)} · ${T.sev[sev]}</span> <span class="mono note">${esc(T.nom[r.nomenclature])}</span></div>
  ${r.warnings.map(w => `<p class="note">${esc(T.err[w.code])}</p>`).join('')}
  ${groups.map(([g, l]) => `<h3 class="cv-g">${T.groups[g]}</h3><dl class="cv-dl">${l.map(k => { const d = C.describe(k, r.metrics[k], CY.LANG); return `<div><dt><span class="mono">${k}:${esc(r.metrics[k])}</span> ${esc(d.name)}</dt><dd>${esc(d.value)}</dd></div>`; }).join('')}</dl>`).join('')}
  <p class="note">${t('cvNote')(r.nomenclature)}</p>`;
  $('#v-cvss').value = sc;
  if (r.metrics.E && CV_EXPL[r.metrics.E]) $('#v-expl').value = CV_EXPL[r.metrics.E];
  drawPrio();
}
const IK = 'cyber-vulns-injectees';
const PRESETS = {
 fr: {sql:{name:'Injection SQL dans le formulaire de connexion', asset:'Portail clients', cvss:9.8, expl:'public', expo:'internet', crit:'critique', desc:'Le champ « identifiant » est inséré tel quel dans la requête SQL : un attaquant peut lire ou modifier la base clients.'},
      log:{name:'Composant de journalisation vulnérable', asset:'Serveur d’applications interne', cvss:9.0, expl:'actif', expo:'interne', crit:'important', desc:'Une version ancienne de la bibliothèque de journalisation permet d’exécuter du code à distance via un message piégé.'},
      tls:{name:'Ancienne version de TLS activée', asset:'Imprimante du 2e étage', cvss:5.3, expl:'aucun', expo:'interne', crit:'standard', desc:'L’interface d’administration accepte encore TLS 1.0, ce qui affaiblit le chiffrement des échanges.'}},
 en: {sql:{name:'SQL injection in the login form', asset:'Customer portal', cvss:9.8, expl:'public', expo:'internet', crit:'critique', desc:'The “username” field is inserted as is into the SQL query: an attacker can read or change the customer database.'},
      log:{name:'Vulnerable logging component', asset:'Internal application server', cvss:9.0, expl:'actif', expo:'interne', crit:'important', desc:'An old version of the logging library lets a crafted message run code remotely.'},
      tls:{name:'Old TLS version still enabled', asset:'Second-floor printer', cvss:5.3, expl:'aucun', expo:'interne', crit:'standard', desc:'The admin interface still accepts TLS 1.0, which weakens the encryption of the exchanges.'}}
};
const DUEDAYS = [3, 7, 30, 90, 180];
const dueDate = (p, from) => new Date((from || Date.now()) + DUEDAYS[p] * 864e5).toLocaleDateString(CY.LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'long', year:'numeric'});
function applyPreset(k){
  const v = PRESETS[CY.LANG][k];
  $('#i-name').value = v ? v.name : ''; $('#i-asset').value = v ? v.asset : ''; $('#i-desc').value = v ? v.desc : '';
  $('#i-id').value = 'DEMO-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 9000) + 1000);
  if (v){ $('#i-cvss').value = v.cvss; $('#i-expl').value = v.expl; $('#i-expo').value = v.expo; $('#i-crit').value = v.crit; }
}
function drawWalk(v){
  const el = $('#i-walk'); if (!el) return;
  el.hidden = !v;
  if (!v){ el.innerHTML = ''; return; }
  const r = prio(v), C = D().CYCLE, due = dueDate(r.p, v.at);
  const vv = {...v, score: fmt(r.s), explL: t('EXPL')[v.expl], expoL: t('EXPO')[v.expo], critL: t('CRIT')[v.crit]};
  el.innerHTML = `<div class="walk-h"><span class="pill ${r.c}">P${r.p}</span><strong>${esc(v.name)}</strong><span class="mono note">${esc(v.id)}</span></div>${v.desc ? `<p class="note">${esc(v.desc)}</p>` : ''}
  <ol class="steps">${t('injWalk')({...vv, asset: esc(v.asset || '?'), id: esc(v.id)}, r, due).map((x, k) => `<li style="--d:${k * 120}ms"><b>0${k + 1} · ${esc(C[k].nom)}</b><span>${x}</span></li>`).join('')}</ol>
  ${prioWhy(r) ? `<p class="note v-why">${prioWhy(r)}</p>` : ''}<p class="note">${t('injAdded')}</p>`;
  $('#ring-box').innerHTML = ring(2);
}
function drawBacklog(){
  const B = [...D().BACKLOG, ...vulnRead()], cols = t('vCols');
  const byCvss = [...B].sort((a, b) => b.cvss - a.cvss).map(x => x.id);
  const rows = B.map(x => ({...x, r: prio(x)})).sort((a, b) => a.r.p - b.r.p || b.r.s - a.r.s);
  $('#backlog').innerHTML = `<table class="stack"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((x, k) => `<tr><td>${k + 1}</td><td>${esc(x.nom)}${x.inj ? ` <span class="pill c0">${t('injBadge')}</span><br><span class="note">${t('injDue')} ${dueDate(x.r.p, x.at)}</span>` : ''}</td><td>${fmt(x.cvss)}</td><td>${t('EXPL')[x.expl]} · ${t('EXPO')[x.expo]} · ${t('vAsset')} ${t('CRIT')[x.crit].toLowerCase()}</td><td><span class="pill ${x.r.c}">P${x.r.p} · ${x.r.d}</span></td><td>${byCvss.indexOf(x.id) + 1}</td></tr>`).join('')}</tbody></table><p class="note">${t('vFict')}</p>`;
}
function initVulns(){
  $('#ring-box').addEventListener('click', e => { const p = e.target.closest('[data-i]'); if (p){ stage = +p.dataset.i; drawStage(); } });
  $('#ring-box').addEventListener('keydown', e => {
    const p = e.target.closest('[data-i]'); if (!p) return;
    const n = D().CYCLE.length, k = e.key;
    if (k === 'Enter' || k === ' ') stage = +p.dataset.i;
    else if (k === 'ArrowRight' || k === 'ArrowDown') stage = (+p.dataset.i + 1) % n;
    else if (k === 'ArrowLeft' || k === 'ArrowUp') stage = (+p.dataset.i + n - 1) % n;
    else return;
    e.preventDefault(); drawStage(); $(`#ring-box [data-i="${stage}"]`).focus();
  });
  $('#stage').addEventListener('click', e => {
    const n = D().CYCLE.length;
    if (e.target.id === 'st-next') stage = (stage + 1) % n;
    else if (e.target.id === 'st-prev') stage = (stage + n - 1) % n;
    else return;
    drawStage();
  });
  $('#pf').addEventListener('input', e => { if (e.target.id === 'v-vec') drawVec(); else drawPrio(); });
  $('#pf').addEventListener('click', e => {
    const b = e.target.closest('[data-cv]'); if (!b) return;
    loadCvss().then(C => { const x = C && C.EXAMPLES.find(v => v.id === b.dataset.cv); if (x){ $('#v-vec').value = x.v; drawVec(); } else drawVec(); });
  });
  $('#i-pre').addEventListener('change', e => applyPreset(e.target.value));
  $('#i-go').addEventListener('click', () => {
    /* lot R8 : nom ou score CVSS manquant = erreur reliée au champ (le score n'est plus enregistré comme 0) */
    const name = $('#i-name').value.trim(), cv = cvIn($('#i-cvss')), bad = !name ? ['i-name', t('injEmpty')] : cv === '' ? ['i-cvss', X('cvE')] : null;
    CY.tpField($('#i-name'), 'i-err-m', bad && bad[0] === 'i-name'); CY.tpField($('#i-cvss'), 'i-err-m', bad && bad[0] === 'i-cvss');
    $('#i-err').innerHTML = bad ? CY.tpAlert('err', 'i-err-m', bad[1]) : '';
    if (bad){ CY.tstate('erreur'); $('#' + bad[0]).focus(); return; }
    const v = {id: $('#i-id').value.trim() || 'DEMO', nom: name, name, asset: $('#i-asset').value.trim(), desc: $('#i-desc').value.trim(),
      cvss: cv, expl: $('#i-expl').value, expo: $('#i-expo').value, crit: $('#i-crit').value, inj: true, at: Date.now()};
    const L = vulnRead(); L.push(v); store.set(IK, L.slice(-20));
    drawWalk(v); drawBacklog(); CY.tstate('ok');
  });
  $('#i-clear').addEventListener('click', () => { store.set(IK, []); $('#i-err').innerHTML = ''; CY.tpField($('#i-name'), 'i-err-m'); CY.tpField($('#i-cvss'), 'i-err-m'); drawWalk(null); drawBacklog(); drawPrio(); });
  applyPreset('sql'); $('#i-pre').value = 'sql';
  drawStage(); drawPrio(); drawBacklog(); drawWalk(null); initBeyond();
}

/* ---------- vulns: beyond the CVSS score. Fictional queue, nothing is fetched. ---------- */
const BC = [
  {id:'DEMO-2026-0001', cvss:9.8, epss:0.4, kev:false, expo:'interne', crit:'standard'},
  {id:'DEMO-2026-0002', cvss:8.1, epss:94.2, kev:true, expo:'internet', crit:'critique'},
  {id:'DEMO-2026-0003', cvss:7.2, epss:61.5, kev:true, expo:'internet', crit:'important'},
  {id:'DEMO-2026-0004', cvss:8.8, epss:12.3, kev:false, expo:'interne', crit:'important'},
  {id:'DEMO-2026-0005', cvss:6.1, epss:21, kev:false, expo:'internet', crit:'standard'},
  {id:'DEMO-2026-0006', cvss:7.8, epss:2.7, kev:true, expo:'interne', crit:'critique'}
];
/* Sample combined rule: proven exploitation first, then probability bands, exposure and asset criticality; CVSS only breaks ties. */
const bcScore = v => (v.kev ? 3 : 0) + (v.epss >= 50 ? 2 : v.epss >= 10 ? 1 : 0) + (v.expo === 'internet' ? 1 : 0) + (v.crit === 'critique' ? 1 : 0) + v.cvss / 10;
const BCSORT = {cvss:(a, b) => b.cvss - a.cvss, epss:(a, b) => b.epss - a.epss, kev:(a, b) => b.kev - a.kev || b.cvss - a.cvss, combo:(a, b) => bcScore(b) - bcScore(a)};
const BCKEYS = {cvss:['cvss'], epss:['epss'], kev:['kev', 'cvss'], combo:['kev', 'epss', 'expo', 'crit']};
let bcView = 'cvss';
function viewBeyond(){
  return `<section class="bc" aria-labelledby="bc-h"><h3 id="bc-h">${svgi('outil-vulns')} ${t('bcT')}</h3><p>${t('bcL')}</p>
  <div class="bc-tabs" role="tablist" aria-label="${t('bcTabs')}">${t('bcViews').map(([k, n]) => `<button type="button" role="tab" id="bc-tab-${k}" data-v="${k}" aria-controls="bc-panel" aria-selected="${k === bcView}" tabindex="${k === bcView ? 0 : -1}">${n}</button>`).join('')}</div>
  <div class="panelbox bc-panel" id="bc-panel" data-dyn role="tabpanel" tabindex="0" aria-labelledby="bc-tab-${bcView}"><p class="bc-why" id="bc-why" aria-live="polite"></p><ol class="bc-list" id="bc-list">${BC.map(v => `<li class="bc-row" data-id="${v.id}"></li>`).join('')}</ol></div>
  <p class="note">${t('bcFict')}</p>
  <div class="box bc-explain"><span class="kicker">${t('bcExplT')}</span><dl class="bc-dl">${t('bcExpl').map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl></div></section>`;
}
function drawBeyond(animate){
  const list = $('#bc-list'); if (!list) return;
  const rows = [...list.children], before = new Map(rows.map(li => [li, li.getBoundingClientRect().top]));
  const order = [...BC].sort(BCSORT[bcView]), byCvss = [...BC].sort(BCSORT.cvss).map(v => v.id), on = BCKEYS[bcView];
  const tag = (k, x, cls = '') => `<span class="bc-tag${cls}${on.includes(k) ? ' on' : ''}">${x}</span>`;
  order.forEach((v, i) => {
    const li = list.querySelector(`[data-id="${v.id}"]`), [mv, mvL] = t('bcMove')(byCvss.indexOf(v.id) - i);
    li.innerHTML = `<span class="bc-rank" aria-hidden="true">${i + 1}</span><div class="bc-main"><span class="vp-sr">${t('bcRank')(i + 1)}. </span><span class="mono bc-id">${v.id}</span><b>${esc(t('bcNames')[v.id])}</b><div class="bc-tags">${tag('cvss', 'CVSS ' + fmt(v.cvss))}${tag('epss', t('bcProb')(fmt(v.epss)))}${v.kev ? tag('kev', t('bcKev'), ' kev') : ''}${tag('expo', t('EXPO')[v.expo])}${tag('crit', t('bcCrit')(t('CRIT')[v.crit]))}</div></div>` +
      (bcView === 'cvss' ? '' : `<span class="bc-move"><span aria-hidden="true">${mv}</span><span class="vp-sr">${mvL}</span></span>`);
    list.appendChild(li);
  });
  $('#bc-why').textContent = t('bcWhy')[bcView];
  $('#bc-panel').setAttribute('aria-labelledby', 'bc-tab-' + bcView);
  document.querySelectorAll('.bc-tabs [role=tab]').forEach(b => { const sel = b.dataset.v === bcView; b.setAttribute('aria-selected', sel); b.tabIndex = sel ? 0 : -1; });
  if (!animate || calm()) return;
  /* FLIP: start each row where it was, then let it glide to its new place */
  rows.forEach(li => { const d = before.get(li) - li.getBoundingClientRect().top; if (d){ li.style.transition = 'none'; li.style.transform = `translateY(${d}px)`; } });
  void list.offsetHeight;
  rows.forEach(li => { if (li.style.transform){ li.style.transition = ''; li.style.transform = ''; } });
}
function initBeyond(){
  const tl = $('.bc-tabs'); if (!tl) return;
  const pick = b => { if (b && b.dataset.v !== bcView){ bcView = b.dataset.v; drawBeyond(true); } };
  tl.addEventListener('click', e => pick(e.target.closest('[role=tab]')));
  tl.addEventListener('keydown', e => {
    const B = [...tl.querySelectorAll('[role=tab]')], i = B.indexOf(document.activeElement); if (i < 0) return;
    const j = {ArrowRight: (i + 1) % B.length, ArrowLeft: (i + B.length - 1) % B.length, Home: 0, End: B.length - 1}[e.key];
    if (j === undefined) return;
    e.preventDefault(); B[j].focus(); pick(B[j]);
  });
  drawBeyond(false);
}

CY.route('outil-vulns', viewVulns, initVulns);
})();
