/* articles/en/wifi-public-vpn.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['wifi-public-vpn'] = `
<p>A café, a station, a hotel: the network is free and the password is on the counter. Should you be wary? The answer has changed. The precautions are still useful, but yesterday’s main reason to be afraid has weakened a lot.</p>
<h2>What has changed: encryption is everywhere</h2>
<p>In the past, many websites sent information in plain text. On a shared network, a well-equipped person could read what went by: logins, messages, sometimes card numbers. Today, most websites and apps encrypt their traffic with HTTPS and TLS. The content travels through a tunnel that other Wi-Fi users, or whoever runs the network, cannot read.</p>
<p>That is why the US Federal Trade Commission (FTC) now considers that using public Wi-Fi is generally safe, since most websites protect your data with encryption. The “https” at the start of the address is the sign of it, on mobile too. Some browsers no longer show a padlock, but they flag an unencrypted page as “Not secure”.</p>
<h2>What the padlock does not guarantee</h2>
<p>The padlock says one thing only: nobody can read the conversation between you and that website. It does not say the website is honest. A fake banking site can perfectly well have a padlock, as the FTC points out. On public Wi-Fi as at home, the main danger is the same: the rigged page where you type your own login details.</p>
<h2>What is still risky on public Wi-Fi</h2>
<ul>
<li><strong>The fake hotspot.</strong> Anyone can create a network named after the station or the café across the street. France’s data protection authority, the CNIL, advises asking the venue for the exact network name. A malicious network can try to send you to fake pages or watch whatever travels unencrypted.</li>
<li><strong>The nosy login portal.</strong> Some ask for an email address, a phone number, sometimes consent to share your data with partners. Give the minimum, ideally a secondary address, and leave that box unticked.</li>
<li><strong>Certificate warnings.</strong> If the browser shows a security warning on a website you know well, go no further: this is exactly what can happen when someone is sitting in the middle. Do not click “continue anyway”.</li>
<li><strong>A device that is not up to date.</strong> On a shared network, your device is visible to others. An up-to-date system and file sharing turned off limit what they can try.</li>
<li><strong>Automatic connection.</strong> A phone that reconnects by itself to networks it has seen before can land on one that copies their name. Turn off automatic connection to public networks, and switch off Wi-Fi and Bluetooth when you are not using them, as France’s Cybermalveillance.gouv.fr advises.</li>
</ul>
<h2>VPNs: useful, not magic</h2>
<p>A VPN creates an encrypted tunnel between your device and a server, from which your traffic then goes out to the internet. On a network you know nothing about, it adds a layer of protection: the local network can no longer see which sites you visit, and attacks from that network have less to work with. The UK’s NCSC describes it as a way to protect data crossing an untrusted network.</p>
<p>You also need to know what it does not do:</p>
<ul>
<li>it does not make you anonymous: the VPN provider now sees what the network used to see, and you are trusting it instead;</li>
<li>it protects you neither from a fake website, nor from a rigged attachment, nor from a reused password;</li>
<li>a free VPN has to make money somehow: the CNIL advises choosing a paid service or a VPN you set up yourself. For work, use the one your employer provides.</li>
</ul>
<p>For personal use on HTTPS websites, a VPN is therefore no longer essential on public Wi-Fi. It is still relevant for reaching your organisation’s tools, and then your employer tells you which one to use.</p>
<h2>Your phone’s hotspot: often the best choice</h2>
<p>When you have a good mobile signal, the simplest option is often to use your own phone as a hotspot. The CNIL recommends using your carrier’s mobile network rather than public Wi-Fi to send personal data. A few precautions are enough:</p>
<ul>
<li>protect the hotspot with a long password and WPA2 or WPA3 encryption;</li>
<li>give it a name that reveals neither your identity nor your phone model;</li>
<li>turn it off as soon as you are done, to save battery and avoid leaving an active network around you.</li>
</ul>
<h2>The right reflexes, in short</h2>
<ol class="steps">
<li><div><strong>Check the network name</strong> with the venue before connecting.</div></li>
<li><div><strong>Check the website’s address</strong> before typing a login, and never click through a certificate warning.</div></li>
<li><div><strong>Keep sensitive tasks</strong>, such as banking or official paperwork, for the mobile network or home if you have any doubt.</div></li>
<li><div><strong>Turn on two-factor authentication</strong> for your important accounts: an intercepted password will not be enough.</div></li>
<li><div><strong>Turn off automatic connection</strong>, and switch off Wi-Fi when you leave.</div></li>
</ol>
<blockquote>On public Wi-Fi, the danger is no longer so much that someone reads your traffic: it is that someone takes you, without your noticing, to the wrong page.</blockquote>
`;
CORPS.ids['wifi-public-vpn'] = ['s-ce-qui-a-change-le-chiffrement-est-partout', 's-ce-que-le-cadenas-ne-garantit-pas', 's-ce-qui-reste-risque-sur-un-wi-fi-public', 's-le-vpn-utile-pas-magique', 's-le-partage-de-connexion-souvent-le-meilleur-choi', 's-les-bons-reflexes-en-resume'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['wifi-public-vpn'] = {"pts":["With HTTPS almost everywhere, public Wi-Fi no longer lets people easily read your traffic: the main risk is being led to a fake page.","Check the network name, never click through a certificate warning, and turn off automatic connection.","A VPN adds a layer on an unknown network but neither makes you anonymous nor protects you from phishing; your phone’s hotspot is often the simplest choice."],"src":["US Federal Trade Commission, “Are Public Wi-Fi Networks Safe? What You Need To Know” (2026).","CNIL, “Utiliser un Wi-Fi public ? Voici 4 précautions à prendre…” (2017, in French).","Cybermalveillance.gouv.fr, “Protéger ses appareils mobiles”, updated 18 May 2026 (in French).","UK National Cyber Security Centre (NCSC), Device security guidance, “Virtual Private Networks (VPNs)”."]};
