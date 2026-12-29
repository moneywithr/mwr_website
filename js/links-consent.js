// Zustimmung für Startseite und Rechner: Rechner-Ergebnisse werden nur nach "Zustimmen" gespeichert.
// "Ablehnen" schaltet auch die Besucherstatistik ab (js/links-stats.js). Sprache, Währung und
// helle/dunkle Ansicht bleiben als selbst gewählte Einstellungen gespeichert.
// Gemerkt wird nur die Entscheidung: localStorage "mwr_links_ok" = yes | no.
// js/saved-results.js fragt window.MWRSave; auf den Hauptseiten gibt es das nicht, dort ändert sich nichts.
(function(){
  const KEY = 'mwr_links_ok';
  const TXT = {
    ar: { title:'الكوكيز وحفظ البيانات', text:'بتوافق نحفظ نتائج حاسباتك بمتصفحك؟ إذا رفضت، ما بتنحفظ وبتوقف إحصائيات الزيارة.', yes:'أوافق', no:'أرفض', more:'سياسة الخصوصية', open:'إعدادات الكوكيز' },
    de: { title:'Cookies und gespeicherte Daten', text:'Rechner-Ergebnisse in deinem Browser speichern? Bei Ablehnung wird nichts gespeichert und die Statistik gestoppt.', yes:'Zustimmen', no:'Ablehnen', more:'Datenschutz', open:'Cookie-Einstellungen' },
    en: { title:'Cookies and saved data', text:'Save calculator results in your browser? If you decline, nothing is saved and visit stats stop.', yes:'Accept', no:'Decline', more:'Privacy policy', open:'Cookie settings' }
  };
  const root = document.documentElement;
  const tx = () => TXT[root.lang] || TXT.ar;
  let works = true, choice = null, box = null, then = null, from = null;
  try{ choice = localStorage.getItem(KEY); localStorage.setItem(KEY + '_t', '1'); localStorage.removeItem(KEY + '_t'); }catch(e){ works = false; }

  const css = `
.ck{position:fixed; z-index:60; inset-inline:12px; bottom:calc(12px + env(safe-area-inset-bottom)); max-width:528px; max-height:calc(100% - 24px); overflow:auto; margin:0 auto; padding:12px; border-radius:20px; background:#0E1514; color:#FBFBFA; box-shadow:0 0 0 1px rgba(255,255,255,.16),0 12px 32px rgba(0,0,0,.35); font-size:14px; line-height:1.5; text-align:start; outline:0; animation:ck-in .3s cubic-bezier(.16,1,.3,1);}
@keyframes ck-in{from{transform:translateY(24px); opacity:0;}}
.ck p, .lt .ck p{margin:0 2px; font-size:14px; line-height:1.5; color:#FBFBFA; text-wrap:pretty;}
/* Deutsch ist am längsten: so bleibt es bei 390 px in zwei Zeilen */
[lang=de] .ck{inset-inline:8px;} [lang=de] .ck p, [lang=de] .lt .ck p{margin:0; font-size:12.5px; line-height:1.6;}
.ck a, .lt .ck a{display:grid; align-items:center; min-height:44px; padding:0 2px; color:#DAFF00; font-size:13px; line-height:1.35; font-weight:600; text-decoration:underline; text-underline-offset:4px;}
.ck div{display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto; gap:10px; margin-top:8px;}
/* Beide Knöpfe absichtlich gleich: Ablehnen ist genauso leicht wie Zustimmen */
.ck button{min-height:44px; padding:0 4px; border:0; border-radius:14px; background:#fff; color:#0E1514; font:inherit; font-size:15px; font-weight:700; cursor:pointer; touch-action:manipulation;}
@media (max-width:359px){.ck a, .lt .ck a{width:min-content;}}
.ck button:active{transform:scale(.97);}
.ck :focus-visible{outline:3px solid #DAFF00; outline-offset:2px;}
.ck-open{display:block; min-height:44px; margin:0 auto; padding:0 12px; border:0; background:none; color:inherit; font:inherit; font-size:14px; text-decoration:underline; text-underline-offset:4px; cursor:pointer; touch-action:manipulation;}
@media (prefers-reduced-motion:reduce){.ck{animation:none;}}`;

  // Platz unten freihalten, damit die Karte weder Fußzeile noch fokussierte Felder verdeckt
  const room = new ResizeObserver(() => { if(box) space(box.offsetHeight + 24 + 'px'); });
  const space = v => { document.body.style.paddingBottom = v; root.style.scrollPaddingBottom = v; };

  const fill = () => {
    const t = tx();
    document.querySelectorAll('.ck-open').forEach(b => { b.textContent = t.open; });
    if(!box) return;
    box.setAttribute('aria-label', t.title);
    box.querySelector('p').textContent = t.text;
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
      box.tabIndex = -1;
      box.innerHTML = '<p></p><div><button type="button"></button><button type="button"></button><a href="/datenschutz/#cookies"></a></div>';
      const b = box.querySelectorAll('button');
      b[0].addEventListener('click', () => decide('no'));
      b[1].addEventListener('click', () => decide('yes'));
      const skip = document.querySelector('.skip');
      if(skip) skip.after(box); else document.body.prepend(box);
      room.observe(box);
      fill();
    }
    if(byUser) box.focus({ preventScroll:true });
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
    // data-ck-quiet am <body>: Seite speichert nichts, deshalb fragt sie nicht von selbst
    if(choice !== 'yes' && choice !== 'no' && !document.body.hasAttribute('data-ck-quiet')) open(false);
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
