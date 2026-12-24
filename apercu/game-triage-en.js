/* game-triage.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-triage.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).triage = {
T: {
  title: 'Patch triage',
  lead: 'Every morning of a fictional week, new flaws come in and you can only fix three a day. Pick the ones that prevent the evening’s incidents.',
  week: n => `Week ${n}`, day: (d, n) => `Day ${d} of ${n}`, fixes: (a, b) => `Fixes: ${a} of ${b}`, mits: a => `Workaround: ${a} of 1`,
  blockedSoFar: (a, b) => `Threats blocked: ${a} of ${b}`, pts: n => `${n} pts`, best: 'Best', none: 'none',
  comps: {
   internet: ['Customer portal', 'Remote access VPN', 'Webmail', 'Public website', 'Orders API', 'File-sharing gateway', 'Firewall admin interface', 'Video meeting server'],
   interne: ['File server', 'HR database', 'User directory', 'Payroll software', 'Intranet', 'Print server', 'Ticketing tool'],
   isole: ['Isolated monitoring station', 'Workshop controller (separate network)', 'Offline backup console']
  },
  expo: {internet: 'Exposed to the Internet', interne: 'Internal network', isole: 'Isolated from the network'},
  crit: {critique: 'Critical asset', important: 'Important asset', standard: 'Standard asset'},
  kevY: 'KEV: exploited', kevN: 'KEV: no', epss: x => `EPSS ${x}%`, cvss: x => `CVSS ${x}`, arrived: d => `Came in on day ${d}`, isNew: 'New',
  urgent: 'Urgent: exploited and exposed, targeted tonight',
  mitOn: d => d > 0 ? `Workaround active until the evening of day ${d}` : '',
  fix: 'Fix today', mit: 'Workaround (2 nights)',
  fixFull: 'Three fixes already chosen: untick one to pick another.',
  sortL: 'Sort the list by', sorts: [['arrivee', 'Arrival order'], ['cvss', 'CVSS'], ['epss', 'EPSS']],
  newsT: 'This morning', newsKev: (id, c) => `${id} (${c}) has just been added to the KEV catalogue: it is now exploited.`, newsNew: n => `${n} new vulnerabilit${n > 1 ? 'ies' : 'y'} reported.`, newsNone: 'No new exploitation reported.',
  listT: 'Vulnerabilities to handle', listN: n => `${n} open vulnerabilit${n > 1 ? 'ies' : 'y'}`, empty: 'No open vulnerability: everything is fixed.',
  end: 'End the day', endHint: 'The ticked fixes and workaround are applied, then the evening starts.',
  guideT: 'Guided day 1',
  hintL: [
   'Find the vulnerability marked KEV and exposed to the Internet: what happens tonight if it stays open?',
   'A high EPSS signals likely exploitation: should you wait until it reaches the KEV catalogue?',
   'Is the highest CVSS always the most urgent? Look at exposure and EPSS too.',
   'A vulnerability that is exploited but only internal: who can reach it, and from when?',
   'You have three fixes and one workaround: choose, then end the day. The explanation comes tonight.'
  ],
  debT: 'What to spot on day 1',
  guide: (u, h, dd, k) => [
   `${u} is in the KEV catalogue and exposed to the Internet: it will be targeted tonight. Fix it (or put a workaround in place).`,
   `${h} has a high EPSS: in this game, it will be added to the KEV catalogue tomorrow. Fixing it today keeps you ahead.`,
   `${dd} has the highest CVSS, but it is not exposed and its EPSS is very low: it can wait.`,
   `${k} is exploited, but only from the internal network: it is only targeted after a first intrusion. Its EPSS is low, yet it is already exploited: EPSS is a forecast, it does not replace KEV.`,
   'You still have one fix and one workaround: your call, then end the day.'
  ],
  eveT: d => `Evening of day ${d}`,
  ev: {fixed: 'attempt blocked: fixed this morning.', mit: 'attempt blocked by the workaround.', incident: 'incident: the vulnerability was exploited.', pivot: 'pivot incident: the attacker, already inside, went for this internal vulnerability.'},
  eveNone: 'No attempt tonight on your open vulnerabilities.',
  eveSum: (n, b, i) => n ? `${n} attempt${n > 1 ? 's' : ''}, ${b} blocked, ${i} incident${i > 1 ? 's' : ''}.` : 'No attempt tonight.',
  evePivot: 'An intrusion happened: from tomorrow evening, KEV vulnerabilities on the internal network can be targeted too.',
  next: 'Next day', toEnd: 'See the week’s results',
  live: (d, s) => `Evening of day ${d}. ${s}`,
  resT: 'Results of the week', resBlocked: (a, b) => `${a} threat${a > 1 ? 's' : ''} blocked out of ${b}`, resInc: (i, p) => `${i} incident${i > 1 ? 's' : ''}${p ? `, ${p} of them through a pivot` : ''}`,
  resPts: (p, m) => `${p} points out of ${m}`, newBest: 'New best score!',
  perfect: 'No threat got through: you triaged by risk, not by severity.', good: 'Very good triage: almost every threat was stopped.', mid: 'Some threats got through. See which ones, then replay the same week.', low: 'Many incidents: CVSS alone is not enough. Reread the lessons and replay the same week.',
  cmpT: 'The same week, played differently', cmpCvss: (a, b) => `Sorting by CVSS only: ${a} threat${a > 1 ? 's' : ''} blocked out of ${b}.`, cmpRef: (a, b) => `Sorting by risk (KEV, EPSS, exposure, asset value): ${a} out of ${b}.`, cmpYou: (a, b) => `You: ${a} out of ${b}.`,
  recapT: 'The week’s threats', recapOk: 'blocked', recapKo: 'incident',
  lessonsT: 'What to remember',
  lessons: ['Severity (CVSS) is not priority: a 9.8 on an isolated machine can wait, a 7 that is exploited and exposed cannot.', 'A vulnerability in the KEV catalogue is already being exploited by attackers: if it is exposed, it is urgent.', 'EPSS estimates the probability that a vulnerability is exploited in the next 30 days. A high EPSS often signals exploitation soon, with no certainty. A low EPSS is no comfort for a vulnerability already in the KEV catalogue: proof of exploitation wins.', 'When you cannot fix right away, a workaround buys time. It does not replace the fix.', 'A first intrusion opens the door to internal vulnerabilities: exposure and asset value matter as much as the score.', 'After a fix, check that it is actually installed and in effect.'],
  rules: 'Game rules (simplified)',
  rulesL: ['Every evening, KEV vulnerabilities exposed to the Internet face an exploitation attempt.', 'In this game, a vulnerability with an EPSS of 50% or more is added to the KEV catalogue the next morning; between 10 and 50%, it is sometimes added two days later. In real life, EPSS is a probability, not a date.', 'A KEV vulnerability on the internal network is only targeted after a first intrusion. An isolated one is never targeted.', 'A workaround protects the vulnerability for two nights (that day’s and the next). It must then be fixed.', 'Points: 50 per threat blocked on a standard asset, 100 on an important asset, 150 on a critical asset; 100 less per pivot incident.'],
  policy: 'The site’s “Urgent” rule (exploited and exposed: workaround right away, fix within 24 to 72 hours) is a sample policy, not a standard: each organisation sets its own deadlines.',
  againSame: 'Replay this week', againNew: 'New week', toTool: 'Open the Vulnerability lifecycle tool', toArt: 'Read the article on the vulnerability lifecycle',
  glossT: 'Words used in the game',
  gloss: [['CVSS', 'Technical severity score of a vulnerability, from 0 to 10 (version 4.0 published by FIRST). It is not a risk level.'], ['EPSS', 'Probability, estimated by FIRST, that a vulnerability will be exploited in the next 30 days.'], ['KEV', 'Catalogue kept by CISA (the US cybersecurity agency) listing vulnerabilities exploited in the wild.'], ['Workaround', 'A temporary measure that cuts the attack path (turning a feature off, filtering access) until the fix.'], ['SSVC', 'CISA decision tree: Track, Track*, Attend or Act, based on exploitation, exposure and impact.']],
  src: 'Further reading: CISA’s KEV catalogue, FIRST’s EPSS model and CVSS 4.0 FAQ, CISA’s SSVC guide and NIST SP 800-40 Rev. 4 on patch management (2022).',
  fict: 'Fictional vulnerabilities, DEMO identifiers, components and figures, for practice. No real CVE. Nothing leaves your browser.',
  sep: ': '
 }
};
