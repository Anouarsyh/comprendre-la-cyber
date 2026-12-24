/* game-cesar.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-cesar.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).cesar = {
T: {
  t:'Caesar wheel',
  l:'Turn the Caesar wheel until the encrypted security tip reads clearly. Fewer turns, more points.',
  msg:'Message', score:'Score', turns:'Turns', best:'Best',
  cipher:'Encrypted message', plain:'What you read with the wheel',
  outer:'Outer ring: encrypted letters', inner:'Inner ring: plain letters',
  wheel:'Cipher wheel. Left and right arrow keys to turn, Enter to read the resulting text.',
  left:'Turn the inner ring one notch to the left', right:'Turn the inner ring one notch to the right',
  shift:n => `Current shift: ${n}`, shiftLive:n => `Shift ${n}`,
  ok:'It reads!', hint:'Hint (−30 points)', hintUsed:'Hint used',
  hintTxt:(c, p) => `Hint: the encrypted letter “${c}” reads “${p}”.`,
  notYet:'Not readable yet: keep turning the wheel (−15 points).',
  won:(p, k) => `Well done, shift ${k} found: +${p} points.`,
  reads:t => `The message: ${t}`,
  next:'Next message', see:'See the result', again:'Play again',
  endT:'Round over', endS:(s, m) => `Your score: ${s} out of ${m}.`, newBest:'New best score!', bestIs:b => `Your best: ${b}.`,
  edu:'The Caesar cipher has only 25 keys, so a computer tries them all in an instant, whereas modern encryption such as AES has so many keys that no machine could ever test them all.',
  more:'Read the history of encryption', rules:'Each message is worth up to 100 points, minus a few points per unnecessary turn.'
 },
MSG: [
  'A long passphrase beats a clever password',
  'Turn on two-factor authentication everywhere',
  'Install updates, do not snooze them',
  'Keep one backup offline and far away',
  'Urgent links deserve a second look',
  'One account, one unique password',
  'Lock your screen when you walk away',
  'Check the sender before you click',
  'Let a password manager remember for you',
  'Never share a code sent by text',
  'A backup you never tested is only a hope',
  'Public wifi is not your friend',
  'When in doubt, call them back directly',
  'Do not plug in a USB stick you found',
  'Fewer rights mean less damage'
 ]
};
