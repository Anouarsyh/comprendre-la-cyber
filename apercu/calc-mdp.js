/* =========================================================
   Lot 0-bis : estimation des phrases de passe pour l'outil « Force d'un mot de passe » (outil-mdp).
   Chargé à la demande (balise inerte data-routes="outil-mdp" de index.html) ; outil-mdp.js (pwAnalyse)
   s'en sert s'il est là, et garde son ancien calcul sinon.
   Le problème corrigé : une citation (« je pense donc je suis ») ou une phrase qui a un sens
   (« mon chien adore jouer ») était notée comme des mots tirés au hasard, voire caractère
   par caractère, avec des temps de cassage absurdes.
   Règle (modèle pédagogique du site, pas une norme) :
     - dès qu'il y a au moins deux mots séparés, on compte par mots, jamais par caractères ;
     - mots tirés au hasard : environ 12,9 bits par mot (liste Diceware de 7 776 mots) ;
     - phrase qui a un sens (présence de petits mots de liaison : je, le, de, the, of, is…) :
       borne basse de 7 bits par mot plein et 2 bits par petit mot ;
     - citation ou expression connue (liste locale ci-dessous) : environ 11 bits pour la citation
       (une parmi quelques milliers), plus le reste compté à part ;
     - un groupe de chiffres ou de symboles compte pour ses caractères.
   Le résultat final reste le plus petit des calculs (repérage des motifs d'app.js, et celui-ci).
   Rien n'est envoyé : tout se calcule dans la page. Testé par tests/mdp.test.mjs.
   ========================================================= */
