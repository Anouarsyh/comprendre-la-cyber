/* =========================================================
   ENGLISH VERSION of the content in data.js.
   Same structure and same slugs as the French version.
   If you add an article in data.js, add its translation here
   with the same slug.
   ========================================================= */
const EN = {};

EN.ARTICLES = [
{
slug: 'faux-conseiller-bancaire',
pub: '2026-12-18',
cat: 'Cybersecurity',
titre: 'Fake bank adviser: the scam call that shows your bank’s number',
chapo: 'The number on screen is your branch’s, the voice is calm, the caller knows your name. Everything looks real except one thing: your bank would never ask you for what this person is asking.',
outil: ['#jeu-phishing', 'Practise spotting rigged requests with “Phishing or not?”'],
min: 5},
{
slug: 'mettre-a-jour-ses-appareils',
pub: '2026-12-18',
cat: 'Cybersecurity',
titre: 'Updates: why you should stop putting them off',
chapo: 'Phone, computer, router, connected camera, apps: every update closes flaws that are already known. Putting it off leaves the door open to the people who know them too.',
outil: ['#outil-vulns', 'See how professionals decide which flaws to fix first'],
min: 4},
{
slug: 'wifi-public-vpn',
pub: '2026-12-18',
cat: 'Cybersecurity',
titre: 'Public Wi-Fi, VPNs and hotspots: what is really risky today',
chapo: 'For a long time the advice was simple: never use public Wi-Fi. Now that almost every website encrypts its traffic, the danger has moved. Here is what still matters, and what matters less.',
outil: ['#outil-entetes', 'See the HTTPS protections a website asks the browser for'],
min: 4},
{
slug: 'questionnaire-securite-client-assureur',
pub: '2026-12-16',
cat: 'GRC',
titre: 'Answering a security questionnaire from a client or an insurer',
chapo: 'A major client sends you fifty questions about your security, or your insurer makes the policy depend on a form. Answering well means telling the truth, being able to prove it, and turning every “no” into an action plan.',
outil: ['#outil-diagnostic', 'Take stock before you answer with the NIST CSF 2.0 self-assessment'],
min: 3},
{
slug: 'qui-garde-les-gardiens',
pub: '2026-12-16',
cat: 'Philosophy',
titre: 'Who guards the guardians? From Juvenal to admin accounts',
chapo: 'Every security setup ends up handing the keys to someone. An old Latin question, first asked about a jealous husband, sums up the problem better than many standards: who watches the watchers?',
outil: ['#outil-diagnostic', 'Take stock with the NIST CSF 2.0 self-assessment'],
min: 4},
{
slug: 'fraude-president-deepfake',
pub: '2026-12-15',
cat: 'Cybersecurity',
titre: 'CEO fraud in the deepfake era',
chapo: 'A familiar voice on the phone, a known face on a video call, an urgent and confidential transfer. Don’t try to be a fake detector: the defence is a check that no imitation can pass.',
outil: ['#jeu-phishing', 'Practise spotting rigged requests with “Phishing or not?”'],
min: 4},
{
slug: 'compte-pirate-premiere-heure',
pub: '2026-12-15',
cat: 'Cybersecurity',
titre: 'Hacked account: what to do in the first hour',
chapo: 'Password rejected, messages sent in your name, an unknown sign-in: in the minutes that follow, the order of your steps matters as much as the steps themselves.',
outil: ['#outil-mdp', 'Test the strength of your new password'],
min: 4},
{
slug: 'prompt-injection-ia',
pub: '2026-12-15',
cat: 'Cybersecurity',
titre: 'Prompt injection: securing AI assistants at work',
chapo: 'An AI assistant that reads your email and acts on your behalf can end up obeying the wrong person. Understanding prompt injection means understanding why, and how to limit what the assistant can do when it gets fooled.',
outil: ['#jeu-ia', 'Play “AI assistant: safe or trapped?”'],
min: 4},
{
slug: 'passkeys-mfa',
pub: '2026-12-15',
cat: 'Cybersecurity',
titre: 'Passkeys and phishing-resistant MFA',
chapo: 'A code sent by text message protects you from a stolen password, but not from a fake site that relays it in real time. Passkeys change the game: they refuse to work anywhere but on the real site.',
outil: ['#jeu-phishing', 'Spot fake messages with the “Phishing or not?” game'],
min: 3},
{
slug: 'sauvegarde-rancongiciel',
pub: '2026-12-15',
cat: 'Cybersecurity',
titre: 'Ransomware: the backup that actually saves you',
chapo: 'Having backups is not enough: attackers look for them and destroy them first. Here is how to keep one they can’t touch, and prove that it gets you back up and running.',
outil: ['#outil-risques', 'Add ransomware to a risk register'],
min: 3},
{
slug: 'cycle-vulnerabilites',
pub: '2026-12-15',
cat: 'Cybersecurity',
titre: 'The vulnerability management lifecycle, without the jargon',
chapo: 'Scanning is not enough. What really protects you is a loop: know what you own, find the flaws, pick the ones that matter, fix them, check, then start again.',
outil: ['#outil-vulns', 'Explore the lifecycle and calculate a priority'],
min: 2},
{
slug: 'grc-en-5-minutes',
pub: '2026-12-15',
cat: 'GRC',
titre: 'GRC in 5 minutes: governance, risk, compliance',
chapo: 'Three intimidating words, one simple idea: decide who does what, know what can go wrong, and follow the rules that apply to you.',
outil: ['#outil-risques', 'Fill in a risk register'],
min: 2},
{
slug: 'reperer-phishing',
pub: '2026-12-15',
cat: 'Cybersecurity',
titre: 'Spot a phishing email in 30 seconds',
chapo: 'Many attacks start with a simple message. Six quick checks are enough to stop most of them.',
outil: ['#jeu-phishing', 'Practice with the “Phishing or not?” game'],
min: 2},
{
slug: 'histoire-chiffrement',
pub: '2026-12-15',
cat: 'History',
titre: 'From secret messages to the HTTPS padlock: a short history of encryption',
chapo: 'From Julius Caesar to the quantum computer, cryptography is a two-thousand-year race between those who hide secrets and those who hunt for them.',
outil: ['#outil-mdp', 'Measure the strength of a password'],
min: 2},
{
slug: 'risque-incertitude',
pub: '2026-12-15',
cat: 'Philosophy',
titre: 'Risk or uncertainty? What Pascal, Knight and Taleb teach security teams',
chapo: 'Our risk matrices look precise. Philosophy and the history of ideas remind us what they cannot measure.',
outil: ['#outil-risques', 'Try the risk matrix'],
min: 2},
{
slug: 'mots-de-passe-longs',
pub: '2026-12-15',
cat: 'Science',
titre: 'Why a long password beats a complicated one',
chapo: 'A little math is enough to see why “P@ssw0rd!” is weak and why a passphrase holds its own against computers.',
outil: ['#outil-mdp', 'Test a password'],
min: 1}
];
CORPS_LIEN(EN.ARTICLES, 'en');   /* corps : articles/en/<slug>.js (lot 5 de la V3) */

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
 {de:'ParcelExpress <tracking@parcelexpress-delivery.example.info>', objet:'Your parcel is on hold: customs fee of €12.90', corps:'Your parcel no. 7781-2209 is being held at the sorting center.\nPay the €12.90 fee before tonight to stop it being returned to the sender: <span class="fake">parcelexpress-delivery.example.info/pay</span>', pj:'', piege:true, why:['A small amount is reassuring: the goal is to get your card number.','Were you really expecting a parcel from this carrier?','The domain does not match the carrier’s official website.']},
 {de:'Karim, Chief Executive <k.ceo.company@personal-mail.example>', objet:'Urgent and confidential', corps:'Hi,\n\nI’m in a meeting and can’t be reached. I need you to make a transfer of €85,000 today to close an acquisition. This is strictly confidential, don’t mention it to anyone.\nI’ll send you the bank details in a moment.', pj:'', piege:true, why:['This is “CEO fraud”: authority, urgency and secrecy.','The address is a personal mailbox, not the company’s.','Any unusual transfer request is checked by phone, using a known number.']},
 {de:'CloudNote <no-reply@accounts.cloudnote.example>', objet:'New sign-in to your account', corps:'New sign-in detected from Chrome on Windows, Casablanca, today at 09:12.\n\nIf this was you, you don’t need to do anything.\nIf not, open the CloudNote app and change your password from your settings.', pj:'', piege:false, why:['The message informs you without demanding immediate action.','It contains no link: it sends you to the app you already use.','The domain matches the service.']},
 {de:'Document sharing <share@docs-cloudnote-share.example.com>', objet:'Invoice_2026 has been shared with you', corps:'A document has been shared with you.\nOpen the attachment and sign in with your work address to view it.', pj:'Invoice_2026.html', piege:true, why:['An .html attachment that asks you to “sign in” is a fake login form.','You don’t know who is sharing this document.','The domain imitates a known service with extra words.']},
 {de:'IT Support <it-support@cornpany.example>', objet:'Your mailbox is 98% full', corps:'Your mailbox quota is almost reached. New messages will be rejected.\nValidate your account to get 5 GB extra: <span class="fake">cornpany.example/quota</span>', pj:'', piege:true, why:['Look closely at the domain: “cornpany” with “rn” instead of “m”.','IT support does not ask you to “validate” an account through a link.','The technical pretext and the threat of losing messages push you to act fast.']},
 {de:'Medina Book Club <newsletter@medinaclub.example>', objet:'Our December picks', corps:'Hello,\n\nHere are the three books chosen this month, with the dates of our next meetings.\n\nYou are receiving this newsletter because you joined our club. To stop receiving it, use the unsubscribe link at the bottom of the page.', pj:'', piege:false, why:['A newsletter you signed up for, with the content you expect.','No request for money, login details or urgent action.','The unsubscribe link is a normal part of a legitimate newsletter.']}
];

