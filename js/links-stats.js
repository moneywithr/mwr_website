// Besucherzahlen für Startseite, Rechner und Rechtsseiten über GoatCounter (kostenlos, ohne Cookies).
// Auswertung: https://moneywithrami.goatcounter.com. Zum Ausschalten CODE leeren.
// Der passende Absatz steht in /datenschutz/ (Texte in links-tools.js: stats, statsText).
// Gesendet werden nur Seite, Herkunft (Referrer, Kampagne) und der Name des angetippten Links.
// Es wird nichts auf dem Gerät gespeichert, eingegebene Beträge bleiben im Browser.
(function(){
  const CODE = 'moneywithrami';
  if(!CODE || !/(^|\.)moneywithrami\.com$/.test(location.hostname) || navigator.webdriver) return;

  const NAMES = [
    ['/p/qalebmizanye', 'Budget-Vorlage'], ['/p/sch-tracker', 'Schulden-Tool'],
    ['/p/invest-guide', 'Invest-Guide'], ['/p/schulden', 'Schulden-Guide'],
    ['adcell.com', 'Smartbroker+'], ['xtb.com', 'XTB'], ['check24.net', 'C24 Konto'],
    ['/DL8TsOk', 'Kontovergleich'], ['/8vcisDm', 'Kreditkartenvergleich'], ['remind.me', 'Strom und Gas'],
    ['/e6ySJuf', 'Haftpflicht'], ['/PDkR35H', 'Kfz-Versicherung'], ['/mSYWUaS', 'Rechtsschutz'],
    ['instagram.com', 'Instagram'], ['tiktok.com', 'TikTok'], ['youtube.com', 'YouTube'], ['mailto:', 'E-Mail']
  ];
  // Wer im Hinweis ablehnt (js/links-consent.js), wird nicht gezählt
  const refused = () => { try { return localStorage.getItem('mwr_links_ok') === 'no'; } catch(e){ return false; } };
  const send = data => {
    if(refused()) return;
    data.rnd = Math.random().toString(36).slice(2, 7);
    const url = 'https://' + CODE + '.goatcounter.com/count?' + new URLSearchParams(data);
    if(!navigator.sendBeacon || !navigator.sendBeacon(url)) new Image().src = url;
  };

  send({ p: location.pathname, t: document.title, r: document.referrer, q: location.search });

  const click = e => {
    const a = e.target.closest('a[href]');
    if(!a || a.host === location.host || (e.type === 'auxclick' && e.button !== 1)) return;
    const hit = NAMES.find(n => a.href.includes(n[0]));
    const name = hit ? hit[1] : a.hostname;
    send({ p: 'klick-' + name, t: 'Klick: ' + name, e: 'true' });
  };
  document.addEventListener('click', click);
  document.addEventListener('auxclick', click);
})();
