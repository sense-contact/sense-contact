#!/usr/bin/env node
/* =============================================================
   SËNSE · Génère les pages projet statiques (indexables par Google)
   -------------------------------------------------------------
   Source : assets/data/projects.json (édité via admin.html)
   Sortie : projets/<slug>/index.html (une page par projet)
            + bloc « Fiches projets » de projects.html (entre les
              marqueurs <!-- FICHES-PROJETS:START --> / :END -->)

   QUAND LE RELANCER : à chaque modification de projects.json
   (après un export depuis admin.html, ou une retouche à la main),
   puis commiter les fichiers générés. Vercel ne lance aucun build :
   ce sont les fichiers commités qui sont mis en ligne.

     node scripts/build-projets.mjs

   Sans dépendance (Node 18+). Les dimensions des images (JPEG, PNG,
   WebP) sont lues directement dans les fichiers.

   Projets « placeholder: true » (visuel à compléter, images
   provisoires tirées du showreel) : la page est générée pour ne pas
   casser les anciens liens case.html?slug=…, mais en
   noindex,follow et sans lien depuis projects.html. Dès que le
   projet passe à placeholder:false, il devient indexable.
   Pas de texte inventé : tout le contenu vient de projects.json,
   seule une phrase d'introduction générique est ajoutée.
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.sense.contact';
const CSS_V = '24';   // garder aligné sur ?v= de styles.css dans les autres pages
const JS_V = '18';    // garder aligné sur ?v= de main.js dans les autres pages
const OG_FALLBACK = { src: 'assets/img/og-sense.jpg', w: 1200, h: 630 };

const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/projects.json'), 'utf8'));

/* ---------- utilitaires ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isLocal = (src) => typeof src === 'string' && src !== '' && !/^(https?:|data:|\/\/)/i.test(src);
const abs = (src) => (/^https?:/i.test(src) ? src : SITE + '/' + String(src).replace(/^\/+/, ''));
const rootPath = (src) => (/^https?:/i.test(src) ? src : '/' + String(src).replace(/^\/+/, ''));
const isVid = (s) => /\.(mp4|webm|mov)($|\?)/i.test(s || '');
const pageUrl = (p) => `${SITE}/projets/${p.slug}/`;
const pagePath = (p) => `/projets/${p.slug}/`;
// Une fiche n'entre dans Google que si son contenu est validé par Maxime ou Antonin :
// ajouter "valide": true au projet dans projects.json, puis relancer ce script.
// (projects.json contient pour l'instant des cas démonstratifs, en partie différents de showcase.js.)
const indexable = (p) => !p.placeholder && p.valide === true;

function cut(s, max) {
  s = String(s).replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const t = s.slice(0, max - 1);
  return t.slice(0, Math.max(t.lastIndexOf(' '), max - 20)).replace(/[\s,;:·.–-]+$/, '') + '…';
}

/* ---------- dimensions d'image (JPEG / PNG / WebP) ---------- */
const sizeCache = new Map();
function imageSize(src) {
  if (!isLocal(src)) return null;
  if (sizeCache.has(src)) return sizeCache.get(src);
  let r = null;
  try {
    const b = fs.readFileSync(path.join(ROOT, src));
    if (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') {
      r = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    } else if (b[0] === 0xff && b[1] === 0xd8) {
      let o = 2;
      while (o < b.length) {
        if (b[o] !== 0xff) { o++; continue; }
        const m = b[o + 1];
        if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7) || m === 0xff) { o += m === 0xff ? 1 : 2; continue; }
        const len = b.readUInt16BE(o + 2);
        if ((m >= 0xc0 && m <= 0xcf) && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
          r = { h: b.readUInt16BE(o + 5), w: b.readUInt16BE(o + 7) };
          break;
        }
        o += 2 + len;
      }
    } else if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const fmt = b.toString('ascii', 12, 16);
      if (fmt === 'VP8 ') r = { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      else if (fmt === 'VP8L') { const n = b.readUInt32LE(21); r = { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 }; }
      else if (fmt === 'VP8X') r = { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    }
  } catch (e) { r = null; }
  if (!r) console.warn('  ! dimensions illisibles : ' + src);
  sizeCache.set(src, r);
  return r;
}
const wh = (src) => { const s = imageSize(src); return s ? ` width="${s.w}" height="${s.h}"` : ''; };

