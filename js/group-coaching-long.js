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
      el.textContent = prefix + Math.round(target * eased);
      if(p < 1) requestAnimationFrame(step); else el.textContent = final;
    }
    el.textContent = prefix + 0;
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
  // Bewusst einfach: nur der Monatsbetrag ist einstellbar. Annahmen fest:
  // 7 % p. a. (monatlich verzinst), Vergleich "heute starten" vs. "in 5 Jahren
  // starten", beides bis 30 Jahre ab heute. Kosten/Tag = Differenz / (5 × 365).
  (function(){
    var calc = document.getElementById('cn-calc');
    if(!calc) return;
    var YEARS = 30, DELAY = 5, R = 0.07 / 12, MAX = 100000;
    var amountEl = document.getElementById('cn-calc-amount');
    var range = document.getElementById('cn-calc-range');
    var dayEl = document.getElementById('cn-calc-day'), diffEl = document.getElementById('cn-calc-diff');
    var amountBtns = calc.querySelectorAll('[data-amount]');
    var fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits:0 });
    var amount = 200, shown = 0, anim = null, first = true;

    function fv(m, years){ var n = years * 12; return m * (Math.pow(1 + R, n) - 1) / R; }
    function parse(v){ v = String(v).replace(/[٠-٩]/g, function(d){ return d.charCodeAt(0) - 0x0660; }).replace(/[^\d]/g, ''); return v ? parseInt(v, 10) : 0; }
    function setRangeFill(){ var p = (Math.min(Math.max(amount, 25), 2000) - 25) / (2000 - 25) * 100; range.style.setProperty('--p', p + '%'); }

    function animateDay(to){
      if(anim) cancelAnimationFrame(anim);
      if(reduced || first){ first = false; shown = to; dayEl.textContent = fmt.format(to); return; }
      var from = shown, t0 = null;
      dayEl.classList.remove('is-bump'); void dayEl.offsetWidth; dayEl.classList.add('is-bump');
      (function step(t){
        if(t0 === null) t0 = t;
        var p = Math.min((t - t0) / 450, 1), e = 1 - Math.pow(1 - p, 3);
        shown = from + (to - from) * e;
        dayEl.textContent = fmt.format(Math.round(shown));
        if(p < 1) anim = requestAnimationFrame(step); else { shown = to; anim = null; }
      })(performance.now());
    }

    function render(){
      var diff = fv(amount, YEARS) - fv(amount, YEARS - DELAY);
      diffEl.textContent = fmt.format(Math.round(diff / 1000) * 1000) + ' €';
      animateDay(Math.max(1, Math.round(diff / (DELAY * 365))));
      amountBtns.forEach(function(b){ b.classList.toggle('is-on', +b.getAttribute('data-amount') === amount); });
      setRangeFill();
    }

    amountEl.addEventListener('input', function(){
      var v = Math.min(parse(amountEl.value), MAX);
      amount = Math.max(v, 1);
      if(v) amountEl.value = v;
      if(amount >= 25 && amount <= 2000) range.value = amount;
      render();
    });
    amountEl.addEventListener('blur', function(){ amountEl.value = amount; });
    range.addEventListener('input', function(){ amount = +range.value; amountEl.value = amount; render(); });
    amountBtns.forEach(function(b){ b.addEventListener('click', function(){ amount = +b.getAttribute('data-amount'); amountEl.value = amount; range.value = amount; render(); }); });
    render();
  })();

  // ---------- 9) Inflation: 1000-€-Schein brennt ab (2,5 % p. a. angenommen) ----------
  // Verbrannter Anteil = verlorene Kaufkraft. Die Brandkante läuft von links nach rechts.
  (function(){
    var r = document.getElementById('cn-infl-range');
    if(!r) return;
    var whenEl = document.getElementById('cn-infl-when'), vEl = document.getElementById('cn-infl-val');
    var lEl = document.getElementById('cn-infl-loss');
    var cut = document.getElementById('cn-bn-cut'), charEl = document.getElementById('cn-bn-char');
    var flames = document.getElementById('cn-bn-flames');
    var NS = 'http://www.w3.org/2000/svg';
    // feste, unregelmäßige Kante (gleich bei jedem Aufruf, damit sie nicht flackert)
    var JAG = [0,9,-6,12,-3,7,-10,5,-4,11,-7,3,-8,6,0];
    var FLAMES = [];
    for(var f = 0; f < 5; f++){
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'cn-bn-flame');
      g.style.animationDelay = (f * 0.17) + 's';
      var glow = document.createElementNS(NS, 'circle'); glow.setAttribute('r', '16'); glow.setAttribute('fill', 'url(#cn-bn-glow)');
      var outer = document.createElementNS(NS, 'path'); outer.setAttribute('d', 'M0 0C-9 -6 -7 -16 -2 -26C0 -18 6 -16 5 -8C9 -10 8 -4 6 0Z'); outer.setAttribute('fill', '#FF7A1A');
      var inner = document.createElementNS(NS, 'path'); inner.setAttribute('d', 'M0 0C-4 -3 -3 -9 0 -14C1 -9 4 -7 3 -3Z'); inner.setAttribute('fill', '#FFD34D');
      g.append(glow, outer, inner); flames.appendChild(g); FLAMES.push(g);
    }
    function edge(x){
      var pts = [], n = JAG.length - 1;
      for(var i = 0; i <= n; i++) pts.push([x + JAG[i], 20 + 150 * i / n]);
      return pts;
    }
    function draw(lost){
      var x = 10 + 320 * lost;           // Brandkante
      var e = edge(x);
      var d = 'M340 0H' + e[0][0] + 'V20';
      e.forEach(function(p){ d += 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); });
      d += 'V190H340Z';
      cut.setAttribute('d', lost > 0.005 ? d : 'M0 0H340V190H0Z');
      var c = 'M' + e[0][0] + ' ' + e[0][1];
      e.forEach(function(p){ c += 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); });
      charEl.setAttribute('d', lost > 0.005 ? c : '');
      FLAMES.forEach(function(g, k){
        var p = e[2 + k * 3];
        g.setAttribute('transform', 'translate(' + (p[0] + 2).toFixed(1) + ' ' + (p[1] + 6).toFixed(1) + ')');
        g.style.opacity = lost > 0.005 ? 1 : 0;
      });
    }
    function when(y){
      whenEl.textContent = '';
      if(y === 1){ whenEl.textContent = 'بعد سنة'; return; }
      if(y === 2){ whenEl.textContent = 'بعد سنتين'; return; }
      var b = document.createElement('b'); b.textContent = y;
      whenEl.append('بعد ', b, ' ' + (y <= 10 ? 'سنين' : 'سنة'));
    }
    function render(){
      var y = +r.value, v = Math.round(1000 / Math.pow(1.025, y));
      when(y); vEl.textContent = v + ' €'; lEl.textContent = (1000 - v) + ' €';
      draw((1000 - v) / 1000);
      r.style.setProperty('--p', ((y - 1) / 29 * 100) + '%');
      r.setAttribute('aria-valuetext', y + ' سنين: ' + v + ' يورو من 1000');
    }
    r.addEventListener('input', function(){ stop(); render(); });
    render();

    // Läuft einmal von selbst los, sobald sichtbar: Jahr für Jahr bis 30.
    // Jede Berührung des Sliders stoppt das sofort.
    var timer = null;
    function stop(){ if(timer){ clearInterval(timer); timer = null; } }
    ['pointerdown','keydown','touchstart'].forEach(function(ev){ r.addEventListener(ev, stop, { passive:true }); });
    var box = document.getElementById('cn-infl');
    if(!reduced && hasIO && box){
      var io = new IntersectionObserver(function(en){
        if(!en[0].isIntersecting) return;
        io.disconnect();
        r.value = 1; render();
        setTimeout(function(){
          timer = setInterval(function(){
            if(+r.value >= 30){ stop(); return; }
            r.value = +r.value + 1; render();
          }, 260);
        }, 700);
      }, { threshold: 0.6 });
      io.observe(box);
    }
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
