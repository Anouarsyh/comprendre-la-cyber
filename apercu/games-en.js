/* games.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de games.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).games = {
T: {
  best:'Best', score:'Score', again:'Play again', start:'Start', you:'You', cpu:'Machine', draw:'Draws',
  mT:'Tic-tac-toe against the machine', mL:'Line up three symbols before the machine does. On “Unbeatable”, it calculates every possible move: the best you can do is a draw.',
  lv:'Level', lvs:[['facile','Easy'],['moyen','Medium'],['dur','Unbeatable']], first:'Who starts?', firsts:[['moi','Me'],['cpu','The machine']],
  yourTurn:'Your move (you are ✕).', cpuTurn:'The machine is thinking…', win:'Well done, you won!', lose:'The machine wins this time.', tie:'It’s a draw.',
  sT:'Data snake', sL:'Steer the snake to the data packets. Every 5 packets a firewall appears: don’t hit it, the edges or your own tail.',
  keys:'Arrow keys or WASD on a keyboard, swipe on mobile, Space to pause.', over:'Game over', paused:'Paused', packets:'packets',
  cT:'Code breaker', cL:'The machine picked a code of 4 different digits. After each try it tells you how many digits are in the right place and how many are present but misplaced.',
  guess:'Your guess', try:'Try', tries:'Tries left', good:'in place', mis:'misplaced', bad4:'Enter 4 different digits.', found:n => `Code found in ${n} ${n > 1 ? 'tries' : 'try'}!`, lost:c => `You lost, the code was ${c}.`,
  tip:'Tip: this is how a brute-force attack guided by clues works. A real system should never say “almost”.',
  oT:'Security memory', oL:'Turn over two cards at a time to find the pairs of symbols. Fewer moves, better score.',
  moves:'Moves', time:'Time', done:(m, s) => `Finished in ${m} moves and ${s} seconds!`,
  dirs:['Up','Left','Right','Down'], hidden:n => `Card ${n}, face down`,
  mBoard:'Tic-tac-toe board, 3 by 3 squares', mCell:(i, v) => `Square ${i + 1}, row ${Math.floor(i / 3) + 1}, column ${i % 3 + 1}: ${v === 'X' ? '✕, yours' : v === 'O' ? '◯, the machine’s' : 'empty'}`,
  kDel:'Delete the last digit', kOk:'Submit the guess',
  names:{'outil-mdp':'Padlock','jeu-attaque':'Shield','email':'Email','inject':'Syringe','norme':'Standard','star':'Star','histoire-chiffrement':'Cipher','jeu-code':'PIN code'}
 }
};