/* ---------- textes ---------- */
const BRAND = ' | Sense (SËNSE)';
function pageTitle(p) {
  const full = `${p.client} · ${p.title}`;
  if ((full + BRAND).length < 60) return full + BRAND;
  const parts = p.title.split(' · ');
  for (let n = parts.length - 1; n >= 1; n--) {
    const t = `${p.client} · ${parts.slice(0, n).join(' · ')}${BRAND}`;
    if (t.length < 60) return t;
  }
  const t = `${p.client} · ${p.title}`;
  return cut(t, 59 - BRAND.length) + BRAND;
}
const intro = (p) => `Projet ${p.cat} réalisé par Sense (SËNSE), agence social media à Paris, pour ${p.client}.`;
function pageDesc(p) {
  return cut(`${p.client} · ${p.title} (${p.cat}, ${p.year}) par Sense (SËNSE). ${p.objectif || ''}`, 159);
}

/* ---------- gabarit ---------- */
const NAV = `<nav class="nav">
  <a href="/" class="nav__brand">SËNSE</a>
  <div class="navlinks">
    <a href="/expertise.html">EXPERTISE</a>
    <a href="/projects.html" class="is-active">PROJETS</a>
    <a href="/about.html">À PROPOS</a>
    <a href="/ressources/">RESSOURCES</a>
  </div>
  <a href="/contact.html" class="nav__cta">CONTACT →</a>
  <button class="nav__toggle" aria-label="Ouvrir le menu" aria-expanded="false"><span></span></button>
</nav>
<div class="mobile-menu">
  <div class="mobile-menu__top">
    <a href="/" class="nav__brand">SËNSE</a>
    <button class="mobile-menu__close" aria-label="Fermer le menu">✕</button>
  </div>
  <nav class="mobile-menu__links">
    <a href="/expertise.html"><span class="num">01</span>Expertise</a>
    <a href="/projects.html"><span class="num">02</span>Projets</a>
    <a href="/about.html"><span class="num">03</span>À propos</a>
    <a href="/ressources/"><span class="num">04</span>Ressources</a>
    <a href="/contact.html"><span class="num">05</span>Contact</a>
  </nav>
  <div class="mobile-menu__foot"><a href="mailto:hello@sense.contact">hello@sense.contact</a><span>STUDIO CONCEPT · CLICHY</span></div>
</div>`;

const IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.31.975.975 1.247 2.242 1.31 3.608.058 1.266.069 1.646.069 4.85s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.31 3.608-.975.975-2.242 1.247-3.608 1.31-1.266.058-1.646.069-4.85.069s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.31-.975-.975-1.247-2.242-1.31-3.608C2.175 15.584 2.163 15.204 2.163 12s.012-3.584.07-4.85c.062-1.366.334-2.633 1.31-3.608.975-.975 2.242-1.247 3.608-1.31C8.416 2.175 8.796 2.163 12 2.163zm0 1.802c-3.15 0-3.522.012-4.767.069-.96.044-1.482.204-1.83.339-.46.179-.788.393-1.132.737-.344.344-.558.672-.737 1.132-.135.348-.295.87-.339 1.83-.057 1.245-.069 1.617-.069 4.767s.012 3.522.069 4.767c.044.96.204 1.482.339 1.83.179.46.393.788.737 1.132.344.344.672.558 1.132.737.348.135.87.295 1.83.339 1.245.057 1.617.069 4.767.069s3.522-.012 4.767-.069c.96-.044 1.482-.204 1.83-.339.46-.179.788-.393 1.132-.737.344-.344.558-.672.737-1.132.135-.348.295-.87.339-1.83.057-1.245.069-1.617.069-4.767s-.012-3.522-.069-4.767c-.044-.96-.204-1.482-.339-1.83-.179-.46-.393-.788-.737-1.132-.344-.344-.672-.558-1.132-.737-.348-.135-.87-.295-1.83-.339-1.245-.057-1.617-.069-4.767-.069zm0 3.064A5.135 5.135 0 1017.135 12 5.135 5.135 0 0012 7.029zm0 8.468A3.333 3.333 0 1115.333 12 3.333 3.333 0 0112 15.497zm5.338-9.87a1.2 1.2 0 101.2 1.2 1.2 1.2 0 00-1.2-1.2z"/></svg>';
const LI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>';

