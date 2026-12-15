/* =========================================================
   Compléments des articles : « L'essentiel en 3 points » et sources.
   Clé = slug de l'article. Version française (fr) et anglaise (en).
   ========================================================= */
const EXTRAS = {
 fr: {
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
         'Verizon, Data Breach Investigations Report : la part du facteur humain dans les incidents, chaque année.']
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
  }
 },
 en: {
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
         'Verizon Data Breach Investigations Report: the share of the human factor in incidents, every year.']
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
  }
 }
};
