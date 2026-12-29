// /group-coaching-long/ – Verkaufsseite Gruppen-Workshop. Kein Framework, keine Abhängigkeiten.
// 1) Stripe-Link für alle Buchungs-Buttons  2) Scroll-Reveal mit 80ms-Staffel
// 3) Count-up der großen Zahlen  4) Sticky-CTA mobil  5) Bewertungen (Wisch-Reihe) + Dialog  6) E-Mail-Formular
(function(){
  'use strict';

  // TODO vor dem Livegang: echten Stripe-Checkout-Link (240 €) eintragen.
  // Solange leer, bleibt href="#STRIPE_LINK" aus dem HTML stehen.
  var STRIPE_URL = '';

  // Sprache: Arabisch (Standard, RTL) oder Deutsch (Testseite /group-coaching-test/de/, LTR)
  var DE = document.documentElement.lang === 'de';
  var RTL = document.documentElement.dir !== 'ltr';
  var T = DE ? {
    year1: 'Nach 1 Jahr', year2: null, yearsPre: 'Nach ', years: function(y){ return ' Jahren'; },
    valuetext: function(y, v){ return y + ' Jahre: ' + v + ' Euro von 100'; },
    badEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    noConsent: 'Bitte stimme der Weitergabe deiner E-Mail an Brevo zu.',
    locale: 'de-DE'
  } : {
    year1: 'بعد سنة', year2: 'بعد سنتين', yearsPre: 'بعد ', years: function(y){ return ' ' + (y <= 10 ? 'سنين' : 'سنة'); },
    valuetext: function(y, v){ return y + ' سنين: ' + v + ' يورو من 100'; },
    badEmail: 'اكتب إيميل صحيح.',
    noConsent: 'لازم توافق ع إرسال الإيميل لـBrevo.',
    locale: 'en-US'
  };

  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  if(STRIPE_URL){
    // nur die Buttons mit Preis führen direkt zur Zahlung; die übrigen springen zu den Details
    document.querySelectorAll('[data-cta][href="#STRIPE_LINK"]').forEach(function(a){ a.href = STRIPE_URL; });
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

    function fmtDate(iso){ var p = iso.split('-'); return p.join('.'); }

    function card(r, dup){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cn-review cn-card';
      if(dup){ b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; }
      else b.setAttribute('aria-haspopup', 'dialog');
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
    // RTL: Pfeil links = nächste Bewertung (LTR: Pfeil rechts)
    dialog.addEventListener('keydown', function(e){
      if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      step((e.key === 'ArrowLeft') === RTL ? 1 : -1); e.preventDefault();
    });
    var touchX = null;
    dialog.addEventListener('touchstart', function(e){ touchX = e.touches[0].clientX; }, { passive:true });
    dialog.addEventListener('touchend', function(e){
      if(touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX; touchX = null;
      if(Math.abs(dx) >= 60) step((dx > 0) === RTL ? 1 : -1);
    }, { passive:true });

    // Pfeil-Buttons (nur Desktop sichtbar): eine Karte weiter. RTL: "weiter" = nach links.
    var prev = document.getElementById('cn-row-prev'), next = document.getElementById('cn-row-next');
    function stepRow(dir){
      var c = track.querySelector('.cn-review');
      var w = c ? c.offsetWidth + 16 : 320;
      row.scrollBy({ left: (RTL ? -dir : dir) * w, behavior: reduced ? 'auto' : 'smooth' });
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

  // ---------- 3b) Rente: beide Balken voll, dann fällt der zweite auf 45 % und wird dabei rot ----------
  // Ohne JS / bei reduzierter Bewegung bleibt der Endzustand aus dem HTML stehen.
  (function(){
    var box = document.getElementById('cn-pension');
    var fill = document.getElementById('cn-pen-fill');
    var val = document.getElementById('cn-pen-val');
    var eur = document.getElementById('cn-pen-eur');
    if(!box || !fill || !val || !eur || reduced || !hasIO) return;
    var INK = [14, 21, 20], RED = [217, 83, 74], RED_TXT = [179, 38, 30];
    function mix(to, k){ return 'rgb(' + INK.map(function(v, i){ return Math.round(v + (to[i] - v) * k); }).join(',') + ')'; }
    function set(pct){
      var k = (100 - pct) / 55; // 0 = voll und dunkel, 1 = 45 % und rot
      fill.style.backgroundColor = mix(RED, k);
      val.style.color = eur.parentNode.style.color = mix(RED_TXT, k);
      fill.style.setProperty('--w', pct + '%');
      val.textContent = Math.round(pct) + '%';
      eur.textContent = String(Math.round(pct * 10));
    }
    box.classList.add('is-wait'); set(100);
    var io = new IntersectionObserver(function(entries){
      if(!entries[0].isIntersecting) return;
      io.disconnect();
      // kurz beide voll zeigen, dann weich fallen (langsam los, langsam aus)
      setTimeout(function(){
        var t0 = null, D = 2400;
        function step(t){
          if(t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / D);
          var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          set(100 - 55 * e);
          if(p < 1){ requestAnimationFrame(step); }
          else { val.innerHTML = '&lt;45%'; box.classList.remove('is-wait'); }
        }
        requestAnimationFrame(step);
      }, 700);
    }, { threshold: 0.6, rootMargin: '0px 0px -12% 0px' });
    io.observe(box.querySelector('.cn-bars'));
  })();

  // ---------- 4) Sticky-CTA: erscheint, sobald der Hero aus dem Bild ist ----------
  var sticky = document.getElementById('cn-sticky');
  var hero = document.getElementById('top');
  // Blendet sich aus, solange ein anderer Buchungs-Button, das E-Mail-Formular oder der
  // Footer im Bild ist (sonst doppelter Button bzw. verdeckte Eingabe), und solange
  // ein Eingabefeld fokussiert ist (Tastatur offen).
  if(sticky && hero && hasIO){
    document.body.classList.add('has-sticky');
    var link = sticky.querySelector('a');
    var pastHero = false, typing = false, inView = new Set();
    function update(){
      var on = pastHero && !typing && inView.size === 0;
      sticky.classList.toggle('is-on', on);
      sticky.setAttribute('aria-hidden', on ? 'false' : 'true');
      link.tabIndex = on ? 0 : -1;
    }
    new IntersectionObserver(function(entries){
      pastHero = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
      update();
    }).observe(hero);
    var blockIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting) inView.add(en.target); else inView.delete(en.target); });
      update();
    }, { rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('main [data-cta], .cn-email, .cn-footer').forEach(function(el){
      if(!sticky.contains(el)) blockIO.observe(el);
    });
    document.addEventListener('focusin', function(e){ if(e.target.matches('input, textarea')){ typing = true; update(); } });
    document.addEventListener('focusout', function(e){ if(e.target.matches('input, textarea')){ typing = false; update(); } });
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
    var fmt = new Intl.NumberFormat(T.locale, { maximumFractionDigits:0 });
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

    var how = { amt:document.getElementById('cn-how-amt'), now:document.getElementById('cn-how-now'), late:document.getElementById('cn-how-late'), diff:document.getElementById('cn-how-diff'), day:document.getElementById('cn-how-day') };
    function k(x){ return Math.round(x / 1000) * 1000; }

    function render(){
      var now = fv(amount, YEARS), late = fv(amount, YEARS - DELAY), diff = now - late;
      // gerundete Werte so, dass "heute − später = Differenz" auch in der Erklärung aufgeht
      var diffK = k(now) - k(late), day = Math.max(1, Math.round(diff / (DELAY * 365)));
      diffEl.textContent = fmt.format(diffK) + ' €';
      if(how.amt){
        how.amt.textContent = fmt.format(amount);
        how.now.textContent = fmt.format(k(now)) + ' €';
        how.late.textContent = fmt.format(k(late)) + ' €';
        how.diff.textContent = fmt.format(diffK) + ' €';
        how.day.textContent = fmt.format(day) + ' €';
      }
      animateDay(day);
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

  // ---------- 9) Inflation: 100-€-Schein brennt ab (2,5 % p. a. angenommen) ----------
  // Verbrannter Anteil = verlorene Kaufkraft. Die Brandkante läuft von rechts nach links.
  (function(){
    var r = document.getElementById('cn-infl-range');
    if(!r) return;
    var whenEl = document.getElementById('cn-infl-when'), vEl = document.getElementById('cn-infl-val');
    var lEl = document.getElementById('cn-infl-loss');
    var cut = document.getElementById('cn-bn-cut'), scorch = document.getElementById('cn-bn-scorch');
    var grad = document.getElementById('cn-bn-scorch-g');
    var ember = document.getElementById('cn-bn-ember'), ember2 = document.getElementById('cn-bn-ember2');
    var fx = document.getElementById('cn-bn-fx'), bits = document.getElementById('cn-bn-bits');
    var ash = document.getElementById('cn-bn-ash'), charEl = document.getElementById('cn-bn-char');
    var NS = 'http://www.w3.org/2000/svg';
    // feste, unregelmäßige Brandkante (gleich bei jedem Aufruf, damit sie nicht springt)
    var JAG = [0,-8,5,-12,2,-6,9,-4,6,-10,3,-7,8,-3,0];
    // Flammen (steigen nach oben) und Rauch, einmal gebaut, dann nur verschoben
    var FL = [];
    for(var f = 0; f < 4; f++){
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'cn-bn-fl');
      var w = document.createElementNS(NS, 'g'); w.setAttribute('class', 'cn-bn-fl-in'); w.style.animationDelay = (-f * 0.23) + 's'; w.style.animationDuration = (0.55 + f * 0.09) + 's';
      var o = document.createElementNS(NS, 'path'); o.setAttribute('d', 'M0 0C-12 -5 -12 -20 -4 -34C-3 -24 3 -22 2 -40C10 -28 14 -14 10 -4C8 -1 4 1 0 0Z'); o.setAttribute('fill', 'url(#cn-bn-fire)');
      var c = document.createElementNS(NS, 'path'); c.setAttribute('d', 'M0 0C-5 -3 -5 -10 -1 -17C0 -11 4 -9 3 -4C3 -2 2 0 0 0Z'); c.setAttribute('fill', '#FFF4C4'); c.setAttribute('opacity', '.9');
      w.append(o, c); g.append(w); fx.appendChild(g);
      FL.push(g);
    }
    // Rauch, Funken und Ascheflocken: hängen an der Brandkante, Animation per CSS
    var BITS = [];
    function bit(tag, cls, attrs, delay, k){
      var el = document.createElementNS(NS, tag); el.setAttribute('class', cls);
      for(var a in attrs) el.setAttribute(a, attrs[a]);
      el.style.animationDelay = delay + 's';
      var holder = document.createElementNS(NS, 'g'); holder.appendChild(el); bits.appendChild(holder);
      BITS.push({ g: holder, k: k });
    }
    for(var q = 0; q < 3; q++) bit('circle', 'cn-bn-smoke', { r: 7 }, q * 0.8, 2 + q * 4);
    for(q = 0; q < 6; q++) bit('circle', 'cn-bn-spark', { r: 1.3 }, q * 0.37, 1 + q * 2);
    for(q = 0; q < 6; q++) bit('path', 'cn-bn-flake', { d: 'M0 0l3-1 2 2-1 3-3 0-2-2z' }, q * 0.55, 2 + q * 2);
    function edge(x){
      var pts = [], n = JAG.length - 1;
      for(var i = 0; i <= n; i++) pts.push([x + JAG[i], 50 + 160 * i / n]);
      return pts;
    }
    function line(e){ return e.map(function(p, i){ return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
    // brennt von rechts nach links (RTL: vom Anfang der Zeile her)
    function draw(lost){
      var on = lost > 0.005;
      var x = 330 - 320 * lost;
      var e = edge(x);
      cut.setAttribute('d', on ? 'M0 0H' + e[0][0].toFixed(1) + 'V50' + line(e).replace(/^M/, 'L') + 'V230H0Z' : 'M0 0H340V230H0Z');
      scorch.setAttribute('x', (x - 50).toFixed(1)); scorch.setAttribute('width', on ? '70' : '0');
      grad.setAttribute('x1', (x - 50).toFixed(1)); grad.setAttribute('x2', (x + 12).toFixed(1));
      ember.setAttribute('d', on ? line(e) : ''); ember2.setAttribute('d', on ? line(e) : '');
      charEl.setAttribute('d', on ? line(e.map(function(p, i){ return [p[0] + 3 + (i % 3), p[1]]; })) : '');
      // Aschehaufen unter dem verbrannten Teil, wächst mit
      var h = 3 + 16 * lost, xa = Math.min(x + 6, 330);
      ash.setAttribute('d', on ? 'M' + xa.toFixed(1) + ' 216C' + (xa + 10).toFixed(1) + ' ' + (216 - h).toFixed(1) + ' ' + (xa + 40).toFixed(1) + ' ' + (213 - h).toFixed(1) + ' ' + ((xa + 336) / 2).toFixed(1) + ' ' + (214 - h * .8).toFixed(1) + 'S338 210 338 216Z' : '');
      BITS.forEach(function(b){
        var p = e[b.k];
        b.g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
        b.g.style.opacity = on ? 1 : 0;
      });
      FL.forEach(function(g, k){
        var p = e[1 + k * 4];
        g.setAttribute('transform', 'translate(' + (p[0] + 1).toFixed(1) + ' ' + (p[1] + 4).toFixed(1) + ') scale(' + (0.7 + Math.min(lost, .5)) + ')');
        g.style.opacity = on ? 1 : 0;
      });
    }
    function when(y){
      whenEl.textContent = '';
      if(y === 1){ whenEl.textContent = T.year1; return; }
      if(y === 2 && T.year2){ whenEl.textContent = T.year2; return; }
      var b = document.createElement('b'); b.textContent = y;
      whenEl.append(T.yearsPre, b, T.years(y));
    }
    function render(){
      var y = +r.value, v = Math.round(100 / Math.pow(1.025, y));
      when(y); vEl.textContent = v + ' €'; lEl.textContent = (100 - v) + ' €';
      draw(1 - 1 / Math.pow(1.025, y));
      r.style.setProperty('--p', ((y - 1) / 29 * 100) + '%');
      r.setAttribute('aria-valuetext', T.valuetext(y, v));
    }
    r.addEventListener('input', render);
    render();

  })();

  // ---------- 10) 5 Schritte als welliger Weg: Punktlinie wächst von Station zu Station, jede Station erscheint erst beim Erreichen, am Ende „du“ schlafend auf dem Kissen (= finanzielle Ruhe) ----------
  (function(){
    var svg = document.getElementById('cn-road');
    if(!svg) return;
    var NS = 'http://www.w3.org/2000/svg';
    var path = document.getElementById('cn-road-path'), reveal = document.getElementById('cn-road-reveal');
    var nodesG = document.getElementById('cn-road-nodes'), flag = document.getElementById('cn-road-flag');
    var L = path.getTotalLength();
    var STOPS = [0, .2, .4, .6, .8, 1]; // 1–5, Ziel
    function pt(f){ return path.getPointAtLength(L * f); }
    var nodes = [];
    for(var i = 1; i <= 5; i++){
      var p = pt(STOPS[i - 1]);
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'cn-road-node');
      g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '17');
      var t = document.createElementNS(NS, 'text'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('y', '6'); t.textContent = i;
      var inner = document.createElementNS(NS, 'g'); inner.setAttribute('class', 'cn-road-node-in'); inner.append(c, t);
      g.appendChild(inner); nodesG.appendChild(g); nodes.push(g);
    }
    var e = pt(1); flag.setAttribute('transform', 'translate(' + (e.x + 2).toFixed(1) + ' ' + (e.y + 2).toFixed(1) + ')');
    // Punktlinie wird nur bis zur aktuellen Stelle aufgedeckt; Stationen erscheinen erst, wenn sie erreicht sind
    reveal.style.strokeDasharray = L;
    function setAt(f){
      reveal.style.strokeDashoffset = L * (1 - f);
      nodes.forEach(function(n, k){ n.classList.toggle('is-on', f >= STOPS[k] - 0.001); });
      flag.classList.toggle('is-on', f >= 0.999);
    }
    if(reduced || !hasIO){ setAt(1); return; }
    setAt(0);
    var LEG = 430, PAUSE = 110; // pro Etappe gut 0,5 s
    function leg(i){
      if(i >= STOPS.length) return;
      var from = STOPS[i - 1], to = STOPS[i], t0 = null;
      (function step(t){
        if(t0 === null) t0 = t;
        var q = Math.min((t - t0) / LEG, 1), k = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
        setAt(from + (to - from) * k);
        if(q < 1) requestAnimationFrame(step); else setTimeout(function(){ leg(i + 1); }, PAUSE);
      })(performance.now());
    }
    var io = new IntersectionObserver(function(en){
      if(!en[0].isIntersecting) return;
      io.disconnect(); setTimeout(function(){ leg(1); }, 250);
    }, { threshold: 0.45 });
    io.observe(svg);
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
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg = T.badEmail;
      else if(!consent) msg = T.noConsent;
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
