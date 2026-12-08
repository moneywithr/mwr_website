// /group-coaching-long/ – Verkaufsseite Gruppen-Workshop. Kein Framework, keine Abhängigkeiten.
// 1) Stripe-Link für alle Buchungs-Buttons  2) Scroll-Reveal mit 80ms-Staffel
// 3) Count-up der großen Zahlen  4) Sticky-CTA mobil  5) Bewertungs-Laufband + Dialog  6) E-Mail-Formular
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

  // ---------- 5) Bewertungen: Laufband + Dialog (gleiche Mechanik wie /coaching/) ----------
  // Gleiche Daten wie dort (Name, Text, Datum, Flagge), Reihenfolge bei jedem Aufruf zufällig.
  (function(){
    var reviews = (window.COACHING_REVIEWS || []).slice();
    var marquee = document.getElementById('cn-marquee');
    var track = document.getElementById('cn-track');
    var dialog = document.getElementById('cn-dialog');
    if(!marquee || !track || !reviews.length) return;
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

    // Ohne Bewegung: kein Laufband, nur waagerecht scrollbar.
    if(reduced || !track.animate){ marquee.classList.add('is-static'); return; }

    // --- Endlos-Laufband: Web-Animation auf transform (Compositor), Ziehen per JS ---
    var setWidth = 0, x = 0, anim = null, animDur = 0, paused = false, dragging = false, manual = false;
    var inertia = 0, suppressClick = false, raf = 0, wheelTimer = null;
    function speed(){ return window.innerWidth < 760 ? 26 : 30; } // Pixel pro Sekunde
    function normalize(){ if(setWidth) x = ((x % setWidth) + setWidth) % setWidth; }
    function apply(){ track.style.transform = 'translate3d(' + (-x) + 'px,0,0)'; }
    function currentX(){ return (anim && animDur) ? (((anim.currentTime || 0) % animDur) / animDur) * setWidth : x; }
    function stopAuto(){ if(anim){ x = currentX(); anim.cancel(); anim = null; apply(); } }
    function startAuto(){
      stopAuto();
      if(!setWidth) return;
      animDur = setWidth / speed() * 1000;
      anim = track.animate([{ transform:'translate3d(0,0,0)' }, { transform:'translate3d(' + (-setWidth) + 'px,0,0)' }],
        { duration: animDur, iterations: Infinity, easing: 'linear' });
      anim.currentTime = (x / setWidth) * animDur;
      if(paused) anim.pause();
    }
    function layout(){
      if(anim){ x = currentX(); anim.cancel(); anim = null; }
      while(track.children.length > N) track.removeChild(track.lastChild);
      if(!marquee.clientWidth){ setWidth = 0; return; }
      track.appendChild(card(reviews[0], true));
      setWidth = track.children[N].offsetLeft - track.children[0].offsetLeft;
      var need = marquee.clientWidth + track.children[0].offsetWidth + 40, j = 1;
      while(track.scrollWidth - setWidth < need && j < N){ track.appendChild(card(reviews[j % N], true)); j++; }
      normalize(); apply();
      if(!manual) startAuto();
    }
    var lastFrame = 0;
    function manualLoop(now){
      var dt = Math.min((now - lastFrame) / 1000, 0.05); lastFrame = now;
      if(!dragging){
        if(Math.abs(inertia) > speed()){ x += inertia * dt; inertia *= Math.pow(0.92, dt * 60); normalize(); apply(); }
        else { inertia = 0; manual = false; startAuto(); return; }
      }
      raf = requestAnimationFrame(manualLoop);
    }
    function beginManual(){ stopAuto(); manual = true; inertia = 0; cancelAnimationFrame(raf); lastFrame = performance.now(); raf = requestAnimationFrame(manualLoop); }

    var startX = 0, lastX = 0, lastT = 0, vel = 0, captured = false;
    marquee.addEventListener('pointerdown', function(e){
      if(e.pointerType === 'mouse' && e.button !== 0) return;
      if(!setWidth) return;
      dragging = true; captured = false; vel = 0; startX = lastX = e.clientX; lastT = performance.now();
      beginManual();
    });
    marquee.addEventListener('pointermove', function(e){
      if(!dragging) return;
      var dx = e.clientX - lastX, now = performance.now();
      if(!captured && Math.abs(e.clientX - startX) > 6){ captured = true; try{ marquee.setPointerCapture(e.pointerId); }catch(err){} }
      if(captured){ x -= dx; normalize(); apply(); vel = 0.8 * vel + 0.2 * (-dx / Math.max(now - lastT, 1) * 1000); }
      lastX = e.clientX; lastT = now;
    });
    function end(e){
      if(!dragging) return;
      dragging = false;
      if(captured){
        inertia = Math.max(-2500, Math.min(2500, vel));
        suppressClick = true; setTimeout(function(){ suppressClick = false; }, 80);
        try{ marquee.releasePointerCapture(e.pointerId); }catch(err){}
      }
    }
    marquee.addEventListener('pointerup', end);
    marquee.addEventListener('pointercancel', end);
    marquee.addEventListener('click', function(e){ if(suppressClick){ e.stopPropagation(); e.preventDefault(); } }, true);
    marquee.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse'){ paused = true; if(anim) anim.pause(); } });
    marquee.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse'){ paused = false; if(anim) anim.play(); } });
    marquee.addEventListener('focusin', function(e){
      paused = true;
      var c = e.target.closest ? e.target.closest('.cn-review') : null;
      // nur bei Tastatur-Fokus nachschieben; ein Mausklick fokussiert den Button auch
      if(c && setWidth && !dragging && c.matches(':focus-visible')){ stopAuto(); x = c.offsetLeft - 24; normalize(); apply(); }
    });
    marquee.addEventListener('focusout', function(){ paused = false; if(!manual) startAuto(); });
    marquee.addEventListener('scroll', function(){ marquee.scrollLeft = 0; }, { passive:true });
    marquee.addEventListener('wheel', function(e){
      if(Math.abs(e.deltaX) > Math.abs(e.deltaY) && setWidth){
        stopAuto(); x += e.deltaX; normalize(); apply(); e.preventDefault();
        clearTimeout(wheelTimer); wheelTimer = setTimeout(function(){ if(!manual && !dragging) startAuto(); }, 250);
      }
    }, { passive:false });
    if(window.ResizeObserver) new ResizeObserver(function(){ layout(); }).observe(marquee);
    window.addEventListener('load', layout);
    layout();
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
