/* game-mot.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-mot.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).mot = {
W: [['PASSKEY', 'passkey'], ['ENTROPY', 'entropie'], ['DMARC', 'dmarc'], ['MALWARE', 'malware'], ['TROJAN', 'troie'], ['BOTNET', 'botnet'], ['PATCH', 'correctif'], ['EXPLOIT', 'exploit'], ['HTTPS', 'tls'], ['HASHING', 'hachage'], ['COOKIE', 'cookie'], ['LOGGING', 'journalisation']],
T: {
  title:'Mystery word of the day', rule:'Find the cyber word of the day in six tries. After each try, every letter is in the right place, in the wrong place, or absent.',
  len:n => `Today’s word has ${n} letters.`, inp:'Your guess', go:'Submit', bad:n => `Type a ${n}-letter word, A to Z.`,
  st:['absent', 'wrong place', 'right place'], key:['Absent', 'Wrong place', 'Right place'], row:(k, txt) => `Try ${k}: ${txt}.`, cell:(c, s) => `${c}, ${s}`,
  left:n => `${n} ${n > 1 ? 'tries' : 'try'} left.`, win:(w, k) => `Found in ${k} ${k > 1 ? 'tries' : 'try'}: ${w}.`, lose:w => `The word was ${w}.`,
  defT:'In the glossary', defMore:'See the glossary', share:'Copy my result', copied:'Result copied: it does not contain the word.', copyNo:'Automatic copy unavailable: select the text below.', shareH:'Mystery word',
  tomorrow:'A new word tomorrow. Nothing is saved: no streak to keep.', grid:'Grid of tries'
 }
};
