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
      if(y === 1){ whenEl.textContent = 'بعد سنة'; return; }
      if(y === 2){ whenEl.textContent = 'بعد سنتين'; return; }
      var b = document.createElement('b'); b.textContent = y;
      whenEl.append('بعد ', b, ' ' + (y <= 10 ? 'سنين' : 'سنة'));
    }
    function render(){
      var y = +r.value, v = Math.round(100 / Math.pow(1.025, y));
      when(y); vEl.textContent = v + ' €'; lEl.textContent = (100 - v) + ' €';
      draw(1 - 1 / Math.pow(1.025, y));
      r.style.setProperty('--p', ((y - 1) / 29 * 100) + '%');
      r.setAttribute('aria-valuetext', y + ' سنين: ' + v + ' يورو من 100');
    }
    r.addEventListener('input', render);
    render();

  })();

  // ---------- 10) 5 Schritte als Welle (Design aus Ramis Folien): parallele Linien, Kreise abwechselnd auf Berg/Tal, Pfeil zu Titel + Untertitel, am Ende Zielflagge. Mobil vertikal, Desktop horizontal ----------
  (function(){
    var svg = document.getElementById('cn-wave');
    if(!svg) return;
    var G = document.getElementById('cn-wave-g'), NS = 'http://www.w3.org/2000/svg';
    var STEPS = [
      ['تعرّف على أرقامك', 'قالب الميزانية'],
      ['سدّ ديونك', 'أي دين أو قرض إستهلاكي'],
      ['صندوق الطوارئ', '3-6 أشهر من إحتياجاتك'],
      ['بلّش بالإستثمار', 'محفظة إستثمارية بتناسب أهدافك'],
      ['كلشي أوتوماتيكي', 'قرارات أقل = إلتزام أكبر']
    ];
    function el(tag, at, parent){ var e = document.createElementNS(NS, tag); for(var k in at) e.setAttribute(k, at[k]); (parent || G).appendChild(e); return e; }
    function txt(x, y, cls, str, anchor, parent){ var t = el('text', { x:x, y:y, 'class':cls, 'text-anchor':anchor }, parent); t.textContent = str; return t; }
    function flag(x, y){
      var g = el('g', { 'class':'cn-wave-pc cn-wave-flag', style:'--i:6.2' });
      el('path', { d:'M' + x + ' ' + y + 'V' + (y - 56), 'class':'cn-wave-pole' }, g);
      el('path', { d:'M' + x + ' ' + (y - 56) + 'c10-4 20 4 30 0s16 0 16 0v28s-6-4-16 0-20-4-30 0z', 'class':'cn-wave-cloth' }, g);
      return g;
    }
    function node(x, y, i){
      var g = el('g', { 'class':'cn-wave-pc cn-wave-node', style:'--i:' + (i + .9) });
      el('circle', { cx:x, cy:y, r:30 }, g);
      txt(x, y + 8, 'cn-wave-n', String(i + 1), 'middle', g);
    }
    function wave(d){ var p = el('path', { d:d, 'class':'cn-wave-line' }); var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.setProperty('--L', L); }
    var desk = window.matchMedia('(min-width: 760px)'), built = null;
    function build(){
      var horiz = desk.matches;
      if(built === horiz) return; built = horiz;
      G.textContent = '';
      var k, d, i;
      if(!horiz){
        svg.setAttribute('viewBox', '0 0 360 850');
        var cx = 180, A = 100, y0 = 60, SP = 150, yEnd = 735;
        for(k = -2; k <= 2; k++){ d = ''; for(var y = 0; y <= yEnd; y += 4){ d += (y ? 'L' : 'M') + (cx + A * Math.cos(Math.PI * (y - y0) / SP) + k * 7).toFixed(1) + ' ' + y; } wave(d); }
        STEPS.forEach(function(st, i){
          var y = y0 + i * SP, right = i % 2 === 0, x = right ? cx + A : cx - A;
          node(x, y, i);
          var g = el('g', { 'class':'cn-wave-pc cn-wave-rise', style:'--i:' + (i + 1.25) });
          el('path', { d: right ? 'M' + (x - 34) + ' ' + y + 'H' + (x - 80) : 'M' + (x + 34) + ' ' + y + 'H' + (x + 80), 'class':'cn-wave-arrow', 'marker-end':'url(#cn-wave-ah)' }, g);
          var tx = right ? x - 92 : x + 92, an = right ? 'start' : 'end';
          txt(tx, y - 3, 'cn-wave-t', st[0], an, g); txt(tx, y + 20, 'cn-wave-s', st[1], an, g);
        });
        flag(cx - 22, 812);
        txt(cx + 34, 790, 'cn-wave-pc cn-wave-goal', 'راحة مالية', 'end').style.setProperty('--i', '6.4');
      } else {
        svg.setAttribute('viewBox', '0 0 1000 330');
        var cy = 165, B = 105, x0 = 900, SPx = 170, xEnd = 120;
        for(k = -2; k <= 2; k++){ d = ''; for(var x = 1000; x >= xEnd; x -= 4){ d += (x === 1000 ? 'M' : 'L') + x + ' ' + (cy - B * Math.cos(Math.PI * (x0 - x) / SPx) + k * 7).toFixed(1); } wave(d); }
        STEPS.forEach(function(st, i){
          var x = x0 - i * SPx, top = i % 2 === 0, y = top ? cy - B : cy + B;
          node(x, y, i);
          var g = el('g', { 'class':'cn-wave-pc cn-wave-rise', style:'--i:' + (i + 1.25) });
          el('path', { d: top ? 'M' + x + ' ' + (y + 34) + 'V' + (y + 86) : 'M' + x + ' ' + (y - 34) + 'V' + (y - 86), 'class':'cn-wave-arrow', 'marker-end':'url(#cn-wave-ah)' }, g);
          if(top){ txt(x, y + 120, 'cn-wave-t', st[0], 'middle', g); txt(x, y + 144, 'cn-wave-s', st[1], 'middle', g); }
          else { txt(x, y - 126, 'cn-wave-s', st[1], 'middle', g); txt(x, y - 100, 'cn-wave-t', st[0], 'middle', g); }
        });
        flag(70, cy + 40);
        txt(92, cy + 66, 'cn-wave-pc cn-wave-goal', 'راحة مالية', 'middle').style.setProperty('--i', '6.4');
      }
      if(svg.classList.contains('is-go')){ svg.classList.remove('is-go'); void svg.getBoundingClientRect(); svg.classList.add('is-go'); }
    }
    build();
    if(desk.addEventListener) desk.addEventListener('change', build);
    if(reduced || !hasIO){ svg.classList.add('is-go', 'is-static'); return; }
    var io = new IntersectionObserver(function(en){
      if(!en[0].isIntersecting) return;
      io.disconnect(); svg.classList.add('is-go');
    }, { threshold: 0.3 });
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
