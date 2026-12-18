/* =========================================================
   Compléments des articles : « L'essentiel en 3 points » et sources.
   Clé = slug de l'article. Version française (fr) et anglaise (en).
   ========================================================= */
const EXTRAS = {
 fr: {
  'faux-conseiller-bancaire': {
   pts: ['Le numéro affiché, la voix assurée et les détails qu’il connaît ne prouvent rien : le numéro peut être usurpé et vos données récupérées avant l’appel.',
         'Votre banque ne vous demandera jamais un code reçu par SMS, de valider une opération, de virer votre argent vers un « compte sécurisé » ni de remettre votre carte.',
         'Au moindre doute, raccrochez et rappelez vous-même le numéro de votre carte ou de votre application. Si c’est trop tard : banque, preuves, plainte.'],
   src: ['Cybermalveillance.gouv.fr, fiche réflexe « Que faire en cas de fraude au faux conseiller bancaire ? » (mise à jour du 7 mai 2026).',
         'Banque de France, Observatoire de la sécurité des moyens de paiement, communiqué du 27 janvier 2026 sur la fraude au premier semestre 2025.',
         'Arcep, fiche pratique « Usurpation de numéro de téléphone fixe ou mobile : que dois-je faire ? » (mise à jour du 9 mars 2026).',
         'Cour de cassation, chambre commerciale, 23 octobre 2024, n° 23-16.267 : client trompé par usurpation du numéro de sa banque, négligence grave non retenue.',
         'FTC (États-Unis), « Got a call about fraud activity on your bank account? It could be a scammer » (juillet 2024).']
  },
  'mettre-a-jour-ses-appareils': {
   pts: ['Une mise à jour referme des failles déjà connues : la repousser laisse la porte ouverte à ceux qui les connaissent aussi.',
         'Activez l’automatique partout, et pensez aux oubliés : box et routeur, objets connectés, applications que vous n’utilisez plus.',
         'Vérifiez la durée de support avant d’acheter, isolez ou remplacez ce qui n’est plus suivi, et n’installez une mise à jour que depuis les réglages ou le magasin officiel.'],
   src: ['Cybermalveillance.gouv.fr, « Pourquoi et comment bien gérer ses mises à jour ? » (mise à jour du 26 novembre 2026).',
         'CISA (États-Unis), « Update Software », campagne Secure Our World.',
         'NCSC (Royaume-Uni), « Smart devices: using them safely in your home » (relu en février 2024).',
         'Commission européenne, « Cyber Resilience Act » et résumé du règlement : entrée en vigueur le 10 décembre 2024, obligations principales à partir du 11 décembre 2027.']
  },
  'wifi-public-vpn': {
   pts: ['Avec HTTPS presque partout, un Wi-Fi public ne permet plus de lire facilement vos échanges : le risque principal est d’être mené vers une fausse page.',
         'Vérifiez le nom du réseau, ne passez jamais outre un avertissement de certificat et coupez la connexion automatique.',
         'Le VPN ajoute une couche sur un réseau inconnu, sans rendre anonyme ni protéger du phishing ; le partage de connexion de votre téléphone est souvent le choix le plus simple.'],
   src: ['FTC (États-Unis), « Are Public Wi-Fi Networks Safe? What You Need To Know » (2026).',
         'CNIL, « Utiliser un Wi-Fi public ? Voici 4 précautions à prendre… » (2017).',
         'Cybermalveillance.gouv.fr, « Protéger ses appareils mobiles » (mise à jour du 18 mai 2026).',
         'NCSC (Royaume-Uni), Device security guidance, « Virtual Private Networks (VPNs) ».']
  },
  "questionnaire-securite-client-assureur": {"pts":["Clients et assureurs posent presque toujours les mêmes questions : double authentification, sauvegardes hors ligne testées, correctifs, plan d’incident, prestataires.","Vérifiez avant de cocher et joignez des preuves sans secret : un « oui » engage, surtout devant un assureur.","Un « non » avec une date et un responsable vaut mieux qu’un faux « oui », et devient votre plan d’action."],"src":["Association of British Insurers (ABI), « Buying cyber insurance » : liste type des questions posées par les assureurs avant de couvrir le risque cyber.","Directive (UE) 2022/2555 (NIS 2), article 21, paragraphe 2, point d) : sécurité de la chaîne d’approvisionnement.","ISO/IEC 27001:2022, annexe A, mesures 5.19 à 5.22 : sécurité de l’information dans les relations avec les fournisseurs.","Code des assurances (France), articles L113-2, L113-8 et L113-9 : obligation de déclaration exacte, fausse déclaration intentionnelle et inexactitude non intentionnelle.","Cloud Security Alliance, « What is CAIQ? » : le questionnaire CAIQ v4, 261 questions liées à la Cloud Controls Matrix."]},
  "qui-garde-les-gardiens": {"pts":["La question de Juvénal, née d’une satire sur la jalousie, reste celle de toute sécurité : un contrôle confié à une seule personne ne vaut que ce que vaut sa loyauté.","Platon misait sur le caractère des gardiens ; la sécurité moderne y ajoute l’organisation : séparation des tâches, moindre privilège, double validation.","Des journaux que l’administrateur ne peut pas effacer, et un accès d’urgence surveillé, évitent qu’un seul compte, honnête ou volé, puisse tout faire en silence."],"src":["Juvénal, Satires, VI, v. 346-348 (passage dit « d’Oxford », manuscrit découvert en 1899 ; authenticité discutée).","Platon, La République, livre III : l’ivresse des gardiens (403e), leur mise à l’épreuve et leur renoncement à la propriété.","NIST SP 800-53 rév. 5 (2020) : mesures AC-3(2) double autorisation, AC-5 séparation des tâches, AC-6 moindre privilège, AU-9 protection des journaux.","ANSSI, « Recommandations relatives à l’administration sécurisée des systèmes d’information », guide ANSSI-PA-022, version 3.0 (mai 2021).","Microsoft Learn, « Manage emergency access accounts in Microsoft Entra ID » : recommandations sur les comptes d’accès d’urgence."]},
  'fraude-president-deepfake': {
   pts: ['Une voix ou un visage peuvent désormais être imités : les reconnaître ne prouve plus l’identité de l’interlocuteur.',
         'La parade n’est pas de repérer le faux, mais de vérifier par un canal connu à l’avance : rappel sur le numéro de l’annuaire, double validation, mot de code.',
         'Si le virement est parti, chaque minute compte : banque d’abord, preuves conservées, plainte au plus vite.'],
   src: ['Gartner, « Gartner Survey Finds 41% of CISOs Reported At Least One Social Engineering Incident Involving a Deepfake in the Past 12 Months », communiqué du 22 septembre 2026.',
         'FBI, Internet Crime Complaint Center (IC3), « 2025 IC3 Annual Report », publié en avril 2026.',
         'Cybermalveillance.gouv.fr, rapport d’activité 2025 « Au cœur de l’action cyber 2025 » et communiqué du 26 mars 2026 sur les tendances de la menace.',
         'Cybermalveillance.gouv.fr, fiche réflexe « La fraude au virement bancaire (FOVI) ou au faux ordre de virement » (mise à jour du 14 octobre 2026).']
  },
  'compte-pirate-premiere-heure': {
   pts: ['Agir depuis un appareil sain, puis reprendre la main et changer le mot de passe partout où il servait.',
         'Fermer les portes laissées par l’attaquant : sessions ouvertes, adresse et numéro de récupération, règles de transfert de la messagerie.',
         'Activer une double authentification résistante au phishing, prévenir ses contacts, garder les preuves et signaler (17Cyber, plainte).'],
   src: ['Cybermalveillance.gouv.fr, fiche réflexe « Piratage de compte, que faire ? » (mise à jour du 5 novembre 2026).',
         'Cybermalveillance.gouv.fr, rapport d’activité 2025 « Au cœur de l’action cyber 2025 » (mars 2026).',
         'Gouvernement, « 17Cyber, guichet unique pour les victimes de cybermalveillance », info.gouv.fr (18 décembre 2024).',
         'Gendarmerie nationale, « 17Cyber, le réflexe cyber pour tous », Gendinfo (2 avril 2026).']
  },
  'cycle-vulnerabilites': {
   pts: ['On ne protège que ce qu’on connaît : tout commence par un inventaire à jour des actifs et de leurs responsables.',
         'La note CVSS ne suffit pas : l’exploitation réelle, l’exposition et la criticité de l’actif décident de la vraie priorité.',
         'Une faille n’est fermée que lorsqu’un nouveau scan prouve qu’elle a disparu, et le délai réel se mesure chaque mois.'],
   src: ['NIST SP 800-40 rév. 4 (2022) : guide de planification de la gestion des correctifs en entreprise.',
         'FIRST, spécification CVSS v4.0 (2023) : comment se calcule la note de gravité.',
         'CISA, catalogue « Known Exploited Vulnerabilities » (KEV) : les failles dont l’exploitation est avérée.',
         'FIRST, modèle EPSS : la probabilité qu’une faille soit exploitée dans les 30 jours.']
  },
  'grc-en-5-minutes': {
   pts: ['La gouvernance fixe le cap et les responsabilités, la gestion des risques choisit où agir, la conformité prouve qu’on fait ce qu’on dit.',
         'Un risque se décrit par un scénario, une probabilité, un impact et un propriétaire, pas par une impression.',
         'Les référentiels (ISO 27001, NIST CSF) servent de carte : on les adapte à sa taille, on ne les recopie pas.'],
   src: ['ISO/IEC 27001:2022 : exigences d’un système de management de la sécurité de l’information.',
         'ISO/IEC 27005:2022 : recommandations pour la gestion des risques de sécurité de l’information.',
         'NIST Cybersecurity Framework 2.0 (2024) : la fonction « Gouverner » rejoint les cinq fonctions historiques.']
  },
  'reperer-phishing': {
   pts: ['Un email piégé joue presque toujours sur l’urgence, la peur ou l’appât du gain.',
         'L’adresse réelle de l’expéditeur et la destination du lien comptent plus que le logo et la mise en page.',
         'En cas de doute, on vérifie par un autre canal connu, et on signale le message plutôt que de le supprimer en silence.'],
   src: ['Cybermalveillance.gouv.fr : fiche réflexe sur l’hameçonnage.',
         'CISA, NSA, FBI et MS-ISAC, « Phishing Guidance: Stopping the Attack Cycle at Phase One » (2023).',
         'FTC (autorité américaine de protection des consommateurs), « How To Recognize and Avoid Phishing Scams » : les signes d’un message piégé et la vérification par un canal connu.']
  },
  'histoire-chiffrement': {
   pts: ['Des substitutions antiques à la machine Enigma, chaque méthode est tombée quand on a trouvé une régularité à exploiter.',
         'En 1976, la cryptographie à clé publique a résolu le problème de l’échange de clé entre inconnus.',
         'La prochaine étape est déjà là : des algorithmes conçus pour résister aux futurs ordinateurs quantiques.'],
   src: ['Simon Singh, « Histoire des codes secrets » (1999).',
         'Whitfield Diffie et Martin Hellman, « New Directions in Cryptography » (1976).',
         'NIST, normes FIPS 203, 204 et 205 (2024) : premiers algorithmes post-quantiques standardisés.']
  },
  'risque-incertitude': {
   pts: ['Le risque se calcule quand on connaît les probabilités ; l’incertitude, elle, ne se laisse pas chiffrer.',
         'Les événements rares et extrêmes pèsent souvent plus que tout ce qu’un tableau de probabilités avait prévu.',
         'Face à l’incertitude, on mise sur la capacité à encaisser et à se relever : sauvegardes, plans de continuité, marges.'],
   src: ['Frank Knight, « Risk, Uncertainty and Profit » (1921).',
         'Nassim Nicholas Taleb, « Le Cygne noir » (2007).',
         'ISO 31000:2018 : lignes directrices pour le management du risque.']
  },
  'mots-de-passe-longs': {
   pts: ['La longueur bat la complexité : chaque caractère ajouté multiplie l’effort de l’attaquant.',
         'Une phrase de passe de plusieurs mots au hasard est à la fois solide et facile à retenir.',
         'Un gestionnaire de mots de passe et la double authentification font plus que n’importe quelle règle de composition.'],
   src: ['NIST SP 800-63B, révision 4 (2025) : recommandations sur l’authentification et le cycle de vie des mots de passe.',
         'OWASP Application Security Verification Standard (ASVS), chapitre consacré à l’authentification.',
         'ANSSI, recommandations relatives à l’authentification multifacteur et aux mots de passe (2021).']
  },
  'prompt-injection-ia': {
   pts: ['Pour un modèle de langage, consignes et données sont le même texte : une instruction cachée dans un email ou une page web peut être suivie.',
         'Le risque grimpe quand un assistant réunit données privées, contenu extérieur et moyen d’envoyer ou d’agir.',
         'On ne peut pas empêcher toute injection : on limite ce que l’assistant peut faire (moindre privilège, validation humaine, sorties filtrées, journaux).'],
   src: ['OWASP, « Top 10 for LLM Applications » (édition 2025) : l’injection de prompt y figure au premier rang.',
         'NIST AI 100-2 E2025, « Adversarial Machine Learning: A Taxonomy and Terminology of Attacks and Mitigations » (2025).',
         'ANSSI, « Recommandations de sécurité pour un système d’IA générative » (2024).',
         'NCSC britannique, CISA et partenaires, « Guidelines for Secure AI System Development » (2023).']
  },
  'passkeys-mfa': {
   pts: ['Un code reçu par SMS ou dans une application peut être relayé en direct par un faux site : la MFA classique n’arrête pas le phishing moderne.',
         'Une passkey est liée au domaine du vrai site : sur une imitation, elle ne répond tout simplement pas.',
         'La sécurité d’un compte se joue aussi à la récupération : deux authentificateurs, et un support qui vérifie vraiment l’identité.'],
   src: ['W3C, recommandation « Web Authentication » (WebAuthn), et spécifications FIDO2 de la FIDO Alliance.',
         'CISA, « Implementing Phishing-Resistant MFA » (2022).',
         'NIST SP 800-63B, révision 4 (2025) : authentificateurs résistants au phishing et passkeys synchronisées.',
         'ANSSI, recommandations relatives à l’authentification multifacteur et aux mots de passe (2021).',
         'FBI et CISA, avis conjoint AA23-320A « Scattered Spider » (novembre 2023) : le support informatique de grandes entreprises poussé à réinitialiser mots de passe et double authentification.']
  },
  'sauvegarde-rancongiciel': {
   pts: ['Les attaquants cherchent les sauvegardes avant de chiffrer : il faut au moins une copie hors ligne ou immuable.',
         'La règle 3-2-1-1-0 résume l’essentiel : trois copies, deux supports, une hors site, une intouchable, zéro erreur à la restauration.',
         'Seule une restauration testée et chronométrée prouve qu’on saura redémarrer.'],
   src: ['ANSSI et ministère de la Justice, « Attaques par rançongiciels, tous concernés : comment les anticiper et réagir en cas d’incident ? » (2020).',
         'CISA et MS-ISAC, « #StopRansomware Guide » (mise à jour de 2023).',
         'NIST IR 8374, « Ransomware Risk Management: A Cybersecurity Framework Profile » (2022).',
         'Sophos, « The State of Ransomware 2024 » : enquête annuelle auprès d’organisations touchées.']
  }
 },
 en: {
  'faux-conseiller-bancaire': {
   pts: ['The number on screen, the confident voice and the details the caller knows prove nothing: the number can be spoofed and your data gathered before the call.',
         'Your bank will never ask for a code you received by text, ask you to approve a transaction, move your money to a “safe account” or hand over your card.',
         'If in doubt, hang up and call back yourself on the number on your card or in your app. If it is too late: bank, evidence, police report.'],
   src: ['Cybermalveillance.gouv.fr, checklist on fake bank adviser fraud, updated 7 May 2026 (in French).',
         'Banque de France, Payment Security Observatory, press release of 27 January 2026 on fraud in the first half of 2025 (in French).',
         'Arcep, “Usurpation de numéro de téléphone fixe ou mobile : que dois-je faire ?”, updated 9 March 2026 (in French).',
         'French Court of Cassation, commercial chamber, 23 October 2024, No. 23-16.267: customer fooled by a spoofed bank number, gross negligence not found (in French).',
         'US Federal Trade Commission, “Got a call about fraud activity on your bank account? It could be a scammer” (July 2024).']
  },
  'mettre-a-jour-ses-appareils': {
   pts: ['An update closes flaws that are already known: putting it off leaves the door open to the people who know them too.',
         'Turn on automatic updates everywhere, and remember the forgotten ones: router, connected devices, apps you no longer use.',
         'Check the support period before buying, isolate or replace what is no longer supported, and only install updates from settings or the official store.'],
   src: ['Cybermalveillance.gouv.fr, “Pourquoi et comment bien gérer ses mises à jour ?”, updated 26 November 2026 (in French).',
         'CISA, “Update Software”, Secure Our World campaign.',
         'UK National Cyber Security Centre (NCSC), “Smart devices: using them safely in your home” (reviewed February 2024).',
         'European Commission, “Cyber Resilience Act” and summary of the regulation: in force since 10 December 2024, main obligations from 11 December 2027.']
  },
  'wifi-public-vpn': {
   pts: ['With HTTPS almost everywhere, public Wi-Fi no longer lets people easily read your traffic: the main risk is being led to a fake page.',
         'Check the network name, never click through a certificate warning, and turn off automatic connection.',
         'A VPN adds a layer on an unknown network but neither makes you anonymous nor protects you from phishing; your phone’s hotspot is often the simplest choice.'],
   src: ['US Federal Trade Commission, “Are Public Wi-Fi Networks Safe? What You Need To Know” (2026).',
         'CNIL, “Utiliser un Wi-Fi public ? Voici 4 précautions à prendre…” (2017, in French).',
         'Cybermalveillance.gouv.fr, “Protéger ses appareils mobiles”, updated 18 May 2026 (in French).',
         'UK National Cyber Security Centre (NCSC), Device security guidance, “Virtual Private Networks (VPNs)”.']
  },
  "questionnaire-securite-client-assureur": {"pts":["Clients and insurers almost always ask the same things: two-factor authentication, tested offline backups, patching, an incident plan, suppliers.","Check before you tick and attach evidence that reveals no secrets: a “yes” binds you, especially with an insurer.","A “no” with a date and an owner beats a false “yes”, and it becomes your action plan."],"src":["Association of British Insurers (ABI), “Buying cyber insurance”: sample questions insurers ask before covering cyber risk.","Directive (EU) 2022/2555 (NIS 2), Article 21(2)(d): supply chain security.","ISO/IEC 27001:2022, Annex A, controls 5.19 to 5.22: information security in supplier relationships.","French Insurance Code (Code des assurances), Articles L113-2, L113-8 and L113-9: duty to declare accurately, intentional false statements and unintentional inaccuracies.","Cloud Security Alliance, “What is CAIQ?”: the CAIQ v4 questionnaire, 261 questions tied to the Cloud Controls Matrix."]},
  "qui-garde-les-gardiens": {"pts":["Juvenal’s question, born in a satire about jealousy, is still the question for all security: a control entrusted to one person is only as good as that person’s loyalty.","Plato relied on the guardians’ character; modern security adds organization: separation of duties, least privilege, dual approval.","Logs that administrators cannot erase, and a monitored emergency account, keep any single account, honest or stolen, from doing everything quietly."],"src":["Juvenal, Satires, VI, lines 346–348 (the “Oxford” passage, from a manuscript found in 1899; authenticity debated).","Plato, Republic, Book III: guardians and drunkenness (403e), how they are tested, and their renouncing of property.","NIST SP 800-53 Rev. 5 (2020): controls AC-3(2) dual authorization, AC-5 separation of duties, AC-6 least privilege, AU-9 protection of audit information.","ANSSI (France), “Recommandations relatives à l’administration sécurisée des systèmes d’information” (secure administration of IT systems), guide ANSSI-PA-022, version 3.0 (May 2021).","Microsoft Learn, “Manage emergency access accounts in Microsoft Entra ID”: guidance on emergency access accounts."]},

  'fraude-president-deepfake': {
   pts: ['A voice or a face can now be imitated: recognising them no longer proves who you are talking to.',
         'The defence isn’t spotting the fake but checking through a channel known in advance: calling back the directory number, two-person approval, a code word.',
         'If the money has gone, every minute counts: bank first, keep the evidence, report it as soon as possible.'],
   src: ['Gartner, “Gartner Survey Finds 41% of CISOs Reported At Least One Social Engineering Incident Involving a Deepfake in the Past 12 Months”, press release, 22 September 2026.',
         'FBI Internet Crime Complaint Center (IC3), “2025 IC3 Annual Report”, published April 2026.',
         'Cybermalveillance.gouv.fr, 2025 activity report and press release of 26 March 2026 on threat trends (in French).',
         'Cybermalveillance.gouv.fr, checklist on transfer fraud (FOVI), updated 14 October 2026 (in French).']
  },
  'compte-pirate-premiere-heure': {
   pts: ['Act from a clean device, then take back control and change the password everywhere it was used.',
         'Close the doors the attacker left open: active sessions, recovery email and phone number, email forwarding rules.',
         'Turn on phishing-resistant two-step verification, warn your contacts, keep the evidence and report it (17Cyber, police).'],
   src: ['Cybermalveillance.gouv.fr, “Piratage de compte, que faire ?” checklist, updated 5 November 2026 (in French).',
         'Cybermalveillance.gouv.fr, 2025 activity report (March 2026, in French).',
         'French government, “17Cyber, guichet unique pour les victimes de cybermalveillance”, info.gouv.fr, 18 December 2024 (in French).',
         'Gendarmerie nationale, “17Cyber, le réflexe cyber pour tous”, Gendinfo, 2 April 2026 (in French).']
  },
  'cycle-vulnerabilites': {
   pts: ['You can only protect what you know about: everything starts with an up-to-date inventory of assets and their owners.',
         'The CVSS score is not enough: real-world exploitation, exposure and asset criticality decide the true priority.',
         'A flaw is only closed once a new scan proves it is gone, and real fix times are measured every month.'],
   src: ['NIST SP 800-40 rev. 4 (2022): guide to enterprise patch management planning.',
         'FIRST, CVSS v4.0 specification (2023): how the severity score is calculated.',
         'CISA Known Exploited Vulnerabilities (KEV) catalog: flaws with confirmed exploitation in the wild.',
         'FIRST EPSS model: the probability that a flaw is exploited within 30 days.']
  },
  'grc-en-5-minutes': {
   pts: ['Governance sets direction and responsibilities, risk management chooses where to act, compliance proves you do what you say.',
         'A risk is described by a scenario, a likelihood, an impact and an owner, not by a feeling.',
         'Frameworks (ISO 27001, NIST CSF) are maps: you adapt them to your size rather than copying them word for word.'],
   src: ['ISO/IEC 27001:2022: requirements for an information security management system.',
         'ISO/IEC 27005:2022: guidance on managing information security risks.',
         'NIST Cybersecurity Framework 2.0 (2024): the “Govern” function joins the five original functions.']
  },
  'reperer-phishing': {
   pts: ['A phishing email almost always plays on urgency, fear or the promise of a reward.',
         'The sender’s real address and where the link really goes matter more than the logo and layout.',
         'When in doubt, check through another channel you know, and report the message rather than quietly deleting it.'],
   src: ['Cybermalveillance.gouv.fr (France): phishing quick guide.',
         'CISA, NSA, FBI and MS-ISAC, “Phishing Guidance: Stopping the Attack Cycle at Phase One” (2023).',
         'FTC (US consumer protection agency), “How To Recognize and Avoid Phishing Scams”: the signs of a phishing message and checking through a channel you know.']
  },
  'histoire-chiffrement': {
   pts: ['From ancient substitutions to the Enigma machine, every method fell once someone found a pattern to exploit.',
         'In 1976, public-key cryptography solved the problem of exchanging a key between strangers.',
         'The next step is already here: algorithms designed to resist future quantum computers.'],
   src: ['Simon Singh, “The Code Book” (1999).',
         'Whitfield Diffie and Martin Hellman, “New Directions in Cryptography” (1976).',
         'NIST FIPS 203, 204 and 205 (2024): the first standardized post-quantum algorithms.']
  },
  'risque-incertitude': {
   pts: ['Risk can be calculated when the probabilities are known; uncertainty cannot be put into numbers.',
         'Rare, extreme events often outweigh everything a probability table had planned for.',
         'Faced with uncertainty, invest in the ability to absorb a blow and recover: backups, continuity plans, spare capacity.'],
   src: ['Frank Knight, “Risk, Uncertainty and Profit” (1921).',
         'Nassim Nicholas Taleb, “The Black Swan” (2007).',
         'ISO 31000:2018: risk management guidelines.']
  },
  'mots-de-passe-longs': {
   pts: ['Length beats complexity: every extra character multiplies the attacker’s effort.',
         'A passphrase of several random words is both strong and easy to remember.',
         'A password manager and two-factor authentication do more than any composition rule.'],
   src: ['NIST SP 800-63B, revision 4 (2025): guidance on authentication and the password lifecycle.',
         'OWASP Application Security Verification Standard (ASVS), authentication chapter.',
         'ANSSI (France), recommendations on multi-factor authentication and passwords (2021).']
  },
  'prompt-injection-ia': {
   pts: ['To a language model, instructions and data are the same text: an instruction hidden in an email or a web page may be followed.',
         'The risk climbs when an assistant combines private data, outside content and a way to send or act.',
         'You can’t prevent every injection: you limit what the assistant can do (least privilege, human approval, filtered outputs, logs).'],
   src: ['OWASP, “Top 10 for LLM Applications” (2025 edition): prompt injection ranks first.',
         'NIST AI 100-2 E2025, “Adversarial Machine Learning: A Taxonomy and Terminology of Attacks and Mitigations” (2025).',
         'ANSSI (French national cybersecurity agency), “Security recommendations for a generative AI system” (2024).',
         'UK NCSC, CISA and partners, “Guidelines for Secure AI System Development” (2023).']
  },
  'passkeys-mfa': {
   pts: ['A code received by text or in an app can be relayed in real time by a fake site: classic MFA doesn’t stop modern phishing.',
         'A passkey is bound to the real site’s domain: on a look-alike, it simply doesn’t answer.',
         'Account security also depends on recovery: two authenticators, and a help desk that really checks identity.'],
   src: ['W3C “Web Authentication” (WebAuthn) Recommendation, and the FIDO Alliance’s FIDO2 specifications.',
         'CISA, “Implementing Phishing-Resistant MFA” (2022).',
         'NIST SP 800-63B, revision 4 (2025): phishing-resistant authenticators and synced passkeys.',
         'ANSSI, recommendations on multi-factor authentication and passwords (2021).',
         'FBI and CISA, joint advisory AA23-320A “Scattered Spider” (November 2023): IT help desks of large companies talked into resetting passwords and multi-factor authentication.']
  },
  'sauvegarde-rancongiciel': {
   pts: ['Attackers look for backups before they encrypt: you need at least one offline or immutable copy.',
         'The 3-2-1-1-0 rule sums it up: three copies, two media, one off site, one untouchable, zero restore errors.',
         'Only a tested, timed restore proves you will be able to restart.'],
   src: ['ANSSI and the French Ministry of Justice, “Ransomware attacks, all concerned: how to prevent them and respond to an incident” (2020).',
         'CISA and MS-ISAC, “#StopRansomware Guide” (2023 update).',
         'NIST IR 8374, “Ransomware Risk Management: A Cybersecurity Framework Profile” (2022).',
         'Sophos, “The State of Ransomware 2024”: annual survey of organizations hit by ransomware.']
  }
 }
};
/* présent = compléments chargés (lazy.js : data-ready="EXTRAS" ; une constante globale n’est pas une propriété de window) */
window.EXTRAS = EXTRAS;
