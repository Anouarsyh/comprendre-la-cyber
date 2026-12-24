/* articles/en/fraude-president-deepfake.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['fraude-president-deepfake'] = `
<p>The scenario is an old one: a fake executive contacts an accountant or a finance manager and asks for an urgent, confidential transfer to an unfamiliar account. France’s national victim-assistance service, Cybermalveillance.gouv.fr, calls it the “CEO scam”: a variant of fake transfer order fraud, which also impersonates a supplier who has “changed banks” or an employee who wants their salary paid elsewhere. What has changed is the toolkit. With generative AI, imitating a voice or animating a face live during a video call has become easy to come by. “I recognised their voice” no longer proves anything.</p>
<h2>What the numbers say</h2>
<p>In September 2026, the research firm Gartner published a survey of 297 chief information security officers (CISOs), carried out between March and May. Over the previous twelve months, 41% reported at least one social engineering incident involving a deepfake during an employee audio call, and 36% during a video call. Email is still the main channel: 79% had dealt with a phishing or business email compromise incident.</p>
<p>In the United States, the FBI’s Internet Crime Complaint Center (IC3) recorded 24,768 complaints about business email compromise (BEC), the family of scams that CEO fraud belongs to, in its 2025 report, with more than $3 billion in reported losses. For the first time, the report includes a section on AI: more than 22,000 complaints mentioned it. In France, the 2025 activity report of Cybermalveillance.gouv.fr ranks transfer fraud as the third threat for businesses and non-profits, with 13.5% of requests for assistance.</p>
<h2>Why “spot the fake” isn’t enough</h2>
<p>People are often told to look for flaws: a slightly metallic voice, a frozen gaze, lips out of sync. These clues exist, but they fade with every new generation of tools, and a poor connection is enough to hide them, or to make them appear in a perfectly real caller. Above all, the scam doesn’t rely on the quality of the imitation. It relies on pressure: urgency (“before 4 pm”), secrecy (“don’t tell anyone, it’s a confidential acquisition”), authority (“I’m the one asking”), flattery (“I’m counting on you”). Those levers already worked with a plain email.</p>
<p>That is also Gartner’s first recommendation: move beyond training that teaches people to “spot the fake”, and make verification the normal response to any high-stakes request, whatever the channel.</p>
<h2>Verify through a trusted channel</h2>
<p>The principle fits in one sentence: never verify a request using the means that the request itself provides. The number on your screen, the video call link, the address replying to the email: the fraudster can control all of them. Use a channel you already knew beforehand.</p>
<ol class="steps">
<li><div><strong>Hang up and call back.</strong> Call the person back on the number in the company directory or the one saved in your phone, never the one that just appeared or that is given in the message.</div></li>
<li><div><strong>Approve in pairs.</strong> No unusual transfer without a second person who approves it on their side. Cybermalveillance.gouv.fr recommends an internal verification and approval procedure with “no exceptions”: not even the CEO can ask for it to be skipped.</div></li>
<li><div><strong>Agree on a code word.</strong> A word or a question known only to a few people, chosen in person and never written in an email. If the caller doesn’t know it, the conversation ends there.</div></li>
<li><div><strong>Check every change of bank details.</strong> A supplier announcing a new account is checked by calling them back on the number in the contract or on past invoices, before any payment.</div></li>
<li><div><strong>Give yourself the right to slow down.</strong> Put it in writing that no emergency justifies bypassing the procedure, and that nobody will ever be blamed for checking.</div></li>
</ol>
<p>These rules require no technical skills. They work just as well against a flawless deepfake as against a clumsy email, because they don’t depend on your ability to recognise the imitation.</p>
<h2>Laying the groundwork</h2>
<ul>
<li><strong>Less public information.</strong> Limit what your website and social media say about who can order or carry out a transfer: it is the first thing fraudsters look for.</li>
<li><strong>Well-protected mailboxes.</strong> A hacked mailbox makes the fraud very convincing, since the message then comes from the real address. Use a unique password and two-step verification, ideally phishing-resistant.</li>
<li><strong>Drills.</strong> A fake call “from the director”, planned with management, tests the procedure without tricking anyone. You measure whether the check happened, not who fell for it.</li>
<li><strong>The same reflex at home.</strong> The “loved one in distress” scam (“I’ve had an accident, send me money”) pulls the same levers. A family code word and a call back on the usual number defuse it.</li>
</ul>
<h2>If the money has already gone</h2>
<p>Time is against you: the sooner the bank knows, the better the chances of stopping the funds.</p>
<ol class="steps">
<li><div><strong>Call the bank immediately</strong> and ask for the funds to be returned; alert accounting to stop any transfer still pending.</div></li>
<li><div><strong>List the transactions</strong> already made, in progress or scheduled, and block the fraudulent bank details in the company’s software.</div></li>
<li><div><strong>Keep the evidence:</strong> numbers, messages, emails, transfer orders, invoices.</div></li>
<li><div><strong>Report it to the police as soon as possible:</strong> a quick complaint improves the chances of getting the money back. In France, the 17Cyber online service helps identify the incident and points victims in the right direction.</div></li>
</ol>
<p>The money isn’t always lost. In the United States, the IC3’s Recovery Asset Team reports having frozen $679 million in 2025.</p>
<blockquote>Don’t try to work out whether the voice is real. Ask whether the request went through the procedure.</blockquote>
`;
CORPS.ids['fraude-president-deepfake'] = ['s-ce-que-disent-les-chiffres', 's-pourquoi-reperer-le-faux-ne-suffit-pas', 's-verifier-par-un-canal-de-confiance', 's-preparer-le-terrain', 's-si-le-virement-est-parti'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['fraude-president-deepfake'] = {"pts":["A voice or a face can now be imitated: recognising them no longer proves who you are talking to.","The defence isn’t spotting the fake but checking through a channel known in advance: calling back the directory number, two-person approval, a code word.","If the money has gone, every minute counts: bank first, keep the evidence, report it as soon as possible."],"src":["Gartner, “Gartner Survey Finds 41% of CISOs Reported At Least One Social Engineering Incident Involving a Deepfake in the Past 12 Months”, press release, 22 September 2026.","FBI Internet Crime Complaint Center (IC3), “2025 IC3 Annual Report”, published April 2026.","Cybermalveillance.gouv.fr, 2025 activity report and press release of 26 March 2026 on threat trends (in French).","Cybermalveillance.gouv.fr, checklist on transfer fraud (FOVI), updated 14 October 2026 (in French)."]};
