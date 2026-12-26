/* v3/outil-art.js · Trois dessins contextuels, chargés uniquement sur les outils Vulnérabilités, Hygiène et Récupération. */
(() => {
'use strict';
if (!window.CY) return;
const ART = {
 'outil-vulns':'<rect class="il-s il-t" x="28" y="34" width="268" height="152" rx="10"/><path class="il-t il-d" d="M52 70h214M52 94h170M52 118h190"/><rect class="il-f" x="52" y="142" width="42" height="24" rx="5"/><rect class="il-a" x="104" y="142" width="42" height="24" rx="5"/><rect class="il-s il-t" x="156" y="142" width="42" height="24" rx="5"/><path data-m="w" pathLength="1" class="il-a" stroke-width="3" d="M310 154h46l20-24 24 12 32-66"/><circle class="il-p" cx="310" cy="154" r="6"/><circle class="il-p" cx="376" cy="130" r="6"/><circle class="il-p" cx="432" cy="76" r="7"/><path class="il-t il-d" d="M310 184h120"/>',
 'outil-hygiene':'<path class="il-t il-d" d="M132 28 224 62v96l-92 34-92-34V62zM132 60l60 22v62l-60 22-60-22V82zM132 92l29 11v30l-29 11-29-11v-30z"/><path data-m="w" pathLength="1" class="il-a" stroke-width="3" d="m132 44 68 42-18 72-86 10-40-68z"/><circle class="il-p" cx="132" cy="44" r="6"/><circle class="il-p" cx="200" cy="86" r="6"/><circle class="il-p" cx="182" cy="158" r="6"/><circle class="il-p" cx="96" cy="168" r="6"/><circle class="il-p" cx="56" cy="100" r="6"/><path class="il-t" d="M276 54h154M276 88h126M276 122h142M276 156h110"/><circle class="il-p" cx="276" cy="54" r="5"/><circle class="il-p" cx="276" cy="88" r="5"/><circle class="il-p" cx="276" cy="122" r="5"/>',
 'outil-recuperation':'<rect class="il-s il-t" x="36" y="34" width="264" height="168" rx="10"/><path class="il-t il-d" d="M60 66h210M60 92h176M60 118h190M60 144h160M60 170h130"/><g class="il-a" stroke-width="3"><path d="m70 92 7 7 13-15M70 144l7 7 13-15"/></g><rect class="il-f" x="60" y="168" width="14" height="14" rx="3"/><circle class="il-s il-a" cx="378" cy="118" r="62"/><path data-m="w" pathLength="1" class="il-a" stroke-width="4" d="M378 72v48l28 18"/><path class="il-t" d="M378 26v-12m-54 104h-12m120 0h12"/>'
};
const markup = id => ART[id] ? `<svg class="cc-ill c-t6-art" viewBox="0 0 480 220" aria-hidden="true" focusable="false">${ART[id]}</svg>` : '';
CY.OUTIL_ART = { markup };
})();
