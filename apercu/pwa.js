/* =========================================================
   Site installable et lisible hors ligne.
   - enregistre sw.js (seulement en https et si le navigateur le permet) avec la version
     de la publication, lue dans le ?v= des scripts de index.html : une nouvelle publication
     installe un nouveau service worker, qui efface les anciennes copies ;
   - aucun message, aucune fenêtre : un petit bouton « Installer le site » apparaît dans le
     pied de page seulement si le navigateur annonce que l'installation est possible
     (événement beforeinstallprompt), et disparaît une fois l'installation faite ou refusée.
   Rien n'est envoyé : les copies restent dans le navigateur du visiteur.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || typeof document === 'undefined') return;
const me = document.currentScript;
const TX = {fr: {inst: 'Installer le site', lbl: 'Installer le site sur cet appareil, pour l’ouvrir comme une application et relire hors ligne les pages déjà lues'},
            en: {inst: 'Install the site', lbl: 'Install the site on this device, to open it like an app and reread pages you have already read offline'}};
const L = () => (window.CY && CY.LANG === 'en') ? 'en' : 'fr';

/* ---------- version de la publication ---------- */
function version(){
  const from = el => { try { return el ? new URL(el.getAttribute('src') || el.getAttribute('href'), location.href).searchParams.get('v') : null; } catch(e){ return null; } };
  const v = from(document.querySelector('script[src*="app.js?v="]')) || from(document.querySelector('link[rel="stylesheet"][href*="style.css?v="]')) || from(me) || '0';
  return /^[\w.-]{1,40}$/.test(v) ? v : '0';
}
/* adresse de base : le dossier de ce script (ex. /comprendre-la-cyber/), pour rester dans le bon chemin */
function base(){
  try { return new URL('./', me && me.src ? me.src : location.href).href; } catch(e){ return './'; }
}

/* ---------- enregistrement ---------- */
function register(){
  try {
    const b = base();
    navigator.serviceWorker.register(new URL('sw.js?v=' + encodeURIComponent(version()), b).href, {scope: b}).catch(() => {});
  } catch(e){}
}
if (false){   /* aperçu (tools/apercu.mjs) : aucun travailleur hors ligne */
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, {once: true});   // après l'affichage, pour ne pas le ralentir
}

/* ---------- bouton discret « Installer le site » ---------- */
let deferred = null;
const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch(e){ return false; } };
function button(){
  let btn = document.getElementById('pwa-inst');
  if (btn) return btn;
  const foot = document.querySelector('#foot .foot-base');
  if (!foot) return null;
  btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'pwa-inst'; btn.className = 'pwa-inst'; btn.hidden = true;
  btn.addEventListener('click', async () => {
    const p = deferred; if (!p) return;
    deferred = null; btn.hidden = true;
    try { await p.prompt(); await p.userChoice; } catch(e){}
  });
  const top = document.getElementById('to-top');
  if (top && top.parentNode === foot) foot.insertBefore(btn, top); else foot.appendChild(btn);
  return btn;
}
function refresh(){
  const btn = button(); if (!btn) return;
  const t = TX[L()];
  btn.textContent = t.inst; btn.title = t.lbl; btn.lang = L();
  btn.hidden = !deferred || standalone();
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; refresh(); });
window.addEventListener('appinstalled', () => { deferred = null; refresh(); });
if (window.CY && Array.isArray(CY.hooks)) CY.hooks.push(refresh);   // langue changée : libellé à jour
})();
