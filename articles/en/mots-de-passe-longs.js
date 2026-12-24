/* articles/en/mots-de-passe-longs.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['mots-de-passe-longs'] = `
<p>For years, we were told to use “complex” passwords and change them every three months. Today’s recommendations say almost the opposite.</p>
<h2>Entropy, in one formula</h2>
<p>For a password chosen <em>at random</em>, strength is measured in bits of entropy: <strong>length × log₂(number of possible symbols)</strong>. Each extra bit doubles the number of guesses needed to crack it.</p>
<ul>
<li>8 random characters from the 94 symbols on a keyboard: about 52 bits.</li>
<li>12 random lowercase letters: about 56 bits, so stronger.</li>
<li>6 words picked at random from a list of 7,776 (the Diceware method): about 78 bits.</li>
<li>16 random keyboard characters: about 105 bits.</li>
</ul>
<p>Length counts for more than variety: each extra character adds 4.7 to 6.6 bits, while going from 26 to 94 possible symbols adds only about 1.9 bits per character.</p>
<h2>The catch: humans are not random</h2>
<p>The formula assumes a truly random choice. “P@ssw0rd!” has an uppercase letter, a digit and a symbol, but it follows patterns that cracking software knows by heart: a dictionary word, obvious substitutions, a symbol at the end. Its real strength is far lower than the formula suggests.</p>
<h2>What the experts recommend</h2>
<p>Guideline SP 800-63B from NIST, the US standards agency, is followed far beyond the United States. Since 2025, it asks online services for: at least 15 characters for a password used alone (8 with a second factor), no composition rules, no forced periodic changes without evidence of compromise, rejection of leaked passwords, and support for password managers.</p>
<h2>The simple method</h2>
<ol>
<li>A password manager to generate and remember a unique password for every site.</li>
<li>A long passphrase made of randomly chosen words for the manager itself.</li>
<li>Two-factor authentication wherever you can (ideally with an app rather than text messages), because even a good password can leak, and passkeys when a site offers them: they resist phishing.</li>
</ol>
<blockquote>Long, random, unique, and kept in a password manager: that is a good password.</blockquote>
`;
CORPS.ids['mots-de-passe-longs'] = ['s-l-entropie-en-une-formule', 's-le-piege-les-humains-ne-sont-pas-aleatoires', 's-ce-que-recommandent-les-specialistes', 's-la-methode-simple'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['mots-de-passe-longs'] = {"pts":["Length beats complexity: every extra character multiplies the attacker’s effort.","A passphrase of several random words is both strong and easy to remember.","A password manager and two-factor authentication do more than any composition rule."],"src":["NIST SP 800-63B, revision 4 (2025): guidance on authentication and the password lifecycle.","OWASP Application Security Verification Standard (ASVS), authentication chapter.","ANSSI (France), recommendations on multi-factor authentication and passwords (2021)."]};