const FOOTER = `<footer class="footer">
  <a href="/contact.html" class="footer__cta"><div class="track mqL mqL--foot"><span>BORN TO BE SEEN ·&nbsp;</span><span class="blue">BORN TO BE SEEN ·&nbsp;</span><span>BORN TO BE SEEN ·&nbsp;</span></div></a>
  <div class="footer__grid">
    <div class="footer__brand"><div class="nm">SËNSE</div><p>Agence social media à Paris. Culture × performance, sous un même toit.</p></div>
    <div class="footer__col"><div class="h">PAGES</div><a href="/expertise.html">Expertise</a><br><a href="/projects.html">Projets</a><br><a href="/about.html">À propos</a><br><a href="/ressources/">Ressources</a></div>
    <div class="footer__col"><div class="h">CONTACT</div><a href="mailto:hello@sense.contact" class="w">hello@sense.contact</a><br>Studio Concept · 92110 Clichy<div class="footer__socials"><a href="https://www.instagram.com/wesense/" target="_blank" rel="noopener" class="soc soc--ig" aria-label="Instagram · @wesense">${IG}Instagram</a><a href="https://www.linkedin.com/company/s%C3%ABnse/" target="_blank" rel="noopener" class="soc soc--li" aria-label="LinkedIn · SËNSE">${LI}LinkedIn</a></div></div>
    <div class="footer__actions"><a href="/contact.html" class="btn-pill">Démarrer un projet →</a><a href="/projects.html" class="ds-link">TOUS LES PROJETS →</a></div>
  </div>
  <div class="footer__bottom"><span>©<span data-year>2026</span> SËNSE · TOUS DROITS RÉSERVÉS</span><span>ON PRODUIT. ON TESTE. ON AMPLIFIE CE QUI MARCHE.</span></div>
</footer>`;

/* carte projet (classes .proj existantes) */
function card(p, lazy = true) {
  return `<a href="${pagePath(p)}" class="proj" data-cat="${esc(p.cat)}">` +
    `<img src="${esc(rootPath(p.cover))}" alt="${esc(`${p.client} · ${p.title}, projet ${p.cat} de SËNSE`)}"${wh(p.cover)}${lazy ? ' loading="lazy"' : ''}>` +
    `<div class="topbar"><span>[ ${esc(p.format || p.cat)} ]</span><span class="cat">${esc(p.cat)}</span></div>` +
    `<div class="big">${esc(p.kpi)}</div>` +
    `<div class="meta"><span class="client">${esc(p.client)}</span><span class="unit">${esc(p.kpiLabel || '')}</span></div>` +
    `</a>`;
}

function related(p, pool) {
  const i = pool.indexOf(p);
  const rotated = pool.slice(i + 1).concat(pool.slice(0, Math.max(i, 0))).filter((q) => q !== p);
  const same = rotated.filter((q) => q.cat === p.cat);
  const rest = rotated.filter((q) => q.cat !== p.cat);
  return { same: same.slice(0, 3), fill: rest.slice(0, Math.max(0, 3 - same.length)) };
}

const ldJson = (o) => JSON.stringify(o, null, 1).replace(/</g, '\\u003c');

