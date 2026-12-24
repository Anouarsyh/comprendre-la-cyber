/* memo-en.js · textes anglais des fiches mémo (memo.js) : {t, sub, intro, blocks: [[titre, [réflexes], 'warn' | 'pre']], key} par fiche.
   Lot F5 : une seule langue chargée à la fois (lazy.js, data-lang), comme quiz-fr.js et glossaire-fr.js ; l'autre au changement de langue. */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
(CY.MM = CY.MM || {}).en = {
 'faux-message': {t: 'Spot a fake message', sub: 'Email, text, call',
  intro: 'Most scams start with a message that imitates a source you trust: a bank, a delivery company, a public service, a colleague. A few seconds of checking are enough to defeat most of them.',
  blocks: [
   ['Warning signs', [
    'Urgency or a threat: “account suspended”, “final notice”, “parcel on hold”.',
    'A sensitive request: a password, a code sent by text, bank details, a transfer.',
    'A sender or a link that doesn’t fit: one letter changed, a stretched domain name.',
    'An unexpected attachment, especially an .html or .zip file, or a document that asks you to “enable content”.'], 'warn'],
   ['Before you click or reply', [
    'Read the real address behind the link (hover, or long-press on mobile). A QR code is a hidden link.',
    'Go through the app or the website you already know, never through the link you received.',
    'On the phone, hang up and call back on a number you already have: the number shown can be faked.',
    'Trust neither the spelling nor the voice: AI makes fake messages well written and voices believable.']],
   ['If you clicked', [
    'You typed a password: change it right away, everywhere you used it, and turn on two-step verification.',
    'You gave a card number or a code: call your bank without waiting and have the card blocked. At work, tell your IT team.']]
  ],
  key: 'A message that rushes you always deserves a check through another channel.'},
 'mots-de-passe': {t: 'Passwords and password managers', sub: 'Only one secret to remember',
  intro: 'A good password is long, random and different for every site. A password manager handles the rest, so you only have one secret left to remember.',
  blocks: [
   ['What makes a password strong', [
    'Length matters more than symbols: aim for at least 15 characters.',
    'A passphrase made of several randomly chosen words is strong and easy to remember.',
    'Avoid predictable variants such as “Summer2024!”: cracking software tries them first.',
    'A different password for every site: one leak should open only one account.']],
   ['The password manager', [
    'It creates and remembers a unique password for each site, in an encrypted vault.',
    'Protect it with a long passphrase and with two-step verification.',
    'It only fills in the password on the site it was saved for: if it suggests nothing, check the page’s address before typing anything.']],
   ['Good habits', [
    'Start with your email account: it is the key to recovering all your other accounts.',
    'Change a password if it has leaked or at the slightest doubt; there is no need to do it every three months.']]
  ],
  key: 'Long, random, unique: the manager takes care of it, and you only remember one passphrase.'},
 'double-authentification': {t: 'Two-step verification and passkeys', sub: 'A stolen password is no longer enough',
  intro: 'With a second factor, a stolen password is no longer enough to get into your account. And a passkey only works on the real site.',
  blocks: [
   ['Turn on two-step verification', [
    'Start with your email, then your bank, social networks and shopping sites.',
    'Prefer an authenticator app to text messages, which are still far better than nothing.',
    'Write down the backup codes and keep them somewhere safe, not on the phone.']],
   ['Switch to passkeys', [
    'A passkey replaces the password: you unlock your device with a PIN, fingerprint or face.',
    'It is tied to the real site: a fake page gets nothing out of it, and there is no code to copy.',
    'Your fingerprint or face stays on the device: it is never sent to the site.',
    'Keep two ways to sign in, for example your phone and a security key, so a loss does not lock you out.']],
   ['Traps to avoid', [
    'Never give out a code you received, on the phone or by message: a genuine service never asks for it.',
    'Reject any approval request you did not start, even if it keeps coming back, then change your password: someone knows it.'], 'warn']
  ],
  key: 'A code can be copied into a fake page; a passkey only answers the real site.'},
 'sauvegardes': {t: 'Backups: the simple rule that saves you', sub: 'The 3-2-1 rule',
  intro: 'A breakdown, a theft or ransomware only hurts if you have no copy. The 3-2-1 rule fits in one line and protects what matters.',
  blocks: [
   ['The 3-2-1 rule', [
    '3 copies of your important files: the original and two backups.',
    '2 different media, for example an external drive and an online service.',
    '1 copy kept apart: away from home, and unplugged if possible, so that a theft, a fire or ransomware cannot reach every copy.']],
   ['Back up properly', [
    'Syncing is not backing up: a synced folder also copies encrypted or deleted files.',
    'Unplug the backup drive once the copy is done.',
    'Keep several versions over time, not just the latest one.',
    'Schedule the backup, or a reminder, so it does not depend on your memory.']],
   ['Check that it works', [
    'Restore a file from time to time: it is the only proof that the backup works.',
    'Protect the backup service account with two-step verification.']]
  ],
  key: 'A backup is only worth something on the day you manage to restore it: test it.'},
 'compte-pirate': {t: 'Hacked account: the 8 steps in order', sub: 'The first hour',
  intro: 'Password refused, messages sent in your name, an unknown sign-in: the order of the steps matters as much as the steps themselves.',
  blocks: [
   ['First of all', [
    'If you have any doubt about your usual device, act from another device that is clean and up to date.'], 'pre'],
   ['Take back control', [
    'Sign in, or start the recovery from the official app or website, never through a link you received.',
    'Change the password to a long and unique one. Change it everywhere else you used the same one: the attacker will try it there.']],
   ['Close the doors', [
    'Take a screenshot of the list of sessions, then sign out of all of them and remove the devices and apps you do not recognise.',
    'Check the recovery phone and email address, and the forwarding rules of your mailbox.',
    'Turn on two-step verification, or better still a passkey, and store the backup codes safely.']],
   ['Warn and report', [
    'Ask your contacts, through another channel, to ignore recent messages sent in your name.',
    'Keep the evidence: dated screenshots of the alerts, sessions and messages, before deleting anything.',
    'Tell your bank if a payment method was saved, and report it to the police if you lost money or your identity was used.']]
  ],
  key: 'First close the doors, in order; then look for the cause, so it does not happen again.'},
 'assistant-ia': {t: 'Using an AI assistant safely', sub: 'What you give it, what you let it do',
  intro: 'An AI assistant reads everything you give it, including instructions hidden in a page or an email. A few habits keep it from working against you.',
  blocks: [
   ['What you give it', [
    'Do not paste passwords, bank details or confidential documents into a public assistant.',
    'At work, use the tool your organisation provides and follow its rules.',
    'Check the settings: history, sharing, and whether your conversations are used to train the model.']],
   ['What you let it do', [
    'Give it the least access possible: read rather than write, one folder rather than everything.',
    'Keep control of sensitive actions: sending, paying, deleting or sharing needs your approval.',
    'Be wary of outside content it reads for you (a web page, an email, a document): it can hide instructions.']],
   ['What it tells you', [
    'Check facts, figures and sources: it can be wrong with great confidence.',
    'Do not open a link it suggests without reading the address, and do not run a command you do not understand.']]
  ],
  key: 'Assume it can be tricked, and limit what it can do if it is.'}
};
})();
