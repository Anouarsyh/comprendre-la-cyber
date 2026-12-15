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
chapo: 'Scanning is not enough. What really protects you is a loop: know what you own, find the flaws, pick the right ones, fix them, check, then start again.',
outil: ['#outil-vulns', 'Explore the lifecycle and calculate a priority'],
corps: `
<p>A vulnerability is a weakness in software, a configuration or a process that an attacker can exploit. Every year, tens of thousands of new vulnerabilities are published under a CVE identifier: more than 40,000 in 2024 alone. No team can fix everything at once. So the question is not “do we have flaws?” but “are we fixing the right ones, fast enough?”.</p>
<h2>1. Inventory: you cannot protect what you don’t know</h2>
<p>Everything starts with the list of assets: servers, workstations, applications, network devices, cloud services. For each one, you record who owns it and how critical it is to the business. A forgotten server is often the way in.</p>
<h2>2. Discovery: finding the flaws</h2>
<p>Vulnerability scanners, vendor advisories, penetration tests, reports from researchers: all these sources feed a single list. The goal is a regular view, not a snapshot once a year.</p>
<h2>3. Prioritisation: the real skill</h2>
<p>The CVSS score measures the technical severity of a flaw, not the risk to <em>your</em> organisation. To prioritise, you add three questions:</p>
<ul>
<li><strong>Is it being exploited?</strong> The KEV catalogue from the US agency CISA lists flaws exploited in the wild, and FIRST’s EPSS score estimates the probability of exploitation.</li>
<li><strong>Is it exposed?</strong> A flaw on a service reachable from the Internet comes before the same flaw on an isolated server.</li>
<li><strong>Is the asset critical?</strong> The payroll server does not weigh the same as the test machine.</li>
</ul>
<h2>4. Remediation: fix, work around or own it</h2>
<p>You apply the patch when you can. Otherwise, you reduce the risk another way (disable a service, filter access, isolate a machine). If you decide to do nothing, the decision is written down, signed by the asset owner and reviewed on a fixed date: that is risk acceptance, not neglect.</p>
<h2>5. Verification: trust, but check</h2>
<p>A closed ticket does not prove a flaw is gone. You run a new scan or a targeted test to confirm it.</p>
<h2>6. Steering: learning from the loop</h2>
<p>A few indicators are enough: average time to fix by priority level, share of flaws fixed on time, number of critical flaws open for more than 30 days. They show where the loop gets stuck, and feed the next round.</p>
<blockquote>Common mistake: treating every “critical” CVSS flaw the same way. A flaw rated 9 on an isolated server can wait; a flaw rated 7 that is exploited and exposed to the Internet cannot.</blockquote>
`},
{
slug: 'grc-en-5-minutes',
cat: 'GRC',
titre: 'GRC in 5 minutes: governance, risk, compliance',
chapo: 'Three intimidating words, one simple idea: decide who does what, know what can go wrong, and follow the rules that apply to you.',
outil: ['#outil-risques', 'Fill in a risk register'],
corps: `
<h2>Governance: who decides?</h2>
<p>Governance sets the frame: who is responsible for security, what budget, which policies (passwords, backups, access, use of AI tools), and how management follows the topic. Without governance, security stays the job of one technical person who has no power to make trade-offs.</p>
<h2>Risk: what can go wrong?</h2>
<p>A risk fits in one sentence: <em>a threat</em> exploits <em>a weakness</em> on <em>an asset</em>, with <em>an impact</em>. Example: “ransomware encrypts the file server because there is no offline backup, and the business stops for a week”.</p>
<p>It is often scored as likelihood × impact, on a scale of 1 to 5. Then you choose a treatment, as described in the ISO/IEC 27005 standard:</p>
<ul>
<li><strong>Reduce</strong>: add a control (backups, strong authentication…).</li>
<li><strong>Transfer</strong>: insurance, a contract clause with a supplier.</li>
<li><strong>Avoid</strong>: stop the activity or service that causes the risk.</li>
<li><strong>Accept</strong>: knowingly, in writing.</li>
</ul>
<h2>Compliance: which rules apply?</h2>
<p>These are legal, regulatory and contractual obligations. In Morocco, two texts come up often: law 09-08 on the protection of personal data, overseen by the CNDP, and law 05-20 on cybersecurity, whose national authority is the DGSSI. On the international side: ISO/IEC 27001:2022 for the information security management system, the NIST Cybersecurity Framework 2.0 and its six functions (govern, identify, protect, detect, respond, recover), and the GDPR as soon as you process data about people in Europe.</p>
<h2>The central tool: the risk register</h2>
<p>A simple table is enough to start: the risk, the asset concerned, likelihood, impact, score, chosen treatment, owner and planned action. Reviewed every quarter, it becomes the security dashboard.</p>
<blockquote>Compliance does not mean security. You can tick every box in an audit and still be vulnerable. Compliance is a floor, not a ceiling.</blockquote>
`},
{
slug: 'reperer-phishing',
cat: 'Cybersecurity',
titre: 'Spot a phishing email in 30 seconds',
chapo: 'Most attacks start with a message. Six quick checks are enough to defeat most of them.',
outil: ['#jeu-phishing', 'Practise with the “Phishing or not?” game'],
corps: `
<p>Phishing means pretending to be someone you trust to get a password, a payment or the opening of a booby-trapped file. Here is the routine to follow before you click.</p>
<ol class="steps">
<li><div><strong>The sender.</strong> Look at the full address, not just the display name. A changed letter or a lengthened domain (“bank-verification…”) should raise a flag.</div></li>
<li><div><strong>The urgency.</strong> “Your account will be suspended in 24 hours”, “immediate reply required”: pressure is there to stop you thinking.</div></li>
<li><div><strong>The link.</strong> Hover over it (or long-press on mobile) to see the real address. When in doubt, go through the app or the website you already know.</div></li>
<li><div><strong>The attachment.</strong> An unexpected invoice, an .html or .zip file, or a document asking you to “enable content” are classic warning signs.</div></li>
<li><div><strong>The request.</strong> A password, a code received by text, an urgent and confidential transfer, new bank details: no serious organisation asks for these by email.</div></li>
<li><div><strong>The check.</strong> When in doubt, contact the person through another channel, using a number you already have.</div></li>
</ol>
<h2>What about spelling mistakes?</h2>
<p>They used to be a good clue. With AI tools, fraudulent messages are now often well written. Rely on the request and the context instead.</p>
<h2>I clicked, what now?</h2>
<p>Don’t panic, but don’t stay silent either. If you typed a password, change it right away, everywhere it is reused, and turn on two-factor authentication. Tell your IT team or your bank: the faster the alert, the smaller the damage.</p>
`},
{
slug: 'histoire-chiffrement',
cat: 'History',
titre: 'From secret messages to the HTTPS padlock: a short history of encryption',
chapo: 'From Julius Caesar to the quantum computer, cryptography is a twenty-century race between those who hide and those who seek.',
outil: ['#outil-mdp', 'Measure the strength of a password'],
corps: `
<h2>Caesar and the shifted letters</h2>
<p>According to the historian Suetonius, Julius Caesar encrypted his letters by shifting each letter three places in the alphabet: A becomes D, B becomes E. Simple, and effective as long as the enemy doesn’t know the method.</p>
<h2>Al-Kindi invents cryptanalysis</h2>
<p>In the 9th century, in Baghdad, the scholar Al-Kindi described a decisive idea in a treatise on deciphering messages: in any language, some letters appear more often than others. By counting the symbols in an encrypted message, you can recover the letters they hide. This is frequency analysis, and it makes every simple substitution cipher obsolete.</p>
<h2>The “indecipherable” cipher</h2>
<p>In the 16th century came a cipher that changes its shift with every letter, following a keyword. First described by Giovan Battista Bellaso in 1553, it went down in history under the name of Blaise de Vigenère. It held out for three centuries, until the work of Charles Babbage and then Friedrich Kasiski, who published his method in 1863.</p>
<h2>Enigma and the birth of computing</h2>
<p>The German army’s Enigma machine seemed unbreakable. Yet as early as 1932, the Polish mathematician Marian Rejewski managed to reconstruct how it worked. In July 1939, the Poles shared their results with the French and British services. At Bletchley Park, Alan Turing and his colleagues designed machines, the “bombes”, to recover the daily settings. This work is among the roots of modern computing.</p>
<h2>The public-key revolution</h2>
<p>In 1976, Whitfield Diffie and Martin Hellman showed that two strangers can agree on a shared secret over a public channel. In 1977, Rivest, Shamir and Adleman published RSA. In 2001, the Rijndael algorithm, designed by the Belgians Joan Daemen and Vincent Rijmen, became the AES standard. Every time your browser shows a padlock, these three ideas work together.</p>
<h2>And tomorrow?</h2>
<p>A sufficiently powerful quantum computer could break RSA. That is why NIST published its first post-quantum cryptography standards (FIPS 203, 204 and 205) in August 2024. The migration has begun.</p>
<blockquote>Auguste Kerckhoffs’ lesson (1883) still holds: a system’s security must rest on the secrecy of the key, not the secrecy of the method.</blockquote>
`},
{
slug: 'risque-incertitude',
cat: 'Philosophy',
titre: 'Risk or uncertainty? What Pascal, Knight and Taleb teach security teams',
chapo: 'Our risk matrices give an impression of precision. Philosophy and the history of ideas remind us what they cannot measure.',
outil: ['#outil-risques', 'Try the risk matrix'],
corps: `
<h2>1654: learning to calculate chance</h2>
<p>In their 1654 correspondence, Blaise Pascal and Pierre de Fermat solved the “problem of points”: how do you fairly split the stakes of an interrupted game? Their answer laid the foundations of probability theory. For the first time, the future became something you could put a number on.</p>
<h2>1921: risk versus uncertainty</h2>
<p>The economist Frank Knight, in <em>Risk, Uncertainty and Profit</em>, distinguished two situations. <strong>Risk</strong>, when you know the possible outcomes and their probabilities, as with dice. <strong>Uncertainty</strong>, when you don’t. Most cyber threats belong more to the second: the attacker adapts, and history doesn’t tell the whole story.</p>
<h2>2007: the black swan</h2>
<p>Nassim Nicholas Taleb popularised the idea of the “black swan”: a rare, high-impact event that everyone finds obvious in hindsight. A major attack on a shared supplier, a global outage triggered by a simple update: our tables don’t see them coming.</p>
<h2>What this changes in practice</h2>
<ul>
<li><strong>Use the matrix as a conversation, not as the truth.</strong> A score of 12 is not “twice” a score of 6; it helps you compare and decide.</li>
<li><strong>Prepare for the unexpected rather than predict it.</strong> Tested backups, a recovery plan, crisis exercises: they help whatever the cause.</li>
<li><strong>Beware of security theatre.</strong> Bruce Schneier coined the term for measures that reassure without protecting. The question to ask: what does this measure actually prevent?</li>
</ul>
<h2>A detour through the Stoics</h2>
<p>Epictetus invited us to separate what is up to us from what is not. We control neither attackers nor the flaws published tomorrow. We do control preparation, speed of response and the quality of our decisions.</p>
<blockquote>Managing risk is not about removing uncertainty. It is about deciding clearly in spite of it.</blockquote>
`},
{
slug: 'mots-de-passe-longs',
cat: 'Science',
titre: 'Why a long password beats a complicated one',
chapo: 'A little maths is enough to see why “P@ssw0rd!” is weak and why a passphrase stands up to computers.',
outil: ['#outil-mdp', 'Test a password'],
corps: `
<h2>Entropy, in one formula</h2>
<p>For a password drawn <em>at random</em>, its strength is measured in bits of entropy: <strong>length × log₂(number of possible symbols)</strong>. Each extra bit doubles the number of guesses needed.</p>
<ul>
<li>8 random characters from the 94 keyboard symbols: about 52 bits.</li>
<li>12 random lowercase letters: about 56 bits, so stronger.</li>
<li>6 words drawn at random from a list of 7,776 (the Diceware method): about 78 bits.</li>
<li>16 random keyboard characters: about 105 bits.</li>
</ul>
<p>Length weighs more than variety: it multiplies, while variety only adds a little to each character.</p>
<h2>The trap: humans are not random</h2>
<p>The formula assumes a true random draw. “P@ssw0rd!” has a capital, a digit and a symbol, but follows rules that cracking software knows by heart: a dictionary word, obvious substitutions, a symbol at the end. Its real strength is far below what the formula suggests.</p>
<h2>What the experts recommend</h2>
<p>NIST’s SP 800-63B guideline, the international reference on authentication, recommends favouring length, not imposing composition rules (“at least one symbol”), not forcing periodic changes without reason, and rejecting passwords known to have leaked.</p>
<h2>The simple method</h2>
<ol>
<li>A password manager to generate and remember unique passwords.</li>
<li>A long, randomly chosen passphrase for the manager itself.</li>
<li>Two-factor authentication wherever possible: even a good password can leak.</li>
</ol>
`}
];

