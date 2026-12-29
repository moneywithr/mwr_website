// /workshop/: Solange im Formular keine Brevo-Adresse steht (action leer), nichts senden und das ehrlich sagen.
// Die Prüfung von E-Mail und Zustimmung macht js/group-coaching-v2.js (läuft vorher).
(function(){
  'use strict';
  var form = document.querySelector('.cn-email');
  if(!form || /^https:/.test(form.getAttribute('action') || '')) return;
  form.addEventListener('submit', function(e){
    if(e.defaultPrevented) return;
    e.preventDefault();
    document.getElementById('cn-email-status').textContent = 'التسجيل لسا ما فتح، وإيميلك ما انحفظ. جرّب مرة تانية قريبًا.';
  });
})();
