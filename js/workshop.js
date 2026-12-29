// /workshop/: Name prüfen (E-Mail und Zustimmung prüft js/group-coaching-v2.js) und, solange im Formular
// keine Brevo-Adresse steht (action leer), nichts senden und das ehrlich sagen.
(function(){
  'use strict';
  var form = document.querySelector('.cn-email');
  if(!form) return;
  var nameEl = form.elements.FIRSTNAME, status = document.getElementById('cn-email-status');
  function clear(){ nameEl.removeAttribute('aria-invalid'); status.textContent = ''; status.className = 'cn-email-status'; }
  nameEl.addEventListener('input', clear);
  // capture: läuft vor der Prüfung der E-Mail, damit die Felder von oben nach unten geprüft werden
  form.addEventListener('submit', function(e){
    if(nameEl.value.trim()){ nameEl.removeAttribute('aria-invalid'); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    status.textContent = 'اكتب اسمك الأول.';
    status.className = 'cn-email-status is-err';
    nameEl.setAttribute('aria-invalid', 'true');
    nameEl.focus();
  }, true);
  if(/^https:/.test(form.getAttribute('action') || '')) return;
  form.addEventListener('submit', function(e){
    if(e.defaultPrevented) return;
    e.preventDefault();
    status.textContent = 'التسجيل لسا ما فتح، ومعلوماتك ما انحفظت. جرّب مرة تانية قريبًا.';
  });
})();
