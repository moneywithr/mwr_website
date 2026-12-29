// Gemeinsame SVG-Chart-Bausteine für investment-calculator.js und
// fund-comparison-calculator.js, beide zeichnen ein Liniendiagramm mit
// gleichem Aufbau (Skalen, Pfade, Füllfläche zwischen zwei Serien, Gitter).
// Diagramm-spezifische Teile (Callout-Text/-Farbe, Anzahl der Linien) bleiben
// in den jeweiligen Dateien.
window.ChartHelpers = (function(){
  function scales({padL, padT, padR, padB, W, H, n, maxV}){
    const innerW = W - padL - padR, innerH = H - padT - padB;
    const x = idx => padL + (innerW * idx/(n-1));
    const y = v => padT + innerH - (innerH * (v/maxV));
    return { x, y, innerW, innerH };
  }

  function pathFor(arr, x, y){
    return arr.map((v,idx)=> (idx===0?'M':'L') + x(idx).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
  }

  // Geschlossene Fläche zwischen zwei Serien (z.B. für die farbige Füllung
  // zwischen "Gesamtwert" und "eingezahltes Kapital").
  function areaBetween(topArr, bottomArr, x, y){
    const n = topArr.length;
    const forward = topArr.map((v,idx)=> x(idx).toFixed(1)+','+y(v).toFixed(1)).join(' L ');
    const backward = bottomArr.slice().reverse().map((v,idx)=>{
      const i2 = n-1-idx;
      return x(i2).toFixed(1)+','+y(v).toFixed(1);
    }).join(' L ');
    return 'M ' + forward + ' L ' + backward + ' Z';
  }

  function gridLines({padL, W, padR, maxV, steps, monoFont, y, fmtCompact}){
    let grid = '';
    for(let s=0; s<=steps; s++){
      const val = maxV * s/steps;
      const gy = y(val);
      grid += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W-padR}" y2="${gy.toFixed(1)}" stroke="#E7E3DE" stroke-width="1"/>`;
      grid += `<text x="${padL-8}" y="${(gy+4).toFixed(1)}" text-anchor="end" font-family="${monoFont}" font-size="11.5" fill="#7C7876">${fmtCompact(val)}</text>`;
    }
    return grid;
  }

  // Zeichenfläche so breit wie der Platz auf der Seite, sonst würde das ganze
  // Diagramm samt Achsentexten auf dem Handy auf ein Drittel verkleinert.
  // Die Seiten auf den neuen Seiten (body.lt) geben ihre Maße selbst vor (MWR_CHART_W/_H).
  function size(el){
    const W = window.MWR_CHART_W || Math.max(270, Math.min(Math.round(el.clientWidth) || 860, 860));
    return { W, H: window.MWR_CHART_H || (W < 520 ? 280 : 360) };
  }

  // Platz links für die Achsenbeträge: arabische ("116 € ألف") sind breiter
  // als deutsche und würden bei festem Rand aus der Karte ragen.
  function axisPad(label, monoFont){
    if(window.MWR_CHART_W) return 56; // die neuen Seiten: schmalere Schrift, passt dort hinein
    return Math.max(56, Math.ceil(window.Site.textWidth(label, `11.5px ${monoFont}`)) + 12);
  }

  // Neu zeichnen, wenn sich die Breite ändert (Handy gedreht, Fenster verändert)
  // und sobald die Schriften geladen sind: Textbreiten werden vorher mit der
  // schmaleren Ersatzschrift gemessen.
  function onResize(el, draw){
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    if(window.MWR_CHART_W || !window.ResizeObserver) return;
    let last = el.clientWidth;
    new ResizeObserver(()=>{
      if(!el.clientWidth || el.clientWidth === last) return;
      last = el.clientWidth;
      requestAnimationFrame(draw);
    }).observe(el);
  }

  return { size, axisPad, onResize, scales, pathFor, areaBetween, gridLines };
})();
