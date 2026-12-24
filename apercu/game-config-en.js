/* game-config.js : textes anglais (lot F7 : chargés seulement quand le site est en anglais, balise data-lang de index.html ;
   sans eux, le jeu reprend le français). Repris tels quels de game-config.js. */
if (window.CY) (CY.ENG = CY.ENG || {}).config = {
ROUNDS: [
  {f:'perimeter.rules', t:'A small business firewall', c:'Rules are read from top to bottom; the last one denies everything else.', l:[
    '10  allow  tcp/443   any → 10.0.1.20',
    '20  allow  tcp/22    10.0.9.0/24 → 10.0.1.0/24',
    '30  allow  tcp/3389  any → 10.0.2.15',
    '40  allow  udp/53    10.0.0.0/16 → 10.0.0.53',
    '99  deny   any       any → any'], k:2,
   why:'Rule 30 opens remote desktop on an internal machine to the whole Internet. Bots try passwords on this kind of access day and night, and it is a classic way in for ransomware.',
   fix:'Close this access from the Internet and go through a VPN or a gateway with two-factor authentication, limited to admin addresses.'},
  {f:'accounts-share.cfg', t:'Sharing a folder in online storage', c:'The folder holds this year’s accounting documents.', l:[
    'folder          : accounts-2026/',
    'owner           : finance@example.com',
    'encryption      : on (at rest)',
    'sharing         : public link, no sign-in',
    'link rights     : read only',
    'access log      : on'], k:3,
   why:'A public link with no sign-in works for anyone who gets hold of it: one forwarded email or misaddressed message exposes all the accounts. Encryption at rest does not protect against this.',
   fix:'Share only with named people, sign-in required, and set an expiry date on the share.'},
  {f:'password-policy.cfg', t:'Password policy', c:'It applies to every staff account.', l:[
    'minimum length        : 14 characters',
    'initial password      : Welcome2026! (same for everyone)',
    'compromised lists     : rejected',
    'two-factor auth       : required',
    'attempts before pause : 10'], k:1,
   why:'An initial password shared by everyone soon gets around, in welcome emails for example. Anyone who knows it can open the accounts that have not been activated yet.',
   fix:'An activation link, or a random initial password unique to each person, valid for a short time and changed at first sign-in.'},
  {f:'office-router.cfg', t:'Office Wi-Fi router', c:'The router connects the office to the Internet.', l:[
    'network name     : Office-Demo',
    'Wi-Fi security   : WPA3',
    'guest network    : separate from the internal network',
    'remote admin     : enabled from the Internet',
    'admin account    : renamed, unique password',
    'updates          : automatic'], k:3,
   why:'An admin page reachable from the Internet is scanned constantly. One flaw or one guessed password is then enough to take over the whole network, for example to redirect traffic.',
   fix:'Allow administration only from the local network, ideally from a dedicated machine.'},
  {f:'backup.plan', t:'Backup plan', c:'It protects the file server and the customer database.', l:[
    'copies     : just one, on the office NAS, always connected',
    'schedule   : every night at 02:00',
    'content    : file server + customer database',
    'retention  : 30 days',
    'encryption : on',
    'restore    : tested every quarter'], k:0,
   why:'A single copy on a disk permanently connected to the same network will be encrypted by ransomware along with the originals. A fire or a theft also takes everything at once.',
   fix:'Follow the 3-2-1 rule: three copies, on two kinds of media, one off site, and at least one copy offline or immutable.'},
  {f:'leaver-c.durand.txt', t:'Access rights after someone leaves', c:'An employee left the company on 31 October.', l:[
    'HR status          : left on 31/10',
    'email              : disabled on 31/10',
    'VPN access         : revoked',
    'building badge     : returned',
    'admin account in the business software : active, no end date',
    'laptop             : collected and wiped'], k:4,
   why:'A privileged account forgotten after a departure is an open door that nobody watches. The former employee, or anyone who obtained that password, keeps full access.',
   fix:'One leaver procedure that closes every account on the same day, and a regular review of privileged accounts.'},
  {f:'zone-example.com', t:'Email settings for example.com', c:'These records say who may send email on behalf of the domain.', l:[
    'MX     example.com → mail.example.com',
    'SPF    v=spf1 +all',
    'DKIM   key published, 2048 bits',
    'DMARC  p=reject; reports to dmarc@example.com'], k:1,
   why:'“+all” declares that any server in the world may send email on behalf of the domain. Spoofers pass this check effortlessly, and fake emails look more credible.',
   fix:'List only the authorised sending servers and end with “-all”, with DMARC set to quarantine or reject.'},
  {f:'remote-access.cfg', t:'Remote access to the network', c:'Staff working from home connect through this gateway.', l:[
    'gateway          : vpn.example.com',
    'encryption       : TLS 1.3',
    'two-factor auth  : required, except admin accounts',
    'logging          : every connection',
    'idle timeout     : sign-out after 30 min',
    'patches          : applied within 7 days'], k:2,
   why:'Admin accounts are exactly what attackers go after. Exempting them from two-factor authentication leaves the most valuable access protected by a single password.',
   fix:'Two-factor authentication for everyone, and an even stronger method for privileged accounts, such as a physical key.'}
 ],
T: {
  title:'Spot the misconfiguration', lead:'Eight fictional configurations, only one dangerous line in each. Pick it: every answer is explained, with the safe setting.',
  of:(a, b, s) => `Configuration ${a} of ${b} · score ${s}`, best:'Best', none:'none',
  ask:'Which line is dangerous? Click it, or use Tab then Enter.', linesLbl:'Configuration lines', line:n => `Line ${n}`,
  right:'Well spotted.', wrong:n => `Not quite: the dangerous line was line ${n}.`, faulty:'Dangerous line', yours:'Your pick', safe:'Safe setting:',
  next:'Next configuration', end:'See the result',
  perfect:'Flawless: you have an auditor’s eye.', good:'Very good. Reread the configurations you missed below.', low:'These mistakes are common in real life: reread the explanations and play again.',
  newBest:'New best score!', sumT:'Your result, configuration by configuration', okL:'spotted', koL:'missed',
  again:'Play again', more:'Read the GRC article', fict:'Fictional configurations, names and addresses, for practice.'
 }
};
