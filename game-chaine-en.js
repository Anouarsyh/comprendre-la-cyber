/* game-chaine.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-chaine.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).chaine = {
TX: {
  mapT:'The business map', mapL:'Each good defence puts up a wall where it acts. The attack stops at the first wall on its path.',
  zones:{inet:'Internet', dmz:'Exposed zone', off:'Offices', srv:'Servers'},
  nodes:{atk:'Attacker', arm:'Attacker’s workshop', c2:'Command server', web:'Public website', mail:'Mail', pc:'Accounts PC', boot:'PC start-up', data:'Data'},
  view:'Map display', flat:'Simple view', d3:'3D view', pause:'Pause', no3d:'3D view not available on this device: the diagram shows the same thing.',
  loadNote:kb => `The 3D view downloads about ${kb} KB, only once.`, loading:'Loading the 3D view…',
  fail:'The 3D view could not be shown: back to the simple view.', offline:'Offline: the 3D view is not saved yet. The diagram is still available.',
  help:'Drag to turn the model, or use the arrow keys when it is selected.',
  sceneLbl:'3D model of the business. Arrow keys turn the view.',
  st:{start:'The attack has not started.', go:n => `The attack has passed ${n} step${n > 1 ? 's' : ''} out of 7.`, stop:(n, e) => `The attack is stopped at step ${n} (${e}).`, end:'The attack reached the data.'},
  walls:n => n ? `${n} defence wall${n > 1 ? 's' : ''} up.` : 'No defence wall yet.'
 }
};
