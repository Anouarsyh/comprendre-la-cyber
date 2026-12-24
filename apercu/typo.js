/* Typographie française : espace insécable avant « : ; ! ? » et après « (et avant »).
   Empêche un deux-points ou un point d'interrogation de passer seul à la ligne.
   Ne touche que le texte affiché en français, jamais le code ni les champs. */
(function(){
  if (!window.CY) return;
  const SKIP = /^(PRE|CODE|KBD|SAMP|SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION)$/;
  function fix(root){
    if (!root || CY.LANG !== 'fr') return;
    for (let p = root; p && p.nodeType === 1; p = p.parentNode) if (SKIP.test(p.nodeName) || p.hasAttribute('data-notypo')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n){
        for (let p = n.parentNode; p && p !== root; p = p.parentNode){
          if (SKIP.test(p.nodeName) || (p.hasAttribute && p.hasAttribute('data-notypo'))) return NodeFilter.FILTER_REJECT;
        }
        return /[ ][:;!?»]|« /.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const list = []; let n; while ((n = w.nextNode())) list.push(n);
    list.forEach(t => { t.nodeValue = t.nodeValue.replace(/ ([:;!?»])/g, '\u00A0$1').replace(/« /g, '«\u00A0'); });
  }
  CY.typo = fix;
  const main = document.getElementById('main');
  CY.hooks.push(() => fix(main));
  // Textes ajoutés après coup (explications de quiz, résultats d'outils)
  if (main && window.MutationObserver) new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(a => {
    if (a.nodeType === 1) fix(a); else if (a.nodeType === 3 && a.parentNode) fix(a.parentNode);
  }))).observe(main, { childList: true, subtree: true });
})();