EN.CYCLE = [
 {nom:'Inventory', quoi:'List the assets (servers, workstations, applications, cloud) with their owner and how critical they are.', sortie:'An up-to-date asset list, ranked by importance.', kpi:'Share of assets covered by scans.'},
 {nom:'Discovery', quoi:'Find the vulnerabilities: scanners, vendor advisories, penetration tests, reports.', sortie:'A single, de-duplicated list of flaws.', kpi:'Scan frequency, time between publication and detection.'},
 {nom:'Prioritisation', quoi:'Combine severity (CVSS) with real-world exploitation, exposure and asset criticality.', sortie:'An ordered queue with a target deadline per flaw.', kpi:'Number of open priority flaws.'},
 {nom:'Remediation', quoi:'Fix, work around (filtering, disabling) or formally accept the risk.', sortie:'Patches applied, exceptions signed and dated.', kpi:'Average time to fix by priority.'},
 {nom:'Verification', quoi:'Rescan or test to prove the flaw is gone.', sortie:'Tickets closed on evidence.', kpi:'Reopening rate.'},
 {nom:'Steering', quoi:'Measure, report, adjust the policy and start again.', sortie:'A dashboard for management.', kpi:'Share of flaws fixed on time.'}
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
 {de:'HR Department <hr@company.example>', objet:'Reminder: annual review season', corps:'Hello everyone,\n\nAnnual reviews run until 31 January. Your managers will offer you a time slot.\nThe review guide is available on the usual intranet, under Human Resources.\n\nThe HR team', pj:'', piege:false, why:['The sender uses the company’s usual domain.','No urgency, no data requested, no link to click.','It points to a tool you already know.']},
 {de:'ParcelExpress <tracking@parcelexpress-delivery.example.info>', objet:'Your parcel is on hold: customs fee of 12.90 MAD', corps:'Your parcel no. 7781-2209 is being held at the sorting centre.\nPay the 12.90 MAD fee before tonight to stop it being returned to the sender: <span class="fake">parcelexpress-delivery.example.info/pay</span>', pj:'', piege:true, why:['A small amount is reassuring: the goal is to get your card number.','Were you really expecting a parcel from this carrier?','The domain does not match the carrier’s official website.']},
 {de:'Karim, Chief Executive <k.ceo.company@personal-mail.example>', objet:'Urgent and confidential', corps:'Hi,\n\nI’m in a meeting and can’t be reached. I need you to make a transfer of 85,000 MAD today to close an acquisition. This is strictly confidential, don’t mention it to anyone.\nI’ll send you the bank details in a moment.', pj:'', piege:true, why:['This is “CEO fraud”: authority, urgency and secrecy.','The address is a personal mailbox, not the company’s.','Any unusual transfer request is checked by phone, using a known number.']},
 {de:'CloudNote <no-reply@accounts.cloudnote.example>', objet:'New sign-in to your account', corps:'New sign-in detected from Chrome on Windows, Casablanca, today at 09:12.\n\nIf this was you, you don’t need to do anything.\nIf not, open the CloudNote app and change your password from your settings.', pj:'', piege:false, why:['The message informs you without demanding immediate action.','It contains no link: it sends you to the app you already use.','The domain matches the service.']},
 {de:'Document sharing <share@docs-cloudnote-share.example.com>', objet:'Invoice_2026 has been shared with you', corps:'A document has been shared with you.\nOpen the attachment and sign in with your work address to view it.', pj:'Invoice_2026.html', piege:true, why:['An .html attachment that asks you to “sign in” is a fake login form.','You don’t know who is sharing this document.','The domain imitates a known service with extra words.']},
 {de:'IT Support <it-support@cornpany.example>', objet:'Your mailbox is 98% full', corps:'Your mailbox quota is almost reached. New messages will be rejected.\nValidate your account to get 5 GB extra: <span class="fake">cornpany.example/quota</span>', pj:'', piege:true, why:['Look closely at the domain: “cornpany” with “rn” instead of “m”.','IT support does not ask you to “validate” an account through a link.','The technical pretext and the threat of losing messages push you to act fast.']},
 {de:'Medina Book Club <newsletter@medinaclub.example>', objet:'Our December picks', corps:'Hello,\n\nHere are the three books chosen this month, with the dates of our next meetings.\n\nYou are receiving this newsletter because you joined our club. To stop receiving it, use the unsubscribe link at the bottom of the page.', pj:'', piege:false, why:['A newsletter you signed up for, with the content you expect.','No request for money, login details or urgent action.','The unsubscribe link is a normal part of a legitimate newsletter.']}
];

