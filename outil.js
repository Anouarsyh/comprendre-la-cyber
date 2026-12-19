/* Gabarit commun des outils (lot R8, DESIGN-SYSTEM.md § 1 règle 7 et § 11, maquette 05) : en-tête « Pratiquer · Outil »,
   puis CONTEXTE → SAISIE → ANALYSE → RÉSULTAT → INTERPRÉTATION → ACTION ; états vide, ok, manque, erreur. Styles : outil.css. */
(() => {
if (!window.CY) return;
const {$, t, phead} = CY;
Object.assign(CY.UI.fr, {tpS:['Contexte', 'Saisie', 'Analyse', 'Résultat', 'Interprétation', 'Action'], tpN:k => `Étape ${k} sur 6`, tpRail:'Étapes de l’outil', tpE:['Le résultat apparaîtra ici.', 'Remplissez la saisie, puis lancez l’analyse.'], tpErr:'Erreur', tpMiss:'Donnée manquante'});
Object.assign(CY.UI.en, {tpS:['Context', 'Input', 'Analysis', 'Result', 'Interpretation', 'Action'], tpN:k => `Step ${k} of 6`, tpRail:'Tool steps', tpE:['The result will appear here.', 'Fill in the input, then run the analysis.'], tpErr:'Error', tpMiss:'Missing data'});
/* id : route de l'outil (liens du rail : #route/tp-n, ancres de la page) ; b : contenu des six blocs */
const tpage = (id, tt, lead, b) => phead(2, t('typ').tool, tt, lead) + `<div class="wrap tp" id="tp" data-st="vide"><nav class="tp-rail" aria-label="${t('tpRail')}"><ol>${t('tpS').map((n, k) => `<li><a href="#${id}/tp-${k}"${k === 1 ? ' aria-current="step"' : ''}>${n}</a></li>`).join('')}</ol></nav><div class="tp-b">${b.map((x, k) => `<section class="tp-s" id="tp-${k}" aria-labelledby="tp-h${k}"><p class="tp-n">${t('tpN')(k + 1)}</p><h2 id="tp-h${k}">${t('tpS')[k]}</h2>${x}</section>`).join('')}</div></div>`;
const tpEmpty = () => `<div class="empty"><b>${t('tpE')[0]}</b><span>${t('tpE')[1]}</span></div>`;
/* alerte (ui.css) : warn = donnée manquante, err = saisie à corriger ; icône + mot + phrase, jamais la couleur seule */
const tpAlert = (k, id, txt, ti) => `<div class="alert ${k}" id="${id}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${k === 'err' ? '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>' : '<path d="M12 3 2 21h20z"/><path d="M12 10v5m0 3v.01"/>'}</svg><span class="t">${ti || t(k === 'err' ? 'tpErr' : 'tpMiss')}</span><p>${txt}</p></div>`;
/* état de l'outil sur #tp (data-st) et étape en cours sur le rail (Saisie, ou Résultat dès qu'il y en a un) */
function tstate(st){
  const tp = $('#tp'); if (!tp) return;
  tp.dataset.st = st;
  tp.querySelectorAll('.tp-rail a').forEach((a, k) => k === (st === 'ok' || st === 'manque' ? 3 : 1) ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
}
/* champ en erreur : aria-invalid (bord danger, ui.css), message relié par aria-describedby, retiré dès que la saisie est corrigée */
function tpField(el, errId, on){
  if (!el) return;
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== errId);
  if (on){ el.setAttribute('aria-invalid', 'true'); ids.push(errId); } else el.removeAttribute('aria-invalid');
  ids.length ? el.setAttribute('aria-describedby', ids.join(' ')) : el.removeAttribute('aria-describedby');
}
Object.assign(CY, {tpage, tpEmpty, tpAlert, tstate, tpField});
})();
