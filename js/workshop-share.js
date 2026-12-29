// Karte "Workshop weiterempfehlen": füllt jedes [data-ws-share] mit denselben Buttons.
// Genutzt auf /workshop/avd27/ (nach den Fragen) und /workshop/confirmed/ (nach der Bestätigung).
(function(){
  'use strict';
  var URL_ = 'https://moneywithrami.com/workshop/avd27/'; // fest, damit nie Parameter der Seite mitgehen
  var TITLE = 'ورشة مجانية أونلاين بالعربي';
  var TEXT = 'في ورشة مجانية أونلاين بالعربي عن الدعم الجديد من الدولة الألمانية للاستثمار، لحد 540 يورو بالسنة 👇\n' +
    'الأحد 17.01.2027، الساعة 19:00 بتوقيت ألمانيا\n' +
    'التسجيل من هون:';
  var COPY = 'انسخ الرابط';
  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v6.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V12"/></svg>';
  var WA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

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
    // Teilen-Fenster des Geräts (WhatsApp, Messenger usw.); ohne Unterstützung direkt WhatsApp
    box.innerHTML = (navigator.share
      ? '<button type="button" class="ws-share-main" data-share>' + ICON + '<span>شاركها مع شخص بتحبه</span></button>'
      : '<a class="ws-share-main" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(TEXT + '\n' + URL_) + '">' + WA + '<span>ابعتها عالواتساب</span></a>') +
      '<button type="button" data-copy>' + COPY + '</button>' +
      '<span class="ws-share-live" role="status" aria-live="polite"></span>';
    var shareBtn = box.querySelector('[data-share]'), copyBtn = box.querySelector('[data-copy]'), live = box.querySelector('.ws-share-live'), timer;
    if(shareBtn){
      shareBtn.addEventListener('click', function(){
        // Fenster geschlossen oder abgelehnt: bewusst still
        try { Promise.resolve(navigator.share({ title: TITLE, text: TEXT, url: URL_ })).catch(function(){}); } catch(e){}
      });
    }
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