EN.CHAIN = [
 {etape:'Reconnaissance', sc:'The attacker collects the names and email addresses of a small company’s accounting team from its website and social networks.', ch:['Force every password to be changed each month','Publish less information and train the team on targeted phishing','Block access to the company website from abroad'], ok:1, ex:'You cannot stop public information being collected, but you can publish less of it and prepare the people targeted to recognise a message that knows too much. Blocking a country is useless (the attacker goes through another one), and monthly password changes are no longer recommended.'},
 {etape:'Weaponisation', stop:false, sc:'On their own side, they prepare a Word document booby-trapped with a macro, disguised as an invoice.', ch:['Block macros in files from the internet by policy','Hack back the attacker’s servers to destroy the document','Nothing direct: this step happens on the attacker’s side, so prepare for the next ones'], ok:2, ex:'This step takes place entirely on the attacker’s side: no defence acts on it directly. Blocking macros is still an excellent measure, but it works later, at delivery and when the document is opened. Hacking back is illegal (it is unauthorised access to a system) and risky. What you do here: threat intelligence, to prepare for the next steps.'},
 {etape:'Delivery', sc:'The fake invoice is emailed to the accountant.', ch:['Ask the accountant to open only PDF invoices','Filter email and analyse attachments in a sandbox','Add a “confidential” notice at the bottom of every email'], ok:1, ex:'Filtering and analysing attachments stops a large share of booby-trapped messages before they reach the inbox. A PDF can also be booby-trapped or contain a link to a fake site.'},
 {etape:'Exploitation', sc:'The document is opened and the macro tries to run code on the computer.', ch:['Up-to-date computers, internet macros blocked and users without administrator rights','Encrypt the computer’s hard drive','A longer Wi-Fi password'], ok:0, ex:'Updates close known flaws, blocked macros stop the code from starting, and not having administrator rights sharply limits what it can do. Disk encryption protects a stolen computer, not a running one that executes code.'},
 {etape:'Installation', sc:'A program installs itself to survive a restart.', ch:['Restart the computer every evening','An endpoint detection and response (EDR) solution','Back up the computer every night'], ok:1, ex:'An EDR spots abnormal behaviour, such as a program added to startup, and can isolate the computer. Restarting is useless: the program is designed precisely to survive a restart. A backup helps you rebuild, not detect.'},
 {etape:'Command and control', sc:'The program contacts the attacker’s server to receive orders.', ch:['Filter outbound connections (DNS, proxy) and monitor traffic','Block all inbound traffic at the firewall','Add a second antivirus on every computer'], ok:0, ex:'It is the infected computer that calls the attacker: the connection is outbound, so blocking inbound traffic does not see it. DNS and web filtering block known malicious domains, and traffic monitoring reveals regular connections to unknown servers.'},
 {etape:'Actions on objectives', sc:'The attacker first copies the data out, then encrypts everything and threatens to publish the data if the ransom is not paid.', ch:['Tested offline backups: that is enough','Watch for abnormal data transfers, keep less data, segment the network and have tested offline backups','Pay the ransom to prevent publication'], ok:1, ex:'This is “double extortion”: backups let you restart, but they do not stop the stolen data being published. You also need to spot abnormal outbound volumes, keep only the data you need and segment the network to limit the spread. Paying guarantees neither the return nor the deletion of the data.'}
];
/* lot F6 : textes d'interface anglais sortis d'ui-text.js (seuls tools et games y restent, complétés par app.js) : chargés seulement
   en anglais, avant le premier affichage (app.js, needEn) ; une clé déjà posée par app.js ou un module garde sa valeur. */
