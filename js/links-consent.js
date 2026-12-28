// Zustimmung für /links/... : Rechner-Ergebnisse werden nur nach "Zustimmen" gespeichert.
// "Ablehnen" schaltet auch die Besucherstatistik ab (js/links-stats.js). Sprache, Währung und
// helle/dunkle Ansicht bleiben als selbst gewählte Einstellungen gespeichert.
// Gemerkt wird nur die Entscheidung: localStorage "mwr_links_ok" = yes | no.
// js/saved-results.js fragt window.MWRSave; auf den Hauptseiten gibt es das nicht, dort ändert sich nichts.
(function(){
  const KEY = 'mwr_links_ok';
  const TXT = {
    ar: { title:'الكوكيز وحفظ البيانات', text:'نتائج الحاسبات ما بتنحفظ إلا إذا وافقت، وبتضل بمتصفحك بس. إذا رفضت، ما بينحفظ ولا نتيجة وبتوقف إحصائيات الزيارة.', keep:'اللغة والعملة والوضع الليلي بيضلوا محفوظين.', yes:'أوافق', no:'أرفض', more:'سياسة الخصوصية', open:'إعدادات الكوكيز' },
    de: { title:'Cookies und gespeicherte Daten', text:'Rechner-Ergebnisse speichere ich nur, wenn du zustimmst, und nur in deinem Browser. Lehnst du ab, wird nichts davon gespeichert und die Statistik ist aus.', keep:'Sprache, Währung und Ansicht bleiben gespeichert.', yes:'Zustimmen', no:'Ablehnen', more:'Datenschutz', open:'Cookie-Einstellungen' },
    en: { title:'Cookies and saved data', text:'Calculator results are saved only if you agree, and only in your browser. If you decline, no results are saved and visitor statistics are turned off.', keep:'Language, currency and dark mode stay saved.', yes:'Accept', no:'Decline', more:'Privacy policy', open:'Cookie settings' }
  };
  const root = document.documentElement;
  const tx = () => TXT[root.lang] || TXT.ar;
  let works = true, choice = null, box = null, then = null, from = null;
  try{ choice = localStorage.getItem(KEY); localStorage.setItem(KEY + '_t', '1'); localStorage.removeItem(KEY + '_t'); }catch(e){ works = false; }

  const css = `
.ck{position:fixed; z-index:60; inset-inline:12px; bottom:calc(12px + env(safe-area-inset-bottom)); max-width:528px; max-height:calc(100% - 24px); overflow:auto; margin:0 auto; padding:14px 16px 16px; border-radius:20px; background:#0E1514; color:#FBFBFA; box-shadow:0 0 0 1px rgba(255,255,255,.16),0 12px 32px rgba(0,0,0,.35); font-size:14px; line-height:1.65; text-align:start; animation:ck-in .3s cubic-bezier(.16,1,.3,1);}
@keyframes ck-in{from{transform:translateY(24px); opacity:0;}}
.ck h2, .lt .ck h2{margin:0 0 4px; padding:0; font-size:16px; line-height:1.5; font-weight:700; color:#fff; outline:0;}
.ck p, .lt .ck p{margin:0 0 4px; font-size:14px; line-height:1.65; color:#FBFBFA;}
.ck p + p, .lt .ck p + p{color:rgba(251,251,250,.76);}
.ck a, .lt .ck a{display:inline-block; padding:2px 0; color:#DAFF00; font-weight:600; text-decoration:underline; text-underline-offset:4px;}
.ck div{display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:8px;}
.ck button{min-height:48px; border:0; border-radius:14px; background:#fff; color:#0E1514; font:inherit; font-size:16px; font-weight:700; cursor:pointer; touch-action:manipulation;}
.ck button:last-child{background:#DAFF00;}
.ck button:active{transform:scale(.97);}
.ck :focus-visible{outline:3px solid #DAFF00; outline-offset:2px;}
.ck-open{display:block; min-height:44px; margin:0 auto; padding:0 12px; border:0; background:none; color:inherit; font:inherit; font-size:14px; text-decoration:underline; text-underline-offset:4px; cursor:pointer; touch-action:manipulation;}
.lt-foot .ck-open{margin:0; padding:0;}
@media (prefers-reduced-motion:reduce){.ck{animation:none;}}`;

  // Platz unten freihalten, damit die Karte weder Fußzeile noch fokussierte Felder verdeckt
  const room = new ResizeObserver(() => { if(box) space(box.offsetHeight + 24 + 'px'); });
  const space = v => { document.body.style.paddingBottom = v; root.style.scrollPaddingBottom = v; };

  const fill = () => {
    const t = tx();
    document.querySelectorAll('.ck-open').forEach(b => { b.textContent = t.open; });
    if(!box) return;
    box.querySelector('h2').textContent = t.title;
    const p = box.querySelectorAll('p');
    p[0].textContent = t.text;
    p[1].firstChild.textContent = t.keep;
    box.querySelector('a').textContent = t.more;
    const b = box.querySelectorAll('button');
    b[0].textContent = t.no;
    b[1].textContent = t.yes;
  };
  const close = () => {
    if(!box) return;
    room.disconnect();
    box.remove();
    box = null;
    space('');
    if(from && from.isConnected) from.focus({ preventScroll:true });
    from = null;
  };
  const decide = v => {
    choice = v;
    try{ localStorage.setItem(KEY, v); }catch(e){}
    const next = then;
    then = null;
    close();
    if(v === 'yes' && next) next();
  };
  const open = (byUser, next) => {
    then = next || null;
    if(byUser) from = document.activeElement;
    if(!box){
      box = document.createElement('section');
      box.className = 'ck';
      box.setAttribute('aria-labelledby', 'ck-t');
      box.innerHTML = '<h2 id="ck-t" tabindex="-1"></h2><p></p><p><span></span> <a href="/links/datenschutz/#cookies"></a></p><div><button type="button"></button><button type="button"></button></div>';
      const b = box.querySelectorAll('button');
      b[0].addEventListener('click', () => decide('no'));
      b[1].addEventListener('click', () => decide('yes'));
      const skip = document.querySelector('.skip');
      if(skip) skip.after(box); else document.body.prepend(box);
      room.observe(box);
      fill();
    }
    if(byUser) box.querySelector('h2').focus({ preventScroll:true });
  };

  window.MWRSave = {
    ok: () => choice === 'yes',
    // Fragt nach und macht erst nach Zustimmung weiter
    ask: next => { if(works) open(true, next); }
  };

  const start = () => {
    if(!works) return;   // Speicher gesperrt: es kann ohnehin nichts gespeichert werden
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    const foot = document.querySelector('footer nav');
    if(foot){
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ck-open';
      b.addEventListener('click', () => open(true));
      foot.after(b);
    }
    if(choice !== 'yes' && choice !== 'no') open(false);
    fill();
    new MutationObserver(fill).observe(root, { attributes:true, attributeFilter:['lang'] });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && box && choice) close(); });
  };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // Zurück aus einer anderen Seite: dort kann schon entschieden worden sein
  addEventListener('pageshow', e => {
    if(!e.persisted) return;
    try{ choice = localStorage.getItem(KEY); }catch(err){}
    if(choice) close();
  });
})();
