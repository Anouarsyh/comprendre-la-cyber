/* outil-mdp-en.js · lot F6 : textes anglais de l'outil « Force d'un mot de passe » (outil-mdp.js), chargés seulement en anglais
   (balise data-lang="en" de index.html) : la page française ne les télécharge plus. */
if (window.CY) Object.assign(CY.UI.en, {
  pIntro: ['Estimate how well a password or a passphrase stands up to an offline attack.', 'A verdict, the estimated entropy and the average time to guess it depending on how it is stored.', 'Nothing is sent or saved: the password never leaves this page.'],
  labLink:'Test this password in the cracking lab',
  pCmp:'Comparison',
  pCommon:'This password is among the most common: it would be guessed instantly.',
  pHyp:'Assumption: the site’s database was stolen and the attacker tests combinations offline with a single high-end graphics card (same speeds as the lab, public hashcat measurements from December 2022). The time depends mostly on how the site stores passwords. It is an average time (half of all combinations), and the formula assumes a random draw: a password invented by a human is often much weaker. So the estimate removes what the patterns found are worth (common word, year…), as an attacker with a dictionary would; the lab shows these steps.',
  pInfo:(l,p)=>`${l} characters, alphabet of ${p} symbols`,
  pLabel:'Password to test',
  pPattern:'A word followed by digits and a symbol: a very predictable pattern.',
  pReadMore:'Read the explanation',
  pShow:'Show',
  pType:'Type a password.',
  pYou:'Your password',
  pf:{
    commonSub:w => `This is “${w}”, a very common password, barely disguised by substitutions: cracking tools try these variants first.`,
    word:w => `Contains “${w}”, a very common word: attackers’ dictionaries try it first.`,
    site:w => `Contains “${w}”, a word linked to this site or its topic: one of the first guesses of an attacker targeting a specific site.`,
    leetWord:w => `“${w}” looks like an ordinary word in disguise: cracking tools have dictionaries of hundreds of thousands of words and apply these substitutions automatically.`,
    subs:l => `Common substitutions (${l}): they are among the basic rules of every cracking tool and add almost nothing.`,
    walk:w => `“${w}” follows the keys of the keyboard (AZERTY or QWERTY): such runs are on every list.`,
    repeat:w => `“${w}” repeats the same character or block: it is almost free to guess.`,
    seq:w => `“${w}” is a sequence (letters or digits, forwards or backwards).`,
    year:w => `“${w}” looks like a year (birth, wedding, current year): there are only about a hundred to try.`,
    date:w => `“${w}” looks like a date: a few tens of thousands of possibilities, and often a date that is easy to find about you.`,
    digits:'Letters then digits at the end: a very predictable pattern.',
    phrase:n => `Passphrase structure (${n} words): if the words are picked at random, each one adds about 13 bits. The estimate uses this case, which is more cautious than simply counting characters.`
  },
  pfNone:'No common pattern found. The built-in list is short: a real cracking tool has millions of entries.',
  pfRaw:b => `without patterns: ${b} bits`,
  pfSev:{high:'High', med:'Medium', low:'Low', ok:'Good sign'},
  pfSevLbl:'Severity',
  pfT:'What the analysis found',
  pVd:'Verdict', pVdL:['Very weak','Weak','Fair','Good','Very good'],
  pfTip:'Rather than a disguised word, choose a passphrase: 5 or 6 words picked at random (with dice or a password manager), no quotes or song lyrics, separated by spaces or hyphens. It is long and easy to remember, and a password manager can take care of all your other accounts.',
  refs:['8 random characters','12 random lowercase letters','4 Diceware words','6 Diceware words','16 random characters'],
  stdCols:['Framework','Requirement','Your password'],
  stdKo:'falls short',
  stdL:'Length and content requirements come from public frameworks. Here is where the password you typed stands.',
  stdNotes:[
    '<strong>NIST SP 800-63B</strong> (United States): stop imposing character-type mixes, stop forcing periodic changes without a reason, accept at least 64 characters and check every new password against a list of compromised passwords.',
    '<strong>OWASP ASVS 5.0</strong> (May 2025): the web application verification standard, used to audit a login form. It follows NIST’s logic: length before complexity, no composition rules, at least 64 characters accepted, no forced periodic change, and a check against leaked passwords.',
    '<strong>PCI DSS v4.0.1</strong> (limited revision of June 2024, replacing v4.0, retired at the end of 2024): mandatory for anyone handling payment cards. When the password is the only authentication factor, it must be changed at least every 90 days, or the account’s security posture must be analysed continuously to decide on access (requirement 8.3.9).',
    '<strong>ISO/IEC 27002:2022</strong> (control 5.17) and <strong>ANSSI</strong> (France): the ISO standard sets no length, but asks for a policy on managing secrets; ANSSI reasons in entropy and recommends two-factor authentication.'
  ],
  stdOk:'meets it',
  stdRows:[
    ['NIST SP 800-63B (rev. 4)','At least 15 characters when the password is the only factor','len15'],
    ['NIST SP 800-63B (rev. 4)','At least 8 characters when combined with two-factor authentication','len8'],
    ['NIST SP 800-63B (rev. 4)','Not on lists of common or already leaked passwords','nolist'],
    ['OWASP ASVS 5.0.0 (V6.2.1, May 2025)','At least 8 characters (15 strongly recommended)','len8'],
    ['PCI DSS v4.0.1 (requirement 8.3.6, June 2024)','At least 12 characters, with letters and digits','pci']
  ],
  stdT:'What the standards say'
});