function render(p, idx, all) {
  const pool = indexable(p) ? all.filter(indexable) : all;
  const pi = pool.indexOf(p);
  const prev = pool[(pi - 1 + pool.length) % pool.length];
  const next = pool[(pi + 1) % pool.length];
  const rel = related(p, all.filter(indexable));

  const title = pageTitle(p);
  const desc = pageDesc(p);
  const url = pageUrl(p);
  const name = `${p.client} · ${p.title}`;

  const ogSrc = isLocal(p.cover) || /^https?:/i.test(p.cover || '') ? p.cover : OG_FALLBACK.src;
  const ogSize = imageSize(ogSrc) || (ogSrc === OG_FALLBACK.src ? OG_FALLBACK : null);
  const ogImg = abs(ogSrc);

  const gallerySrc = (p.gallery && p.gallery.length ? p.gallery : [p.cover]).filter((s) => s && !/^data:/i.test(s));
  const images = [...new Set([p.cover, ...gallerySrc].filter((s) => s && !isVid(s) && !/^data:/i.test(s)))].map(abs);

  /* hero : vidéo si présente, sinon image (1re image : pas de lazy) */
  const heroAlt = `${name} : visuel principal du projet ${p.cat} réalisé par SËNSE`;
  const heroMedia = p.video
    ? `<video src="${esc(rootPath(p.video))}" poster="${esc(rootPath(p.cover))}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(`Vidéo du projet ${name}`)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;"></video>`
    : `<img src="${esc(rootPath(p.cover))}" alt="${esc(heroAlt)}"${wh(p.cover)} fetchpriority="high">`;

  const gallery = gallerySrc.map((src, k) => isVid(src)
    ? `<div class="r"><video src="${esc(rootPath(src))}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(`${name}, vidéo ${k + 1}`)}"></video></div>`
    : `<div class="r"><img src="${esc(rootPath(src))}" alt="${esc(`${name} : visuel ${k + 1} sur ${gallerySrc.length} de la campagne`)}"${wh(src)}${!p.video && k === 0 && src === p.cover ? '' : ' loading="lazy"'}></div>`
  ).join('\n        ') + '\n        <div class="r r--blue"></div>';

  const creditsObj = p.credits || {};
  const credits = [`<div><div class="k">CLIENT</div>${esc(p.client)}</div>`]
    .concat(Object.keys(creditsObj).map((k) => `<div><div class="k">${esc(k.toUpperCase())}</div>${esc(creditsObj[k])}</div>`))
    .concat([`<div><div class="k">CATÉGORIE</div>${esc(p.cat)}</div>`, `<div><div class="k">ANNÉE</div>${esc(p.year)}</div>`])
    .join('\n      ');

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': url + '#projet',
        name,
        headline: name,
        description: desc,
        url,
        inLanguage: 'fr-FR',
        image: images,
        dateCreated: String(p.year),
        genre: p.cat,
        creator: { '@id': SITE + '/#org' },
        about: { '@type': 'Organization', name: p.client },
        mainEntityOfPage: url
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Projets', item: SITE + '/projects.html' },
          { '@type': 'ListItem', position: 3, name: p.client, item: url }
        ]
      }
    ]
  };

  const relBlock = (rel.same.length || rel.fill.length) ? `
<section style="padding:80px var(--pad);border-top:1px solid var(--line);"><div class="wrap">
  <div class="shead" style="align-items:baseline;margin-bottom:24px;"><h2 style="font-size:24px;">${rel.same.length ? `AUTRES PROJETS ${esc(p.cat.toUpperCase())}` : 'AUTRES PROJETS'}</h2><a href="/projects.html" class="mono blue" style="font-size:11px;letter-spacing:.12em;">TOUS LES PROJETS →</a></div>
  <div class="projgrid">
    ${rel.same.concat(rel.fill).map((q) => card(q)).join('\n    ')}
  </div>
</div></section>` : '';

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Page générée par scripts/build-projets.mjs depuis assets/data/projects.json : ne pas modifier à la main. -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${indexable(p) ? '' : '<meta name="robots" content="noindex,follow"><!-- projet en placeholder (visuel à compléter) -->\n'}<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Sense (SËNSE)">
<meta property="og:locale" content="fr_FR">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(name + ' · SËNSE')}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(ogImg)}">
${ogSize ? `<meta property="og:image:width" content="${ogSize.w}">\n<meta property="og:image:height" content="${ogSize.h}">\n` : ''}<meta property="og:image:alt" content="${esc(heroAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(name + ' · SËNSE')}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(ogImg)}">
<link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/styles.css?v=${CSS_V}">
<script type="application/ld+json">
${ldJson(ld)}
</script>
</head>
<body>

