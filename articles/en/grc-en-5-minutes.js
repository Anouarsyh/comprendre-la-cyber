/* articles/en/grc-en-5-minutes.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data-en.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).en['grc-en-5-minutes'] = `
<p>Behind the acronym GRC are three questions that every organization, even a ten-person business, needs to answer: who decides, what can go wrong, and which rules apply?</p>
<h2>Governance: who decides?</h2>
<p>Governance sets the framework: who is responsible for security, with what budget, which policies (passwords, backups, access, use of AI tools), and how leadership keeps track of the topic. Without governance, security remains the job of a single technical person who has no authority to make trade-offs.</p>
<h2>Risk: what can go wrong?</h2>
<p>A risk fits in one sentence: <em>a threat</em> exploits <em>a weakness</em> in <em>an asset</em>, causing <em>an impact</em>. For example: “ransomware encrypts the file server because there is no offline backup, and the business stops for a week.”</p>
<p>It is often scored by multiplying likelihood by impact, each rated from 1 to 5. You then pick one of the four classic treatment options from the ISO/IEC 27005 standard:</p>
<ul>
<li><strong>Reduce</strong>: add a control (backups, strong authentication, and so on).</li>
<li><strong>Transfer</strong>: insurance, a contract clause with a supplier. Note that you share the financial consequences, but the accountability stays with you.</li>
<li><strong>Avoid</strong>: stop the activity or service that creates the risk.</li>
<li><strong>Accept</strong>: knowingly, and in writing.</li>
</ul>
<h2>Compliance: which rules apply?</h2>
<p>These are your legal, regulatory and contractual obligations, and they vary by country and sector. In Morocco, for example, two laws come up often: law 09-08 on personal data protection, enforced by the CNDP, and law 05-20 on cybersecurity, whose national authority is the DGSSI. The EU’s GDPR also reaches beyond the EU, to any organization that offers its services to people in the EU or monitors their behavior.</p>
<p>Alongside the law, international frameworks give you structure: ISO/IEC 27001:2022 for an information security management system (with 93 security controls in its annex), and the NIST Cybersecurity Framework 2.0 with its six functions: govern, identify, protect, detect, respond, recover.</p>
<h2>The central tool: the risk register</h2>
<p>A simple table is enough to get started: the risk, the affected asset, likelihood, impact, score, chosen treatment, owner and planned action. Reviewed every quarter, it becomes your security dashboard.</p>
<blockquote>Compliance is not the same as security. You can tick every box in an audit and still be vulnerable. Compliance is a floor, not a ceiling.</blockquote>
`;
CORPS.ids['grc-en-5-minutes'] = ['s-gouvernance-qui-decide', 's-risque-qu-est-ce-qui-peut-mal-tourner', 's-conformite-quelles-regles-s-appliquent', 's-l-outil-central-le-registre-des-risques'];
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).en['grc-en-5-minutes'] = {"pts":["Governance sets direction and responsibilities, risk management chooses where to act, compliance proves you do what you say.","A risk is described by a scenario, a likelihood, an impact and an owner, not by a feeling.","Frameworks (ISO 27001, NIST CSF) are maps: you adapt them to your size rather than copying them word for word."],"src":["ISO/IEC 27001:2022: requirements for an information security management system.","ISO/IEC 27005:2022: guidance on managing information security risks.","NIST Cybersecurity Framework 2.0 (2024): the “Govern” function joins the five original functions."]};
