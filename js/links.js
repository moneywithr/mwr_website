// /links/: Mini-Rechner, Einblendungen und Daruma. Ohne JavaScript bleiben alle Links nutzbar.
{
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('js');

  // Grafiken in den Produktkarten starten erst, wenn man sie sieht
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { threshold: .3 });
  document.querySelectorAll('[data-in]').forEach(el => seen.observe(el));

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