<!-- NAV -->
${NAV}

<main>
<header class="case-hero"><div class="inner">
  <nav aria-label="Fil d'Ariane" class="crumb"><a href="/">ACCUEIL</a> / <a href="/projects.html">PROJETS</a> / <span>${esc(p.client.toUpperCase())}</span></nav>
  <div class="titrow"><h1>${esc(p.client)}<br>${esc(p.title)}.</h1>
  <div class="credit">${esc(p.cat)} · ${esc(p.format || '')}<br>${esc(p.year)} · PARIS</div></div>
  <div class="filmframe">${heroMedia}<span class="cap">[ ${esc(p.client.toUpperCase())} · ${esc(p.format || p.cat)} ]</span>${p.video ? '' : '<span class="play" aria-hidden="true">▶</span>'}</div>
</div></header>

<section style="padding:60px var(--pad) 0;"><div class="wrap">
  <p style="font-size:19px;line-height:1.5;color:var(--muted-2);max-width:760px;">${esc(intro(p))}</p>
</div></section>

<section style="padding:60px var(--pad);border-bottom:1px solid var(--line);"><div class="wrap kpis">
  <div class="kpi kpi--dark"><div class="num">${esc(p.kpi)}</div><div class="lbl">${esc(p.kpiLabel || '')}</div></div>
  <div class="kpi kpi--dark"><div class="num" style="color:#fff;">${esc(p.year)}</div><div class="lbl">ANNÉE</div></div>
  <div class="kpi kpi--dark"><div class="num" style="color:#fff;">${esc(p.format || p.cat)}</div><div class="lbl">FORMAT</div></div>
  <div class="kpi kpi--dark"><div class="num">SËNSE</div><div class="lbl">STUDIO · CLICHY</div></div>
</div></section>

<section class="section"><div class="wrap ocd">
  <div class="col"><h2 class="k">OBJECTIF /</h2><p>${esc(p.objectif)}</p></div>
  <div class="col"><h2 class="k">CONCEPT /</h2><p>${esc(p.concept)}</p></div>
  <div class="col"><h2 class="k">DISPOSITIF /</h2><p>${esc(p.dispositif)}</p></div>
</div></section>

<section style="padding:0 var(--pad) 90px;"><div class="wrap">
  <div class="shead" style="align-items:baseline;margin-bottom:24px;"><h2 style="font-size:24px;">LA CAMPAGNE</h2><span class="mono blue" style="font-size:11px;letter-spacing:.12em;">VISUELS</span></div>
  <div class="reelrow">
        ${gallery}
  </div>
</div></section>

<section class="section section--paper" style="padding:70px var(--pad);"><div class="wrap credits">
      ${credits}
</div></section>

<nav aria-label="Projets précédent et suivant" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));">
  <a href="${pagePath(prev)}" class="nextproj" rel="prev"><div class="row">
    <span class="arr">←</span><div style="text-align:right;"><span class="mono blue" style="font-size:12px;letter-spacing:.14em;">PROJET PRÉCÉDENT</span><div class="big">${esc(prev.client)} · ${esc(prev.title)}</div></div>
  </div></a>
  <a href="${pagePath(next)}" class="nextproj" rel="next"><div class="row">
    <div><span class="mono blue" style="font-size:12px;letter-spacing:.14em;">PROJET SUIVANT</span><div class="big">${esc(next.client)} · ${esc(next.title)}</div></div>
    <span class="arr">→</span>
  </div></a>
</nav>
${relBlock}

