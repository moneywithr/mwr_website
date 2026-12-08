// /group-coaching-long/ – Verkaufsseite Gruppen-Workshop. Kein Framework, keine Abhängigkeiten.
// 1) Stripe-Link für alle Buchungs-Buttons  2) Scroll-Reveal mit 80ms-Staffel
// 3) Count-up der großen Zahlen  4) Sticky-CTA mobil  5) Bewertungen (Wisch-Reihe) + Dialog  6) E-Mail-Formular
(function(){
  'use strict';

  // TODO vor dem Livegang: echten Stripe-Checkout-Link (240 €) eintragen.
  // Solange leer, bleibt href="#STRIPE_LINK" aus dem HTML stehen.
  var STRIPE_URL = '';

  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  if(STRIPE_URL){
    document.querySelectorAll('[data-cta]').forEach(function(a){ a.href = STRIPE_URL; });
  }

  var year = document.getElementById('cn-year');
  if(year) year.textContent = new Date().getFullYear();

  // ---------- Arabisch-indische Ziffern ----------
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function toAr(n){ return String(n).replace(/\d/g, function(d){ return AR[d]; }); }

  // ---------- 5) Bewertungen: Reihe zum Wischen + Dialog (bewegt sich nicht von selbst) ----------
  // Gleiche Daten wie dort (Name, Text, Datum, Flagge), Reihenfolge bei jedem Aufruf zufällig.
  (function(){
    var reviews = (window.COACHING_REVIEWS || []).slice();
    var row = document.getElementById('cn-row');
    var track = document.getElementById('cn-track');
    var dialog = document.getElementById('cn-dialog');
    if(!row || !track || !reviews.length) return;
    var COUNTRY = { de:'Deutschland', at:'Österreich', se:'Schweden', us:'USA', uk:'United Kingdom' };
    var N = reviews.length;
    for(var i = N - 1; i > 0; i--){ var k = Math.floor(Math.random() * (i + 1)); var t = reviews[i]; reviews[i] = reviews[k]; reviews[k] = t; }

    function fmtDate(iso){ var p = iso.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }

    function card(r, dup){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cn-review cn-card';
      if(dup){ b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; }
      else b.setAttribute('aria-label', 'تقييم ' + r.name + '، اضغط لتقرأه كامل');
      var p = document.createElement('p');
      p.className = 'cn-review-text'; p.dir = 'auto'; p.textContent = r.text.trim();
      var foot = document.createElement('span'); foot.className = 'cn-review-foot';
      var who = document.createElement('span'); who.className = 'cn-review-who';
      var n = document.createElement('span'); n.className = 'cn-review-name'; n.dir = 'auto'; n.textContent = r.name;
      var d = document.createElement('span'); d.className = 'cn-review-date'; d.dir = 'ltr'; d.textContent = fmtDate(r.date);
      var img = document.createElement('img'); img.className = 'cn-review-flag'; img.src = '/img/flags/' + r.country + '.svg';
      img.alt = COUNTRY[r.country] || ''; img.width = 30; img.height = 20; img.loading = 'lazy';
      who.append(n, d); foot.append(who, img); b.append(p, foot);
      b.addEventListener('click', function(){ show(r); });
      return b;
    }
    reviews.forEach(function(r){ track.appendChild(card(r, false)); });

    // --- Dialog ---
    var openReview = null;
    var dName = document.getElementById('cn-dialog-name'), dText = document.getElementById('cn-dialog-text');
    var dDate = document.getElementById('cn-dialog-date'), dFlag = document.getElementById('cn-dialog-flag');
    function fill(r){
      dName.textContent = r.name; dText.textContent = r.text.trim(); dDate.textContent = fmtDate(r.date);
      dFlag.src = '/img/flags/' + r.country + '.svg'; dFlag.alt = COUNTRY[r.country] || '';
      var body = dialog.querySelector('.cn-dialog-body'); if(body) body.scrollTop = 0;
    }
    function show(r){
      openReview = r; fill(r);
      if(dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    }
    function step(delta){ var i = reviews.indexOf(openReview); openReview = reviews[(i + delta + N) % N]; fill(openReview); }
    document.getElementById('cn-dialog-prev').addEventListener('click', function(){ step(-1); });
    document.getElementById('cn-dialog-next').addEventListener('click', function(){ step(1); });
    document.getElementById('cn-dialog-close').addEventListener('click', function(){ dialog.close(); });
    dialog.addEventListener('click', function(e){ if(e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function(){ openReview = null; });
    // RTL: Pfeil links = nächste Bewertung
    dialog.addEventListener('keydown', function(e){
      if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      step(e.key === 'ArrowLeft' ? 1 : -1); e.preventDefault();
    });
    var touchX = null;
    dialog.addEventListener('touchstart', function(e){ touchX = e.touches[0].clientX; }, { passive:true });
    dialog.addEventListener('touchend', function(e){
      if(touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX; touchX = null;
      if(Math.abs(dx) >= 60) step(dx > 0 ? 1 : -1);
    }, { passive:true });

    // Pfeil-Buttons (nur Desktop sichtbar): eine Karte weiter. RTL: "weiter" = nach links.
    var prev = document.getElementById('cn-row-prev'), next = document.getElementById('cn-row-next');
    function stepRow(dir){
      var c = track.querySelector('.cn-review');
      var w = c ? c.offsetWidth + 16 : 320;
      row.scrollBy({ left: -dir * w, behavior: reduced ? 'auto' : 'smooth' });
    }
    function updateNav(){
      if(!prev) return;
      var max = row.scrollWidth - row.clientWidth;
      var pos = Math.abs(row.scrollLeft); // RTL: scrollLeft läuft ins Negative
      prev.disabled = pos < 4;
      next.disabled = pos > max - 4;
    }
    if(prev){ prev.addEventListener('click', function(){ stepRow(-1); }); next.addEventListener('click', function(){ stepRow(1); }); }
    row.addEventListener('scroll', updateNav, { passive:true });
    window.addEventListener('resize', updateNav);
    updateNav();
  })();

  // ---------- 2) Scroll-Reveal ----------
  // Jedes .rv wird beobachtet; was im selben Durchlauf sichtbar wird, erscheint
  // nacheinander mit 80ms Abstand (Abschnitt für Abschnitt, Liste Punkt für Punkt).
  var STAGGER = 80, DUR = 500;
  var rvs = document.querySelectorAll('.rv');

  function done(el){ setTimeout(function(){ el.classList.add('is-done'); el.style.removeProperty('--rv-delay'); }, DUR + 400); }

  if(reduced || !hasIO){
    rvs.forEach(function(el){ el.classList.add('is-in', 'is-done'); });
  } else {
    var rvIO = new IntersectionObserver(function(entries){
      var k = 0;
      entries.forEach(function(e){
        if(!e.isIntersecting) return;
        var el = e.target;
        el.style.setProperty('--rv-delay', (k++ * STAGGER) + 'ms');
        el.classList.add('is-in');
        rvIO.unobserve(el);
        done(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    rvs.forEach(function(el){ rvIO.observe(el); });
  }

  // ---------- 3) Count-up (einmal, 800ms, ease-out) ----------
  var nums = document.querySelectorAll('.cn-num[data-count]');
  function countUp(el){
    var target = parseInt(el.getAttribute('data-count'), 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var final = el.textContent;
    var t0 = null;
    function step(t){
      if(t0 === null) t0 = t;
      var p = Math.min((t - t0) / 800, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + toAr(Math.round(target * eased));
      if(p < 1) requestAnimationFrame(step); else el.textContent = final;
    }
    el.textContent = prefix + toAr(0);
    requestAnimationFrame(step);
  }
  if(!reduced && hasIO && nums.length){
    var numIO = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(!e.isIntersecting) return;
        numIO.unobserve(e.target);
        countUp(e.target);
      });
    }, { threshold: 0.6 });
    nums.forEach(function(el){ numIO.observe(el); });
  }

  // ---------- 4) Sticky-CTA: erscheint, sobald der Hero aus dem Bild ist ----------
  var sticky = document.getElementById('cn-sticky');
  var hero = document.getElementById('top');
  if(sticky && hero && hasIO){
    document.body.classList.add('has-sticky');
    var link = sticky.querySelector('a');
    new IntersectionObserver(function(entries){
      var past = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
      sticky.classList.toggle('is-on', past);
      sticky.setAttribute('aria-hidden', past ? 'false' : 'true');
      link.tabIndex = past ? 0 : -1;
    }).observe(hero);
  }

  // ---------- 8) Rechner: Kosten pro Tag Aufschub ----------
  // Endwert einer monatlichen Sparrate (nachschüssig), 7 % p. a. monatlich verzinst.
  // "Heute" = 30 Jahre, "später" = 30 - Aufschub Jahre (gleiches Enddatum).
  (function(){
    var calc = document.getElementById('cn-calc');
    if(!calc) return;
    var YEARS = 30, R = 0.07 / 12, MIN = 1, MAX = 100000;
    var amountEl = document.getElementById('cn-calc-amount');
    var range = document.getElementById('cn-calc-range');
    var dayEl = document.getElementById('cn-calc-day');
    var nowEl = document.getElementById('cn-calc-now'), lateEl = document.getElementById('cn-calc-late');
    var lateLabel = document.getElementById('cn-calc-late-label'), diffEl = document.getElementById('cn-calc-diff');
    var fillNow = document.getElementById('cn-calc-fill-now'), fillLate = document.getElementById('cn-calc-fill-late');
    var amountBtns = calc.querySelectorAll('[data-amount]'), delayBtns = calc.querySelectorAll('[data-delay]');
    var fmt = window.Intl ? new Intl.NumberFormat('ar-EG', { maximumFractionDigits:0 }) : { format: function(n){ return toAr(Math.round(n)); } };
    var fmt1 = window.Intl ? new Intl.NumberFormat('ar-EG', { maximumFractionDigits:1 }) : fmt;
    function dayTxt(n){ return n < 10 ? fmt1.format(Math.round(n * 10) / 10) : fmt.format(Math.round(n)); }
    var amount = 200, delay = 5, shown = 0, anim = null, first = true;
    var DELAY_TXT = { 1:'إذا بلّشت بعد سنة', 3:'إذا بلّشت بعد ٣ سنين', 5:'إذا بلّشت بعد ٥ سنين', 10:'إذا بلّشت بعد ١٠ سنين' };

    function fv(m, years){ var n = years * 12; return m * (Math.pow(1 + R, n) - 1) / R; }
    function parse(v){ v = String(v).replace(/[٠-٩]/g, function(d){ return AR.indexOf(d); }).replace(/[^\d]/g, ''); return v ? parseInt(v, 10) : 0; }
    function euro(n){ return fmt.format(Math.round(n / 100) * 100) + ' €'; }
    function setRangeFill(){ var p = (Math.min(Math.max(amount, 25), 2000) - 25) / (2000 - 25) * 100; range.style.setProperty('--p', p + '%'); }

    function animateDay(to){
      if(anim) cancelAnimationFrame(anim);
      if(reduced || first){ first = false; shown = to; dayEl.textContent = dayTxt(to); return; }
      var from = shown, t0 = null;
      dayEl.classList.remove('is-bump'); void dayEl.offsetWidth; dayEl.classList.add('is-bump');
      (function step(t){
        if(t0 === null) t0 = t;
        var p = Math.min((t - t0) / 450, 1), e = 1 - Math.pow(1 - p, 3);
        shown = from + (to - from) * e;
        dayEl.textContent = dayTxt(p < 1 && to >= 10 ? Math.round(shown) : shown);
        if(p < 1) anim = requestAnimationFrame(step); else { shown = to; anim = null; }
      })(performance.now());
    }

    function render(){
      var now = fv(amount, YEARS), late = fv(amount, YEARS - delay), diff = now - late;
      var perDay = diff / (delay * 365);
      nowEl.textContent = euro(now); lateEl.textContent = euro(late); diffEl.textContent = euro(diff);
      lateLabel.textContent = DELAY_TXT[delay];
      fillNow.style.setProperty('--w', 1); fillLate.style.setProperty('--w', now ? (late / now).toFixed(3) : 0);
      animateDay(perDay >= 10 ? Math.round(perDay) : Math.round(perDay * 10) / 10);
      amountBtns.forEach(function(b){ b.classList.toggle('is-on', +b.getAttribute('data-amount') === amount); });
      setRangeFill();
    }

    amountEl.addEventListener('input', function(){
      var v = Math.min(parse(amountEl.value), MAX);
      amount = Math.max(v, MIN);
      if(v) amountEl.value = v;
      if(amount >= 25 && amount <= 2000) range.value = amount;
      render();
    });
    amountEl.addEventListener('blur', function(){ amountEl.value = amount; });
    range.addEventListener('input', function(){ amount = +range.value; amountEl.value = amount; render(); });
    amountBtns.forEach(function(b){ b.addEventListener('click', function(){ amount = +b.getAttribute('data-amount'); amountEl.value = amount; range.value = amount; render(); }); });
    delayBtns.forEach(function(b){ b.addEventListener('click', function(){
      delay = +b.getAttribute('data-delay');
      delayBtns.forEach(function(x){ var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
      render();
    }); });
    render();
  })();

  // ---------- 7) Lesefortschritt (Lime-Linie oben) ----------
  var bar = document.getElementById('cn-progress');
  if(bar && !reduced){
    var ticking = false;
    var paint = function(){
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(scrollY / h, 1) : 0) + ')';
      ticking = false;
    };
    addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(paint); } }, { passive:true });
    paint();
  }

  // ---------- 6) E-Mail (Brevo): kurze Prüfung vor dem Absenden ----------
  var form = document.querySelector('.cn-email');
  if(form){
    var status = document.getElementById('cn-email-status');
    form.addEventListener('submit', function(e){
      var email = form.elements.EMAIL.value.trim();
      var consent = document.getElementById('cn-consent').checked;
      var msg = '';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg = 'اكتب إيميل صحيح.';
      else if(!consent) msg = 'لازم توافق ع إرسال الإيميل لـBrevo.';
      if(msg){
        e.preventDefault();
        status.textContent = msg;
        status.className = 'cn-email-status is-err';
        (msg.indexOf('Brevo') > -1 ? document.getElementById('cn-consent') : form.elements.EMAIL).focus();
        return;
      }
      status.textContent = '';
      status.className = 'cn-email-status';
    });
  }
})();