const EN_UI = {
  nav:['Articles','Tools','Games','About','Contact'], footNote:'Personal content, for learning purposes. All examples are fictional.', footBase:'Handmade, no trackers, no cookies', top:'Back to top ↑', theme:'Change the display', langLbl:'Language', loading:'Loading…',
  sep:': ', oC:'Understand', oP:'Practise', read:'Read', min:'min', open:'Open', all:'All',
  heroA:'Cybersecurity,', heroB:'without the fog.',
  allArt:'All articles',
  contactMe:'Contact me',
  artT:'Articles', artL:'Cybersecurity, GRC, and a few detours through history, philosophy and science.',
   next:'Next article',
  toolsK:'Toolbox', toolsT:'Tools', toolsL:'Simple tools to practise with. Everything runs in your browser: nothing is sent.',
  gamesK:'Learn by playing', gamesT:'Games and simulations', gamesL:'A few minutes to train the right reflexes.',
  rK:'GRC tool', rT:'Risk register and matrix', rL:'Add a risk, rate its likelihood and impact from 1 to 5: it lands on the matrix. Your data stays in your browser.',
  levels:['Critical','High','Moderate','Low'],
  vL:'Click a step to see what it produces, then test prioritisation on a sample queue.',
  pT:'Password strength', pL:'Type a password to see its entropy and the average time needed to guess it. The calculation runs in your browser: nothing is sent or stored.',
  pTime:'Average time to guess it, depending on storage:', crack:[['md5','MD5 (obsolete, unsalted)','150 billion / s'],['sha256','SHA-256 (fast, not advised alone)','20 billion / s'],['bcrypt10','bcrypt, cost 10 (recommended)','5,000 / s']], crackSrc:'Rounded speeds for an RTX 4090 card, measurements published on the hashcat forum (December 2022); bcrypt scaled from the measured cost 5 to cost 10.', 
  dur:{lt1:'less than a second', univ:'longer than the age of the universe', u:['billion years','million years','years','days','hours','minutes','seconds']},
  phT:'Phishing or not?', phL:'Email, text message, QR code or approval request: decide whether it is legitimate or a trap. Two levels, Beginner and Pro; the companies and addresses are fictional.',
  phPerfect:'Flawless. Your reflexes are solid.', phLow:'Fraudsters are skilled: reread the phishing article and play again.',
  again:'Play again', readArticle:'Read the article', from:'From:', att:'Attachment:', legit:'Legitimate', phish:'Phishing',
  right:'Correct', wrong:'Missed', wasPh:'it was phishing', wasOk:'it was a legitimate email', nextMail:'Next email', myScore:'See my score',
  chT:'Stop the attack chain', chL:'A fictional small business is targeted. At each of the seven steps of the attack chain, choose the most useful defence.',
  chOkSr:': good defence', chKoSr:': defence missed', chSrc:'The seven steps follow the “Cyber Kill Chain” (Lockheed Martin, 2011). The last step follows CISA’s #StopRansomware Guide (2023): ransomware groups often steal data as well as encrypting it, then threaten to publish it (double extortion).',
  chLost:'The attack went all the way. Play again to find the right defences.', chWon:(n,e)=>`With your choices, the attack could have been stopped as early as step ${n} (${e}). Each extra good defence is a second chance: that is defence in depth.`,
  chStep:(n,e)=>`Step ${n}: ${e}`, chGood:'Good defence.', chBad:'That wasn’t the best choice.', chAns:'The answer:', chNext:'Next step', chEnd:'See the result',
  abK:'About',
  abDom:'Areas', abDomL:['Governance, risk and compliance (GRC): risk register, security policies, ISO 27001 preparation.','Vulnerability management: organising the lifecycle, prioritisation, indicators.','Awareness: phishing, passwords, everyday good practice.','Artificial intelligence: automating repetitive tasks and using AI safely in security.'],
  abNote:'The content of this site is personal and does not represent any organisation.',
  coK:'Contact', coT:'Contact me', coL:'A question about an article, a tool or a game, a mistake to report, an idea for a topic: write to me.',
  coSoon:'Contact details are coming soon.', coTips:'For a useful exchange', coTipsL:['The page concerned: article, tool or game.','Your question, or what you noticed.','No sensitive data: no passwords, no confidential information.'],
  nfK:'Oops', nfT:'Page not found', home:'Back to home',
  /* lot 6 de la V3 : textes anglais du gabarit des outils dans v3/outil.js (chargé sur les seules pages d'outil) */
};
/* lot F6 : compléments anglais venus de app.js (même ordre ; le dernier l’emporte) */
Object.assign(EN_UI,
{
  themes:[['light','Light','Ivory background, ink text'],['dark','Dark','Ink background, ivory text']], themeLbl:'Display',
  gEdu:'Thinking games', gFun:'Just for fun',
  fun:[['jeu-morpion','Tic-tac-toe against the machine','Three levels, from beginner to unbeatable. Can you at least get a draw?'],['jeu-serpent','Data snake','Collect the data packets, avoid the firewalls and your own tail.'],['jeu-code','Code breaker','Find the secret 4-digit code in 8 tries, guided by the clues.'],['jeu-memoire','Security memory','Find the pairs of security symbols in as few moves as possible.']]},
{ thAuto:['Auto (system)', now => `Follows your device setting (${now} right now)`] },
{
  skip:'Skip to content', navLbl:'Sections', tabLbl:'Main navigation', crumbLbl:'Breadcrumb', crumbHome:'Home',
  relK:'Related content', typ:{article:'Article', tool:'Tool', game:'Game', page:'Page'},
  prevItem:'Previous', nextItem:'Next',
  nfL:'The address may have changed, or the link has a typo. Here are the site’s sections.',
  fSite:'The site', fAbout:'About', fContact:'Contact', navGl:'Glossary', navMemo:'Cheat sheets'
},
{fLegal:'Legal notice', fPrivacy:'Privacy', fLegalLbl:'Legal information'},
{
  errK:'Error', errT:'This page could not be displayed', errL:'Something went wrong while displaying it. Reload the page; if the problem persists, go back to the home page.', errReload:'Reload the page',
  fbQ:'Was this page helpful?', fbYes:'Yes', fbNo:'No, something is missing', fbNote:'Opens a public form on GitHub (account needed). This site sends nothing.',
  fbPage:'Page', fbLang:'Language',
  fbBodyYes:'What helped you (optional):', fbBodyNo:'What is missing or unclear:',
  fbPrivate:'This message will be public: do not include any personal data (name, email, password, details about your organisation).',
  topicBody:'What you would like to understand about this topic (optional):'
},
{nv:['Home','Understand','Practise','Games','Help'], aysL:'AYS signature', menuO:'Open the menu', menuC:'Close the menu', drLbl:'Menu', srchV:'Search…', srchL:'Search the site', skipS:'Skip to search',
  updOn:'Updated', nextC:'Next up', fRes:'Resources', fFeed:'Article feed', fAll:'All content, without JavaScript', uK:'Section', uAll:'See all', uVue:'Overview', uAide:'Help: it’s happening to me now',
  uC:['Understand', 'Read, learn, remember: short, sourced content, without jargon.', [['articles', 'Articles and guides', 'Short, sourced articles, without jargon.'], ['debuter', 'Learning path', 'Eight steps to get started, in order.'], ['fiches', 'Cheat sheets', 'The essentials of a topic on one page, to print.'], ['glossaire', 'Glossary', 'Cyber words, explained simply.']]],
  uP:['Practise', 'Try, train, play: everything runs in your browser, nothing is sent.', [['outils', 'Tools', 'Tools that run in your browser.'], ['jeux-divertissement', 'Just for fun', 'Reflexes, logic and words: thirteen games to take a break.'], ['jeux-reflexion', 'Thinking games', 'Investigate, decide, simulate: nine cyber situations.'], ['outils/o-labos', 'Labs', 'Hands-on: passwords, defences in 3D.']]]},
{
  oD:'Discover',
  hLead:'Simple steps to protect your accounts, spot scams and know what to do if something happens, without jargon.',
  hGo:'Start the path', hGoOn:(n, m) => `Pick up the path · step ${n} of ${m}`, hHelp:'It’s happening to me now',
  hTrust:'No account, no tracker: everything happens in your browser.',
  hK:'Personal content, for learning purposes',
  uLbl:'The two sections', uGo:n => `Explore the ${n} section`, uSt:['articles', 'learning path steps', 'tools', 'games and simulations'],
  eT:'Four steps forward',
  eL:[['Discover', 'Three questions to find where to start.', 'accueil/h-q'], ['Understand', 'Short, sourced articles, read in a few minutes.', 'comprendre'], ['Experiment', 'The tool or game that goes with it, right after reading.', 'pratiquer'], ['Master', 'A quiz at the end of each article, then the simulations.', 'pratiquer/simulations']],
  sT:'Worth reading', sAll:'All articles', prT:'Ready to practise', prL:'Two tools and three games to start with. Everything happens in your browser.', pAll:'All of Practise', LV:['Beginner', 'Intermediate', 'Advanced'],
  qT:'Where should I start?', qL:'Three questions, one suggestion. Your answers stay on this page: nothing is sent or saved.',
  qs:[['What brings you here?', ['Something is happening to me right now', 'I want to pick up good habits', 'I work in IT or security']], ['How much time do you have?', ['A few minutes', 'About an hour']], ['You would rather…', ['Read', 'Try a tool', 'Play']]],
  qWait:'Answer the questions: the suggestion appears here.', qMore:'One more question and the suggestion appears.', qK:'Our suggestion', qReset:'Clear my answers',
  qWhy:{aide:'The urgent situations, with the steps to take in order.', path:'Eight short steps, in order, about an hour.', easy:'A first Beginner-level piece, done in a few minutes.', pro:'For professionals: an Intermediate or Advanced piece.'},
  qPath:'The Start here path', qAide:'Help: it’s happening to me now', dAboutH:n => `about ${n} min`
});
EN_UI.fun.push(['jeu-cablage','Patch the network','Turn the cables to connect every device to the router. A grid that can always be solved, from 4 × 4 to 6 × 6.'],
 ['jeu-cesar','Caesar wheel','Turn the cipher wheel until the security tip reads clearly. Fewer turns, more points.'],
 ['jeu-bits','Bit by bit','Flip eight switches to write a number in binary. Relax in Zen mode or race a 60-second clock.']);
