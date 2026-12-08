// صفحة ورشة الاستثمار الجماعية (/coaching-new/): صفحة عربية ثابتة لوحدها،
// بدون نظام i18n الموقع (محتواها عربي بس). الملف هاد بيعمل خمس أشياء:
// رابط Stripe الموحّد لكل أزرار الحجز، ظهور تدريجي بالسكرول، عدّاد الأرقام
// الكبيرة، شريط الحجز اللاصق بالموبايل، وبطاقات التقييمات.

// TODO: ضع رابط صفحة الدفع (Stripe Checkout) الحقيقي هنا قبل النشر.
var CN_STRIPE_URL = '#register';

(function(){
  document.querySelectorAll('[data-cta]').forEach(function(a){ a.setAttribute('href', CN_STRIPE_URL); });
})();

(function(){
  var yearEl = document.getElementById('cn-copy-year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();
})();

// ظهور تدريجي بالسكرول: عناصر مفردة (.cn-reveal) وعناصر مجمّعة
// (.cn-reveal-group > .cn-reveal-item) تظهر وحدة ورا التانية بفرق 80ms.
(function(){
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var singles = document.querySelectorAll('.cn-reveal');
  var groups = document.querySelectorAll('.cn-reveal-group');

  singles.forEach(function(el){ el.classList.add('cn-reveal-anim'); });
  groups.forEach(function(group){
    group.querySelectorAll(':scope > .cn-reveal-item').forEach(function(el, i){
      el.style.transitionDelay = (i * 80) + 'ms';
    });
  });

  if(reduced){
    singles.forEach(function(el){ el.classList.add('is-in'); });
    groups.forEach(function(group){ group.querySelectorAll('.cn-reveal-item').forEach(function(el){ el.classList.add('is-in'); }); });
    return;
  }

  if(!('IntersectionObserver' in window)){
    singles.forEach(function(el){ el.classList.add('is-in'); });
    groups.forEach(function(group){ group.querySelectorAll('.cn-reveal-item').forEach(function(el){ el.classList.add('is-in'); }); });
    return;
  }

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  singles.forEach(function(el){ io.observe(el); });
  groups.forEach(function(group){ group.querySelectorAll('.cn-reveal-item').forEach(function(el){ io.observe(el); }); });
})();

// عدّاد الأرقام الكبيرة: بيشتغل مرة وحدة بس لما العنصر يدخل الشاشة.
(function(){
  var nums = document.querySelectorAll('.cn-stat-num[data-countup]');
  if(!nums.length) return;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function format(target, suffix){ return target.toLocaleString('en-US') + suffix; }

  function animate(el){
    var target = parseFloat(el.getAttribute('data-countup')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if(reduced){ el.textContent = format(target, suffix); return; }
    var duration = 800;
    var start = null;
    function step(ts){
      if(start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(target * eased);
      el.textContent = format(value, suffix);
      if(progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if(!('IntersectionObserver' in window)){
    nums.forEach(function(el){ animate(el); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting) return;
      animate(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  nums.forEach(function(el){ io.observe(el); });
})();

// شريط الحجز اللاصق بالموبايل: يظهر بعد ما الهيرو يطلع عن الشاشة.
(function(){
  var sticky = document.querySelector('.cn-sticky-cta');
  var hero = document.getElementById('top');
  if(!sticky || !hero || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      sticky.classList.toggle('is-visible', !entry.isIntersecting);
    });
  }, { threshold: 0 });
  io.observe(hero);
})();

// بطاقات التقييمات: بيانات من window.COACHING_REVIEWS (js/coaching-reviews.js)،
// نفس النصوص والاسم والتاريخ والعلم بدون أي تغيير.
(function(){
  var grid = document.getElementById('cn-review-grid');
  var reviews = window.COACHING_REVIEWS || [];
  if(!grid || !reviews.length) return;

  function formatDate(iso){
    var d = new Date(iso + 'T00:00:00Z');
    if(isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-GB', { year:'numeric', month:'2-digit', day:'2-digit', timeZone:'UTC' });
  }

  reviews.forEach(function(r){
    var card = document.createElement('article');
    card.className = 'cn-review-card';

    var head = document.createElement('div');
    head.className = 'cn-review-head';

    var flag = document.createElement('img');
    flag.className = 'cn-review-flag';
    flag.src = '/img/flags/' + r.country + '.svg';
    flag.alt = '';
    flag.loading = 'lazy';
    flag.width = 22; flag.height = 15;
    head.appendChild(flag);

    var name = document.createElement('span');
    name.className = 'cn-review-name';
    name.textContent = r.name;
    name.setAttribute('dir', 'auto');
    head.appendChild(name);

    var date = document.createElement('span');
    date.className = 'cn-review-date';
    date.textContent = formatDate(r.date);
    head.appendChild(date);

    card.appendChild(head);

    var text = r.text.trim();
    var isLong = text.length > 220;

    if(isLong){
      var details = document.createElement('details');
      var summary = document.createElement('summary');
      summary.setAttribute('dir', 'auto');
      summary.appendChild(document.createTextNode(text.slice(0, 180).trim() + '… '));
      var more = document.createElement('span');
      more.className = 'cn-review-more';
      more.textContent = 'اقرأ المزيد';
      summary.appendChild(more);
      var full = document.createElement('p');
      full.className = 'cn-review-text';
      full.setAttribute('dir', 'auto');
      full.textContent = text;
      details.appendChild(summary);
      details.appendChild(full);
      card.appendChild(details);
    } else {
      var p = document.createElement('p');
      p.className = 'cn-review-text';
      p.setAttribute('dir', 'auto');
      p.textContent = text;
      card.appendChild(p);
    }

    grid.appendChild(card);
  });
})();

// فورم الإيميل: تحقق بسيط قبل الإرسال لـBrevo (نفس آلية فورم /coaching/).
(function(){
  var form = document.querySelector('.cn-email-form');
  if(!form) return;
  var status = form.querySelector('.cn-email-status');
  form.addEventListener('submit', function(e){
    var email = form.elements.EMAIL.value.trim();
    var consent = form.querySelector('.cn-email-consent-box').checked;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !consent){
      e.preventDefault();
      status.textContent = 'دخّل بريد إلكتروني صحيح ووافق على الحفظ.';
      status.className = 'cn-email-status err';
      return;
    }
    status.textContent = '';
  });
})();
