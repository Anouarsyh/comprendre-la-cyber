/* game-parefeu.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-parefeu.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).parefeu = {
T: {
  title: 'Firewall rush',
  lead: 'You are the firewall: let through the packets the rule allows and block the others. The rule changes every 20 seconds.',
  modeL: 'Game mode', modes: {chrono: 'Timed', zen: 'Zen'},
  modeD: {chrono: 'Three lives, faster and faster packets, three minutes at most. A packet that reaches the firewall without a decision is blocked by default.', zen: 'No lives, no clock: packets wait for your decision at the firewall. A game has 30 packets.'},
  calmNote: 'Your device asks for less motion: Zen mode is played turn by turn, one packet at a time, with no scrolling. Timed mode scrolls the packets and needs quick reflexes.',
  start: 'Start', pass: 'Let through', block: 'Block', pause: 'Pause', resume: 'Resume',
  keys: 'Keyboard: up arrow or A to let through, down arrow or B to block, P to pause. On a touch screen: swipe up or down.',
  shapes: {rond: ['circle', 'circles'], carre: ['square', 'squares'], triangle: ['triangle', 'triangles']},
  pk: (s, l) => `${l} ${s}`,
  rule: {
   allowL: (s, l) => `Let through: ${l} packets. Block: everything else.`,
   allowS: (s) => `Let through: ${s}. Block: everything else.`,
   allowSL: (s, l) => `Let through: ${l} ${s}. Block: everything else.`,
   blockL: (s, l) => `Block: ${l} packets. Let through: everything else.`,
   blockS: (s) => `Block: ${s}. Let through: everything else.`
  },
  ruleH: 'Current rule', ruleNew: 'New rule!', deflt: 'If you do not decide: default rule, block.',
  now: (p, lane) => `To decide: ${p} (lane ${lane})`, nowNone: 'Waiting for the next packet…',
  score: 'Score', lives: 'Lives', left: 'Packets', time: 'Time', streak: 'Streak',
  ok: {pass: p => `Good: ${p} let through.`, block: p => `Good: ${p} blocked.`},
  ko: {pass: p => `Mistake: ${p} should have been blocked.`, block: p => `Mistake: ${p} should have gone through.`},
  dflt: {ok: p => `Default rule: ${p} blocked, the right call.`, ko: p => `Default rule: ${p} blocked when it should have gone through.`},
  paused: 'Game paused.',
  overT: 'Game over', overLives: 'No lives left.', overTime: 'Three minutes are up.', overDone: 'All 30 packets are done.',
  res: (s, n) => `${s} right decision${s > 1 ? 's' : ''} out of ${n}`, resStreak: n => `best streak: ${n}`,
  best: 'Best', none: 'none', newBest: 'New best score!',
  factT: 'Did you know?',
  facts: [
   'NIST’s firewall guide (SP 800-41 Rev. 1, 2009) generally recommends blocking all inbound and outbound traffic that the policy does not expressly allow: this is default deny.',
   'A firewall also filters what goes out: blocking needless outbound traffic can hinder malware trying to reach the outside.',
   'A firewall often reads its rules from top to bottom and applies the first one that matches: an overly broad rule at the top can make the rest useless.',
   'A rule opened “just for a test” and never closed is a common oversight. NIST advises checking the rules before they go live, then regularly.',
   'A firewall does not replace updates: it lets allowed traffic through, and a flaw in an allowed service can still be exploited.'
  ],
  factSrc: 'Sources: NIST SP 800-41, “Guidelines on Firewalls and Firewall Policy” (2002) and its Revision 1 (2009).',
  again: 'Play again', other: m => m === 'chrono' ? 'Try Zen mode' : 'Try Timed mode', more: 'Play “Patch triage”',
  fieldL: 'Playing field: three lanes lead to the firewall, on the right.', gate: 'Firewall',
  fict: 'Simplified packets and rules, just for fun. Nothing leaves your browser.',
  sep: ': '
 }
};
