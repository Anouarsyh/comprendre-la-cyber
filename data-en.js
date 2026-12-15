/* =========================================================
   ENGLISH VERSION of the content in data.js.
   Same structure and same slugs as the French version.
   If you add an article in data.js, add its translation here
   with the same slug.
   ========================================================= */
const EN = {};

EN.ARTICLES = [
{
slug: 'cycle-vulnerabilites',
cat: 'Cybersecurity',
titre: 'The vulnerability management lifecycle, without the jargon',
chapo: 'Scanning is not enough. What really protects you is a loop: know what you own, find the flaws, pick the ones that matter, fix them, check, then start again.',
outil: ['#outil-vulns', 'Explore the lifecycle and calculate a priority'],
corps: `
<p>A vulnerability is a weakness in software, a configuration or a process that an attacker can exploit. Tens of thousands of new vulnerabilities are published every year under a CVE identifier: more than 40,000 in 2024 alone. No team can fix them all at once. So the real question is not “do we have flaws?” but “are we fixing the right ones, fast enough?” The answer is a loop with six steps.</p>
<h2>1. Inventory: you can’t protect what you don’t know about</h2>
<p>Everything starts with a list of your assets: servers, workstations, applications, network devices, cloud services. For each one, record who owns it and how critical it is to the business. A forgotten server that never gets updated is often how attackers get in.</p>
<h2>2. Discovery: finding the flaws</h2>
<p>Vulnerability scanners, vendor security advisories, penetration tests, reports from researchers: all of these feed a single, de-duplicated list. The goal is a regular view, not a snapshot once a year.</p>
<h2>3. Prioritization: the real skill</h2>
<p>The CVSS score, rated from 0 to 10 (version 4.0 since late 2023), measures how technically severe a flaw is, not how much risk it poses to <em>your</em> organization. To prioritize, ask three more questions:</p>
<ul>
<li><strong>Is it being exploited?</strong> The KEV catalog (<em>Known Exploited Vulnerabilities</em>) from the US agency CISA lists flaws with confirmed real-world exploitation. The EPSS score, published by FIRST, estimates the probability that a flaw will be exploited in the next 30 days.</li>
<li><strong>Is it exposed?</strong> A flaw on a service reachable from the internet comes before the same flaw on an isolated server.</li>
<li><strong>Is the asset critical?</strong> The payroll server does not carry the same weight as a test machine.</li>
</ul>
<h2>4. Remediation: fix it, work around it or accept it</h2>
<p>Apply the patch when you can. If you can’t, reduce the risk another way: disable a service, restrict access, isolate a machine. If you decide to do nothing, write the decision down, have the asset owner sign it and review it on a set date: that is risk acceptance, not neglect.</p>
<h2>5. Verification: trust, but verify</h2>
<p>A closed ticket does not prove a flaw is gone: the patch may have failed, or reached only some of the machines. Run a new scan or a targeted test to confirm it.</p>
<h2>6. Oversight: learning from the loop</h2>
<p>A handful of metrics is enough: average time to fix by priority level, share of flaws fixed on time, number of critical flaws open for more than 30 days. They show where the loop gets stuck and feed the next round.</p>
<blockquote>A common mistake: treating every “critical” CVSS flaw the same way. A flaw rated 9 on an isolated server can wait its turn; a flaw rated 7 that is exploited and exposed to the internet cannot.</blockquote>
`},
{
slug: 'grc-en-5-minutes',
cat: 'GRC',
titre: 'GRC in 5 minutes: governance, risk, compliance',
chapo: 'Three intimidating words, one simple idea: decide who does what, know what can go wrong, and follow the rules that apply to you.',
outil: ['#outil-risques', 'Fill in a risk register'],
corps: `
<p>Behind the acronym GRC are three questions that every organization, even a ten-person business, needs to answer: who decides, what can go wrong, and which rules apply?</p>
<h2>Governance: who decides?</h2>
<p>Governance sets the framework: who is responsible for security, with what budget, which policies (passwords, backups, access, use of AI tools), and how leadership keeps track of the topic. Without governance, security remains the job of a single technical person who has no authority to make trade-offs.</p>
<h2>Risk: what can go wrong?</h2>
<p>A risk fits in one sentence: <em>a threat</em> exploits <em>a weakness</em> in <em>an asset</em>, causing <em>an impact</em>. For example: “ransomware encrypts the file server because there is no offline backup, and the business stops for a week.”</p>
<p>It is often scored by multiplying likelihood by impact, each rated from 1 to 5. You then pick one of the four classic treatment options from the ISO/IEC 27005 standard:</p>
<ul>
<li><strong>Reduce</strong>: add a control (backups, strong authentication, and so on).</li>
<li><strong>Transfer</strong>: insurance, a contract clause with a supplier. Note that you share the financial consequences, but the accountability stays with you.</li>
<li><strong>Avoid</strong>: stop the activity or service that creates the risk.</li>
<li><strong>Accept</strong>: knowingly, and in writing.</li>
</ul>
<h2>Compliance: which rules apply?</h2>
<p>These are your legal, regulatory and contractual obligations, and they vary by country and sector. In Morocco, for example, two laws come up often: law 09-08 on personal data protection, enforced by the CNDP, and law 05-20 on cybersecurity, whose national authority is the DGSSI. The EU’s GDPR also reaches beyond the EU, to any organization that offers its services to people in the EU or monitors their behavior.</p>
<p>Alongside the law, international frameworks give you structure: ISO/IEC 27001:2022 for an information security management system (with 93 security controls in its annex), and the NIST Cybersecurity Framework 2.0 with its six functions: govern, identify, protect, detect, respond, recover.</p>
<h2>The central tool: the risk register</h2>
<p>A simple table is enough to get started: the risk, the affected asset, likelihood, impact, score, chosen treatment, owner and planned action. Reviewed every quarter, it becomes your security dashboard.</p>
<blockquote>Compliance is not the same as security. You can tick every box in an audit and still be vulnerable. Compliance is a floor, not a ceiling.</blockquote>
`},
{
slug: 'reperer-phishing',
cat: 'Cybersecurity',
titre: 'Spot a phishing email in 30 seconds',
chapo: 'Many attacks start with a simple message. Six quick checks are enough to stop most of them.',
outil: ['#jeu-phishing', 'Practice with the “Phishing or not?” game'],
corps: `
<p>Phishing means posing as someone you trust (a bank, a courier, a colleague) to get a password or a payment, or to trick you into opening a malicious file. It arrives by email, but also by text message, chat app or QR code. Here is the routine to follow before you click.</p>
<h2>The six checks</h2>
<ol class="steps">
<li><div><strong>The sender.</strong> Look at the full address, not just the display name. A swapped letter (“cornpany” instead of “company”) or a padded domain (“bank-verification…”) is a red flag.</div></li>
<li><div><strong>The urgency.</strong> “Your account will be suspended in 24 hours,” “immediate reply required”: the pressure is there to stop you from thinking.</div></li>
<li><div><strong>The link.</strong> Hover over it (or long-press it on a phone) to see where it really goes. A QR code is just a hidden link. When in doubt, go through the app or website you already know.</div></li>
<li><div><strong>The attachment.</strong> An unexpected invoice, an .html, .zip or .iso file, or a document that asks you to “enable content” are classic warning signs.</div></li>
<li><div><strong>The request.</strong> A password, a code sent to you by text, an urgent and confidential wire transfer, new bank details: no legitimate organization asks for these by email.</div></li>
<li><div><strong>The double-check.</strong> When in doubt, contact the person through another channel, using a number you already have, not the one in the message.</div></li>
</ol>
<h2>What about spelling mistakes?</h2>
<p>They used to be a good clue. With AI tools, scam messages are now often well written, sometimes personalized with your name. Focus on the request and the context instead.</p>
<h2>I clicked. Now what?</h2>
<p>Don’t panic, but don’t keep quiet either. Entered a password? Change it right away, everywhere you reuse it, and turn on two-factor authentication. Opened an attachment? Disconnect the device from the network. Gave out bank details? Call your bank. And tell your IT team: the faster they know, the less damage is done.</p>
<blockquote>The right reflex is not to guess everything, but to slow down: a message that rushes you always deserves a check through another channel.</blockquote>
`},
{
slug: 'histoire-chiffrement',
cat: 'History',
titre: 'From secret messages to the HTTPS padlock: a short history of encryption',
chapo: 'From Julius Caesar to the quantum computer, cryptography is a two-thousand-year race between those who hide secrets and those who hunt for them.',
outil: ['#outil-mdp', 'Measure the strength of a password'],
corps: `
<p>Hiding a message so that only the intended reader can understand it is a problem as old as writing, and almost every method eventually fell. Here is a quick journey to the padlock in your browser.</p>
<h2>Caesar and the shifted letters</h2>
<p>According to the Roman historian Suetonius, Julius Caesar encrypted his letters by shifting each letter three places down the alphabet: A becomes D, B becomes E. Simple, and effective as long as the enemy doesn’t know the trick.</p>
<h2>Al-Kindi invents cryptanalysis</h2>
<p>In 9th-century Baghdad, the scholar Al-Kindi described a decisive idea: in any language, some letters appear more often than others. By counting the symbols in an encrypted message, you can work out which letters they stand for. This is frequency analysis, and it leaves every simple substitution cipher exposed.</p>
<h2>The “indecipherable” cipher</h2>
<p>The 16th century brought a cipher that changes its shift with every letter, following a keyword. First described by Giovan Battista Bellaso in 1553, it went down in history under the name of Blaise de Vigenère. It held out for three centuries, until the work of Charles Babbage (never published) and then Friedrich Kasiski, who published his method in 1863.</p>
<h2>Enigma and the birth of computing</h2>
<p>The German military’s Enigma machine seemed unbreakable. Yet by the end of 1932, the Polish mathematician Marian Rejewski had worked out how it was wired. In July 1939, the Poles shared their results with French and British intelligence. At Bletchley Park, Alan Turing and Gordon Welchman designed machines, the “bombes,” to recover the daily settings. Colossus, one of the first electronic computers, was also built for Bletchley Park in 1944, to break a different German cipher.</p>
<h2>The public-key revolution</h2>
<p>In 1976, Whitfield Diffie and Martin Hellman showed that two strangers can agree on a shared secret while exchanging only public messages. In 1977, Rivest, Shamir and Adleman introduced RSA, which can also be used to sign messages. In 2001, the Rijndael algorithm, designed by the Belgian cryptographers Joan Daemen and Vincent Rijmen, became the AES standard.</p>
<p>These ideas work together behind every padlock in your browser: a key exchange descended from Diffie-Hellman, a signature (RSA or elliptic curves) that proves the website’s identity, and fast encryption such as AES for the data.</p>
<h2>What comes next?</h2>
<p>A powerful enough quantum computer could break RSA and elliptic curves, and traffic recorded today could then be decrypted. That is why NIST published its first post-quantum cryptography standards (FIPS 203, 204 and 205) in August 2024. The migration is underway: several major browsers already use a hybrid key exchange that pairs a classic algorithm with a post-quantum one (ML-KEM).</p>
<blockquote>Auguste Kerckhoffs’ lesson from 1883 still holds: a system’s security must rest on keeping the key secret, not the method.</blockquote>
`},
{
slug: 'risque-incertitude',
cat: 'Philosophy',
titre: 'Risk or uncertainty? What Pascal, Knight and Taleb teach security teams',
chapo: 'Our risk matrices look precise. Philosophy and the history of ideas remind us what they cannot measure.',
outil: ['#outil-risques', 'Try the risk matrix'],
corps: `
<p>A color-coded risk matrix feels reassuring: every threat has its box, every box has its score. But what are we really measuring? Three thinkers from three different eras help answer that question.</p>
<h2>1654: learning to calculate chance</h2>
<p>In their 1654 letters, Blaise Pascal and Pierre de Fermat solved the “problem of points”: how do you fairly split the stakes of a game that is interrupted before the end? Their answer laid the foundations of probability theory. For the first time, the future became something you could put a number on.</p>
<h2>1921: risk versus uncertainty</h2>
<p>In <em>Risk, Uncertainty and Profit</em>, the economist Frank Knight distinguished two situations. <strong>Risk</strong> is when you know the possible outcomes and their probabilities, as with a roll of the dice. <strong>Uncertainty</strong> is when you don’t. Most cyber threats lean toward the second: attackers adapt, and past data never tells the whole story.</p>
<h2>2007: the black swan</h2>
<p>Nassim Nicholas Taleb popularized the idea of the “black swan”: a rare, high-impact event that everyone finds obvious in hindsight. The 2020 attack on the SolarWinds software supply chain, or the global outage of July 2024 caused by a faulty update to a security product, give a sense of it: one shared dependency fails, and thousands of organizations are hit at once. Our tables don’t see this kind of event coming.</p>
<h2>What this changes in practice</h2>
<ul>
<li><strong>Use the matrix to start a conversation, not as the truth.</strong> Ratings from 1 to 5 are rankings, not measurements: a score of 12 is not “twice” a score of 6. The matrix helps you compare and decide.</li>
<li><strong>Prepare for the unexpected instead of trying to predict it.</strong> Tested backups, a recovery plan, crisis exercises: they help whatever the cause.</li>
<li><strong>Beware of security theater.</strong> Bruce Schneier coined the term for measures that make people feel safer without actually protecting them. The question to ask: what does this measure really prevent?</li>
</ul>
<h2>A detour through the Stoics</h2>
<p>The philosopher Epictetus urged us to separate what is within our control from what is not. We control neither attackers nor the flaws that will be published tomorrow. We do control how well we prepare, how fast we respond and how good our decisions are.</p>
<blockquote>Managing risk is not about removing uncertainty. It is about making clear-eyed decisions in spite of it.</blockquote>
`},
{
slug: 'mots-de-passe-longs',
cat: 'Science',
titre: 'Why a long password beats a complicated one',
chapo: 'A little math is enough to see why “P@ssw0rd!” is weak and why a passphrase holds its own against computers.',
outil: ['#outil-mdp', 'Test a password'],
corps: `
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
`}
];