<section style="padding:90px var(--pad);border-top:1px solid var(--line);text-align:center;"><div class="wrap">
  <span class="eyebrow">UN PROJET EN TÊTE ?</span>
  <p style="font-size:clamp(28px,4vw,48px);font-weight:800;letter-spacing:-0.03em;line-height:1.05;margin:18px 0 30px;">Parlons de votre prochaine campagne.</p>
  <a href="/contact.html" class="nav__cta" style="display:inline-block;">CONTACTER SËNSE →</a>
  <p class="mono" style="margin-top:22px;font-size:12px;letter-spacing:.12em;"><a href="/projects.html">← TOUS LES PROJETS</a></p>
</div></section>
</main>

<!-- FOOTER -->
${FOOTER}

<script src="/assets/js/main.js?v=${JS_V}" defer></script>
</body>
</html>
`;
}

/* ---------- génération ---------- */
const slugs = new Set();
const titles = new Map();
const descs = new Map();
for (const p of list) {
  if (!/^[a-z0-9-]+$/.test(p.slug || '')) throw new Error('slug invalide : ' + p.slug);
  if (slugs.has(p.slug)) throw new Error('slug en double : ' + p.slug);
  slugs.add(p.slug);
}

const outDir = path.join(ROOT, 'projets');
// on supprime les pages de projets disparus du JSON (le dossier projets/ est 100 % généré)
if (fs.existsSync(outDir)) {
  for (const d of fs.readdirSync(outDir)) {
    if (!slugs.has(d) && fs.existsSync(path.join(outDir, d, 'index.html'))) {
      fs.rmSync(path.join(outDir, d), { recursive: true });
      console.log('  - supprimé : projets/' + d + '/ (absent de projects.json)');
    }
  }
}

list.forEach((p, i) => {
  const t = pageTitle(p), d = pageDesc(p);
  if (titles.has(t)) throw new Error(`titre en double : ${t} (${p.slug} / ${titles.get(t)})`);
  if (descs.has(d)) throw new Error(`description en double : ${p.slug} / ${descs.get(d)}`);
  titles.set(t, p.slug); descs.set(d, p.slug);
  const dir = path.join(outDir, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), render(p, i, list));
  console.log(`  ${indexable(p) ? '✓' : '·'} projets/${p.slug}/  (${t.length} car.)${indexable(p) ? '' : '  noindex (placeholder)'}`);
});

/* ---------- bloc « Fiches projets » de projects.html ---------- */
const projectsHtml = path.join(ROOT, 'projects.html');
const START = '<!-- FICHES-PROJETS:START', END = '<!-- FICHES-PROJETS:END -->';
let html = fs.readFileSync(projectsHtml, 'utf8');
const a = html.indexOf(START), b = html.indexOf(END);
if (a >= 0 && b > a) {
  const cards = list.filter(indexable).map((p) => '      ' + card(p)).join('\n');
  const block = !cards ? `${START} (généré par scripts/build-projets.mjs : aucune fiche validée pour l'instant) -->\n` : `${START} (généré par scripts/build-projets.mjs, ne pas modifier à la main) -->
<section style="padding:20px var(--pad) 80px;" aria-labelledby="fiches-titre">
  <div class="wrap">
    <div class="shead" style="align-items:baseline;margin-bottom:24px;"><h2 id="fiches-titre" style="font-size:24px;">FICHES PROJETS</h2><span class="mono blue" style="font-size:11px;letter-spacing:.12em;">${list.filter(indexable).length} CAS DÉTAILLÉS</span></div>
    <div class="projgrid">
${cards}
    </div>
  </div>
</section>
`;
  html = html.slice(0, a) + block + html.slice(b);
  fs.writeFileSync(projectsHtml, html);
  console.log('  ✓ projects.html : bloc « Fiches projets » mis à jour');
} else {
  console.warn('  ! projects.html : marqueurs FICHES-PROJETS absents, bloc non mis à jour');
}

const n = list.filter(indexable).length;
console.log(`\n${list.length} pages générées (${n} indexables, ${list.length - n} en noindex).`);
