/* =============================================================
   SËNSE · Social-first — effet « Champ d'attention »
   Un graphe d'attention sur fond blanc : les nœuds sont un feed,
   le curseur est une requête (softmax gaussien) qui « active » le
   voisinage et propage des signaux ; le scroll assemble le graphe
   par rang d'attention (le plus fort d'abord) et fait passer une
   onde d'inférence de haut en bas. Canvas 2D, perf-first.
   ============================================================= */
(function () {
  'use strict';
  var canvas = document.getElementById('socialFx');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var section = canvas.closest('.social-sec') || canvas.parentElement;
  if (!section) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  var TAU = Math.PI * 2;
  var INK = [10, 10, 20], BLUE = [21, 0, 255], BLUE2 = [90, 90, 255];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')'; }
  function lerpC(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function d2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

  // glow sprite (pré-rendu une fois → drawImage, jamais shadowBlur)
  var glow = document.createElement('canvas'); glow.width = 64; glow.height = 64;
  (function () {
    var g = glow.getContext('2d');
    var rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(21,0,255,0.85)'); rg.addColorStop(0.42, 'rgba(21,0,255,0.30)'); rg.addColorStop(1, 'rgba(21,0,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
  })();

  var W = 0, H = 0, dpr = 1;
  var nodes = [], edges = [], pulses = [], EDGES = 0, NODES = 0;
  var safe = { x: 0, y: 0, w: 0, h: 0 };
  var cx = 0, cy = 0, tx = 0, ty = 0;
  var ptrX = 0, ptrY = 0, pointerActive = false, lastMoveT = -1e9;
  var degraded = false;

  function build() {
    W = canvas.clientWidth || section.clientWidth;
    H = canvas.clientHeight || section.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var mobile = window.innerWidth < 760;
    NODES = mobile ? 26 : 46;
    var bw = Math.min(660, W * 0.82), bh = 230;
    safe = { x: (W - bw) / 2, y: (H - bh) / 2, w: bw, h: bh };

    // ── nœuds : grille jitterée, biaisée hors de la « safe band » du texte ──
    nodes = [];
    var aspect = W / Math.max(H, 1);
    var cols = Math.max(2, Math.round(Math.sqrt(NODES * aspect)));
    var rows = Math.ceil(NODES / cols);
    var cw = W / cols, ch = H / rows, r, c;
    for (r = 0; r < rows && nodes.length < NODES; r++) {
      for (c = 0; c < cols && nodes.length < NODES; c++) {
        var x = 0, y = 0, inBand = false, tries = 0;
        do {
          x = c * cw + cw * (0.5 + (Math.random() - 0.5) * 0.9);
          y = r * ch + ch * (0.5 + (Math.random() - 0.5) * 0.9);
          inBand = (x > safe.x && x < safe.x + safe.w && y > safe.y && y < safe.y + safe.h);
          tries++;
        } while (inBand && tries < 6);
        nodes.push({ ox: x, oy: y, x: x, y: y, phase: Math.random() * TAU, amp: 1.3 + Math.random() * 1.3, act: 0, inBand: inBand, edges: [] });
      }
    }
    // relaxation (1 passe) : écarte les nœuds trop proches
    var minD = 34, minD2 = minD * minD, i, j;
    for (i = 0; i < nodes.length; i++) for (j = i + 1; j < nodes.length; j++) {
      var A = nodes[i], B = nodes[j], dx = B.ox - A.ox, dy = B.oy - A.oy, dd = dx * dx + dy * dy;
      if (dd > 0 && dd < minD2) {
        var d = Math.sqrt(dd), push = (minD - d) / 2, ux = dx / d, uy = dy / d;
        A.ox = clamp(A.ox - ux * push, 5, W - 5); A.oy = clamp(A.oy - uy * push, 5, H - 5);
        B.ox = clamp(B.ox + ux * push, 5, W - 5); B.oy = clamp(B.oy + uy * push, 5, H - 5);
      }
    }
    for (i = 0; i < nodes.length; i++) { nodes[i].x = nodes[i].ox; nodes[i].y = nodes[i].oy; }

    // ── arêtes : 3 plus proches voisins + quelques liens longs « culturels » ──
    var eset = {}, elist = [];
    function addEdge(a, b) {
      if (a === b) return; var k = a < b ? a + '_' + b : b + '_' + a; if (eset[k]) return; eset[k] = 1;
      var dx = nodes[a].ox - nodes[b].ox, dy = nodes[a].oy - nodes[b].oy, len = Math.sqrt(dx * dx + dy * dy);
      elist.push({ a: a, b: b, len: len, w: (1 / Math.max(len, 1)) * (0.4 + Math.random() * 0.6), inBand: nodes[a].inBand || nodes[b].inBand });
    }
    for (i = 0; i < nodes.length; i++) {
      var ds = [];
      for (j = 0; j < nodes.length; j++) if (j !== i) ds.push([d2(nodes[i].ox, nodes[i].oy, nodes[j].ox, nodes[j].oy), j]);
      ds.sort(function (p, q) { return p[0] - q[0]; });
      for (var kk = 0; kk < 3 && kk < ds.length; kk++) addEdge(i, ds[kk][1]);
    }
    var longN = Math.round(nodes.length * 0.18);
    for (var L = 0; L < longN; L++) addEdge((Math.random() * nodes.length) | 0, (Math.random() * nodes.length) | 0);
    elist.sort(function (p, q) { return q.w - p.w; });               // rang d'attention : le plus fort d'abord
    EDGES = Math.min(elist.length, Math.min(3 * nodes.length, 130));
    edges = elist.slice(0, EDGES);
    for (i = 0; i < nodes.length; i++) nodes[i].edges.length = 0;
    for (i = 0; i < edges.length; i++) { nodes[edges[i].a].edges.push(i); nodes[edges[i].b].edges.push(i); }

    // ── pool de signaux (aucune allocation en boucle) ──
    if (!pulses.length) for (i = 0; i < 60; i++) pulses.push({ edge: -1, t: 0, speed: 0, alive: false });
    for (i = 0; i < pulses.length; i++) pulses[i].alive = false;

    cx = tx = W / 2; cy = ty = H / 2;
  }

  function scrollP() {
    var rect = section.getBoundingClientRect(), vh = window.innerHeight;
    return clamp((vh * 0.85 - rect.top) / (rect.height * 0.75), 0, 1);
  }

  function updateCursor(now) {
    if (finePointer && pointerActive && (now - lastMoveT) < 1600) {
      var rect = canvas.getBoundingClientRect();
      tx = ptrX - rect.left; ty = ptrY - rect.top;
    } else {                                                          // requête « garée » au centre, bobine douce
      var s = now * 0.00042;
      tx = W * 0.5 + Math.sin(s) * W * 0.15;
      ty = H * 0.5 + Math.cos(s * 0.8) * H * 0.11;
    }
    cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
  }

  var startT = 0, TIER_B = [0.0, 0.22, 0.5, 0.82], tiers = [[], [], [], []];

  function render(now, staticMode) {
    var p = staticMode ? 1 : scrollP();
    var pE = easeInOutCubic(p);
    updateCursor(now);
    var t = staticMode ? 0 : (now - startT) / 1000;
    var R2 = 220 * 220, i, s;
    var inferenceY = staticMode ? H * 0.5 : pE * H;
    var edgeReveal = Math.floor(pE * edges.length);
    var spawnRate = smoothstep(0.08, 0.6, p);

    // activation + position des nœuds
    for (i = 0; i < nodes.length; i++) {
      var nd = nodes[i], dcx = cx - nd.ox, dcy = cy - nd.oy, dc2 = dcx * dcx + dcy * dcy;
      var aCur = Math.exp(-dc2 / R2);
      var dS = Math.abs(nd.oy - inferenceY), aSweep = staticMode ? 0 : 0.6 * Math.exp(-(dS * dS) / 4900);
      var act = aCur > aSweep ? aCur : aSweep; nd.act = act > 1 ? 1 : act;
      if (staticMode) { nd.x = nd.ox; nd.y = nd.oy; }
      else {
        var dc = Math.sqrt(dc2) || 1, lean = Math.min(6, 6 * aCur) / dc;
        nd.x = nd.ox + Math.sin(t * 0.6 + nd.phase) * nd.amp + dcx * lean;
        nd.y = nd.oy + Math.cos(t * 0.55 + nd.phase * 1.3) * nd.amp + dcy * lean;
      }
    }

    ctx.clearRect(0, 0, W, H);

    // arêtes : regroupées en 4 tiers d'intensité (≈4 appels stroke)
    var baseA = 0.05 + 0.10 * p;
    tiers[0].length = tiers[1].length = tiers[2].length = tiers[3].length = 0;
    for (i = 0; i < edgeReveal; i++) {
      var ed = edges[i], boost = Math.max(nodes[ed.a].act, nodes[ed.b].act); if (ed.inBand) boost *= 0.5;
      tiers[boost < 0.12 ? 0 : boost < 0.35 ? 1 : boost < 0.62 ? 2 : 3].push(ed);
    }
    for (var ti = 0; ti < 4; ti++) {
      var arr = tiers[ti]; if (!arr.length) continue;
      ctx.strokeStyle = rgba(lerpC(INK, BLUE, TIER_B[ti]), clamp(baseA + 0.16 * TIER_B[ti], 0, 0.4));
      ctx.lineWidth = 0.6 + 1.0 * TIER_B[ti];
      ctx.beginPath();
      for (var q = 0; q < arr.length; q++) { var e = arr[q]; ctx.moveTo(nodes[e.a].x, nodes[e.a].y); ctx.lineTo(nodes[e.b].x, nodes[e.b].y); }
      ctx.stroke();
    }

    // signaux qui circulent (pas en reduced-motion)
    if (!staticMode) {
      for (i = 0; i < edgeReveal; i++) {
        var b2 = Math.max(nodes[edges[i].a].act, nodes[edges[i].b].act);
        if (Math.random() < spawnRate * b2 * (degraded ? 0.025 : 0.05)) {
          for (s = 0; s < pulses.length; s++) if (!pulses[s].alive) { pulses[s].alive = true; pulses[s].edge = i; pulses[s].t = 0; pulses[s].speed = 0.006 + Math.random() * 0.008; break; }
        }
      }
      ctx.fillStyle = rgba(BLUE, 0.85);
      for (s = 0; s < pulses.length; s++) {
        var pu = pulses[s]; if (!pu.alive) continue; pu.t += pu.speed;
        if (pu.t >= 1) {                                             // recyclage ou saut (propagation)
          if (Math.random() < 0.25) { var ne = nodes[edges[pu.edge].b].edges; if (ne && ne.length) { pu.edge = ne[(Math.random() * ne.length) | 0]; pu.t = 0; continue; } }
          pu.alive = false; continue;
        }
        var E = edges[pu.edge], ax = nodes[E.a].x, ay = nodes[E.a].y;
        var pxx = ax + (nodes[E.b].x - ax) * pu.t, pyy = ay + (nodes[E.b].y - ay) * pu.t;
        ctx.beginPath(); ctx.arc(pxx, pyy, 1.6, 0, TAU); ctx.fill();
      }
    }

    // nœuds froids
    for (i = 0; i < nodes.length; i++) { var n3 = nodes[i]; if (n3.act > 0.15) continue; ctx.fillStyle = rgba(INK, 0.12 * (n3.inBand ? 0.5 : 1)); ctx.beginPath(); ctx.arc(n3.x, n3.y, 1.1, 0, TAU); ctx.fill(); }
    // nœuds chauds : les ≤6 plus actifs reçoivent le halo ; le + chaud = « featured »
    var hot = nodes.filter(function (n) { return n.act > 0.15; }).sort(function (a, b) { return b.act - a.act; });
    var glowN = degraded ? 0 : Math.min(6, hot.length);
    for (i = 0; i < hot.length; i++) {
      var hn = hot[i], rad = 1 + 3.2 * hn.act;
      if (i < glowN) { var gs = rad * 7; ctx.drawImage(glow, hn.x - gs / 2, hn.y - gs / 2, gs, gs); }
      if (i === 0) {
        ctx.fillStyle = rgba(BLUE2, 0.5); ctx.beginPath(); ctx.arc(hn.x, hn.y, rad + 3, 0, TAU); ctx.fill();
        ctx.fillStyle = rgba(BLUE, 1); ctx.beginPath(); ctx.arc(hn.x, hn.y, rad, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = rgba(lerpC(INK, BLUE, hn.act), 0.2 + 0.7 * hn.act); ctx.beginPath(); ctx.arc(hn.x, hn.y, rad, 0, TAU); ctx.fill();
      }
    }
  }

  // ── clic = « rafale d'attention » depuis le nœud le plus proche ──
  function burst() {
    var best = -1, bd = 1e9, i;
    for (i = 0; i < nodes.length; i++) { var d = d2(nodes[i].x, nodes[i].y, cx, cy); if (d < bd) { bd = d; best = i; } }
    if (best < 0) return; var ne = nodes[best].edges, fired = 0;
    for (i = 0; i < ne.length && fired < 6; i++) for (var s = 0; s < pulses.length; s++) if (!pulses[s].alive) { pulses[s].alive = true; pulses[s].edge = ne[i]; pulses[s].t = 0; pulses[s].speed = 0.01 + Math.random() * 0.01; fired++; break; }
  }

  // ── boucle + gestion visibilité + FPS adaptatif ──
  var running = false, rafId = 0, lastNow = 0, fpsAcc = 0, fpsN = 0;
  function loop(now) {
    if (!running) return;
    if (lastNow) { fpsAcc += now - lastNow; fpsN++; if (fpsAcc >= 1000) { if (fpsN * 1000 / fpsAcc < 45) degraded = true; fpsAcc = 0; fpsN = 0; } }
    lastNow = now;
    render(now, false);
    rafId = requestAnimationFrame(loop);
  }
  function start() { if (running || reduce) return; running = true; lastNow = 0; startT = performance.now(); rafId = requestAnimationFrame(loop); }
  function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = 0; }

  var visible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { visible = e.isIntersecting; if (visible) start(); else stop(); });
    }, { threshold: 0 }).observe(section);
  } else { visible = true; start(); }

  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (visible) start(); });

  if (finePointer && !reduce) {
    window.addEventListener('pointermove', function (e) { ptrX = e.clientX; ptrY = e.clientY; pointerActive = true; lastMoveT = performance.now(); }, { passive: true });
    section.addEventListener('pointerdown', function () { burst(); });
  }

  // resize débouncé → rebuild
  var rz;
  function onResize() { clearTimeout(rz); rz = setTimeout(function () { build(); if (reduce) render(0, true); }, 150); }
  if ('ResizeObserver' in window) { new ResizeObserver(onResize).observe(section); } else { window.addEventListener('resize', onResize); }

  // ── init ──
  build();
  if (reduce) { render(0, true); }                                  // image unique « diagramme d'attention » figé
})();
