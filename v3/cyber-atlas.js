/* Cyber Atlas — scroll-linked narrative for the V3 homepage.
   No dependencies, no network calls, no storage. Scroll work is throttled to one RAF. */
(() => {
  'use strict';
  if (!window.CY || !window.CY.hooks) return;
  let cleanup = null;
  const clamp = n => Math.max(0, Math.min(1, n));
  const STAGES = {
    fr: ['Identités et accès', 'Données et échanges', 'Menaces et vulnérabilités', 'Défense et résilience'],
    en: ['Identity and access', 'Data and exchanges', 'Threats and vulnerabilities', 'Defence and resilience']
  };
  function mount(route) {
    if (cleanup) { cleanup(); cleanup = null; }
    if (route !== 'accueil') return;
    const root = document.querySelector('[data-cyber-atlas]');
    if (!root) return;
    const journey = root.querySelector('.cc-atlas__journey');
    const visual = root.querySelector('.cc-atlas__visual');
    const chapters = [...root.querySelectorAll('[data-atlas-step]')];
    const paths = [...root.querySelectorAll('[data-atlas-path]')];
    const current = root.querySelector('[data-atlas-current]');
    const progress = root.querySelector('.cc-atlas__progress progress');
    if (!journey || !visual || !chapters.length) return;
    let raf = 0;
    const wide = () => window.matchMedia && window.matchMedia('(min-width: 900px)').matches;
    const update = () => {
      raf = 0;
      if (!root.isConnected) return;
      const rect = journey.getBoundingClientRect();
      const sticky = wide();
      const top = sticky ? (parseFloat(getComputedStyle(visual).top) || 24) : Math.round(window.innerHeight * .16);
      const visualHeight = visual.getBoundingClientRect().height;
      const span = Math.max(1, journey.offsetHeight - (sticky ? visualHeight : visualHeight * .35));
      const start = window.scrollY + rect.top - top;
      const p = clamp((window.scrollY - start) / span);
      const stage = Math.min(3, Math.floor(Math.min(.99999, p) * 4));
      root.dataset.stage = String(stage);
      visual.dataset.stage = String(stage);
      chapters.forEach((chapter, i) => {
        const active = i === stage;
        chapter.toggleAttribute('data-active', active);
        if (active) chapter.setAttribute('aria-current', 'step');
        else chapter.removeAttribute('aria-current');
      });
      paths.forEach((path, i) => {
        const local = clamp((p - i * .25) / .25);
        path.setAttribute('stroke-dashoffset', String(1 - local));
      });
      if (current) {
        const labels = STAGES[window.CY.LANG === 'en' ? 'en' : 'fr'];
        current.textContent = String(stage + 1).padStart(2, '0') + ' · ' + labels[stage];
      }
      if (progress) progress.value = Math.round(p * 100);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule, {passive:true});
    update();
    cleanup = () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }
  window.CY.hooks.push(mount);
  window.CY.ATLAS = { mount };
})();
