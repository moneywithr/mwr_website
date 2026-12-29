// Karte "Workshop weiterempfehlen": füllt jedes [data-ws-share] mit denselben Buttons.
// Genutzt auf /workshop/avd27/ (nach den Fragen) und /workshop/thank-you/ (nach der Anmeldung).
(function(){
  'use strict';
  var URL_ = 'https://moneywithrami.com/workshop/avd27/'; // fest, damit nie Parameter der Seite mitgehen
  var TITLE = 'ورشة مجانية أونلاين بالعربي';
  var TEXT = 'في ورشة مجانية أونلاين بالعربي عن الدعم الجديد من الدولة الألمانية للاستثمار، لحد 540 يورو بالسنة 👇\n' +
    'الأحد 17.01.2027، الساعة 19:00 بتوقيت ألمانيا\n' +
    'التسجيل من هون:';
  var COPY = 'انسخ الرابط';
  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v6.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V12"/></svg>';

  function copyOld(){ // ältere Browser und eingebettete Browser ohne Clipboard-API
    var back = document.activeElement, t = document.createElement('textarea'), ok = false;
    t.value = URL_; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(t); t.select();
    try { ok = document.execCommand('copy'); } catch(e){}
    t.remove(); if(back) back.focus({ preventScroll:true });
    return ok;
  }
  function copy(){
    if(!navigator.clipboard || !navigator.clipboard.writeText) return Promise.resolve(copyOld());
    return navigator.clipboard.writeText(URL_).then(function(){ return true; }, copyOld);
  }

  document.querySelectorAll('[data-ws-share]').forEach(function(card){
    var box = document.createElement('div');
    box.className = 'ws-share-btns';
    box.innerHTML = '<button type="button" class="ws-share-main" data-share>' + ICON + '<span>شاركها مع شخص بتحبه</span></button>' +
      '<button type="button" data-copy>' + COPY + '</button>' +
      '<span class="ws-share-live" role="status" aria-live="polite"></span>';
    var shareBtn = box.querySelector('[data-share]'), copyBtn = box.querySelector('[data-copy]'), live = box.querySelector('.ws-share-live'), timer;
    // Öffnet das Teilen-Fenster des Geräts (WhatsApp, Messenger usw.); ohne Unterstützung bleibt nur "Link kopieren"
    if(navigator.share){
      shareBtn.addEventListener('click', function(){
        // Fenster geschlossen oder abgelehnt: bewusst still
        try { Promise.resolve(navigator.share({ title: TITLE, text: TEXT, url: URL_ })).catch(function(){}); } catch(e){}
      });
    } else { shareBtn.remove(); copyBtn.className = 'ws-share-main'; }
    copyBtn.addEventListener('click', function(){
      copy().then(function(ok){
        clearTimeout(timer);
        copyBtn.textContent = ok ? 'انتسخ ✓' : 'ما انتسخ';
        live.textContent = ok ? 'انتسخ الرابط' : 'ما انتسخ الرابط';
        timer = setTimeout(function(){ copyBtn.textContent = COPY; live.textContent = ''; }, 2000);
      });
    });
    card.appendChild(box);
    card.hidden = false;
  });
})();
