/* game-bits.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-bits.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).bits = {
T: {
  kT:'Bit by bit',
  kL:'Flip the eight switches to write the target number in binary. Zen mode has no clock, Chrono mode gives you 60 seconds.',
  mode:'Mode', modes:[['zen','Zen: no clock'],['chrono','Chrono: 60 seconds']], again:'New game',
  target:'Target', value:'Value', solved:'Solved', time:'Time', best:'Chrono record', noTime:'No limit',
  board:'The eight bits, from most to least significant', state:on => on ? 'on' : 'off', bit:(w, on) => `Bit ${w}, ${on ? 'on' : 'off'}`,
  keys:'Keyboard: Tab moves from one bit to the next, Space or Enter flips it. When the game has focus, keys 1 to 8 also flip the bits from left to right.',
  edu:'Did you know? An IPv4 address such as 192.168.1.10 is made of four bytes like this one: 8 bits each, so a number from 0 to 255. Hexadecimal (0x…) groups the bits by four.',
  zen:n => `Zen mode, no clock. Target: ${n}.`,
  chrono:n => `Chrono mode: 60 seconds, the clock starts at your first flip. Target: ${n}.`,
  go:'Clock started: 60 seconds.',
  ok:(n, b, nx) => `Solved: ${n} is ${b} in binary. Next target: ${nx}.`,
  left:s => `${s} seconds left.`,
  over:(n, rec) => `Time is up: ${n} target${n > 1 ? 's' : ''} solved.${rec ? ' New record!' : ''}`
 }
};
