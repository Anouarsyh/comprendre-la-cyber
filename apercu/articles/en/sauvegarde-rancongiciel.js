/* articles/en/sauvegarde-rancongiciel.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['sauvegarde-rancongiciel'] = `
<p>Ransomware encrypts files and servers, then demands a ransom to restore them. Most criminal groups also practice double extortion: they copy the data before encrypting it and threaten to publish it. Above all, before starting the encryption, they take the time to find the backups and delete or encrypt them too. In the annual survey published by the security vendor Sophos in 2024, 94% of organizations hit said attackers had tried to compromise their backups.</p>
<h2>Syncing is not backing up</h2>
<p>A first confusion to clear up: a folder synced to the cloud, or two mirrored disks, copy everything, including the files the ransomware has encrypted. Within minutes, the “spare copy” is as unreadable as the original. Version history helps, but it disappears if the attacker controls the account. A real backup is an independent, dated copy that you can restore to a point in time of your choosing.</p>
<h2>The 3-2-1-1-0 rule</h2>
<ol class="steps">
<li><div><strong>3 copies</strong> of the data: the original and two backups.</div></li>
<li><div><strong>2 different media</strong> (disks, tapes, cloud storage), so that a single failure can’t take everything.</div></li>
<li><div><strong>1 copy off site</strong>, away from the building, in case of fire, flood or theft.</div></li>
<li><div><strong>1 copy offline or immutable</strong>, which no one can change or delete over the network, even with an administrator account.</div></li>
<li><div><strong>0 errors</strong>: backups checked automatically, and restores actually tested.</div></li>
</ol>
<h2>The copy attackers can’t touch</h2>
<p>It can be <strong>offline</strong>: an ejected tape, a disk unplugged and stored on a rotation. Or <strong>immutable</strong>: storage that locks each backup until a set date (known as WORM, for <em>write once, read many</em>). Watch the setting: some locking modes can be lifted by a privileged account. If attackers get hold of that account, they can lift them too. Choose the mode in which no one, not even an administrator, can shorten the lock.</p>
<p>Also keep restore points going back several weeks: attackers often stay quiet for a while before encrypting, and yesterday’s backup may already contain their back door.</p>
<h2>Protecting the backup itself</h2>
<ul>
<li><strong>Separate accounts.</strong> The backup console doesn’t use accounts from the main directory (Active Directory): if the directory falls into the attacker’s hands, the backup still holds.</li>
<li><strong>Phishing-resistant MFA</strong> on the console and on the cloud storage account.</li>
<li><strong>Two people to destroy.</strong> Deleting a backup or shortening the retention period requires a second approval, where the tool supports it.</li>
<li><strong>An isolated network.</strong> The backup server lives in a separate segment, reachable only through the connections it really needs.</li>
<li><strong>Alerts.</strong> Mass deletion, a disabled job, a changed retention period: all signs of an attack in the making.</li>
</ul>
<h2>Test the restore, not just the backup</h2>
<p>A “successful” job in the console doesn’t prove you will be able to restart. Regularly restore a file, a database, then a whole server. At least once a year, time a full recovery: how many hours for the directory, email, the billing application? Compare the result with two figures that management has set in advance: how long an outage is acceptable, and how much data you can afford to lose. Write down the restart order (identities and network first, business applications next) and restore into a clean environment, checked before going live, so you don’t reinstall the attacker along with the data.</p>
<h2>The first hour of an incident</h2>
<ol class="steps">
<li><div><strong>Isolate, don’t switch off.</strong> Disconnect the affected machines from the network (cable, Wi-Fi), but leave them on: their memory holds traces that help the investigation.</div></li>
<li><div><strong>Raise the alarm on a safe channel.</strong> Alert the security lead and management by phone or a backup messaging app: the attacker may be reading your email.</div></li>
<li><div><strong>Protect the backups.</strong> Check that the offline copy stays offline, pause jobs that could overwrite good versions with encrypted files, and change the backup account passwords from a clean computer.</div></li>
<li><div><strong>Keep the evidence.</strong> Note the times, photograph the ransom note, list the affected machines; delete nothing.</div></li>
<li><div><strong>Call for help.</strong> Incident response provider, insurer, a report to the police, the national cybersecurity authority. If personal data is affected, in Europe the GDPR requires notifying the data protection authority within 72 hours of becoming aware of the breach, unless it is unlikely to result in a risk to people.</div></li>
<li><div><strong>Don’t rush to pay.</strong> Paying guarantees neither getting the data back nor keeping it from being published, and it funds the next attack. The authorities advise against paying.</div></li>
</ol>
<blockquote>A backup only truly exists on the day you have successfully restored it.</blockquote>
`;
CORPS.ids['sauvegarde-rancongiciel'] = ['s-synchroniser-n-est-pas-sauvegarder', 's-la-regle-3-2-1-1-0', 's-la-copie-que-l-attaquant-ne-peut-pas-toucher', 's-proteger-la-sauvegarde-elle-meme', 's-tester-la-restauration-pas-seulement-la-sauvegar', 's-la-premiere-heure-d-un-incident'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['sauvegarde-rancongiciel'] = {"pts":["Attackers look for backups before they encrypt: you need at least one offline or immutable copy.","The 3-2-1-1-0 rule sums it up: three copies, two media, one off site, one untouchable, zero restore errors.","Only a tested, timed restore proves you will be able to restart."],"src":["ANSSI and the French Ministry of Justice, “Ransomware attacks, all concerned: how to prevent them and respond to an incident” (2020).","CISA and MS-ISAC, “#StopRansomware Guide” (2023 update).","NIST IR 8374, “Ransomware Risk Management: A Cybersecurity Framework Profile” (2022).","Sophos, “The State of Ransomware 2024”: annual survey of organizations hit by ransomware."]};