EN.CYCLE = [
 {nom:'Inventory', quoi:'List the assets (servers, workstations, applications, cloud) with their owner and how critical they are.', sortie:'An up-to-date asset list, ranked by importance.', kpi:'Share of assets covered by scans.'},
 {nom:'Discovery', quoi:'Find the vulnerabilities: scanners, vendor advisories, penetration tests, reports.', sortie:'A single, de-duplicated list of flaws.', kpi:'Scan frequency, time between publication and detection.'},
 {nom:'Prioritization', quoi:'Combine severity (CVSS) with real-world exploitation, exposure and asset criticality.', sortie:'An ordered queue with a target deadline per flaw.', kpi:'Number of open priority flaws.'},
 {nom:'Remediation', quoi:'Fix, work around (filtering, disabling) or formally accept the risk.', sortie:'Patches applied, exceptions signed and dated.', kpi:'Average time to fix by priority.'},
 {nom:'Verification', quoi:'Rescan or test to prove the flaw is gone.', sortie:'Tickets closed on evidence.', kpi:'Reopening rate.'},
 {nom:'Oversight', quoi:'Measure, report, adjust the policy and start again.', sortie:'A dashboard for management.', kpi:'Share of flaws fixed on time.'}
];

EN.BACKLOG = [
 {id:'VULN-01', nom:'Remote code execution on the VPN gateway', cvss:9.8, expl:'actif', expo:'internet', crit:'critique'},
 {id:'VULN-02', nom:'SQL injection in the internal HR application', cvss:8.6, expl:'public', expo:'interne', crit:'important'},
 {id:'VULN-03', nom:'Critical flaw on an isolated test server', cvss:9.1, expl:'aucun', expo:'isole', crit:'standard'},
 {id:'VULN-04', nom:'Outdated JavaScript library on the company website', cvss:6.1, expl:'public', expo:'internet', crit:'standard'},
 {id:'VULN-05', nom:'Privilege escalation on workstations', cvss:7.8, expl:'actif', expo:'interne', crit:'important'},
 {id:'VULN-06', nom:'Weak TLS encryption on a network printer', cvss:5.3, expl:'aucun', expo:'interne', crit:'standard'}
];