(function(){
'use strict';
const WORD_RANDOM = Math.log2(7776), WORD_SENSE = 7, WORD_SMALL = 2, QUOTE = 11;
const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
const SPLIT = /[\s\-_.,;:!?'’"«»()\/]+/;
const words = s => fold(s).split(SPLIT).filter(Boolean);
/* petits mots de liaison (articles, pronoms, prépositions, auxiliaires) : leur présence trahit une phrase grammaticale */
const SMALL = new Set(('je j tu il elle on nous vous ils elles me m te t se s le la les l un une des du de d au aux et ou mais donc or ni car que qu qui ' +
 'ne n pas est es suis sont sommes etes a ai as avons avez ont mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ce c cet cette ces ' +
 'en dans sur sous avec pour par sans chez y tout tous toute plus tres bien ' +
 'i you he she it we they me my your his her its our their them us the a an of to in on at by for with and or but not no is are am was were be ' +
 'been being do does did have has had this that these those there here so as if from will can all what who').split(' '));
/* citations et expressions très connues, en français et en anglais (les logiciels de cassage les essaient tôt) */
const QUOTES = [
 'je pense donc je suis', 'être ou ne pas être', 'liberté égalité fraternité', 'il était une fois', 'la vie est belle', 'je t’aime mon amour',
 'tout est possible', 'qui vivra verra', 'petit à petit l’oiseau fait son nid', 'après la pluie le beau temps', 'rien ne sert de courir il faut partir à point',
 'l’union fait la force', 'c’est la vie', 'vive la France', 'allez les bleus', 'que la force soit avec toi', 'un pour tous tous pour un',
 'on ne voit bien qu’avec le cœur', 'à cœur vaillant rien d’impossible', 'le temps c’est de l’argent', 'sésame ouvre toi', 'mon mot de passe',
 'to be or not to be', 'i think therefore i am', 'may the force be with you', 'the quick brown fox jumps over the lazy dog', 'correct horse battery staple',
 'let it be', 'all you need is love', 'just do it', 'winter is coming', 'you only live once', 'once upon a time', 'keep calm and carry on',
 'live laugh love', 'hello world', 'god save the king', 'god save the queen', 'in god we trust', 'never give up', 'practice makes perfect',
 'time is money', 'open sesame', 'i am your father', 'houston we have a problem', 'one ring to rule them all', 'my password',
 'carpe diem', 'veni vidi vici', 'hakuna matata'
];
const QW = QUOTES.map(q => ({q, w: words(q), c: words(q).join('')}));
const isWord = w => /^\p{L}+$/u.test(w);
function charBits(tok){
  let p = 0;
  if (/\p{L}/u.test(tok)) p += 26;
  if (/[0-9]/.test(tok)) p += 10;
  if (/[^\p{L}0-9]/u.test(tok)) p += 33;
  return [...tok].length * Math.log2(p || 1);
}
/* première citation trouvée comme suite de mots consécutifs ; renvoie [début, fin, citation] */
function findQuote(W){
  for (const x of QW){
    const n = x.w.length;
    for (let i = 0; i + n <= W.length; i++) if (x.w.every((w, k) => W[i + k] === w)) return [i, i + n, x.q];
  }
  return null;
}
/* v : le texte saisi ; cb : bits par caractère du calcul principal (pour un texte sans séparateur) */
function phrase(v, cb){
  const raw = String(v || '').trim(), out = {kind: 'none', words: 0, bits: Infinity, quote: ''};
  if (!raw) return out;
  const toks = raw.split(SPLIT).filter(Boolean), W = toks.map(t => fold(t));
  const nWord = W.filter(isWord).length;
  const caps = /\p{Lu}/u.test(raw.slice(1)) ? 1 : 0;
  /* texte collé sans séparateur : seule une citation connue est repérée (« jepensedoncjesuis2024 ») */
  if (nWord < 2 || nWord * 3 < toks.length * 2){
    const c = W.join('');
    const q = QW.find(x => x.c.length >= 10 && c.includes(x.c));
    if (!q) return out;
    const rest = [...c].length - [...q.c].length;
    return {kind: 'quote', words: q.w.length, bits: QUOTE + caps + rest * (cb || Math.log2(36)), quote: q.q};
  }
  const small = W.filter(w => SMALL.has(w)).length;
  const sense = small >= 1 && small * 5 >= nWord;
  const q = findQuote(W);
  const cost = (w, k) => {
    if (q && k >= q[0] && k < q[1]) return 0;
    if (!isWord(w)) return charBits(toks[k]);
    if (sense || q) return Math.min(SMALL.has(w) ? WORD_SMALL : WORD_SENSE, charBits(w));
    return Math.min(WORD_RANDOM, charBits(w));
  };
  const bits = W.reduce((s, w, k) => s + cost(w, k), 0) + (q ? QUOTE : 0) + caps;
  return {kind: q ? 'quote' : sense ? 'sense' : 'random', words: nWord, bits, quote: q ? q[2] : ''};
}
const TXT = {
 fr: {
  quote: q => `Citation ou expression connue (« ${q} ») : c’est l’une des premières choses qu’essaie un logiciel de cassage. Y ajouter un mot ou un chiffre ne suffit pas.`,
  sense: 'Phrase qui a un sens : elle vaut beaucoup moins que des mots tirés au hasard, car les logiciels de cassage essaient d’abord les phrases et expressions courantes. L’estimation retient une borne basse (environ 7 bits par mot, 2 pour un petit mot comme « le » ou « de »).',
  short: n => `Seulement ${n} mots : visez 5 ou 6 mots tirés au hasard.`
 },
 en: {
  quote: q => `Well-known quote or saying (“${q}”): it is one of the first things cracking software tries. Adding a word or a number is not enough.`,
  sense: 'A phrase that makes sense: it is worth much less than words picked at random, because cracking software tries common phrases and sayings first. The estimate uses a lower bound (about 7 bits per word, 2 for a small word like “the” or “of”).',
  short: n => `Only ${n} words: aim for 5 or 6 words picked at random.`
 }
};
globalThis.CYPass = {phrase, QUOTES, TXT, WORD_RANDOM, WORD_SENSE, WORD_SMALL, QUOTE};
})();
