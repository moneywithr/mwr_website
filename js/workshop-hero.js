// /workshop/: kleine 3D-Szene im Hero (reines WebGL, keine Bibliothek).
// Eine Person geht von rechts nach links und wird dabei von 25 auf 67 älter, hinter ihr wachsen Münzstapel.
// Weiße Münzen = Zulage vom Staat. Rein illustrativ, keine Rechnung.
// Läuft nur, solange die Szene im Bild ist. Bei reduzierter Bewegung: Standbild. Ohne WebGL: Szene ausgeblendet.
(function(){
  'use strict';
  var stage = document.getElementById('ws-stage');
  if(!stage) return;
  var canvas = stage.querySelector('canvas'), tag = document.getElementById('ws-age'), tagNum = tag.querySelector('b');
  var gl = canvas.getContext('webgl', { alpha:true, antialias:true });
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!gl){ stage.hidden = true; return; }

  // ---------- Shader: harte Licht-Stufen statt weicher Verläufe ----------
  var VERT = [
    'attribute vec4 a;', // xyz = Richtung (zugleich Normale), w = Ende der Kapsel (0/1)
    'uniform mat4 uVP;uniform vec3 uA,uB,uS;uniform vec2 uR;uniform float uShadow,uCoin;uniform vec3 uL;varying vec3 vN;',
    'void main(){',
    ' vec3 d=uB-uA;float len=length(d);vec3 y=len>.001?d/len:vec3(0.,1.,0.);',
    ' vec3 x=normalize(abs(y.z)>.99?vec3(1.,0.,0.):cross(y,vec3(0.,0.,1.)));vec3 z=cross(x,y);',
    ' vec3 o=a.xyz*uS*mix(uR.x,uR.y,a.w);vec3 n=a.xyz/uS;',
    ' vec3 p=mix(uA,uB,a.w)+x*o.x+y*o.y+z*o.z;vN=normalize(x*n.x+y*n.y+z*n.z);',
    ' if(uCoin>.5){p=uA+vec3(a.x*uR.x*uS.x,a.w*uS.y,a.z*uR.x*uS.z);vN=a.y>.5?vec3(0.,1.,0.):normalize(vec3(a.x,0.,a.z));}',
    ' if(uShadow>.5)p=vec3(p.x-uL.x*p.y/uL.y,0.,p.z-uL.z*p.y/uL.y);',
    ' gl_Position=uVP*vec4(p,1.);}'
  ].join('\n');
  var FRAG = [
    'precision highp float;varying vec3 vN;uniform vec3 uC,uL;uniform float uShadow;',
    'void main(){if(uShadow>.5){gl_FragColor=vec4(uC,1.);return;}',
    ' float d=dot(normalize(vN),uL);',
    ' float k=.56+.24*smoothstep(-.12,-.07,d)+.20*smoothstep(.36,.41,d);',
    ' gl_FragColor=vec4(uC*k,1.);}'
  ].join('\n');
  function shader(type, src){ var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog, gl.LINK_STATUS)){ stage.hidden = true; return; }
  gl.useProgram(prog);
  var U = {};
  ['uVP','uA','uB','uS','uR','uShadow','uCoin','uL','uC'].forEach(function(n){ U[n] = gl.getUniformLocation(prog, n); });

  // ---------- Formen: Kapsel (auch Kugel) und Münze ----------
  function mesh(v, idx){
    var vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return { v:vb, i:ib, n:idx.length };
  }
  var SEG = 40;
  var capsule = (function(){
    var v = [], idx = [], rows = [], H = 8, i, j;
    for(i = 0; i <= H; i++) rows.push([-Math.PI / 2 + i / H * Math.PI / 2, 0]);
    for(i = 0; i <= H; i++) rows.push([i / H * Math.PI / 2, 1]);
    rows.forEach(function(r){ for(j = 0; j <= SEG; j++){ var t = j / SEG * Math.PI * 2; v.push(Math.cos(r[0]) * Math.cos(t), Math.sin(r[0]), Math.cos(r[0]) * Math.sin(t), r[1]); } });
    for(i = 0; i < rows.length - 1; i++) for(j = 0; j < SEG; j++){ var a = i * (SEG + 1) + j, b = a + SEG + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    return mesh(v, idx);
  })();
  var coin = (function(){
    var v = [], idx = [], j, t;
    for(j = 0; j <= SEG; j++){ t = j / SEG * Math.PI * 2; v.push(Math.cos(t), 0, Math.sin(t), 0, Math.cos(t), 0, Math.sin(t), 1); }
    for(j = 0; j < SEG; j++){ var a = j * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    var c = v.length / 4; v.push(0, 1, 0, 1);
    for(j = 0; j <= SEG; j++){ t = j / SEG * Math.PI * 2; v.push(Math.cos(t), 1, Math.sin(t), 1); }
    for(j = 0; j < SEG; j++) idx.push(c, c + 1 + j, c + 2 + j);
    return mesh(v, idx);
  })();
  var loc = gl.getAttribLocation(prog, 'a'), bound = null;
  gl.enableVertexAttribArray(loc);
  function use(m){ if(bound === m) return; bound = m; gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); }

  function hex(h){ return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  var C = { floor:hex('#1B2624'), shade:hex('#090E0D'), lime:hex('#DAFF00'), limeDim:hex('#C3E600'), white:hex('#FFFFFF'),
    skin:hex('#EDB78F'), knit:hex('#FF7A50'), knitDim:hex('#EE6A41'), pants:hex('#8FA3F2'), shoe:hex('#F4F5F7'), eye:hex('#1A1412'),
    hair0:hex('#4A2C1E'), hair1:hex('#F1F1EE'), cane:hex('#B98251') };
  var L = [-0.40, 0.76, 0.51];
  function clamp(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
  function mix(a, b, t){ return a + (b - a) * t; }
  function mix3(a, b, t){ return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  function ease(a, b, x){ var t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }

  // ---------- Szene als Liste, damit Schatten und Körper dieselben Teile nutzen ----------
  var parts = [];
  function cap(A, B, ra, rb, col, s){ parts.push({ m:capsule, A:A, B:B, r:[ra, rb], c:col, s:s || [1, 1, 1] }); }
  function ball(P, r, col, s){ cap(P, P, r, r, col, s); }

  var X0 = 1.75, X1 = -1.32, STACKS = 7, TH = 0.074, COUNT = [2, 4, 6, 9, 13, 18, 25];
  function stackX(i){ return mix(1.82, -2.02, i / (STACKS - 1)); }

  function coins(walk, sink){
    for(var i = 0; i < STACKS; i++){
      var start = i === 0 ? -0.2 : (i - 0.75) / STACKS; // Stapel entsteht, während die Person vorbeigeht
      for(var k = 0; k < COUNT[i]; k++){
        var t = clamp((walk - start - k / COUNT[i] * 0.13) / 0.045);
        if(t <= 0) continue;
        var y = k * TH + (1 - t * t) * 1.1 - sink * (COUNT[i] * TH + 0.2);
        if(y < -TH) continue;
        var j = Math.sin(i * 12.9 + k * 78.2);
        parts.push({ m:coin, A:[stackX(i) + j * 0.014, Math.max(y, 0), -0.62 + Math.cos(k * 37.7) * 0.014], r:[0.245, 0], s:[1, TH * 0.93 + Math.min(y, 0), 1], c:k % 4 === 3 ? C.white : (k % 2 ? C.limeDim : C.lime) });
      }
    }
  }

  // Person: a = Alter 0..1, dist = gegangene Strecke, q = Drehung zur Kamera, wave = Winken, k = Größe
  function person(px, a, phase, stride, q, wave, k, time, moving){
    var bend = 0.05 + 0.36 * ease(0.5, 1, a) * (1 - wave * 0.35), old = ease(0.62, 0.8, a), sh = 1 - 0.05 * ease(0.6, 1, a);
    var F = [-Math.cos(q), Math.sin(q)], R = [-Math.sin(q), -Math.cos(q)];
    function w(x, y, z){ return [px + (x * F[0] + z * R[0]) * k, y * k, 0.28 + (x * F[1] + z * R[1]) * k]; }
    function C2(A, B, ra, rb, col, s){ cap(w.apply(null, A), w.apply(null, B), ra * k, rb * k, col, s); }
    function B2(P, r, col, s){ ball(w.apply(null, P), r * k, col, s); }
    var hipY = 0.83 * sh + Math.cos(phase * 4 * Math.PI) * 0.014 * moving;
    // Beine: Fuß bleibt am Boden stehen, während der Körper darüber weggeht
    [0, 0.5].forEach(function(off, side){
      var p = (phase + off) % 1, z = side ? 0.085 : -0.085, fx, fy;
      if(p < 0.5){ fx = mix(stride / 4, -stride / 4, p * 2); fy = 0; }
      else { var s = (p - 0.5) * 2; fx = mix(-stride / 4, stride / 4, s * s * (3 - 2 * s)); fy = Math.sin(s * Math.PI) * mix(0.13, 0.05, a); }
      fx *= moving; fy *= moving;
      var ax = fx, ay = 0.085 + fy, dx = ax, dy = ay - hipY, D = Math.min(Math.sqrt(dx * dx + dy * dy), 0.779), l = 0.39;
      var h = Math.sqrt(Math.max(l * l - D * D / 4, 0)), ux = dx / D, uy = dy / D;
      var knee = [dx / 2 - uy * h, hipY + dy / 2 + ux * h, z];
      C2([0, hipY, z], knee, 0.098, 0.078, C.pants); C2(knee, [ax, ay + 0.03, z], 0.078, 0.062, C.pants);
      C2([ax - 0.02, 0.055 + fy, z], [ax + 0.12, 0.05 + fy, z], 0.058, 0.052, C.shoe);
    });
    // Rumpf, nach vorn gebeugt
    var sn = Math.sin(bend), cs = Math.cos(bend), T = 0.44 * sh;
    var chest = [sn * T, hipY + cs * T, 0];
    C2([0, hipY + 0.03, 0], chest, 0.142, 0.158, C.knit, [1, 1, 1]);
    // Kopf
    var hx = chest[0] + sn * 0.3 + 0.03, hy = chest[1] + cs * 0.31;
    C2([chest[0], chest[1] + 0.08, 0], [hx - 0.02, hy - 0.08, 0], 0.062, 0.06, C.skin);
    B2([hx, hy, 0], 0.158, C.skin, [1, 1.08, 1]);
    B2([hx + 0.16, hy - 0.015, 0], 0.03, C.skin);
    [-1, 1].forEach(function(s){ B2([hx + 0.135, hy + 0.035, s * 0.058], 0.0175, C.eye); B2([hx - 0.01, hy, s * 0.155], 0.034, C.skin); });
    var hc = mix3(C.hair0, C.hair1, ease(0.35, 0.85, a)), bald = ease(0.55, 0.95, a);
    B2([hx - 0.045 - 0.022 * bald, hy + 0.045 - 0.05 * bald, 0], 0.163 - 0.008 * bald, hc);
    if(bald < 0.7) C2([hx + 0.06, hy + 0.14, -0.06], [hx + 0.06, hy + 0.14, 0.06], 0.06 * (1 - bald), 0.05 * (1 - bald), hc);
    var beard = ease(0.3, 0.75, a);
    if(beard > 0.02){ B2([hx + 0.055, hy - 0.1 - 0.02 * beard, 0], 0.112 * mix(0.75, 1, beard), hc, [1, 0.9, 1]); C2([hx + 0.152, hy - 0.05, -0.035], [hx + 0.152, hy - 0.05, 0.035], 0.021 * beard, 0.021 * beard, hc); }
    // Arme: gegengleich zu den Beinen; rechts später mit Stock, links winkt am Ende
    [0, 1].forEach(function(side){
      var z = side ? 0.19 : -0.19, sw = Math.sin((phase + (side ? 0.25 : 0.75)) * 2 * Math.PI) * mix(0.5, 0.22, a) * moving;
      var S = [chest[0], chest[1] + 0.045, z * 0.86], E = [S[0] + Math.sin(sw) * 0.24, S[1] - Math.cos(sw) * 0.24, z * 1.12];
      var H = [E[0] + Math.sin(sw + 0.45) * 0.22, E[1] - Math.cos(sw + 0.45) * 0.22, z * 1.08];
      if(side === 0 && old > 0){
        var cx = mix(0.3, 0.34, Math.sin(phase * 4 * Math.PI) * moving);
        H = mix3(H, [cx, 0.72 * sh, z * 1.15], old); E = mix3(E, [(S[0] + cx) / 2 - 0.09, (S[1] + 0.72 * sh) / 2 - 0.05, z * 1.25], old);
        var tip = [H[0] + 0.03, 0.02, H[2]];
        C2(mix3(H, tip, 0), mix3(H, tip, old), 0.021, 0.019, C.cane); C2([H[0] - 0.05, H[1] + 0.025, H[2]], [H[0] + 0.07, H[1] + 0.03, H[2]], 0.024, 0.024, C.cane);
      }
      if(side === 1 && wave > 0){
        var wv = Math.sin(time * 9) * 0.09;
        E = mix3(E, [S[0] + 0.05, S[1] + 0.06, 0.4], wave); H = mix3(H, [S[0] + 0.07, S[1] + 0.29, 0.42 + wv], wave);
      }
      C2(S, E, 0.07, 0.06, C.knitDim); C2(E, H, 0.06, 0.05, C.knitDim); B2(H, 0.055, C.skin);
    });
    return w(hx, hy + 0.27, 0);
  }

  // ---------- Kamera ----------
  var VP = new Float32Array(16), W = 0, Hh = 0;
  function camera(){
    var asp = W / Hh, f = 1 / Math.tan(0.19), halfW = 2.42, top = 2.62;
    var dist = Math.max(halfW * f / asp, top / 2 * f) + 0.6, near = 1, far = dist + 12, tilt = 0.13, cy = 1.06;
    var c = Math.cos(tilt), s = Math.sin(tilt), ey = cy + s * dist, ez = c * dist;
    // View: um x gekippt, Blick auf (0, cy, 0)
    var v = [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, -(c * ey - s * ez), -(s * ey + c * ez), 1];
    var p = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
    for(var i = 0; i < 4; i++) for(var j = 0; j < 4; j++){ var t = 0; for(var k = 0; k < 4; k++) t += p[k * 4 + j] * v[i * 4 + k]; VP[i * 4 + j] = t; }
  }
  function project(P){
    var x = VP[0] * P[0] + VP[4] * P[1] + VP[8] * P[2] + VP[12], y = VP[1] * P[0] + VP[5] * P[1] + VP[9] * P[2] + VP[13], w = VP[3] * P[0] + VP[7] * P[1] + VP[11] * P[2] + VP[15];
    return [(x / w * 0.5 + 0.5) * W, (0.5 - y / w * 0.5) * Hh];
  }
  function size(){
    var r = canvas.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 2);
    if(!r.width) return false;
    W = r.width; Hh = r.height;
    var w = Math.round(W * k), h = Math.round(Hh * k);
    if(canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); camera(); return true;
  }
  var ONE = [1, 1, 1];
  function draw(p, shadow){
    use(p.m); gl.uniform1f(U.uCoin, p.m === coin ? 1 : 0);
    gl.uniform3fv(U.uA, p.A); gl.uniform3fv(U.uB, p.B || p.A); gl.uniform2fv(U.uR, p.r); gl.uniform3fv(U.uS, p.s || ONE);
    gl.uniform3fv(U.uC, shadow ? C.shade : p.c); gl.drawElements(gl.TRIANGLES, p.m.n, gl.UNSIGNED_SHORT, 0);
  }

  // ---------- Ablauf ----------
  var WALK = 10, HOLD = 4, OUT = 0.7, TOTAL = WALK + HOLD + OUT, lastAge = 0;
  function render(t){
    if(!W && !size()) return;
    var walk = clamp(t / WALK), sink = ease(WALK + HOLD, TOTAL, t), a = walk;
    var moving = 1 - ease(WALK - 0.25, WALK + 0.15, t), stride = mix(1.0, 0.6, a);
    // Schritte aus der Strecke, damit die Füße nicht rutschen: Integral von dx / Schrittlänge
    var phase = (X0 - X1) * (Math.log(1.0) - Math.log(mix(1.0, 0.6, walk))) / 0.4;
    var turn = 0.5 + 0.75 * ease(WALK - 0.2, WALK + 0.6, t), wave = ease(WALK + 0.5, WALK + 1, t) * (1 - ease(WALK + HOLD - 0.7, WALK + HOLD - 0.2, t));
    var scale = ease(-0.01, 0.35, t) * (1 - sink);
    parts = [];
    coins(walk, sink);
    var top = person(mix(X0, X1, walk), a, phase % 1, stride, turn, wave, Math.max(scale, 0.001), t, moving);

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uL, L);
    // Boden und Schlagschatten: flach, ohne Tiefentest
    gl.disable(gl.DEPTH_TEST); gl.uniform1f(U.uShadow, 1);
    use(coin); gl.uniform1f(U.uCoin, 1); gl.uniform3f(U.uA, 0, 0, -0.2); gl.uniform2f(U.uR, 1, 0); gl.uniform3f(U.uS, 2.5, 0, 1.15);
    gl.uniform3fv(U.uC, C.floor); gl.drawElements(gl.TRIANGLES, coin.n, gl.UNSIGNED_SHORT, 0);
    parts.forEach(function(p){ draw(p, true); });
    gl.enable(gl.DEPTH_TEST); gl.uniform1f(U.uShadow, 0);
    parts.forEach(function(p){ draw(p, false); });

    var age = Math.round(mix(25, 67, walk)), s = project(top);
    if(age !== lastAge){ lastAge = age; tagNum.textContent = age; }
    tag.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-100%)';
    tag.style.opacity = scale > 0.6 ? 1 : 0;
  }

  var time = 0, last = 0, raf = 0, visible = true;
  function frame(now){
    raf = 0;
    if(!visible || document.hidden) return;
    time = (time + Math.min((now - last) / 1000, 0.05)) % TOTAL; last = now;
    render(time);
    raf = requestAnimationFrame(frame);
  }
  function wake(){ if(!reduced && visible && !document.hidden && !raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }
  function still(){ render(reduced ? WALK + 1.6 : time); }
  canvas.addEventListener('webglcontextlost', function(){ if(raf) cancelAnimationFrame(raf); visible = false; stage.hidden = true; });
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('resize', function(){ if(size()) still(); });
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible = e[e.length - 1].isIntersecting; wake(); }).observe(stage);
  if(size()) still();
  wake();
})();
