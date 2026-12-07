// Gruppencoaching-Neudesign (/coaching-new/): Scroll-Reveal für alles unterhalb
// des Hero, gleiche Mechanik wie auf /coaching/ (pro Element einzeln ausgelöst,
// sonst ist der Blur bei einer hohen Sektion schon fast vorbei, bevor man ihn sieht).
(function(){
  var reveals = document.querySelectorAll('.cn-reveal');
  if(!reveals.length) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  reveals.forEach(function(el){ el.classList.add('cn-reveal-anim'); });
  if(!('IntersectionObserver' in window)){ reveals.forEach(function(el){ el.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  reveals.forEach(function(el){ io.observe(el); });
})();

// 5-Schritte-Infografik: Knoten zünden der Reihe nach, erst wenn die Reihe
// beim Scrollen ins Bild kommt (einmalig), statt alle sofort beim Laden.
(function(){
  var proc = document.querySelector('.cn-process');
  if(!proc) return;
  function play(){ proc.classList.add('cn-process-play'); }
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches){ play(); return; }
  if(!('IntersectionObserver' in window)){ play(); return; }
  var io2 = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ play(); io2.unobserve(e.target); } });
  }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });
  io2.observe(proc);
})();
