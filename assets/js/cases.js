/* ============================================================
   SËNSE — projets & cas, pilotés par assets/data/projects.json
   (grille filtrable + page cas dynamique : case.html?slug=…,
    désormais redirigée vers les pages statiques /projets/<slug>/
    générées par scripts/build-projets.mjs)
   ============================================================ */
(function () {
  'use strict';
  var DATA_URL = 'assets/data/projects.json';

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  function load() { return fetch(DATA_URL, { cache: 'no-store' }).then(function (r) { return r.json(); }); }

  /* ---------- grille (projects.html) ---------- */
  function renderGrid(list) {
    var grid = document.getElementById('projGrid');
    if (!grid) return;
    grid.innerHTML = list.map(function (p) {
      return '<a href="/projets/' + encodeURIComponent(p.slug) + '/" class="proj" data-cat="' + esc(p.cat) + '">' +
        '<img src="' + esc(p.cover) + '" alt="' + esc(p.client + ' · ' + p.title) + '" loading="lazy">' +
        '<div class="topbar"><span>[ ' + esc(p.format || p.cat) + ' ]</span><span class="cat">' + esc(p.cat) + '</span></div>' +
        '<div class="big">' + esc(p.kpi) + '</div>' +
        '<div class="meta"><span class="client">' + esc(p.client) + '</span><span class="unit">' + esc(p.kpiLabel || '') + '</span></div>' +
        '</a>';
    }).join('');

    var btns = document.querySelectorAll('[data-filter]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        btns.forEach(function (x) { x.classList.toggle('is-active', x === b); });
        grid.querySelectorAll('[data-cat]').forEach(function (c) {
          c.classList.toggle('is-hidden', !(f === 'Tous' || c.getAttribute('data-cat') === f));
        });
      });
    });
  }

  /* ---------- page cas (case.html?slug=…) ---------- */
  function renderCase(list) {
    var root = document.getElementById('caseRoot');
    if (!root) return;
    var slug = new URLSearchParams(location.search).get('slug');
    var i = Math.max(0, list.findIndex(function (p) { return p.slug === slug; }));
    var p = list[i];
    if (!p) { root.innerHTML = '<header class="phead"><div class="inner"><h1>Projet introuvable.</h1><p><a class="crumb" href="projects.html">← Tous les projets</a></p></div></header>'; return; }
    var next = list[(i + 1) % list.length];
    document.title = 'SËNSE · ' + p.client + ' · ' + p.title;

    var isVid = function (s) { return /\.mp4($|\?)/i.test(s || ''); };
    var heroMedia = p.video
      ? '<video src="' + esc(p.video) + '" autoplay muted loop playsinline preload="metadata" poster="' + esc(p.cover) + '"></video>'
      : '<img src="' + esc(p.cover) + '" alt="' + esc(p.client) + '" loading="lazy">';
    var gallery = (p.gallery && p.gallery.length ? p.gallery : [p.cover]).map(function (src) {
      return isVid(src)
        ? '<div class="r"><video src="' + esc(src) + '" autoplay muted loop playsinline preload="metadata"></video></div>'
        : '<div class="r"><img src="' + esc(src) + '" alt="" loading="lazy"></div>';
    }).join('') + '<div class="r r--blue"></div>';

    var creditsObj = p.credits || {};
    var credits = '<div><div class="k">CLIENT</div>' + esc(p.client) + '</div>' +
      Object.keys(creditsObj).map(function (k) { return '<div><div class="k">' + esc(k.toUpperCase()) + '</div>' + esc(creditsObj[k]) + '</div>'; }).join('') +
      '<div><div class="k">ANNÉE</div>' + esc(p.year) + '</div>';

    root.innerHTML =
      '<header class="case-hero"><div class="inner">' +
        '<a href="projects.html" class="crumb">← PROJECTS</a>' +
        '<div class="titrow"><h1>' + esc(p.client) + '<br>' + esc(p.title) + '.</h1>' +
        '<div class="credit">' + esc(p.cat) + ' · ' + esc(p.format || '') + '<br>' + esc(p.year) + ' · PARIS</div></div>' +
        '<div class="filmframe">' + heroMedia +
        '<span class="cap">[ ' + esc(p.client.toUpperCase()) + ' · ' + esc(p.format || p.cat) + ' ]</span>' +
        (p.video ? '' : '<span class="play" aria-hidden="true">▶</span>') + '</div>' +
      '</div></header>' +

      '<section style="padding:60px var(--pad);border-bottom:1px solid var(--line);"><div class="wrap kpis">' +
        '<div class="kpi kpi--dark"><div class="num">' + esc(p.kpi) + '</div><div class="lbl">' + esc(p.kpiLabel || '') + '</div></div>' +
        '<div class="kpi kpi--dark"><div class="num" style="color:#fff;">' + esc(p.year) + '</div><div class="lbl">ANNÉE</div></div>' +
        '<div class="kpi kpi--dark"><div class="num" style="color:#fff;">' + esc(p.format || p.cat) + '</div><div class="lbl">FORMAT</div></div>' +
        '<div class="kpi kpi--dark"><div class="num">SËNSE</div><div class="lbl">STUDIO · CLICHY</div></div>' +
      '</div></section>' +

      '<section class="section"><div class="wrap ocd">' +
        '<div class="col"><div class="k">OBJECTIF /</div><p>' + esc(p.objectif) + '</p></div>' +
        '<div class="col"><div class="k">CONCEPT /</div><p>' + esc(p.concept) + '</p></div>' +
        '<div class="col"><div class="k">DISPOSITIF /</div><p>' + esc(p.dispositif) + '</p></div>' +
      '</div></section>' +

      '<section style="padding:0 var(--pad) 90px;"><div class="wrap">' +
        '<div class="shead" style="align-items:baseline;margin-bottom:24px;"><h3 style="font-size:24px;">LA CAMPAGNE</h3><span class="mono blue" style="font-size:11px;letter-spacing:.12em;">VISUELS</span></div>' +
        '<div class="reelrow">' + gallery + '</div>' +
      '</div></section>' +

      '<section class="section section--paper" style="padding:70px var(--pad);"><div class="wrap credits">' + credits + '</div></section>' +

      '<a href="/projets/' + encodeURIComponent(next.slug) + '/" class="nextproj"><div class="row">' +
        '<div><span class="mono blue" style="font-size:12px;letter-spacing:.14em;">PROJET SUIVANT</span><div class="big">' + esc(next.client) + ' · ' + esc(next.title) + '</div></div>' +
        '<span class="arr">→</span></div></a>';
  }

  load().then(function (list) {
    renderGrid(list);
    renderCase(list);
  }).catch(function () {
    var g = document.getElementById('projGrid');
    if (g) g.innerHTML = '<p class="mono" style="color:var(--muted)">Impossible de charger les projets.</p>';
  });
})();
