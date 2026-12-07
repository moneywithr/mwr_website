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

// 5-Schritte-Infografik: Knoten 1 poppt sofort auf, dann zeichnet sich ein
// Pfeil von seiner Mitte zur Mitte von Knoten 2 (Koordinaten per JS an den
// echten Kreismittelpunkten gemessen, exakt bei jeder Breite und in RTL),
// dann poppt Knoten 2 auf, usw. bis Knoten 5. Startet erst, wenn die Reihe
// beim Scrollen ins Bild kommt, läuft dann einmal durch.
(function(){
  var proc = document.querySelector('.cn-process');
  if(!proc) return;
  var svg = proc.querySelector('.cn-process-svg');
  var steps = Array.prototype.slice.call(proc.querySelectorAll('.cn-process-step'));
  var lines = svg ? Array.prototype.slice.call(svg.querySelectorAll('.cn-process-line')) : [];
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function layout(){
    if(!svg || !lines.length) return;
    var procRect = proc.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + procRect.width + ' ' + procRect.height);
    var centers = steps.map(function(step){
      var glow = step.querySelector('.cn-process-glow');
      var r = (glow || step).getBoundingClientRect();
      return { x: r.left + r.width / 2 - procRect.left, y: r.top + r.height / 2 - procRect.top };
    });
    lines.forEach(function(line, i){
      var a = centers[i], b = centers[i + 1];
      if(!a || !b) return;
      line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
      var len = Math.hypot(b.x - a.x, b.y - a.y);
      line.style.transition = 'none';
      line.style.strokeDasharray = len;
      line.style.strokeDashoffset = reduced ? 0 : len;
    });
  }

  function play(){
    if(reduced){
      steps.forEach(function(step){ step.classList.add('cn-step-on'); });
      lines.forEach(function(line){ line.style.strokeDashoffset = 0; });
      return;
    }
    layout();
    var popDur = 550, drawDur = 400, gap = 50;
    var t = 100;
    setTimeout(function(){ steps[0].classList.add('cn-step-on'); }, t);
    lines.forEach(function(line, i){
      t += popDur * .55 + gap;
      (function(line, startAt){
        setTimeout(function(){
          line.style.transition = 'stroke-dashoffset ' + drawDur + 'ms ease';
          requestAnimationFrame(function(){ line.style.strokeDashoffset = 0; });
        }, startAt);
      })(line, t);
      t += drawDur;
      (function(nextStep, revealAt){
        setTimeout(function(){ nextStep.classList.add('cn-step-on'); }, revealAt);
      })(steps[i + 1], t);
    });
  }

  if(reduced){ layout(); play(); return; }
  if(!('IntersectionObserver' in window)){ layout(); play(); return; }
  var io2 = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ layout(); play(); io2.unobserve(e.target); } });
  }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });
  io2.observe(proc);

  var resizeTimer;
  window.addEventListener('resize', function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 200);
  });
})();
