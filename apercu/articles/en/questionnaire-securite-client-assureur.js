/* articles/en/questionnaire-securite-client-assureur.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['questionnaire-securite-client-assureur'] = `
<p>More and more small organizations receive these questionnaires. A client has to check its suppliers’ security before signing or renewing a contract. An insurer wants to measure the risk before covering cyberattacks. The good news: from one questionnaire to the next, the topics are almost always the same.</p>
<h2>Why they ask</h2>
<p>Your client has obligations of its own. ISO/IEC 27001 asks it to manage security in its supplier relationships, and in Europe the NIS 2 directive lists supply chain security among the measures that covered entities must take. You are part of that chain: your weakness can become theirs.</p>
<p>The insurer uses your answers to decide whether to cover you, at what price, with what deductible and which exclusions. Your answers become part of the policy.</p>
<h2>The topics that almost always come up</h2>
<ul>
<li><strong>Two-factor authentication</strong> on email, remote access and administrator accounts.</li>
<li><strong>Backups</strong>: how often, an offline copy, separate credentials, tested restores, and how long it would take to get everything running again.</li>
<li><strong>Updates</strong>: how quickly critical patches are applied, and which systems the vendor no longer supports.</li>
<li><strong>Endpoint protection</strong>: antivirus or EDR, firewall.</li>
<li><strong>Accounts and access</strong>: who is an administrator, and how access is removed when someone leaves.</li>
<li><strong>Incident response plan</strong>: does it exist, and was it tested in the last twelve months?</li>
<li><strong>Data</strong>: what you handle, how much, and whether it is encrypted.</li>
<li><strong>Suppliers</strong>: what is outsourced, and how you chose those providers.</li>
<li><strong>Past incidents</strong>: have you already suffered a cyberattack?</li>
</ul>
<p>The sample list published by the Association of British Insurers (ABI) covers exactly these topics, which makes it a good way to prepare before the form even arrives.</p>
<h2>The method in six steps</h2>
<ol class="steps">
<li><div><strong>Read it all, then sort.</strong> Three piles: what you know, what needs checking, what does not apply to you.</div></li>
<li><div><strong>Find who knows.</strong> For each topic, the right person: your IT provider for backups, whoever runs email for two-factor authentication. Do not answer from memory.</div></li>
<li><div><strong>Check before you tick.</strong> Open the console, look at the settings, test a restore. “Yes” means in place today, for every account or machine concerned.</div></li>
<li><div><strong>Answer precisely.</strong> Yes, partial, no or not applicable, with one sentence of context. For example: “Partial: two-factor authentication is on for email, not yet for the accounting software.”</div></li>
<li><div><strong>Attach evidence without exposing secrets.</strong> A one-page policy, a screenshot of a setting, a statement from your IT provider. Never a password, a full configuration export or a detailed diagram of your network.</div></li>
<li><div><strong>Keep a dated copy.</strong> Your answers and attachments, stored together: they will help with the next questionnaire and with the renewal.</div></li>
</ol>
<h2>Never embellish</h2>
<p>With an insurer, what you declare binds you. In France, for example, the Insurance Code requires you to answer the questions asked accurately: an intentional false statement can void the policy, and an unintentional inaccuracy can reduce the payout. Many countries have similar rules. On the day of a claim, the assessor will check whether two-factor authentication really was on.</p>
<p>With a client, an answer can become a contract clause. If an audit later reveals a gap, trust suffers far more than it would from an honest “no”.</p>
<h2>A “no” done right</h2>
<p>A “no” with a date and an owner beats a false “yes”: “No. Rollout planned by March 31, owned by management.” Many clients and insurers accept a credible action plan.</p>
<p>Three measures unlock the situation most often, and a small organization can often put them in place within a few weeks:</p>
<ul>
<li>two-factor authentication on email and remote access;</li>
<li>an offline backup, with a tested restore;</li>
<li>critical patches applied quickly, and a plan for systems that are no longer supported.</li>
</ul>
<h2>Getting ready for the next one</h2>
<p>Build a reusable pack: one page presenting your security, your standard answers and your dated evidence, reviewed every six months. Standard questionnaires also exist, such as the Cloud Security Alliance’s CAIQ (261 yes-or-no questions in version 4, designed for cloud service providers) or Shared Assessments’ SIG. Knowing them helps you recognize the questions, even when a client has built its own form.</p>
<blockquote>A questionnaire is not an exam to pass: it is an honest snapshot of your security, and the list of what is left to do.</blockquote>
`;
CORPS.ids['questionnaire-securite-client-assureur'] = ['s-pourquoi-on-vous-le-demande', 's-les-themes-qui-reviennent-presque-toujours', 's-la-methode-en-six-etapes', 's-ne-jamais-enjoliver', 's-un-non-bien-presente', 's-preparer-le-prochain-questionnaire'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['questionnaire-securite-client-assureur'] = {"pts":["Clients and insurers almost always ask the same things: two-factor authentication, tested offline backups, patching, an incident plan, suppliers.","Check before you tick and attach evidence that reveals no secrets: a “yes” binds you, especially with an insurer.","A “no” with a date and an owner beats a false “yes”, and it becomes your action plan."],"src":["Association of British Insurers (ABI), “Buying cyber insurance”: sample questions insurers ask before covering cyber risk.","Directive (EU) 2022/2555 (NIS 2), Article 21(2)(d): supply chain security.","ISO/IEC 27001:2022, Annex A, controls 5.19 to 5.22: information security in supplier relationships.","French Insurance Code (Code des assurances), Articles L113-2, L113-8 and L113-9: duty to declare accurately, intentional false statements and unintentional inaccuracies.","Cloud Security Alliance, “What is CAIQ?”: the CAIQ v4 questionnaire, 261 questions tied to the Cloud Controls Matrix."]};
