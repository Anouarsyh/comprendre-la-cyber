/* apercu.js · aperçu caché de la refonte (produit par tools/apercu.mjs, ne pas modifier ici).
   Chargé avant tout autre script de la page.
   1. Stockage séparé : toutes les clés de localStorage et sessionStorage de l'aperçu sont préfixées par « apercu: ».
      Le thème, la langue, le carnet et la progression de l'aperçu ne touchent pas ceux du site principal (même origine).
      key(), length et clear() ne voient que les clés de l'aperçu.
   2. Aucun travailleur hors ligne (sw.js) : tout enregistrement est refusé (le site principal garde le sien). */
(function(){
  'use strict';
  var P = 'apercu:';
  try {
    var S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem, key = S.key;
    var len = Object.getOwnPropertyDescriptor(S, 'length').get;
    var own = function(st){ var out = [], n = len.call(st); for (var i = 0; i < n; i++){ var k = key.call(st, i); if (k !== null && k.indexOf(P) === 0) out.push(k); } return out; };
    S.getItem = function(k){ return get.call(this, P + String(k)); };
    S.setItem = function(k, v){ return set.call(this, P + String(k), v); };
    S.removeItem = function(k){ return del.call(this, P + String(k)); };
    S.key = function(i){ var k = own(this)[i]; return k === undefined ? null : k.slice(P.length); };
    S.clear = function(){ var o = own(this); for (var i = 0; i < o.length; i++) del.call(this, o[i]); };
    Object.defineProperty(S, 'length', { configurable: true, enumerable: true, get: function(){ return own(this).length; } });
  } catch (e) { /* stockage indisponible : le site fonctionne sans */ }
  try {
    if (window.ServiceWorkerContainer) ServiceWorkerContainer.prototype.register = function(){ return Promise.reject(new Error('aperçu : aucun travailleur hors ligne')); };
  } catch (e) {}
})();
