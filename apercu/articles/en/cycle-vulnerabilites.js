/* articles/en/cycle-vulnerabilites.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['cycle-vulnerabilites'] = `
<p>A vulnerability is a weakness in software, a configuration or a process that an attacker can exploit. Tens of thousands of new vulnerabilities are published every year under a CVE identifier. No team can fix them all at once. So the real question is not “do we have flaws?” but “are we fixing the right ones, fast enough?” The answer is a loop with six steps.</p>
<h2>1. Inventory: you can’t protect what you don’t know about</h2>
<p>Everything starts with a list of your assets: servers, workstations, applications, network devices, cloud services. For each one, record who owns it and how critical it is to the business. A forgotten server that never gets updated is often how attackers get in.</p>
<h2>2. Discovery: finding the flaws</h2>
<p>Vulnerability scanners, vendor security advisories, penetration tests, reports from researchers: all of these feed a single, de-duplicated list. The goal is a regular view, not a snapshot once a year.</p>
<h2>3. Prioritization: the real skill</h2>
<p>The CVSS score, rated from 0 to 10 (version 4.0 since late 2023), measures how technically severe a flaw is, not how much risk it poses to <em>your</em> organization. To prioritize, ask three more questions:</p>
<ul>
<li><strong>Is it being exploited?</strong> The KEV catalog (<em>Known Exploited Vulnerabilities</em>) from the US agency CISA lists flaws with confirmed real-world exploitation. The EPSS score, published by FIRST, estimates the probability that a flaw will be exploited in the next 30 days.</li>
<li><strong>Is it exposed?</strong> A flaw on a service reachable from the internet comes before the same flaw on an isolated server.</li>
<li><strong>Is the asset critical?</strong> The payroll server does not carry the same weight as a test machine.</li>
</ul>
<h2>4. Remediation: fix it, work around it or accept it</h2>
<p>Apply the patch when you can. If you can’t, reduce the risk another way: disable a service, restrict access, isolate a machine. If you decide to do nothing, write the decision down, have the asset owner sign it and review it on a set date: that is risk acceptance, not neglect.</p>
<h2>5. Verification: trust, but verify</h2>
<p>A closed ticket does not prove a flaw is gone: the patch may have failed, or reached only some of the machines. Run a new scan or a targeted test to confirm it.</p>
<h2>6. Oversight: learning from the loop</h2>
<p>A handful of metrics is enough: average time to fix by priority level, share of flaws fixed on time, number of critical flaws open for more than 30 days. They show where the loop gets stuck and feed the next round.</p>
<blockquote>A common mistake: treating every “critical” CVSS flaw the same way. A flaw rated 9 on an isolated server can wait its turn; a flaw rated 7 that is exploited and exposed to the internet cannot.</blockquote>
`;
CORPS.ids['cycle-vulnerabilites'] = ['s-1-inventaire-on-ne-protege-pas-ce-qu-on-ne-conna', 's-2-decouverte-trouver-les-failles', 's-3-priorisation-la-vraie-competence', 's-4-remediation-corriger-contourner-ou-assumer', 's-5-verification-faire-confiance-mais-controler', 's-6-pilotage-apprendre-de-la-boucle'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['cycle-vulnerabilites'] = {"pts":["You can only protect what you know about: everything starts with an up-to-date inventory of assets and their owners.","The CVSS score is not enough: real-world exploitation, exposure and asset criticality decide the true priority.","A flaw is only closed once a new scan proves it is gone, and real fix times are measured every month."],"src":["NIST SP 800-40 rev. 4 (2022): guide to enterprise patch management planning.","FIRST, CVSS v4.0 specification (2023): how the severity score is calculated.","CISA Known Exploited Vulnerabilities (KEV) catalog: flaws with confirmed exploitation in the wild.","FIRST EPSS model: the probability that a flaw is exploited within 30 days."]};