EN.PHISH = [
 {de:'Atlas Bank <security@atlasbank-verification.example.net>', objet:'Action required: your account will be suspended within 24 hours', corps:'Hello,\n\nFollowing unusual activity, your online access will be suspended within 24 hours.\nTo avoid suspension, confirm your login details here: <span class="fake">atlasbank-verification.example.net/login</span>\n\nSecurity Department', pj:'', piege:true, why:['The domain is not the bank’s: it has been lengthened with “-verification”.','The urgency (24 hours) is there to make you act without thinking.','A bank never asks for your login details by email.']},
 {de:'HR Department <hr@company.example>', objet:'Reminder: annual review season', corps:'Hello everyone,\n\nAnnual reviews run until January 31. Your managers will offer you a time slot.\nThe review guide is available on the usual intranet, under Human Resources.\n\nThe HR team', pj:'', piege:false, why:['The sender uses the company’s usual domain.','No urgency, no data requested, no link to click.','It points to a tool you already know.']},
 {de:'ParcelExpress <tracking@parcelexpress-delivery.example.info>', objet:'Your parcel is on hold: customs fee of 12.90 MAD', corps:'Your parcel no. 7781-2209 is being held at the sorting center.\nPay the 12.90 MAD fee before tonight to stop it being returned to the sender: <span class="fake">parcelexpress-delivery.example.info/pay</span>', pj:'', piege:true, why:['A small amount is reassuring: the goal is to get your card number.','Were you really expecting a parcel from this carrier?','The domain does not match the carrier’s official website.']},
 {de:'Karim, Chief Executive <k.ceo.company@personal-mail.example>', objet:'Urgent and confidential', corps:'Hi,\n\nI’m in a meeting and can’t be reached. I need you to make a transfer of 85,000 MAD today to close an acquisition. This is strictly confidential, don’t mention it to anyone.\nI’ll send you the bank details in a moment.', pj:'', piege:true, why:['This is “CEO fraud”: authority, urgency and secrecy.','The address is a personal mailbox, not the company’s.','Any unusual transfer request is checked by phone, using a known number.']},
 {de:'CloudNote <no-reply@accounts.cloudnote.example>', objet:'New sign-in to your account', corps:'New sign-in detected from Chrome on Windows, Casablanca, today at 09:12.\n\nIf this was you, you don’t need to do anything.\nIf not, open the CloudNote app and change your password from your settings.', pj:'', piege:false, why:['The message informs you without demanding immediate action.','It contains no link: it sends you to the app you already use.','The domain matches the service.']},
 {de:'Document sharing <share@docs-cloudnote-share.example.com>', objet:'Invoice_2026 has been shared with you', corps:'A document has been shared with you.\nOpen the attachment and sign in with your work address to view it.', pj:'Invoice_2026.html', piege:true, why:['An .html attachment that asks you to “sign in” is a fake login form.','You don’t know who is sharing this document.','The domain imitates a known service with extra words.']},
 {de:'IT Support <it-support@cornpany.example>', objet:'Your mailbox is 98% full', corps:'Your mailbox quota is almost reached. New messages will be rejected.\nValidate your account to get 5 GB extra: <span class="fake">cornpany.example/quota</span>', pj:'', piege:true, why:['Look closely at the domain: “cornpany” with “rn” instead of “m”.','IT support does not ask you to “validate” an account through a link.','The technical pretext and the threat of losing messages push you to act fast.']},
 {de:'Medina Book Club <newsletter@medinaclub.example>', objet:'Our December picks', corps:'Hello,\n\nHere are the three books chosen this month, with the dates of our next meetings.\n\nYou are receiving this newsletter because you joined our club. To stop receiving it, use the unsubscribe link at the bottom of the page.', pj:'', piege:false, why:['A newsletter you signed up for, with the content you expect.','No request for money, login details or urgent action.','The unsubscribe link is a normal part of a legitimate newsletter.']}
];

