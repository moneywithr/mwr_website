// /workshop/avd27/ und /workshop/confirmed/: Ab 10.01.2027, 0 Uhr deutscher Zeit, stimmt "eine Woche vorher" nicht mehr.
// Bis dahin gilt der Satz aus dem HTML.
if(Date.now() >= Date.parse('2027-01-10T00:00:00+01:00')){
  document.querySelectorAll('[data-ws-link]').forEach(function(el){ el.textContent = 'رابط الدخول بيوصلك بالإيميل قبل الورشة.'; });
}

// /workshop/: Name prüfen (E-Mail und Zustimmung prüft js/group-coaching-v2.js) und, solange im Formular
// keine Brevo-Adresse steht (action leer), nichts senden und das ehrlich sagen.
(function(){
  'use strict';
  var form = document.querySelector('.cn-email');
  if(!form) return;
  var nameEl = form.elements.FIRSTNAME, status = document.getElementById('cn-email-status');
  function clear(){ nameEl.removeAttribute('aria-invalid'); status.textContent = ''; status.className = 'cn-email-status'; }
  nameEl.addEventListener('input', clear);
  // Fehlende Zustimmung: Meldung direkt am Kästchen statt unter dem Button
  var consentEl = document.getElementById('cn-consent'), consentErr = document.getElementById('ws-consent-err');
  consentEl.addEventListener('change', function(){ consentErr.textContent = ''; });
  // capture: läuft vor der Prüfung der E-Mail, damit die Felder von oben nach unten geprüft werden
  form.addEventListener('submit', function(e){
    consentErr.textContent = '';
    if(nameEl.value.trim()){ nameEl.removeAttribute('aria-invalid'); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    status.textContent = 'اكتب اسمك الأول.';
    status.className = 'cn-email-status is-err';
    nameEl.setAttribute('aria-invalid', 'true');
    nameEl.focus();
  }, true);
  // läuft nach der Prüfung in js/group-coaching-v2.js, die das Kästchen als ungültig markiert
  form.addEventListener('submit', function(){
    if(consentEl.getAttribute('aria-invalid') !== 'true') return;
    status.textContent = ''; status.className = 'cn-email-status';
    consentErr.textContent = 'علّم هالمربع لتقدر تسجّل بالورشة.';
  });
  if(/^https:/.test(form.getAttribute('action') || '')) return;
  form.addEventListener('submit', function(e){
    if(e.defaultPrevented) return;
    e.preventDefault();
    status.textContent = 'التسجيل لسا ما فتح، ومعلوماتك ما انحفظت. جرّب مرة تانية قريبًا.';
  });
})();
