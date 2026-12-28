// /group-coaching-v2/ – überarbeitete Kopie von group-coaching-long.js (Original bleibt unverändert).
// Unterschiede: keine 5-Schritte-Illustration mehr, Bewertungen mit hervorgehobenem Satz.
// /group-coaching-long/ – Verkaufsseite Gruppen-Workshop. Kein Framework, keine Abhängigkeiten.
// 1) Stripe-Link für alle Buchungs-Buttons  2) Scroll-Reveal mit 80ms-Staffel
// 3) Count-up der großen Zahlen  4) Sticky-CTA mobil  5) Bewertungen (Wisch-Reihe) + Dialog  6) E-Mail-Formular
(function(){
  'use strict';

  // TODO vor dem Livegang: echten Stripe-Checkout-Link (240 €) eintragen.
  // Solange leer, führen die Kauf-Buttons zum E-Mail-Formular (#notify); mit Link direkt zur Zahlung.
  var STRIPE_URL = '';

  // Sprache: Arabisch (Standard, RTL) oder Deutsch (Testseite /group-coaching-test/de/, LTR)
  var DE = document.documentElement.lang === 'de';
  var RTL = document.documentElement.dir !== 'ltr';
  var T = DE ? {
    review: function(n){ return 'Bewertung von ' + n + ', tippen zum Lesen'; },
    year1: 'Nach 1 Jahr', year2: null, yearsPre: 'Nach ', years: function(y){ return ' Jahren'; },
    valuetext: function(y, v){ return y + ' Jahre: ' + v + ' Euro von 100'; },
    badEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    noConsent: 'Bitte stimme der Weitergabe deiner E-Mail an Brevo zu.',
    locale: 'de-DE'
  } : {
    review: function(n){ return 'تقييم ' + n + '، اضغط لتقرأه كامل'; },
    year1: 'بعد سنة', year2: 'بعد سنتين', yearsPre: 'بعد ', years: function(y){ return ' ' + (y <= 10 ? 'سنين' : 'سنة'); },
    valuetext: function(y, v){ return y + ' سنين: ' + v + ' يورو من 100'; },
    badEmail: 'اكتب إيميل صحيح.',
    noConsent: 'لازم توافق ع إرسال الإيميل لـBrevo.',
    locale: 'en-US'
  };

  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // nur die Buttons mit Preis führen zur Zahlung (bzw. vorerst zum Formular); die übrigen springen zu den Details
  document.querySelectorAll('[data-cta][href="#STRIPE_LINK"]').forEach(function(a){ a.href = STRIPE_URL || '#notify'; });

  var year = document.getElementById('cn-year');
  if(year) year.textContent = new Date().getFullYear();


  // ---------- 5) Bewertungen: Reihe zum Wischen + Dialog (bewegt sich nicht von selbst) ----------
  // Gleiche Daten wie dort (Name, Text, Datum, Flagge), Reihenfolge bei jedem Aufruf zufällig.
  (function(){
    // Pro Bewertung ein ausgewählter Satz, groß über dem gekürzten Text (nur auf dieser Seite;
    // js/coaching-reviews.js bleibt für die anderen Seiten unverändert).
    var HIGHLIGHT = {
      'Mari': 'طلعت من الجلسة وأنا فاهمة وواثقة كيف أبدأ',
      'Maysa': 'ما كنت بس عم تعطيني معلومات، فعلًا عم تحاول تفهم وضعي',
      'Mustafa': 'ساعدني على فهم أفضل للاستثمار بطريقة منظمة',
      'Dr. Ahmad': 'بعيدًا عن التعقيد أو التسويق المبالغ فيه',
      'Murad': 'ساعدني أحوّل طموحاتي لخطة عملية',
      'Laila': 'فيني أنصح أي شخص حابب يبلش بموضوع الاستثمار',
      'Inas': 'أنت أول شخص قدر يوضحلي الموضوع بطريقة بسيطة ومفهومة',
      'Mahmud': 'صرت افهم واعرف شو يعني ETF',
      'Wafaa': 'You helped me figure out a realistic investment plan',
      'Fulla': 'ممنونة لحظي إني اشتركت معك وما تهورت بكورسات مبالغ فيها',
      'Tala': 'قدرت أفهم موضوع الاستثمار وأربطه بوضعي الشخصي',
      'Haidar': 'The conversation is clear and very smooth',
      'Hiba': 'رح ابلش هلق بمبلغ ٢٠٠ شهريًا',
      'Reham': 'من أول استشارة فهمتنا الشغلات الأساسية وساعدتنا نطبق عملي فورا'
    };
    var reviews = (window.COACHING_REVIEWS || []).map(function(r){
      var c = { name:r.name, text:r.text, country:r.country, date:r.date, hl:HIGHLIGHT[r.name] || '' };
      // Mari: Emoji-Kette 😅😅😅😅😅 mitten im Satz entfernt, der Rest bleibt
      if(r.name === 'Mari') c.text = c.text.replace(/\u{1F605}+/gu, '');
      return c;
    });
    var row = document.getElementById('cn-row');
    var track = document.getElementById('cn-track');
    var dialog = document.getElementById('cn-dialog');
    if(!row || !track || !reviews.length) return;
    var COUNTRY = { de:'Deutschland', at:'Österreich', se:'Schweden', us:'USA', uk:'United Kingdom' };
    // feste Reihenfolge (stärkste zuerst); Namen, die hier fehlen, kommen ans Ende
    var ORDER = ['Hiba','Inas','Fulla','Dr. Ahmad','Mari','Reham','Murad','Tala','Wafaa','Laila','Maysa','Haidar','Mustafa','Mahmud'];
    function rank(r){ var i = ORDER.indexOf(r.name); return i < 0 ? ORDER.length : i; }
    reviews.sort(function(a, b){ return rank(a) - rank(b); });
    var N = reviews.length;

    function fmtDate(iso){ var p = iso.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }

    function card(r, dup){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cn-review cn-card';
      if(dup){ b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; }
      else b.setAttribute('aria-label', T.review(r.name));
      var p = document.createElement('p');
      p.className = 'cn-review-text'; p.dir = 'auto'; p.textContent = r.text.trim();
      if(r.hl){
        var hl = document.createElement('p'); hl.className = 'cn-review-hl'; hl.dir = 'auto';
        var hs = document.createElement('span'); hs.textContent = '«' + r.hl + '»';
        if(/^[A-Za-z]/.test(r.hl)) hs.textContent = '“' + r.hl + '”';
        hl.appendChild(hs); b.appendChild(hl);
      }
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

  // ---------- 3b) Rente: Balken fällt von 100 % auf 45 %, Euro-Beispiel zählt mit ----------
  // Ohne JS / bei reduzierter Bewegung bleibt der Endzustand aus dem HTML stehen.
  (function(){
    var box = document.getElementById('cn-pension');
    var fill = document.getElementById('cn-pen-fill');
    var val = document.getElementById('cn-pen-val');
    var eur = document.getElementById('cn-pen-eur');
    if(!box || !fill || !val || !eur || reduced || !hasIO) return;
    var row = fill.closest('.cn-bar');
    function set(pct){
      fill.style.setProperty('--w', pct + '%');
      val.textContent = Math.round(pct) + '%';
      eur.textContent = String(Math.round(pct * 20));
    }
    row.classList.add('is-full'); box.classList.add('is-wait'); set(100);
    var io = new IntersectionObserver(function(entries){
      if(!entries[0].isIntersecting) return;
      io.disconnect();
      // startet, sobald die Balken gut sichtbar sind, und fällt sofort deutlich (ease-out),
      // damit man es auch beim schnellen Scrollen mitbekommt
      setTimeout(function(){
        row.classList.remove('is-full');
        var t0 = null, D = 2600;
        function step(t){
          if(t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / D);
          var e = 1 - Math.pow(1 - p, 3);
          set(100 - 55 * e);
          if(p < 1){ requestAnimationFrame(step); }
          else { val.innerHTML = '&lt;45%'; box.classList.remove('is-wait'); }
        }
        requestAnimationFrame(step);
      }, 120);
    }, { threshold: 0.6, rootMargin: '0px 0px -12% 0px' });
    io.observe(box.querySelector('.cn-bars'));
  })();

  // ---------- 4) Sticky-CTA: erscheint, sobald der Hero aus dem Bild ist ----------
  var sticky = document.getElementById('cn-sticky');
  var hero = document.getElementById('top');
  // Blendet sich aus, solange der Details-Abschnitt (sein eigenes Ziel), ein anderer Buchungs-Button, das E-Mail-Formular oder der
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
    document.querySelectorAll('main [data-cta], #details, .cn-email, .cn-footer').forEach(function(el){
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
    function setRangeFill(){ var p = (range.value - 25) / (2000 - 25) * 100; range.style.setProperty('--p', p + '%'); }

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
    // derselbe Betrag taucht im Abschluss noch einmal auf
    var fin = { amt:document.getElementById('cn-final-amt'), day:document.getElementById('cn-final-day') };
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
      if(fin.amt){ fin.amt.textContent = fmt.format(amount); fin.day.textContent = fmt.format(day); }
      animateDay(day);
      amountBtns.forEach(function(b){ b.classList.toggle('is-on', +b.getAttribute('data-amount') === amount); });
      setRangeFill();
    }

    amountEl.addEventListener('input', function(){
      var v = Math.min(parse(amountEl.value), MAX);
      // leeres Feld: letztes Ergebnis stehen lassen, beim Verlassen kommt der letzte Betrag zurück
      if(!v){ if(amountEl.value) amountEl.value = ''; return; }
      amount = v; amountEl.value = v;
      range.value = v; // außerhalb von 25 bis 2000 bleibt der Regler am Anschlag
      render();
    });
    // Antippen markiert den Betrag, damit man ihn direkt überschreiben kann (Timeout wegen iOS)
    amountEl.addEventListener('focus', function(){ setTimeout(function(){ if(document.activeElement === amountEl) amountEl.setSelectionRange(0, amountEl.value.length); }, 0); });
    amountEl.addEventListener('blur', function(){ amountEl.value = amount; });
    range.addEventListener('input', function(){ amount = +range.value; amountEl.value = amount; render(); });
    amountBtns.forEach(function(b){ b.addEventListener('click', function(){ amount = +b.getAttribute('data-amount'); amountEl.value = amount; range.value = amount; render(); }); });
    render();
  })();

  // ---------- 9) Inflation: 100-€-Schein brennt ab (2,5 % p. a. angenommen) ----------
  // Verbrannter Anteil = verlorene Kaufkraft. Die Brandkante läuft von rechts nach links.
  // Feuer, Glut, Rauch und Funken zeichnet ein WebGL-Shader auf ein Canvas über dem Schein.
  // Läuft nur, solange der Schein im Bild ist; bei reduzierter Bewegung ein Standbild;
  // ohne WebGL bleiben Brandkante und Glut aus dem SVG.
  (function(){
    var r = document.getElementById('cn-infl-range');
    if(!r) return;
    var whenEl = document.getElementById('cn-infl-when'), vEl = document.getElementById('cn-infl-val');
    var lEl = document.getElementById('cn-infl-loss');
    var svg = document.getElementById('cn-infl-bn'), stage = svg.parentNode;
    var cut = document.getElementById('cn-bn-cut'), scorch = document.getElementById('cn-bn-scorch');
    var grad = document.getElementById('cn-bn-scorch-g');
    var ember = document.getElementById('cn-bn-ember'), ember2 = document.getElementById('cn-bn-ember2');

    // Brandkante in SVG-Koordinaten. Muss mit edgeX() im Shader übereinstimmen.
    function edgeX(y, x){
      return x + (y - 130) * 0.16 + 5 * Math.sin(y * 0.047 + x * 0.05) + 2.8 * Math.sin(y * 0.13 + 2 - x * 0.08)
        + 1.6 * Math.sin(y * 0.33 + x * 0.11) + 0.9 * Math.sin(y * 0.81 + 1);
    }
    function drawEdge(x){
      var d = '';
      for(var y = 50; y <= 210; y += 2) d += (d ? 'L' : 'M') + edgeX(y, x).toFixed(1) + ' ' + y;
      cut.setAttribute('d', 'M0 0H' + edgeX(50, x).toFixed(1) + 'V50' + d.replace('M', 'L') + 'V230H0Z');
      if(!gl){
        scorch.setAttribute('x', (x - 50).toFixed(1)); scorch.setAttribute('width', '80');
        grad.setAttribute('x1', (x - 50).toFixed(1)); grad.setAttribute('x2', (x + 12).toFixed(1));
        ember.setAttribute('d', d); ember2.setAttribute('d', d);
      }
    }

    var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var FRAG = [
      'precision highp float;',
      'uniform vec2 uOff;uniform float uScale,uH,uX,uT,uHeat;',
      'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
      ' return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
      'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}',
      'float edgeX(float y){return uX+(y-130.)*.16+5.*sin(y*.047+uX*.05)+2.8*sin(y*.13+2.-uX*.08)+1.6*sin(y*.33+uX*.11)+.9*sin(y*.81+1.);}',
      // vormultipliziertes "darüberlegen"
      'vec4 over(vec4 d,vec4 s){return s+d*(1.-s.a);}',
      // Flammenfarbe nach Hitze, für weißen Grund: Rotorange außen, Orange, sattes Gelb, hellgelber Kern
      'vec3 heat(float t){vec3 c=mix(vec3(.80,.15,.02),vec3(.97,.36,.02),smoothstep(0.,.28,t));',
      ' c=mix(c,vec3(1.,.63,.06),smoothstep(.22,.55,t));c=mix(c,vec3(1.,.86,.30),smoothstep(.5,.8,t));return mix(c,vec3(1.,.97,.74),smoothstep(.8,1.,t));}',
      'void main(){',
      ' vec2 p=vec2(gl_FragCoord.x,uH-gl_FragCoord.y)*uScale+uOff;', // SVG-Koordinaten, y nach unten
      ' float yc=clamp(p.y,50.,210.),ex=edgeX(yc),d=p.x-ex;',
      ' vec4 c=vec4(0.);',
      // 1) Papier: Licht der Flammen, angesengter Rand, Kohle, Glut
      ' float on=step(10.,p.x)*step(50.,p.y)*step(p.y,210.)*step(d,0.);',
      ' float n=fbm(p*.09),m=fbm(p*.33+7.);',
      ' float flick=.82+.18*noise(vec2(uT*7.,3.));',
      ' c=over(c,vec4(1.,.45,.1,1.)*on*.34*exp(d/55.)*flick);',
      ' float br=smoothstep(-34.-26.*n,-3.,d);',
      ' c=over(c,vec4(vec3(.20,.095,.03)*(.7+.6*m),1.)*on*br*.88);',
      ' float bl=smoothstep(-15.*n-6.,-2.-5.*m,d);',
      ' c=over(c,vec4(vec3(.028,.02,.017)*(.6+m),1.)*on*bl);',
      ' float crawl=fbm(p*.16+vec2(uT*.22,-uT*.3));',
      ' float vein=on*smoothstep(-15.,-1.,d)*smoothstep(.10,.0,abs(crawl-.47))*smoothstep(.35,.7,m+.12);',
      ' float rim=smoothstep(2.6,0.,abs(d+.6))*step(50.,p.y)*step(p.y,210.)*(.45+.9*noise(vec2(p.y*.22,uT*1.6)));',
      ' float gl=clamp(vein*.8+rim,0.,1.);',
      ' c=over(c,vec4(mix(vec3(.85,.14,.02),vec3(1.,.72,.28),gl)*gl,gl));',
      // 2) Rauch
      ' float up=50.-p.y;',
      ' vec2 sp=vec2(p.x*.022+.35*sin(uT*.4+p.y*.02),p.y*.017+uT*.42);',
      ' float sx=p.x-edgeX(50.)-6.-14.*sin(p.y*.025+uT*.7);',
      ' float sm=smoothstep(.42,.85,fbm(sp+fbm(sp*1.7)))*exp(-sx*sx/900.)*smoothstep(130.,20.,p.y)*smoothstep(-32.,8.,p.y);',
      ' c=over(c,vec4(vec3(.42,.41,.41),1.)*sm*.34);',
      // 3) Flammen: Rauschen steigt auf, wird verzerrt und zur Spitze hin ausgedünnt
      ' float h=(210.-yc)/160.;',                       // 0 unten, 1 oben am Schein
      ' float top=clamp(up/(62.*uHeat),0.,1.);',
      ' vec2 q=vec2(p.x*.034,p.y*.017+uT*1.25);',
      ' float w1=fbm(q+vec2(0.,uT*.35)),w2=fbm(q*2.1+vec2(4.7,uT*1.1));',
      ' float sway=(w1-.47)*(20.+34.*h+30.*top)+(w2-.47)*(9.+10.*h)+5.*sin(uT*1.7+p.y*.03)*(h*.4+top);',
      ' float fx=d+sway-(3.+4.*h);',
      ' float wid=(8.+18.*h)*uHeat*(1.-.5*top);',
      ' float body=1.-abs(fx)/(fx<0.?wid*.8:wid*1.45);',
      ' float tong=fbm(vec2(p.x*.075+w1*1.4,p.y*.028+uT*2.1));',
      ' float gap=noise(vec2(p.y*.026+uT*1.05,uT*.35+9.));', // Lücken wandern nach oben
      ' float f=max(body,-1.)*.95+(tong-.5)*1.5-.06-(gap-.5)*.5-top*top*1.1;',
      ' f*=smoothstep(218.,200.,p.y)*smoothstep(-62.,-30.,p.y+10.*top);',
      ' f=clamp(f,0.,1.);',
      ' float i=pow(f,.85)*(1.-.25*top);',
      ' vec3 fc=heat(i);',
      ' float fa=clamp(smoothstep(0.,.36,f)*.96*(1.-.5*top),0.,1.);',
      // Schein der Flammen in der Luft
      ' float halo=exp(-abs(d)/30.)*exp(-max(up,0.)/38.)*smoothstep(240.,195.,p.y)*flick*(1.-on);',
      ' c=over(c,vec4(vec3(1.,.55,.16)*halo*.20,halo*.20));',
      ' c=over(c,vec4(fc*fa,fa));',
      // 4) Funken
      ' for(int k=0;k<12;k++){float fk=float(k),sd=hash(vec2(fk,1.7));float sT=uT*(.34+.3*sd)+sd*9.;float ph=fract(sT),id=floor(sT);',
      '  float r1=hash(vec2(fk+id,5.1)),r2=hash(vec2(fk+id*1.3,8.3));float y0=70.+130.*r1;',
      '  vec2 s=vec2(edgeX(y0)+4.+(r2-.35)*44.*ph+6.*sin(ph*9.+r1*20.),y0-(70.+90.*r2)*ph);',
      '  float g=length((p-s)*vec2(1.,.75)),b=(1.-ph)*smoothstep(0.,.06,ph)*(.6+.4*sin(uT*20.+fk*3.));',
      '  float a=clamp(smoothstep(1.5,.2,g)+.25*exp(-g*g/9.),0.,1.)*b;c=over(c,vec4(vec3(.98,.42,.04)*a,a));}',
      // 5) Ascheflocken: lösen sich von der Brandkante, taumeln und fallen
      ' for(int k=0;k<16;k++){float fk=float(k),sd=hash(vec2(fk,3.9));float sT=uT*(.17+.13*sd)+sd*7.;float ph=fract(sT),id=floor(sT);',
      '  float r1=hash(vec2(fk+id,2.3)),r2=hash(vec2(fk*1.7+id,6.1));float y0=62.+140.*r1;',
      '  vec2 s=vec2(edgeX(y0)+3.+(2.+20.*r2)*ph+(3.+5.*r2)*sin(ph*(7.+6.*r1)+r2*6.),mix(y0,237.,pow(ph,1.35)));',
      '  vec2 e=p-s;if(dot(e,e)<36.){float an=ph*(8.+9.*r2)+r1*6.,ca=cos(an),sa=sin(an);e=mat2(ca,-sa,sa,ca)*e;',
      '   e.y/=.35+.6*abs(sin(ph*(11.+8.*r1)));', // Taumeln: mal flach, mal breit
      '   float rad=1.3+2.1*r2,g=length(e)+(noise(e*1.1+fk*5.)-.5)*1.9;',
      '   float a=smoothstep(rad+.5,rad-.4,g)*smoothstep(0.,.05,ph)*smoothstep(1.,.9,ph);',
      '   vec3 col=mix(vec3(.09,.085,.08),vec3(.50,.49,.48),r1*.7+.3*noise(e*1.6+fk));',
      '   col=mix(col,vec3(1.,.42,.06),smoothstep(.22,0.,ph)*smoothstep(rad*.3,rad,g));', // Rand glüht anfangs
      '   c=over(c,vec4(col*a,a));}}',
      // 6) Aschehäufchen am Boden, wächst mit dem verbrannten Teil
      ' float x0=edgeX(210.)-4.,x1=338.,u=(p.x-x0)/max(x1-x0,1.);',
      ' float ht=(2.5+8.*clamp((330.-uX)/170.,0.,1.))*pow(max(4.*u*(1.-u),0.),.6)*(.55+.9*fbm(vec2(p.x*.11,2.)))+1.6*(noise(vec2(p.x*.7,1.))-.4);',
      ' float pa=step(0.,u)*step(u,1.)*smoothstep(0.,1.2,ht-(239.-p.y))*smoothstep(240.5,239.,p.y);',
      ' float gr=noise(p*vec2(.9,1.3)),deep=clamp((239.-p.y)/max(ht,1.),0.,1.);',
      ' vec3 pc=mix(vec3(.13,.125,.12),vec3(.62,.61,.60),gr*.65+.3*deep);',
      ' pc=mix(pc,vec3(1.,.40,.05),smoothstep(.80,.95,noise(p*.55+vec2(0.,uT*.25)))*.5);',
      ' c=over(c,vec4(pc*pa,pa));',
      ' gl_FragColor=c;}'
    ].join('\n');

    var canvas = document.createElement('canvas'), gl = null, U = {};
    canvas.className = 'cn-bn-canvas';
    function initGL(){
      gl = canvas.getContext('webgl', { alpha:true, premultipliedAlpha:true, antialias:false, preserveDrawingBuffer:false });
      if(!gl) return;
      var prog = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function(s){
        var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(prog, sh);
      });
      gl.linkProgram(prog);
      if(!gl.getProgramParameter(prog, gl.LINK_STATUS)){ gl = null; return; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      ['uOff', 'uScale', 'uH', 'uX', 'uT', 'uHeat'].forEach(function(n){ U[n] = gl.getUniformLocation(prog, n); });
    }
    initGL();
    if(gl) stage.appendChild(canvas);

    var target = 330, pos = null, heat = 1, clock = 4, last = 0, raf = 0, visible = !hasIO;
    function size(){
      if(!gl) return;
      var c = canvas.getBoundingClientRect(), s = svg.getBoundingClientRect();
      if(!c.width || !s.width) return;
      var k = Math.min(window.devicePixelRatio || 1, 1.5); // Feuer ist weich, mehr Pixel kosten nur Akku
      var w = Math.round(c.width * k), h = Math.round(c.height * k), unit = 340 / s.width;
      if(canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(U.uOff, (c.left - s.left) * unit, (c.top - s.top) * unit);
      gl.uniform1f(U.uScale, unit / k); gl.uniform1f(U.uH, h);
    }
    function paint(){
      if(!gl) return;
      gl.uniform1f(U.uX, pos); gl.uniform1f(U.uT, clock); gl.uniform1f(U.uHeat, heat);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function frame(now){
      raf = 0;
      if(!visible || document.hidden) return;
      raf = requestAnimationFrame(frame);
      if(now - last < 30) return; // rund 30 Bilder pro Sekunde reichen
      var dt = Math.min((now - last) / 1000, 0.06); last = now;
      clock = (clock + dt) % 600;
      var gapX = target - pos;
      if(Math.abs(gapX) > 0.1){ pos += gapX * (1 - Math.exp(-dt * 9)); drawEdge(pos); }
      // beim Ziehen lodert das Feuer kurz auf
      heat += (1 + Math.min(Math.abs(gapX) / 90, 0.45) - heat) * (1 - Math.exp(-dt * 6));
      paint();
    }
    function wake(){ if(gl && !reduced && visible && !raf) raf = requestAnimationFrame(frame); }
    function moveTo(lost){
      target = 330 - 320 * lost;
      if(pos === null || !gl || reduced){ pos = target; drawEdge(pos); size(); paint(); }
      wake();
    }
    if(gl){
      if(hasIO) new IntersectionObserver(function(en){ visible = en[en.length - 1].isIntersecting; if(visible){ size(); paint(); wake(); } }).observe(stage);
      window.addEventListener('resize', function(){ size(); paint(); });
      document.addEventListener('visibilitychange', wake);
      canvas.addEventListener('webglcontextlost', function(){ // Rückfall auf die SVG-Glut
        if(raf) cancelAnimationFrame(raf);
        raf = 0; gl = null; canvas.remove(); pos = target; drawEdge(pos);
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
      moveTo(1 - 1 / Math.pow(1.025, y));
      r.style.setProperty('--p', ((y - 1) / 29 * 100) + '%');
      r.setAttribute('aria-valuetext', T.valuetext(y, v));
    }
    r.addEventListener('input', render);
    render();
  })();

  // ---------- 10) Schmerzpunkte zum Antippen (nichts wird gespeichert) ----------
  (function(){
    var list = document.getElementById('cn-pains'), sum = document.getElementById('cn-pains-sum'), hint = document.getElementById('cn-pains-hint');
    if(!list || !sum || !hint) return;
    var items = list.querySelectorAll('li');
    items.forEach(function(li){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cn-pain'; b.setAttribute('aria-pressed', 'false');
      while(li.firstChild) b.appendChild(li.firstChild);
      li.appendChild(b);
      b.addEventListener('click', function(){
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        var n = list.querySelectorAll('[aria-pressed="true"]').length;
        sum.textContent = !n ? '' : n === 1 ? 'وحدة بتكفي لتكون الجلسات إلك.' : n + ' من ' + items.length + ' بيحكوا عنك. كمّل، الجاي بيهمك.';
      });
    });
    hint.hidden = false;
  })();

  // ---------- 11) Kürzer auf dem Handy: Sitzungen 2 und 3 sowie die Detailtabelle zu, FAQ erst 6 Fragen ----------
  (function(){
    var small = window.matchMedia('(max-width:859.98px)');
    var ses = document.querySelectorAll('.cn-sessions details');
    var facts = document.querySelector('.cn-more');
    function fit(){ ses.forEach(function(d, i){ d.open = !small.matches || i === 0; }); if(facts) facts.open = !small.matches; }
    fit(); if(small.addEventListener) small.addEventListener('change', fit);
    [].concat(Array.from(ses), facts || []).forEach(function(d){ d.querySelector('summary').addEventListener('click', function(e){ if(!small.matches) e.preventDefault(); }); });

    var more = document.getElementById('cn-faq-more'), qs = document.querySelectorAll('#cn-faq details'), SHOW = 6;
    if(!more || qs.length <= SHOW) return;
    qs.forEach(function(q, i){ q.hidden = i >= SHOW; });
    more.hidden = false;
    more.addEventListener('click', function(){
      qs.forEach(function(q){ q.hidden = false; q.classList.add('is-in', 'is-done'); });
      more.hidden = true; qs[SHOW].querySelector('summary').focus({ preventScroll:true });
    });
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
    var emailEl = form.elements.EMAIL, consentEl = document.getElementById('cn-consent');
    function clearErr(){
      emailEl.removeAttribute('aria-invalid'); consentEl.removeAttribute('aria-invalid');
      status.textContent = ''; status.className = 'cn-email-status';
    }
    emailEl.addEventListener('input', clearErr);
    consentEl.addEventListener('change', clearErr);
    form.addEventListener('submit', function(e){
      clearErr();
      var email = emailEl.value.trim();
      var consent = consentEl.checked;
      var msg = '';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg = T.badEmail;
      else if(!consent) msg = T.noConsent;
      if(msg){
        e.preventDefault();
        status.textContent = msg;
        status.className = 'cn-email-status is-err';
        var bad = msg === T.noConsent ? consentEl : emailEl;
        bad.setAttribute('aria-invalid', 'true');
        bad.focus();
      }
    });
  }
})();