EN.CHAIN = [
 {etape:'Reconnaissance', sc:'The attacker collects the names and email addresses of a small company’s accounting team from its website and social networks.', ch:['Change every password each week','Publish less information and train the team on targeted phishing','Buy a more expensive antivirus'], ok:1, ex:'You cannot stop public information being collected, but you can publish less of it and prepare the people targeted to recognize a message that knows too much.'},
 {etape:'Weaponization', sc:'They prepare a Word document booby-trapped with a macro, disguised as an invoice.', ch:['Block macros in files from the internet by policy','Turn off the firewall to speed up the network','Nothing: this step happens on the attacker’s side'], ok:0, ex:'The step happens on the attacker’s side, but you can make the weapon useless in advance: macros blocked by default in files from the internet neutralize a whole family of attacks.'},
 {etape:'Delivery', sc:'The fake invoice is emailed to the accountant.', ch:['Ask the accountant to stop opening invoices','Filter email and analyze attachments in a sandbox','Get rid of email'], ok:1, ex:'Filtering and analyzing attachments stops a large share of booby-trapped messages before they reach the inbox.'},
 {etape:'Exploitation', sc:'The document is opened and the macro tries to run code on the computer.', ch:['Up-to-date computers and users without administrator rights','A shorter screensaver delay','A longer Wi-Fi password'], ok:0, ex:'Updates close known flaws, and not having administrator rights sharply limits what malicious code can do.'},
 {etape:'Installation', sc:'A program installs itself to survive a restart.', ch:['Restart the computer every evening','An endpoint detection and response (EDR) solution','Change the company wallpaper'], ok:1, ex:'An EDR spots abnormal behavior, such as a program added to startup, and can isolate the computer.'},
 {etape:'Command and control', sc:'The program contacts the attacker’s server to receive orders.', ch:['Filter outbound connections (DNS, proxy) and monitor traffic','Cut the internet for the whole company','Add a second antivirus'], ok:0, ex:'DNS and web filtering block known malicious domains, and traffic monitoring reveals regular connections to unknown servers.'},
 {etape:'Actions on objectives', sc:'The attacker tries to copy the data, then encrypt everything to demand a ransom.', ch:['Pay the ransom quickly','Tested offline backups and a segmented network','Switch off the screens'], ok:1, ex:'Segmentation limits the spread, and tested offline backups let you restart without depending on the attacker.'}
];
