// Startseite: Sprache, Mini-Rechner und Einblendungen. Ohne JavaScript bleiben alle Links nutzbar.
{
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('js');

  // Sprache: Arabisch steht im HTML, Deutsch und Englisch hier. Die Wahl teilt sich die Seite mit den Rechnern (mwr_lang)
  const TXT = {
    ar: {
      newsBad: 'اكتب إيميل صحيح، متل name@example.com.',
      newsFail: 'ما قدرنا نبعت طلبك. تأكد من الإنترنت وجرّب كمان مرة.',
      newsOk: 'باقي خطوة: افتح إيميلك وأكّد الاشتراك.',
      rate: 'يورو بالشهر',
      legal: 'معلومات قانونية',
      photo: 'رامي الحسن قدّام حيط من دمى الداروما الحمرا'
    },
    de: {
      skip: 'Zum Inhalt springen',
      promise: 'Ich zeige dir Schritt für Schritt, wie du dein Geld organisierst und investierst.',
      start: 'Fang hier an',
      fx: '=Einnahmen-Ausgaben',
      budget: 'Automatische Budgetvorlage',
      budgetD: 'Sieh jeden Monat, <mark>wohin dein Gehalt geht</mark>',
      budgetGo: 'Vorlage holen',
      multi: 'Mehrere Sprachen und Währungen',
      video: 'Erklärvideo',
      tab1: 'Setup',
      tab2: 'Jahr',
      tab3: 'Monat 4',
      tab4: 'Monat 5',
      debt: 'Mit Plan schuldenfrei',
      debtD: 'Zeigt dir, wann du es geschafft hast',
      tools: 'Kostenlose Rechner',
      toolsD: '<mark>Ohne Anmeldung</mark>, direkt auf dem Handy.',
      m1: 'Wenn du monatlich investierst',
      m2: 'Nach 20 Jahren hast du möglicherweise',
      m3: 'Eingezahlt',
      m4: 'Anlageerträge',
      m5: 'Mit deinen Zahlen rechnen',
      m6: 'Beispiel mit 7 % Rendite pro Jahr, ohne Steuern und Gebühren. Keine Garantie.',
      spend: 'Wie organisiere ich mein Einkommen?',
      spendD: 'Teile dein Gehalt in 4 Bereiche',
      fire: 'Finanzielle Freiheit',
      fireD: 'Wie viel du investieren musst, um sie zu erreichen',
      bank: 'Du <i class="vs">VS</i> die Bank',
      bankD: 'Selbst investieren oder über die Bank?',
      news: 'Bleib in Kontakt',
      newsD: 'Tipps zu Geld und Investieren in Europa, kostenlos per E-Mail.',
      newsMail: 'Deine E-Mail-Adresse',
      newsGo: 'Anmelden',
      newsEnd: 'Mit der Anmeldung willigst du ein, Tipps und Neuigkeiten zu meinen Angeboten per E-Mail zu erhalten, einschließlich der Messung von Öffnungen und Klicks. Abmeldung jederzeit möglich.',
      newsDse: 'Datenschutz',
      newsBad: 'Bitte gib eine gültige E-Mail-Adresse ein, z. B. name@example.com.',
      newsFail: 'Die Anmeldung hat nicht geklappt. Prüfe deine Internetverbindung und versuch es noch einmal.',
      newsOk: 'Fast geschafft: Bitte bestätige die Anmeldung in deiner E-Mail.',
      learn: 'Kostenlos lernen',
      g1: 'Invest-Guide',
      g1D: 'Grundlagen und Begriffe, auf Arabisch',
      g2: 'Schulden-Guide',
      g2D: 'Wege, Schulden abzuzahlen, auf Arabisch',
      free: 'Gratis',
      use: 'Was ich selbst nutze',
      inv: 'Broker',
      invD: 'Um Aktien und ETFs zu kaufen',
      ad: 'Werbung',
      fav: 'Mein Favorit, und kostenlos',
      smart: 'Konto eröffnen',
      clear: 'Transparenz',
      abroad: 'Du lebst nicht in Deutschland?',
      close: 'Schließen',
      open: 'Anzeigen',
      saveH: 'So sparst du Geld',
      imp: 'Impressum',
      dse: 'Datenschutz',
      finder: 'Finde die Plattform für dein Land',
      acc: 'Bankkonten',
      accD: 'Für Gehalt und tägliche Ausgaben',
      acc2: 'Girokonten vergleichen',
      tip: 'Klicke auf der nächsten Seite auf <mark>Jetzt vergleichen</mark> und wähle, was zu dir passt.',
      card: 'Kreditkarten',
      cardD: 'Zum Bezahlen und Einkaufen',
      card1: 'Kreditkarten vergleichen',
      power: 'Strom und Gas sparen',
      powerD: 'Vertrag prüfen und in wenigen Minuten wechseln',
      ins: 'Versicherungen',
      insD: 'Welche brauchst du wirklich?',
      care: '<b>Prüfe zuerst, ob du sie brauchst.</b> Nicht jede Versicherung ist für jeden nötig. Ich will dir helfen, nicht dir etwas verkaufen.',
      i1: 'Haftpflicht',
      i1D: 'Schützt dich, wenn du aus Versehen jemandem schadest',
      i2: 'Auto',
      i2D: 'Wenn du ein Auto hast: Preise und Leistungen vergleichen',
      i3: 'Rechtsschutz',
      i3D: 'Übernimmt Anwalts- und Gerichtskosten',
      terms: 'Lies Bedingungen und Leistungen genau, bevor du unterschreibst.',
      note: '<b>Werbung:</b> Wenn du dich über diese Links anmeldest, bekomme ich eventuell eine Provision. <mark>Für dich ändert sich dadurch überhaupt nichts.</mark>',
      rights: 'Alle Rechte vorbehalten.',
      rate: 'Euro pro Monat',
      legal: 'Rechtliches',
      photo: 'Rami Alhasan vor einer Wand aus roten Daruma-Figuren'
    },
    en: {
      skip: 'Skip to content',
      promise: 'I show you how to organize your money and invest, step by step.',
      start: 'Start here',
      fx: '=Income-Expenses',
      budget: 'Automatic budget template',
      budgetD: 'See <mark>where your salary goes</mark> every month',
      budgetGo: 'Get the template',
      multi: 'Multiple languages and currencies',
      video: 'How-to video',
      tab1: 'Setup',
      tab2: 'Year',
      tab3: 'Month 4',
      tab4: 'Month 5',
      debt: 'Pay off your debt with a clear plan',
      debtD: 'The tool shows the date you become debt-free',
      tools: 'Free calculators',
      toolsD: '<mark>No sign-up</mark>, works right on your phone.',
      m1: 'If you invest every month',
      m2: 'After 20 years you could have',
      m3: 'You paid in',
      m4: 'Investment returns',
      m5: 'Use your own numbers',
      m6: 'Example at 7% per year, before taxes and fees. Not a guarantee.',
      spend: 'How do I organize my income?',
      spendD: 'Split your salary into 4 parts',
      fire: 'Financial freedom',
      fireD: 'How much you need to invest to reach it',
      bank: 'You <i class="vs">VS</i> the bank',
      bankD: 'Invest yourself or through your bank?',
      news: 'Stay in touch',
      newsD: 'Tips on money and investing in Europe, free by email.',
      newsMail: 'Your email address',
      newsGo: 'Subscribe',
      newsEnd: 'By subscribing you agree to receive tips and news about my services by email, including measurement of opens and clicks. Unsubscribe anytime.',
      newsDse: 'Privacy policy',
      newsBad: 'Please enter a valid email address, like name@example.com.',
      newsFail: 'Your signup did not go through. Check your connection and try again.',
      newsOk: 'Almost done: confirm your signup in your email.',
      learn: 'Learn for free',
      g1: 'Investing guide',
      g1D: 'Key principles and terms, in Arabic',
      g2: 'Debt guide',
      g2D: 'The best ways to pay off debt, in Arabic',
      free: 'Free',
      use: 'What I use',
      inv: 'Investing platforms',
      invD: 'For buying stocks and ETFs',
      ad: 'Ad',
      fav: 'My favorite, and free',
      smart: 'Open account',
      clear: 'Transparency',
      abroad: 'Not living in Germany?',
      close: 'Close',
      open: 'Show',
      saveH: 'How to save money',
      imp: 'Legal notice',
      dse: 'Privacy policy',
      finder: 'Find the platform for your country',
      acc: 'Bank accounts',
      accD: 'For your salary and daily spending',
      acc2: 'Compare bank accounts',
      tip: 'On the next page, tap <mark lang="de">Jetzt vergleichen</mark> to pick what suits you best.',
      card: 'Credit cards',
      cardD: 'For payments and shopping',
      card1: 'Compare credit cards',
      power: 'Save on electricity and gas',
      powerD: 'Check your contract and switch in minutes',
      ins: 'Insurance',
      insD: 'Which ones do you really need?',
      care: '<b>First check whether you need it.</b> Not everyone needs every insurance. My goal is to help you, not to sell you something.',
      i1: 'Liability insurance',
      i1D: 'Protects you if you accidentally harm someone',
      i2: 'Car insurance',
      i2D: 'If you have a car, compare prices and cover',
      i3: 'Legal insurance',
      i3D: 'Covers lawyer and court costs',
      terms: 'Read the terms and cover carefully before you sign.',
      note: '<b>Ad:</b> I may earn a commission if you sign up through these links. <mark>Nothing at all changes for you.</mark>',
      rights: 'All rights reserved.',
      rate: 'euros per month',
      legal: 'Legal',
      photo: 'Rami Alhasan in front of a wall of red daruma dolls'
    }
  };
  const nodes = [...document.querySelectorAll('[data-t]')];
  nodes.forEach(el => { TXT.ar[el.dataset.t] = el.innerHTML; });
  const m = $('m');
  let lang = 'ar';
  const langBox = document.querySelector('.lang');
  const saved = () => { try{ return localStorage.getItem('mwr_lang'); } catch(e){ return null; } };
  const setLang = l => {
    if(!TXT[l]) l = 'ar';
    lang = l;
    const t = TXT[l];
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    nodes.forEach(el => { el.innerHTML = t[el.dataset.t]; });
    document.querySelector('footer nav').setAttribute('aria-label', t.legal);
    document.querySelector('.photo').alt = t.photo;
    langBox.querySelectorAll('button').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.lang === l);
      if(b.dataset.lang === l) langBox.querySelector('.lang-now').innerHTML = b.innerHTML;
    });
    calc();   // Beträge in der Schreibweise der Sprache
    say(note);
  };
  langBox.addEventListener('click', e => {
    const b = e.target.closest('button');
    if(!b) return;
    setLang(b.dataset.lang);
    langBox.open = false;
    try{ localStorage.setItem('mwr_lang', lang); } catch(err){}
  });

  document.addEventListener('click', e => { if(!langBox.contains(e.target)) langBox.open = false; });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && langBox.open){ langBox.open = false; langBox.firstElementChild.focus(); } });

  // Reiter "Was ich nutze": Tippen oder Pfeiltasten
  const list = document.querySelector('.tl'), tabs = [...list.querySelectorAll('[role=tab]')];
  const pick = n => {
    tabs.forEach((b, k) => {
      b.setAttribute('aria-selected', k === n);
      b.tabIndex = k === n ? 0 : -1;
      $('tp-' + k).hidden = k !== n;
    });
    list.style.setProperty('--n', n);
  };
  tabs.forEach((b, n) => {
    b.addEventListener('click', () => pick(n));
    b.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key] * (document.documentElement.dir === 'rtl' ? -1 : 1);
      if(!step) return;
      e.preventDefault();
      const to = (n + step + tabs.length) % tabs.length;
      pick(to);
      tabs[to].focus();
    });
  });

  // Lesefortschritt oben. Aufklappen ändert die Seitenhöhe, deshalb auch auf die Größe hören
  const bar = $('progress');
  // Nur Scrollen bewegt den Balken: Ändert sich die Seitenhöhe (Reiter, Aufklappen, Sprache), bleibt sein Stand,
  // und ab dieser Stelle läuft er ohne Sprung bis 0 oben und 1 unten weiter
  let wait = 0, max = -1, part0 = 0, y0 = 0, shown = 0;
  const progress = () => {
    wait = 0;
    const y = Math.max(0, scrollY), now = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if(now !== max){
      if(max < 0) shown = now > 0 ? Math.min(1, y / now) : 0;
      max = now; y0 = y; part0 = shown;
    } else if(y >= max - 1) shown = 1;
    else if(y <= y0) shown = y0 ? part0 * y / y0 : 0;
    else shown = part0 + (1 - part0) * (y - y0) / (max - y0);
    bar.style.transform = `scaleX(${shown})`;
  };
  const ask = () => { wait ||= requestAnimationFrame(progress); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  new ResizeObserver(ask).observe(document.body, { box: 'border-box' });   // samt Innenabstand: den setzt die Zustimmungskarte

  // Grafiken in den Produktkarten starten erst, wenn man sie sieht
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { threshold: .3 });
  document.querySelectorAll('[data-in]').forEach(el => seen.observe(el));

  // Gleiche Formel wie js/investment-calculator.js: Monatszins 1,07^(1/12) - 1, Rate am Monatsanfang
  const YEARS = 20, i = Math.pow(1.07, 1 / 12) - 1, n = YEARS * 12;
  const grow = months => (Math.pow(1 + i, months) - 1) / i * (1 + i);
  const eur = v => Math.round(v).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US') + ' €';
  // Balken zeichnet sich einmal in zwei Schritten, wenn man hinscrollt: erst das Eingezahlte, dann die Erträge.
  // a und b: wie weit die beiden Teile schon gezeichnet sind (0 bis 1)
  const parts = $('m-parts');
  let a = 1, b = 1, counting = 0;
  const calc = () => {
    const rate = +m.value, paid = rate * n, total = Math.round(rate * grow(n) / 100) * 100, gain = total - paid;
    m.style.setProperty('--p', (rate - m.min) / (m.max - m.min) * 100 + '%');
    m.setAttribute('aria-valuetext', rate + ' ' + TXT[lang].rate);
    $('m-out').textContent = eur(rate);
    $('m-res').textContent = eur(paid * a + gain * b);
    $('m-paid').textContent = eur(paid * a);
    $('m-gain').textContent = eur(gain * b);
    parts.style.setProperty('--s', paid / total * 100);
    parts.style.setProperty('--a', a);
    parts.style.setProperty('--b', b);
    parts.classList.toggle('first', !b);
  };
  m.addEventListener('input', () => { cancelAnimationFrame(counting); a = b = 1; calc(); });
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && parts.getBoundingClientRect().bottom > innerHeight) {
    a = b = 0;
    new IntersectionObserver((list, io) => {
      if(!list.some(e => e.isIntersecting)) return;
      io.disconnect();
      if(a) return;
      let start;
      const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
      const step = now => {
        start ??= now;
        a = ease((now - start) / 1200);
        b = ease((now - start - 1500) / 1400);
        calc();
        if(b < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }, { threshold: 1, rootMargin: '0px 0px -8% 0px' }).observe(parts);
  }
  calc();

  // Newsletter (Brevo). Brevo antwortet auch bei ungültigen Adressen mit success: true, deshalb wird die Adresse hier geprüft
  // und die Meldung verweist nur auf die Bestätigungsmail.
  // Kann der Browser die Antwort nicht lesen, geht das Formular normal ab und Brevo zeigt seine eigene Seite
  const form = document.querySelector('#news form'), mail = $('news-mail'), msg = $('news-msg');
  let note = '', sending = false;
  const say = key => {
    note = key;
    msg.textContent = key ? TXT[lang][key] : '';
    msg.classList.toggle('bad', key === 'newsBad' || key === 'newsFail');
    if(key === 'newsBad') mail.setAttribute('aria-invalid', 'true'); else mail.removeAttribute('aria-invalid');
  };
  const signUp = async () => {
    const url = form.action, stop = AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined;
    let res;
    try{ res = await fetch(url + (url.includes('?') ? '&' : '?') + 'isAjax=1', { method: 'POST', body: new FormData(form), signal: stop }); }
    catch(e){
      if(e.name !== 'TypeError') return 'newsFail';   // Zeit abgelaufen
      // Keine Verbindung oder nur die Antwort gesperrt? Ist Brevo erreichbar, war es die Antwort
      try{ await fetch(url, { mode: 'no-cors', signal: stop }); } catch(err){ return 'newsFail'; }
      return 'page';
    }
    if(!res.ok) return 'newsFail';
    try{ return (await res.json()).success === true ? 'newsOk' : 'newsFail'; } catch(e){ return 'page'; }
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if(sending) return;
    mail.value = mail.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value) || !mail.validity.valid){ say('newsBad'); mail.focus(); return; }
    form.elements.locale.value = lang;
    say('');
    sending = true;
    form.setAttribute('aria-busy', 'true');
    const result = await signUp();
    sending = false;
    form.removeAttribute('aria-busy');
    if(result === 'page'){ form.submit(); return; }
    if(result === 'newsOk') mail.value = '';
    say(result);
  });
  mail.addEventListener('input', () => { if(note) say(''); });
  $('news').hidden = !/^https:\/\//.test(form.getAttribute('action'));

  // Zurück aus einem Rechner: dort kann die Sprache gewechselt worden sein
  addEventListener('pageshow', e => { if(e.persisted) setLang(saved()); });
  setLang(saved());

  // Sobald alles hier geladen ist, die Dateien der Rechner vorladen: dann öffnen sie sofort. Nicht bei Datensparmodus
  const net = navigator.connection || {};
  const warm = () => {
    if(net.saveData || /2g/.test(net.effectiveType || '')) return;
    const links = $('warm').content;
    if(document.createElement('link').relList.supports('prefetch')) document.head.append(links);
    else links.querySelectorAll('link').forEach(l => fetch(l.href).catch(() => {}));   // Safari
  };
  const later = () => setTimeout(warm, 600);
  if(document.readyState === 'complete') later(); else addEventListener('load', later);

  $('year').textContent = new Date().getFullYear();
}
