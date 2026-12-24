/* outil-3d-en.js · lot F6 : textes anglais de l'outil « Défenses en 3D » (outil-3d.js), chargés seulement en anglais
   (balise data-lang="en" de index.html) : la page française ne les télécharge plus. */
(window.CY_TX = window.CY_TX || {})['d3'] = {
  T: 'Cyber defences in 3D',
  Lead: 'Turn two 3D models to see how protections stack up, and what happens when you take one away.',
  tabs: 'Choose the model', tDid: 'Defence in depth', tNet: 'Segmented network',
  view: 'Display', v3d: '3D view', v2d: 'Simple view', pause: 'Pause', offline: 'The 3D view is not available offline: the simple view shows the same thing.',
  load: 'Show the 3D view', loadNote: n => `About ${n} KB to download, only once.`, loading: 'Loading the 3D view…',
  no3d: 'Your browser does not display 3D: the simple view shows the same thing.', fail: 'The 3D view could not start: the simple view shows the same thing.',
  help: 'Drag to turn. With a keyboard, select the model, then use the arrow keys.',
  sceneLbl: '3D model, described by the list next to it',
  illus: 'Fictional, simplified scenarios for learning: no protection is perfect, and these proportions are not statistics.',
  didH: 'Six layers around your data', didLead: 'Each fictional attack stops at the first active layer able to stop it or limit the damage. Turn a layer off to see what gets through.',
  core: 'Your data', layersH: 'The layers, from the outside in', threatsH: 'Eight fictional attacks',
  on: 'On', off: 'Removed', allOn: 'Turn all on',
  stopBy: n => `Stopped by layer ${n}`, reach: 'Reaches your data',
  score: (k, n) => k === 0 ? `None of the ${n} attacks reaches your data.` : `${k} of ${n} attack${n > 1 ? 's' : ''} reach${k > 1 ? '' : 'es'} your data.`,
  layers: [
    ['People', 'Knowing how to spot a trapped message and reporting it straight away, without fear of blame.'],
    ['Identities', 'Multi-factor authentication, ideally phishing-resistant (security key, passkey), and as few rights as possible for each account.'],
    ['Network', 'Firewalls, no service exposed to the internet without a reason, and separate zones so an infected device cannot see everything.'],
    ['Devices', 'Updates applied quickly, hardened settings and a detection tool on workstations and servers.'],
    ['Applications', 'Up-to-date software, secure configuration, and everything a form receives handled as plain data (prepared statements) and checked.'],
    ['Data', 'Encrypted disks and sensitive files, and at least one offline backup, tested regularly.']
  ],
  threats: [
    ['Fake sign-in link', 'An email imitates your mailbox to steal a password. Spotting it stops it; otherwise, phishing-resistant MFA makes the stolen password useless.'],
    ['Trapped attachment', 'An infected document arrives by email. Not opening it and reporting it stops it; otherwise, the device’s detection tool and updates can block it.'],
    ['Password already leaked', 'A reused password circulates after another site’s breach. MFA means it is no longer enough.'],
    ['Known flaw in an exposed service', 'A service visible from the internet has a published flaw. Not exposing it stops it; otherwise, the patch closes it.'],
    ['Injection through a form', 'A form on the site passes code to the database. An application that handles this input as plain data (prepared statements) stops it.'],
    ['Ransomware spreading', 'Malware moves from one machine to the next. Accounts without admin rights and separate zones slow it down; a detection tool can stop it on the device.'],
    ['Stolen laptop', 'A laptop is left on a train. If its disk is encrypted and the device is locked, its data stays unreadable.'],
    ['Data encrypted by an attack', 'Your files are made unreadable. A tested, offline backup lets you restore them as they were when it was made.']
  ],
  netH: 'A typical ransomware attack', netLead: 'Follow the attack from one step to the next. Turn a measure on to see where it stops.',
  meas: 'Measures', stepsH: 'The steps of the attack',
  m: [['priv', 'MFA and least privilege', 'Everyday accounts have no admin rights, and sensitive access requires multi-factor authentication.'],
      ['seg', 'Network segmentation', 'A firewall separates workstations from servers: only the traffic that is needed gets through.'],
      ['bak', 'Offline backup', 'A copy of the data is disconnected from the network or cannot be changed, its access does not go through the account directory, and restoring it is tested.']],
  zones: {inet: 'Internet', dmz: 'Exposed zone', off: 'Workstations', srv: 'Servers', bk: 'Backups'},
  nodes: {inet: 'Attacker', mail: 'Mail', web: 'Website', pc1: 'PC A', pc2: 'PC B', pc3: 'PC C', ad: 'Account directory', files: 'Shared files', bak: 'Backups'},
  steps: [
    'A trapped email arrives in the mailbox.',
    'Someone opens the attachment: PC A is infected.',
    'The attacker steals credentials on PC A and moves to PC B.',
    'From PC B, they reach the servers and take over the account directory.',
    'They encrypt the shared files.',
    'They delete or encrypt the backups still connected to the network.'
  ],
  stepBlock: {2: 'Blocked: without admin rights and with MFA, the stolen credentials are not enough.', 3: 'Blocked: the firewall between workstations and servers does not let it through.', 5: 'Blocked: the offline backup stays out of reach.'},
  done: 'Succeeded', blocked: 'Blocked', notReached: 'Not reached',
  out: [
    'The attack stays on PC A: one device to clean.',
    'The attack stays among the workstations: the account directory and the servers are intact.',
    'The files are encrypted, but the offline backup is intact: you can restore.',
    'Files and backups lost: this is the worst case.'
  ],
  netNote: 'None of these measures makes an attack impossible: they slow it down and limit the damage. Even when stopped early, the attack can encrypt the shared folders that the trapped account can change. Detection, a response plan and backups are still essential.',
  none: 'No attack reaches your data', did: (k, n) => `${k} of ${n} attack${n > 1 ? 's' : ''} reach${k > 1 ? '' : 'es'} your data`,
  didS: k => k ? 'Turn the removed layers back on: each attack stops at the first layer able to stop it.' : 'Every layer counts: remove one to see what gets through.',
  net: ['Attack contained on one computer', 'Attack contained in the workstations', 'Restore possible', 'Worst case: files and backups lost'],
  todo: [['Keep an offline backup and test a restore: it is what saves you when everything else fails.', '#fiche-sauvegardes', 'Cheat sheet: backups'], ['Turn on two-step verification on important accounts.', '#article-passkeys-mfa', 'Read: passkeys and MFA'], ['Prepare the first hour of an attack.', '#outil-plan', 'Express incident response plan']],
};
