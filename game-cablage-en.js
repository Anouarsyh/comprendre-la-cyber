/* game-cablage.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-cablage.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).cablage = {
T: {
  title:'Patch the network',
  lead:'Turn the tiles to connect every device to the router. Once every cable lights up, the network is ready.',
  size:'Grid', sizeOpt:n => `${n} × ${n}`, newg:'New grid', moves:'Moves', time:'Time', devs:'Connected', best:'Best', none:'–',
  grid:n => `Cabling grid, ${n} × ${n}`,
  keys:'Tap a tile to turn it a quarter turn. On a keyboard: arrow keys to move between tiles, Enter or Space to turn.',
  status:(c, t) => `${c} of ${t} device${t > 1 ? 's' : ''} connected.`,
  win:(m, s) => `Every device is connected to the router, in ${m} move${m > 1 ? 's' : ''} and ${s} second${s > 1 ? 's' : ''}.`,
  rec:'New best for this size!', winT:'Network patched!',
  tip:'Did you know? In a company, the network is split into segments (servers, workstations, guests) separated by firewalls, so that a hacked device cannot reach everything else.',
  pos:(r, c) => `Row ${r}, column ${c}`,
  shape:{end:'end cap', straight:'straight cable', corner:'corner', tee:'T cable', cross:'cross'},
  dirs:['up', 'right', 'down', 'left'], open:'open', and:' and ',
  router:'router, the source', dev:['server', 'laptop', 'printer'],
  on:'powered', off:'not powered'
 }
};
