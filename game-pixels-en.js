/* game-pixels.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-pixels.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).pixels = {
T: {
  title:'Hidden pixels',
  lead:'The numbers on each row and column tell you how many squares to fill in a row, in order. Once the grid is solved, a security icon appears.',
  size:'Grid size', sizes:{5:'5 × 5', 8:'8 × 8', 10:'10 × 10'},
  sizeD:{5:'To learn the rule: a few minutes.', 8:'A little more thinking.', 10:'For keen players: up to ten minutes or so.'},
  pick:'Choose a grid', gridN:n => `Grid ${n}`, solvedMark:'solved',
  rule:'Example: “3 1” means a block of 3 filled squares, at least one blank square, then a block of 1. Put a cross on the squares you know are blank.',
  tool:'Tool', tFill:'Fill', tCross:'Cross',
  keys:'With the keyboard: arrow keys to move, Space to fill, X for a cross. On a touch screen: long press for a cross. With a mouse: right-click.',
  time:'Time', best:'Best', none:'none', clear:'Clear the grid', next:'Next grid',
  board:'Puzzle grid', colH:(c, k) => `Column ${c}: ${k}`, rowH:(r, k) => `Row ${r}: ${k}`,
  cell:(r, c, st) => `Row ${r}, column ${c}: ${st}`, st:['blank', 'filled', 'cross'], done:'complete',
  cleared:'Grid cleared.', lineOk:(w, n) => `${w} ${n} complete.`, wRow:'Row', wCol:'Column',
  win:(nm, s) => `Well done, grid solved in ${s}: it is ${nm}.`, newBest:'New best time for this grid!',
  sec:s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`,
  reveal:'What the grid was hiding',
  names:{lock:'a padlock', mail:'an envelope', shield:'a shield', check:'a tick', key:'a key', cloud:'a cloud', print:'a fingerprint', wifi:'the Wi-Fi symbol', pc:'a locked computer'},
  about:{
   'p5-cadenas':['A long, unique password for each account is still the first lock.', 'Test a password’s strength'],
   'p5-enveloppe':['SPF, DKIM and DMARC help mail servers spot an email that spoofs your domain.', 'Check SPF, DKIM and DMARC'],
   'p5-bouclier':['A good shield starts with knowing where you stand: the self-assessment takes about ten minutes.', 'Take the self-assessment'],
   'p5-coche':['Two-factor authentication adds a check on top of the password.', 'Read the two-factor authentication sheet'],
   'p8-cadenas':['A long passphrase holds up far better than a short, complicated word.', 'Read the article on long passwords'],
   'p8-cle':['A passkey replaces the password and resists phishing.', 'Read the passkeys and MFA article'],
   'p8-nuage':['A copy in the cloud helps, but keep an offline backup too, and test the restore.', 'Read the article on backups'],
   'p8-bouclier':['A few HTTP headers ask the browser to protect a website’s visitors.', 'Analyse security headers'],
   'p10-empreinte':['On your phone, your fingerprint unlocks the passkey: it never leaves the device.', 'Read the passkeys and MFA article'],
   'p10-wifi':['On public Wi-Fi, stick to HTTPS sites and be wary of networks with names that look too welcoming.', 'Read the public Wi-Fi and VPN article'],
   'p10-ordinateur':['An up-to-date device closes known flaws: turn on automatic updates.', 'Read the article on updates'],
   'p10-cadenas':['The lab shows how long a password holds out against a computer that tries everything.', 'Open the cracking lab']
  },
  note:'Each grid has a single solution, checked by a solver. Your best time stays in your browser.'
 }
};