EN.CHAIN = [
 {etape:'Reconnaissance', sc:'The attacker collects the names and email addresses of a small company’s accounting team from its website and social networks.', ch:['Change every password each week','Publish less information and train the team on targeted phishing','Buy a more expensive antivirus'], ok:1, ex:'You cannot stop public information being collected, but you can publish less of it and prepare the people targeted to recognise a message that knows too much.'},
 {etape:'Weaponisation', sc:'They prepare a Word document booby-trapped with a macro, disguised as an invoice.', ch:['Block macros in files from the Internet by policy','Turn off the firewall to speed up the network','Nothing: this step happens on the attacker’s side'], ok:0, ex:'The step happens on the attacker’s side, but you can make the weapon useless in advance: macros blocked by default in files from the Internet neutralise a whole family of attacks.'},
 {etape:'Delivery', sc:'The fake invoice is emailed to the accountant.', ch:['Ask the accountant to stop opening invoices','Filter email and analyse attachments in a sandbox','Get rid of email'], ok:1, ex:'Filtering and analysing attachments stops a large share of booby-trapped messages before they reach the inbox.'},
 {etape:'Exploitation', sc:'The document is opened and the macro tries to run code on the computer.', ch:['Up-to-date computers and users without administrator rights','A shorter screensaver delay','A longer Wi-Fi password'], ok:0, ex:'Updates close known flaws, and not having administrator rights sharply limits what malicious code can do.'},
 {etape:'Installation', sc:'A program installs itself to survive a restart.', ch:['Restart the computer every evening','An endpoint detection and response (EDR) solution','Change the company wallpaper'], ok:1, ex:'An EDR spots abnormal behaviour, such as a program added to startup, and can isolate the computer.'},
 {etape:'Command and control', sc:'The program contacts the attacker’s server to receive orders.', ch:['Filter outbound connections (DNS, proxy) and monitor traffic','Cut the Internet for the whole company','Add a second antivirus'], ok:0, ex:'DNS and web filtering block known malicious domains, and traffic monitoring reveals regular connections to unknown servers.'},
 {etape:'Actions on objectives', sc:'The attacker tries to copy the data, then encrypt everything to demand a ransom.', ch:['Pay the ransom quickly','Tested offline backups and a segmented network','Switch off the screens'], ok:1, ex:'Segmentation limits the spread, and tested offline backups let you restart without depending on the attacker.'}
];
