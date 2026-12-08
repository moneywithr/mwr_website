// /group-coaching-long/ – Verkaufsseite Gruppen-Workshop. Kein Framework, keine Abhängigkeiten.
// 1) Stripe-Link für alle Buchungs-Buttons  2) Scroll-Reveal mit 80ms-Staffel
// 3) Count-up der großen Zahlen  4) Sticky-CTA mobil  5) Bewertungen  6) E-Mail-Formular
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

  // ---------- 5) Bewertungen: gleiche Daten wie auf /coaching/ (Name, Text, Datum, Flagge) ----------
  var COUNTRY = { de:'Deutschland', at:'Österreich', se:'Schweden', us:'USA', uk:'United Kingdom' };
  var SHOW_FIRST = 6;
  var grid = document.getElementById('cn-reviews');
  var toggle = document.getElementById('cn-reviews-toggle');
  var reviews = window.COACHING_REVIEWS || [];

  function fmtDate(iso){ var p = iso.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }

  if(grid && reviews.length){
    reviews.forEach(function(r, i){
      var card = document.createElement('article');
      card.className = 'cn-review cn-card rv';
      if(i >= SHOW_FIRST) card.hidden = true;

      var text = document.createElement('p');
      text.className = 'cn-review-text';
      text.dir = 'auto';
      text.textContent = r.text.trim();
      card.appendChild(text);

      if(r.text.trim().length > 260){
        card.classList.add('is-clamped');
        var more = document.createElement('button');
        more.type = 'button';
        more.className = 'cn-link-btn';
        more.textContent = 'اقرأ كامل';
        more.setAttribute('aria-expanded', 'false');
        more.addEventListener('click', function(){
          var open = card.classList.toggle('is-clamped') === false;
          more.textContent = open ? 'أقل' : 'اقرأ كامل';
          more.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        card.appendChild(more);
      }

      var foot = document.createElement('div');
      foot.className = 'cn-review-foot';
      var name = document.createElement('span');
      name.className = 'cn-review-name';
      name.dir = 'auto';
      name.textContent = r.name;
      var date = document.createElement('span');
      date.className = 'cn-review-date';
      date.dir = 'ltr';
      date.textContent = fmtDate(r.date);
      var flag = document.createElement('img');
      flag.className = 'cn-review-flag';
      flag.src = '/img/flags/' + r.country + '.svg';
      flag.alt = COUNTRY[r.country] || '';
      flag.width = 22; flag.height = 15;
      flag.loading = 'lazy';
      foot.append(name, date, flag);
      card.appendChild(foot);

      grid.appendChild(card);
    });

    if(toggle && reviews.length > SHOW_FIRST){
      toggle.hidden = false;
      toggle.textContent = 'شوف كل التقييمات (' + toAr(reviews.length) + ')';
      toggle.addEventListener('click', function(){
        var hidden = grid.querySelectorAll('.cn-review[hidden]');
        hidden.forEach(function(c){ c.hidden = false; c.classList.add('is-in'); });
        toggle.setAttribute('aria-expanded', 'true');
        toggle.hidden = true;
        if(hidden[0]){ hidden[0].setAttribute('tabindex','-1'); hidden[0].focus(); }
      });
    }
  }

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
