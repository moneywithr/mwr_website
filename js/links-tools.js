// Handy-Bedienung für die Rechner unter /links/... Rechnet selbst nichts:
// baut nur die Eingaben um und spiegelt das Ergebnis in die Leiste unten.
// Muss NACH common.js und VOR dem jeweiligen *-calculator.js laden.
(function(){
  const TXT = {
    ar: { legal:'معلومات قانونية', imp:'الإشعار القانوني <small lang="de" dir="ltr">(Impressum)</small>', dse:'سياسة الخصوصية <small lang="de" dir="ltr">(Datenschutz)</small>', saveText:'بصفحات الروابط والحاسبات (تحت /links/) بطلب موافقتك قبل ما تنحفظ أي نتيجة. إذا رفضت، ما بينحفظ ولا نتيجة وبتوقف إحصائيات الزوار كمان، بس اللغة والعملة والوضع الليلي يلي بتختارهم بيضلوا محفوظين بمتصفحك. قرارك نفسه بينحفظ بمتصفحك (localStorage) مشان ما أسألك كل مرة، وفيك تغيّره بأي وقت من "إعدادات الكوكيز" بآخر الصفحة. النتائج يلي حفظتها قبل فيك تمسحها من الحاسبة نفسها.', themeText:'الوضع الليلي: إذا بدّلت بين الشمس والقمر بصفحات الروابط والحاسبات، اختيارك بينحفظ بس بمتصفحك (localStorage) وما بينبعت لأي مكان.', stats:'إحصائيات الزوار (GoatCounter)', statsText:'بصفحات الروابط والحاسبات (تحت /links/) بستخدم GoatCounter لأعرف كم مرة بتنفتح الصفحات وأي روابط بتنضغط. الخدمة بيشغّلها Martin Tournoij من إيرلندا، والبيانات بتتخزن على سيرفرات Hetzner Online GmbH بألمانيا وفنلندا. بينبعت: الصفحة يلي فتحتها، الصفحة أو الحملة يلي جيت منها، اسم الرابط يلي ضغطت عليه، ومتل أي اتصال بالإنترنت عنوان الـ IP وبيانات المتصفح تبعك. GoatCounter بياخد منها المتصفح ونظام التشغيل واللغة والبلد، وبيخزّنها كأعداد مجمّعة بس. عنوان الـ IP وبيانات المتصفح بيضلوا بالذاكرة المؤقتة لحد 8 ساعات حتى ما تنعد الزيارة مرتين، وما بينحفظوا بقاعدة البيانات. ما بينحط كوكيز وما بيتخزن شي على جهازك، والأرقام يلي بتدخلها بالحاسبات ما بتنبعت. الأساس القانوني هو مصلحتي المشروعة بإني أعرف كيف عم تنستخدم الصفحات وحسّنها (المادة 6 Abs. 1 lit. f DSGVO). فيك تعترض بأي وقت من "إعدادات الكوكيز" بآخر الصفحة، أو بإيميل على moneywithrami@gmail.com.', updated:'آخر تحديث: كانون الأول (ديسمبر) 2026',
      how:'كيف بختارهم؟', prev:'رجوع', back:'كل الأدوات', about:'كيف بتشتغل؟', others:'أدوات تانية', bank:'تستثمر لحالك ولا عن طريق البنك؟', costs:'غيّر الرسوم', overlap:'نسبة التداخل', years:'لحتى توصل للحرية المالية', go:'شوف التفاصيل', plus:'زيد', minus:'نقّص', hint:'شرح' },
    de: { legal:'Rechtliches', imp:'Impressum', dse:'Datenschutz', saveText:'Auf den Link- und Rechnerseiten (unter /links/) frage ich dich, bevor ein Ergebnis gespeichert wird. Lehnst du ab, wird kein Ergebnis gespeichert und auch die Besucherstatistik ist aus. Sprache, Währung und helle oder dunkle Ansicht, die du auswählst, bleiben trotzdem in deinem Browser gespeichert. Deine Entscheidung selbst wird in deinem Browser gemerkt (localStorage), damit ich nicht jedes Mal frage. Du kannst sie jederzeit unten auf der Seite unter „Cookie-Einstellungen“ ändern. Schon gespeicherte Ergebnisse löschst du direkt im Rechner.', themeText:'Helle oder dunkle Ansicht: Wenn du auf den Link- und Rechnerseiten umschaltest, wird deine Wahl nur in deinem Browser gespeichert (localStorage) und nicht übertragen.', stats:'Besucherstatistik (GoatCounter)', statsText:'Auf den Link- und Rechnerseiten (unter /links/) nutze ich GoatCounter, um zu sehen, wie oft Seiten geöffnet und welche Links angeklickt werden. Betreiber ist Martin Tournoij in Irland, die Daten liegen auf Servern der Hetzner Online GmbH in Deutschland und Finnland. Übermittelt werden die aufgerufene Seite, die Seite oder Kampagne, über die du gekommen bist, der Name des angeklickten Links sowie, wie bei jeder Internetverbindung, deine IP-Adresse und Browserangaben. GoatCounter leitet daraus Browser, Betriebssystem, Sprache und Land ab und speichert sie nur als zusammengefasste Zahlen. IP-Adresse und Browserangaben bleiben bis zu 8 Stunden im Arbeitsspeicher, damit ein Besuch nicht doppelt zählt, und werden nicht in der Datenbank gespeichert. Es werden keine Cookies gesetzt und nichts auf deinem Gerät gespeichert. Zahlen, die du in die Rechner eingibst, werden nicht übermittelt. Rechtsgrundlage ist mein berechtigtes Interesse, die Nutzung der Seiten zu verstehen und sie zu verbessern (Art. 6 Abs. 1 lit. f DSGVO). Du kannst jederzeit widersprechen: unten auf der Seite unter „Cookie-Einstellungen“ oder per E-Mail an moneywithrami@gmail.com.', updated:'Letzte Aktualisierung: Dezember 2026',
      how:'So wähle ich aus', prev:'Zurück', back:'Alle Tools', about:'So funktioniert es', others:'Weitere Tools', bank:'Selbst investieren oder über die Bank?', costs:'Gebühren anpassen', overlap:'Überschneidung', years:'Bis zur finanziellen Freiheit', go:'Details ansehen', plus:'Erhöhen', minus:'Verringern', hint:'Erklärung' },
    en: { legal:'Legal', imp:'Legal notice', dse:'Privacy policy', saveText:'On the link and calculator pages (under /links/) I ask you before any result is saved. If you decline, no result is saved and visitor statistics are turned off too. The language, currency and light or dark view you choose still stay saved in your browser. The decision itself is remembered in your browser (localStorage) so I do not have to ask every time. You can change it at any time under "Cookie settings" at the bottom of the page. You can delete results you saved earlier in the calculator itself.', themeText:'Light or dark view: if you switch it on the link and calculator pages, your choice is stored only in your browser (localStorage) and is not transmitted.', stats:'Visitor statistics (GoatCounter)', statsText:'On the link and calculator pages (under /links/) I use GoatCounter to see how often pages are opened and which links are clicked. It is operated by Martin Tournoij in Ireland, and the data is stored on servers of Hetzner Online GmbH in Germany and Finland. The page you opened, the page or campaign you came from, the name of the link you clicked and, as with any internet connection, your IP address and browser details are transmitted. GoatCounter derives your browser, operating system, language and country from this and stores them only as aggregate counts. Your IP address and browser details stay in memory for up to 8 hours so a visit is not counted twice, and are not saved to the database. No cookies are set and nothing is stored on your device. Numbers you enter in the calculators are not transmitted. The legal basis is my legitimate interest in understanding how the pages are used and improving them (Art. 6(1)(f) GDPR). You can object at any time under "Cookie settings" at the bottom of the page or by email to moneywithrami@gmail.com.', updated:'Last updated: December 2026',
      how:'How I choose', prev:'Back', back:'All tools', about:'How it works', others:'More tools', bank:'Invest yourself or through your bank?', costs:'Adjust fees', overlap:'Overlap', years:'Until financial freedom', go:'See details', plus:'Increase', minus:'Decrease', hint:'Explanation' }
  };
  const $ = id => document.getElementById(id);
  const tx = k => (TXT[window.Site.state.lang] || TXT.ar)[k];

  // Diagramm in Handy-Breite zeichnen, damit die Beschriftung lesbar bleibt
  window.MWR_CHART_W = Math.max(270, Math.min(document.documentElement.clientWidth, 560) - 90);
  window.MWR_CHART_H = 280;

  function texts(){
    document.querySelectorAll('[data-lt]').forEach(el=>{ el.textContent = tx(el.dataset.lt); });
    document.querySelectorAll('[data-lt-html]').forEach(el=>{ el.innerHTML = tx(el.dataset.ltHtml); });
    document.querySelectorAll('[data-lt-aria]').forEach(el=> el.setAttribute('aria-label', tx(el.dataset.ltAria)));
  }

  // Sprachmenü: common.js schaltet um, hier nur Anzeige und Schließen
  const box = document.querySelector('.lang');
  function langMenu(){
    box.querySelectorAll('.lang-btn').forEach(b=>{
      const on = b.dataset.lang === window.Site.state.lang;
      b.setAttribute('aria-pressed', on);
      if(on) box.querySelector('.lang-now').innerHTML = b.innerHTML;
    });
  }
  document.addEventListener('click', e=>{ if(!box.contains(e.target) || e.target.closest('.lang-btn')) box.open = false; });
  document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && box.open){ box.open = false; box.firstElementChild.focus(); } });

  function pressable(el, fn){
    el.addEventListener('keydown', e=>{
      if(e.target !== el || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); fn();
    });
  }

  function steppers(){
    document.querySelectorAll('.lt input[data-num]:not(.inline-num-input)').forEach(input=>{
      const box = document.createElement('div');
      box.className = 'lt-step';
      input.parentNode.insertBefore(box, input);
      const step = parseFloat(input.getAttribute('step')) || 1;
      const min = parseFloat(input.getAttribute('min')), max = parseFloat(input.getAttribute('max'));
      const btn = dir=>{
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = dir > 0 ? '+' : '−';
        b.dataset.ltAria = dir > 0 ? 'plus' : 'minus';
        b.addEventListener('click', ()=>{
          let v = (parseFloat(input.value) || 0) + dir * step;
          if(!isNaN(min)) v = Math.max(min, v);
          if(!isNaN(max)) v = Math.min(max, v);
          input.value = Math.round(v * 1000) / 1000;
          input.dispatchEvent(new Event('input', { bubbles:true }));
        });
        return b;
      };
      box.append(btn(-1), input, btn(1));
    });
  }

  function segments(){
    ['spar-target-select', 'fire-target-select'].forEach(id=>{
      const el = $(id);
      if(!el) return;
      el.classList.add('lt-seg');
      el.querySelectorAll('li').forEach(li=>{ li.tabIndex = 0; pressable(li, ()=> li.click()); });
    });
  }

  function hints(){
    document.querySelectorAll('.lt .info-tip').forEach(tip=>{
      tip.setAttribute('role', 'button');
      tip.setAttribute('aria-expanded', 'false');
      tip.dataset.ltAria = 'hint';
      const toggle = ()=>{
        const row = tip.closest('.field-label, .switch-row');
        const next = row.nextElementSibling;
        if(next && next.classList.contains('lt-hint')){ next.remove(); tip.setAttribute('aria-expanded', 'false'); return; }
        const p = document.createElement('p');
        p.className = 'lt-hint';
        p.textContent = tip.getAttribute('data-tip');
        row.after(p);
        tip.setAttribute('aria-expanded', 'true');
      };
      tip.addEventListener('click', e=>{ e.preventDefault(); e.stopPropagation(); toggle(); });
      pressable(tip, toggle);
    });
  }

  // Ausgabenplan: jede Gruppe ist eine Zeile mit ihrer Summe, nur die erste ist offen
  function groups(){
    const map = [['cat-fixed','spend-stat-fixed','#0E1514'], ['cat-variable','spend-stat-variable','#6B7774'],
                 ['cat-save','spend-stat-shortterm','#DAFF00'], ['cat-invest','spend-stat-future','#55710A']];
    map.forEach(([cls, statId, color], i)=>{
      const title = document.querySelector('.lt .section-title.' + cls);
      if(!title) return;
      const block = title.parentNode, stat = $(statId);
      block.classList.add('lt-acc');
      const dot = document.createElement('i'), sum = document.createElement('span'), chev = document.createElement('i');
      dot.className = 'lt-dot'; dot.style.background = color;
      sum.className = 'lt-sum'; chev.className = 'lt-chev';
      title.prepend(dot); title.append(sum, chev);
      title.setAttribute('role', 'button'); title.tabIndex = 0;
      const set = open=>{ block.classList.toggle('is-open', open); title.setAttribute('aria-expanded', open); };
      set(i === 0);
      const toggle = ()=> set(!block.classList.contains('is-open'));
      title.addEventListener('click', toggle);
      pressable(title, toggle);
      const sync = ()=>{ sum.textContent = stat.textContent; };
      new MutationObserver(sync).observe(stat, { childList:true, characterData:true, subtree:true });
      sync();
    });
  }

  // Kostenvergleich: die Gebühren haben sinnvolle Startwerte, also eingeklappt
  function costs(){
    const cards = document.querySelector('.lt .product-cards');
    if(!cards) return;
    const panel = cards.parentNode;
    const d = document.createElement('details');
    d.className = 'lt-more';
    d.innerHTML = '<summary><span data-lt="costs"></span><i class="lt-chev"></i></summary>';
    while(panel.firstChild) d.appendChild(panel.firstChild);
    panel.appendChild(d);
  }

  function live(){
    const results = document.querySelector('.lt .results');
    const pick = ()=>{
      if($('stat-result')) return [$('tag-result'), $('stat-result')];
      if($('spend-stat-unallocated')) return [$('spend-stat-unallocated').previousElementSibling, $('spend-stat-unallocated')];
      if($('r-diff')) return [$('k-diff'), $('r-diff')];
      if($('overlap-gauge-pct')) return [null, $('overlap-gauge-pct')];
      const years = $('fire-main-years');
      if(!years) return null;
      return years.style.display === 'none'
        ? [$('fire-stat-payments-label'), $('fire-stat-payments')]
        : [null, $('fire-stat-years-to')];
    };
    if(!results || !pick()) return;
    const bar = document.createElement('button');
    bar.type = 'button'; bar.className = 'lt-live';
    bar.innerHTML = '<span class="lt-live-k"></span><span class="lt-live-v"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
    document.body.appendChild(bar);
    const k = bar.children[0], v = bar.children[1];
    const sync = ()=>{
      const [label, value] = pick();
      k.textContent = label ? label.textContent : tx($('fire-main-years') ? 'years' : 'overlap');
      v.textContent = value.textContent;
      v.classList.toggle('negative', value.classList.contains('negative'));
    };
    new MutationObserver(sync).observe(results, { childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['style', 'class'] });
    document.addEventListener('mwr:langchange', sync);
    sync();
    const box = ()=> pick()[1].closest('.panel, .stat-card');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    bar.addEventListener('click', ()=> box().scrollIntoView({ block:'center', behavior: calm ? 'auto' : 'smooth' }));
    // Nur zeigen, solange das echte Ergebnis noch weiter unten liegt
    const place = ()=> bar.classList.toggle('is-off', box().getBoundingClientRect().top < innerHeight - 90);
    addEventListener('scroll', place, { passive:true });
    addEventListener('resize', place);
    new ResizeObserver(place).observe(document.body);
    place();
  }

  // Regler bis zum Griff füllen. Zahlenfeld und Regler gleichen sich gegenseitig an, deshalb alle nach jeder Eingabe
  function fills(){
    document.querySelectorAll('.lt input[type=range]').forEach(r=>{
      r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%');
    });
  }
  document.addEventListener('input', ()=> requestAnimationFrame(fills));
  document.addEventListener('change', ()=> requestAnimationFrame(fills));

  // Broker-Seite: alle Logos vorladen, damit sie beim Wechsel des Landes sofort da sind
  if(window.BROKER_DATA) addEventListener('load', ()=> setTimeout(()=>{
    if((navigator.connection || {}).saveData) return;
    new Set(JSON.stringify(window.BROKER_DATA).match(/\/img\/broker-logos\/[^"]+/g)).forEach(src=>{ new Image().src = src; });
  }, 300));

  groups(); costs(); steppers(); segments(); hints();
  document.addEventListener('DOMContentLoaded', ()=>{ texts(); langMenu(); live(); fills(); });
  document.addEventListener('mwr:langchange', ()=>{
    texts(); langMenu();
    document.querySelectorAll('.lt-hint').forEach(p=> p.remove());
    document.querySelectorAll('.lt .info-tip').forEach(tip=> tip.setAttribute('aria-expanded', 'false'));
  });
})();
