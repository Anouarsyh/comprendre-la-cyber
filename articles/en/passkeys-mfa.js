/* articles/en/passkeys-mfa.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['passkeys-mfa'] = `
<p>Two-step verification (MFA, for multi-factor authentication) has cut down account takeovers: a password alone is no longer enough. But attackers have adapted. The most widespread phishing kits no longer steal just the password: they also grab the one-time code, and even the session that is already open.</p>
<h2>How a one-time code gets stolen</h2>
<p>The scenario has a name: the real-time relay, or adversary-in-the-middle attack. From the victim’s side, everything looks normal:</p>
<ol class="steps">
<li><div><strong>The link.</strong> A message leads to a perfectly copied sign-in page, at an address that looks like the real one.</div></li>
<li><div><strong>The password.</strong> The fake page instantly passes it on to the real site, which then asks for the second factor.</div></li>
<li><div><strong>The code.</strong> You receive a genuine code by text or in your app, type it into the fake page, and it is relayed within a second.</div></li>
<li><div><strong>The session.</strong> The attacker is signed in as you and often keeps the session cookie, so there is no need to do it again.</div></li>
</ol>
<p>The problem is not the code itself: it is that the code doesn’t know <em>where</em> it is being typed. A person can mistake one site for another; a code checks nothing. “Approve / Deny” notifications have a different weak spot, “MFA fatigue”: requests sent in bursts until the person finally gives in. And text messages add one more risk: the phone number being hijacked onto another SIM card.</p>
<h2>What a passkey changes</h2>
<p>A passkey is built on the FIDO2 and WebAuthn standards, published by the FIDO Alliance and the W3C. When you register, your device creates a key pair just for that site: the private key stays with you (in your phone, your computer, a security key or a password manager), and the site keeps only the public key. Every time you sign in, the site sends a challenge, which your device signs once you unlock it with your fingerprint, face or PIN.</p>
<ul>
<li><strong>Tied to the real site.</strong> The browser tells the device the actual domain of the page. A passkey created for bank.example will never answer bank-verification.example. There is nothing to type, so nothing to relay.</li>
<li><strong>Nothing useful to steal from the site.</strong> A breach of its database exposes only public keys, which are useless for signing in.</li>
<li><strong>One key per site.</strong> It can’t be reused from one service to another.</li>
<li><strong>Biometrics stay on your device.</strong> Your fingerprint or face unlocks the device; they are never sent to the site.</li>
</ul>
<p>Passkeys synced across your devices are convenient and resist phishing. For the most sensitive accounts, such as administrators’, a key bound to a single device, like a physical security key, is preferred.</p>
<h2>Not all MFA is equal</h2>
<ul>
<li><strong>Text message or voice call:</strong> far better than nothing, but exposed to real-time relay and number hijacking.</li>
<li><strong>Authenticator app code:</strong> no more phone-number risk, but a fake site can still relay it.</li>
<li><strong>Push notification to approve:</strong> convenient, exposed to MFA fatigue; much better when you must type in a number shown on screen.</li>
<li><strong>Passkey, FIDO2 security key or smart card:</strong> phishing-resistant, because they are bound to the site or to the connection itself.</li>
</ul>
<h2>Rolling out without disrupting everyday work</h2>
<ul>
<li><strong>Start with what matters most:</strong> administrators, email, finance, remote access and the identity provider.</li>
<li><strong>Offer, support, then require:</strong> a ten-minute session to register a passkey, then make it mandatory one group at a time.</li>
<li><strong>Close the back doors:</strong> if text messages are still accepted as a fallback, that is what attackers will pick. Phase out weak methods, and the older protocols that bypass MFA.</li>
<li><strong>Two authenticators per person:</strong> for example a phone and a security key, so that losing one doesn’t lock anyone out.</li>
</ul>
<h2>The real weak spot: account recovery</h2>
<p>A phishing-resistant sign-in is only as strong as the “I lost my phone” procedure. If a call to the help desk, with a date of birth found on social media, is enough to add a new device, that is the way attackers will go: in November 2023, the FBI and CISA described a group of attackers who targeted large companies by talking their IT help desks into resetting passwords and multi-factor authentication. The countermeasures: printed backup codes kept somewhere safe, identity checks through a known channel (calling back the number in the company directory, approval from a manager), a notification every time an authenticator is added, and a delay before a new device gets full access.</p>
<blockquote>A code can be copied into any page; a passkey answers only the real site. That is the difference between “hard to steal” and “useless to steal.”</blockquote>
`;
CORPS.ids['passkeys-mfa'] = ['s-comment-un-code-a-usage-unique-se-fait-voler', 's-ce-que-change-une-passkey', 's-toutes-les-mfa-ne-se-valent-pas', 's-deployer-sans-casser-le-quotidien', 's-le-vrai-point-faible-la-recuperation'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['passkeys-mfa'] = {"pts":["A code received by text or in an app can be relayed in real time by a fake site: classic MFA doesn’t stop modern phishing.","A passkey is bound to the real site’s domain: on a look-alike, it simply doesn’t answer.","Account security also depends on recovery: two authenticators, and a help desk that really checks identity."],"src":["W3C “Web Authentication” (WebAuthn) Recommendation, and the FIDO Alliance’s FIDO2 specifications.","CISA, “Implementing Phishing-Resistant MFA” (2022).","NIST SP 800-63B, revision 4 (2025): phishing-resistant authenticators and synced passkeys.","ANSSI, recommendations on multi-factor authentication and passwords (2021).","FBI and CISA, joint advisory AA23-320A “Scattered Spider” (November 2023): IT help desks of large companies talked into resetting passwords and multi-factor authentication."]};
