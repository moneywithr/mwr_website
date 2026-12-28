// /links/: Mini-Rechner, Einblendungen und Daruma. Ohne JavaScript bleiben alle Links nutzbar.
{
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('js');

  // Grafiken in den Produktkarten starten erst, wenn man sie sieht
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { threshold: .3 });
  document.querySelectorAll('[data-in]').forEach(el => seen.observe(el));

  // Followerzahl zählt einmal kurz hoch; Breite vorher festhalten, damit nichts springt
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count, start = performance.now();
    el.style.minWidth = el.offsetWidth + 'px';
    const step = now => {
      const t = Math.min((now - start) / 900, 1);
      el.textContent = (end * (1 - Math.pow(1 - t, 3))).toFixed(1) + 'K';
      if(t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  // Gleiche Formel wie js/investment-calculator.js: Monatszins 1,07^(1/12) - 1, Rate am Monatsanfang
  const YEARS = 20, i = Math.pow(1.07, 1 / 12) - 1, n = YEARS * 12;
  const factor = (Math.pow(1 + i, n) - 1) / i * (1 + i);
  const eur = v => Math.round(v).toLocaleString('en-US') + ' €';
  const m = $('m');
  const calc = () => {
    const rate = +m.value, total = rate * factor, paid = rate * n;
    m.style.setProperty('--p', (rate - m.min) / (m.max - m.min) * 100 + '%');
    m.setAttribute('aria-valuetext', rate + ' يورو بالشهر');
    $('m-out').textContent = eur(rate);
    $('m-res').textContent = eur(Math.round(total / 100) * 100);
    $('m-paid').textContent = eur(paid);
    $('m-gain').textContent = eur(Math.round(total / 100) * 100 - paid);
    $('m-bar').style.transform = `scaleX(${paid / total})`;
  };
  m.addEventListener('input', calc);
  calc();

  $('daruma').addEventListener('click', e => {
    const b = e.currentTarget;
    if(b.getAttribute('aria-pressed') === 'true') return;
    b.setAttribute('aria-pressed', 'true');
    $('goal-text').textContent = 'صار عندك هدف! هلق احسب قديش لازم تستثمر كل شهر لتلوّن العين التانية.';
  });
}
