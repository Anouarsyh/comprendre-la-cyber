/* game-fraude.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-fraude.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).fraude = {
T: {
  title:'Defuse the fraud', rule:'A fake call demands a transfer, a code or new bank details: pick the answer that protects. Alone, or as two players on two screens.',
  start:'How do you play?', solo:'Play alone', caller:'Two players: I am the caller', target:'Two players: I am the target',
  duoNote:'With two players, each opens this page on their own device. The devices never connect: the game code, said out loud, gives both the same scenario.',
  codeIs:'Game code', codeSay:'Read this code out loud to the target.', newCode:'New code',
  codeIn:'Code given by the caller (4 characters)', codeGo:'Start', codeBad:'This code matches no game: check each character with the caller.',
  callerWarn:'You are playing a fictional fraudster. Read only the text shown, out loud, without adding anything.', callerCtx:'Your role',
  line:(k, n) => `Line ${k} of ${n}`, nextLine:'Next line', endScript:'End of the script: ask the target for their score. Here is what they should have done.',
  listen:(k, n) => `Listen to line ${k} of ${n}, then pick your answer.`, says:'On the phone:', you:'You answer:',
  N:['Risky answer', 'Careful, but not enough', 'The procedure that protects'], next:'Next', see:'See my score',
  endT:'Your results', res:(s, m) => `${s} points out of ${m}.`, all:'Flawless: that is exactly the procedure that protects.', some:'Reread the answers in red: the procedure below applies to every call of this kind.',
  gesT:'The procedure, in 4 steps', ges:['Hang up, politely but firmly.', 'Call back on a number you already know (internal directory, contract, official website), never one given during the call.', 'Have a second person approve any transfer, change of bank details or code.', 'Never act under pressure: urgency and secrecy are warning signs.'],
  again:'Play again', other:'Change mode', fict:'Fictional people, companies, bank and amounts. No phone numbers. Nothing is sent.',
  more:'Read: CEO fraud and cloned voices', rec:'Your answers',
  S:[
   {t:'The fake CEO', who:'Ms Ferrand, managing director of Lumen Conseil (fictional company)', ctx:'You work in accounts at Lumen Conseil (fictional). The phone rings: the voice says it is the managing director.',
    role:'You pretend to be Ms Ferrand, managing director, calling the accounts team.',
    L:[
     ['“Hello, it’s Ms Ferrand. I’m in a meeting and can’t talk for long. I need you for a confidential deal: don’t tell anyone.”',
      [['All right, I’ll keep it to myself.', 0, 'Secrecy isolates you: it stops a second person from spotting the fraud.'], ['I’m listening, but I’ll call you back on your usual number before doing anything.', 2, 'Announcing the call-back from the start cuts the pressure short.'], ['Could you send it to me by email?', 1, 'An email can be faked too: it does not replace calling back a known number.']]],
     ['“We need to transfer {m} before {h} for an acquisition, or we lose the deal. I’m counting on you.”',
      [['I’ll make the transfer right away.', 0, 'Urgency is there to make you act before checking.'], ['Every transfer needs a second approval: I’m starting it before doing anything.', 2, 'A second approval also protects the person paying: nobody carries the decision alone.'], ['I’ll just tell my line manager.', 1, 'Good instinct, but the call itself must also be checked, by calling back.']]],
     ['“Skip the usual procedure, it’s too slow. And don’t call me back, I won’t be reachable.”',
      [['I’ll make an exception, just this once.', 0, 'Being asked to skip the procedure is the clearest warning sign.'], ['I hang up and call management back on the internal directory number.', 2, 'A real manager will understand: the procedure exists for calls like this one.'], ['I ask a personal question to check.', 1, 'A fraudster may know those details: only a call-back on a known number really checks.']]]
    ]},
   {t:'The fake bank adviser', who:'the “fraud team” of Orvelle Bank (fictional bank)', ctx:'You handle payments at Lumen Conseil (fictional). A caller says they are from the company bank’s fraud team.',
    role:'You pretend to be an adviser from the fraud team of Orvelle Bank (fictional), calling the accounts team.',
    L:[
     ['“Hello, Orvelle Bank fraud team. We can see suspicious transfers on your company’s account, we must act now.”',
      [['I’ll call the bank back on the number in our contract, not one given during this call.', 2, 'The number shown and the name given can be faked: call back yourself.'], ['What should I do?', 0, 'You let the caller lead: that is what they want.'], ['I’m listening, I’ll see afterwards.', 1, 'Listening commits you to nothing, but give or approve nothing before calling back.']]],
     ['“To block these transfers, approve the {m} operation that will appear in your app.”',
      [['I approve it to block the fraud.', 0, 'Approving an operation authorises it: that is exactly what the fraudster wants.'], ['A bank never has you approve one operation to cancel another: I refuse.', 2, 'The rule to remember: only approve what you asked for yourself.'], ['I ask for your name and agent number.', 1, 'A fraudster can make those up: it does not replace a call-back.']]],
     ['“Hurry, every minute counts, the money is leaving. At least give me the code you just got by text.”',
      [['I give the code, since we must be quick.', 0, 'A code received by text is never given to anyone, even someone who says they are the bank.'], ['I hang up, call the bank on the usual number, then tell management.', 2, 'If there really is a fraud, the bank will deal with it through that channel.'], ['I call back the number shown on my phone.', 0, 'The number shown can be faked: call the one in the contract or on the official website.']]]
    ]},
   {t:'The fake supplier', who:'the accounts team of Quayside Printing (fictional supplier)', ctx:'You pay suppliers at Lumen Conseil (fictional). A caller says they are the accounts team of Quayside Printing, a regular supplier.',
    role:'You pretend to be the accounts team of Quayside Printing (fictional), a regular supplier.',
    L:[
     ['“Hello, Quayside Printing accounts here. We’re changing banks: I’m sending you our new bank details.”',
      [['Perfect, send them over, I’ll update your record.', 0, 'A change of bank details announced by a call or an email is how this fraud gets in.'], ['I’ll check by calling your usual contact, on the number in our files.', 2, 'A change of bank details is checked through a channel you already know, never the one used to ask.'], ['Send them with a signed letter.', 1, 'A letter can be faked: calling back a known number is still needed.']]],
     ['“The {m} invoice must go to the new account before {h}, or we stop deliveries.”',
      [['All right, I’ll change the account for this payment.', 0, 'The threat to deliveries is there to rush you.'], ['No payment to a new account without a second internal approval.', 2, 'The rule applies to every supplier, even the oldest ones.'], ['I ask for a little more time.', 1, 'Buying time helps, but the request must still be checked.']]],
     ['“The number in your files is no longer valid. Call the one I’m giving you instead.”',
      [['I write down the new number and call back.', 0, 'Calling a number given during the call means calling the fraudster.'], ['I only use the number I already know, or the one on the supplier’s official website.', 2, 'That is the whole point of calling back: a channel the caller does not control.'], ['I ask a colleague whether they know this number.', 1, 'Good to talk about it, but only call the number you already know.']]]
    ]}
  ],
  M:['48,500 euros', '37,200 euros', '59,900 euros'], H:['4 pm', '3.30 pm', 'noon']
 }
};