EN_UI.fun.push(['jeu-mots-meles','Cyber word search','Find the glossary words hidden in the grid. Each word you find shows its definition.']);
EN_UI.fun.push(['jeu-pixels','Hidden pixels','Fill in the squares shown by the row and column numbers: a security icon appears.']);
EN_UI.fun.push(['jeu-parefeu','Firewall rush','You are the firewall: let packets through or block them by the current rule.']);
EN_UI.fun.push(['jeu-mot','Mystery word of the day','A glossary word to find in six tries, the same for everyone that day.']);
EN_UI.fun.push(['jeu-lumi','Lumi and the relay tower','Platformer: guide a glowing probe to the top of a radio tower, past session keys and glitches.'],['jeu-faisceau','Beam','A free-roaming snake, no grid: collect packets, dodge the firewalls of an arena that keeps closing in.']);
if (typeof UI_TEXT !== 'undefined') for (const k in EN_UI) if (!(k in UI_TEXT.en)) UI_TEXT.en[k] = EN_UI[k];
/* lot F7 : la liste anglaise des jeux pédagogiques est dans ui-text.js (complétée par app.js) */
if (typeof UI_TEXT !== 'undefined' && !UI_TEXT.en.games.some(x => x[0] === 'jeu-maison')) UI_TEXT.en.games.push(['jeu-maison','My digital home','Six rooms, fifteen risky settings: fix them one by one and the home lights up, room after room.']);
if (typeof UI_TEXT !== 'undefined' && !UI_TEXT.en.games.some(x => x[0] === 'jeu-crise')) UI_TEXT.en.games.push(['jeu-crise','Crisis cell','Ransomware hits a fictional small business: seven hours, one decision per hour, an explained debrief.']);
if (typeof UI_TEXT !== 'undefined' && !UI_TEXT.en.games.some(x => x[0] === 'jeu-fraude')) UI_TEXT.en.games.push(['jeu-fraude','Defuse the fraud','A fake call demands a transfer or a code: apply the call-back rule. Alone, or as two players on two screens.']);
