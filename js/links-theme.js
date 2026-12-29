// Hell/Dunkel für Startseite, Rechner und Rechtsseiten. Hell ist immer der Start, die Geräteeinstellung zählt absichtlich nicht.
// Steht im <head>, damit eine gewählte dunkle Ansicht ohne weißes Aufblitzen erscheint.
(function(){
  const root = document.documentElement;
  const saved = () => { try { return localStorage.getItem('mwr_theme'); } catch(e){ return null; } };
  const LABEL = { ar: 'الوضع الليلي', de: 'Dunkle Ansicht', en: 'Dark mode' };
  const label = () => document.querySelectorAll('.theme').forEach(b => b.setAttribute('aria-label', LABEL[root.lang] || LABEL.ar));
  const show = dark => {
    if(dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    document.querySelector('meta[name=color-scheme]').content = dark ? 'dark' : 'only light';
    document.querySelectorAll('.theme').forEach(b => b.setAttribute('aria-checked', dark));
  };
  show(saved() === 'dark');
  document.addEventListener('DOMContentLoaded', () => {
    show(saved() === 'dark');
    label();
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
    document.querySelectorAll('.theme').forEach(b => b.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark';
      try { localStorage.setItem('mwr_theme', dark ? 'dark' : 'light'); } catch(e){}
      show(dark);
    }));
  });
  // Zurück aus einem Rechner: dort kann umgeschaltet worden sein
  addEventListener('pageshow', e => { if(e.persisted) show(saved() === 'dark'); });
})();
