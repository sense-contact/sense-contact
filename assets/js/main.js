/* ============================================================
   SËNSE — interactions (vanilla, léger, accessible)
   ============================================================ */
/* Machines modestes : on coupe les effets purement décoratifs
   (curseur custom, glow par frame, logo 3D) pour garder le site fluide.
   Deux détections : par specs (coeurs/RAM) ET par mesure réelle de
   fluidité (watchdog) — car beaucoup de machines lentes annoncent
   pourtant 8 coeurs. */
window.SENSE_LOWP = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
window.SENSE_ENGAGE = function () {
  if (document.documentElement.classList.contains('is-lowp')) return;
  window.SENSE_LOWP = true;
  document.documentElement.classList.add('is-lowp');
  try { window.dispatchEvent(new Event('sense:lowp')); } catch (e) {}
};
if (window.SENSE_LOWP) window.SENSE_ENGAGE();
/* Watchdog : verdict rapide (les visiteurs ne restent pas 12 s).
   Dès ~12 frames lentes (> 34 ms, < 30 fps) dans les 5 premières
   secondes, on bascule en mode dégradé. */
(function () {
  if (window.SENSE_LOWP || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var bad = 0, last = 0, t0 = performance.now();
  function probe(now) {
    if (last) {
      var dt = now - last;
      if (dt > 34 && dt < 250) bad += 1;         // frame lente (on ignore les gros trous = onglet caché)
      else if (dt <= 20) bad = Math.max(0, bad - 0.25);
    }
    last = now;
    if (bad >= 12) { window.SENSE_ENGAGE(); return; }
    if (now - t0 < 5000) requestAnimationFrame(probe);
  }
  requestAnimationFrame(probe);
})();
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lowp = window.SENSE_LOWP;

  /* ---------- Nav scroll state ---------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () {
      if (window.scrollY > 40) nav.classList.add('is-scrolled');
      else nav.classList.remove('is-scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    var closeBtn = menu.querySelector('.mobile-menu__close');
    var open = function () { menu.classList.add('is-open'); document.body.style.overflow = 'hidden'; toggle.setAttribute('aria-expanded', 'true'); };
    var close = function () { menu.classList.remove('is-open'); document.body.style.overflow = ''; toggle.setAttribute('aria-expanded', 'false'); };
    toggle.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Projects filter ---------- */
  var filters = document.querySelectorAll('[data-filter]');
  var projects = document.querySelectorAll('[data-cat]');
  if (filters.length && projects.length) {
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        filters.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        projects.forEach(function (p) {
          var show = cat === 'Tous' || p.getAttribute('data-cat') === cat;
          p.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  /* ---------- Contact tabs (Marques / Créateurs) ---------- */
  var tabs = document.querySelectorAll('[data-tab]');
  if (tabs.length) {
    var COPY = {
      marques: { label: 'MARQUE / ENTREPRISE', ph: 'Nom de votre marque', msg: 'Objectifs, timing, contexte…' },
      createurs: { label: 'VOTRE @ / RÉSEAU', ph: '@votrepseudo', msg: 'Votre univers, vos plateformes…' }
    };
    var secLabel = document.querySelector('[data-sec-label]');
    var secInput = document.querySelector('[data-sec-input]');
    var msgInput = document.querySelector('[data-msg-input]');
    var audField = document.querySelector('[data-audience-field]');
    // contexte secteur depuis l'URL (ex. contact.html?secteur=food, liens des pages food) : liste fermée
    var SECTEURS = { food: { label: 'Food', msg: 'Votre marque ou enseigne food, vos lancements, vos objectifs…' } };
    var secMatch = /[?&]secteur=([a-z]+)/.exec(location.search);
    var secteur = secMatch && Object.prototype.hasOwnProperty.call(SECTEURS, secMatch[1]) ? secMatch[1] : '';
    var secField = document.querySelector('[data-secteur-field]');
    var secHook = document.querySelector('[data-secteur-' + (secteur || 'none') + ']');
    if (secteur) {
      if (secField) secField.value = SECTEURS[secteur].label;
      if (secHook) secHook.hidden = false;
      COPY.marques.msg = SECTEURS[secteur].msg;
      if (msgInput) msgInput.setAttribute('placeholder', COPY.marques.msg);
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-tab');
        tabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
        var c = COPY[key];
        if (secLabel) secLabel.textContent = c.label;
        if (secInput) secInput.setAttribute('placeholder', c.ph);
        if (msgInput) msgInput.setAttribute('placeholder', c.msg);
        if (audField) audField.value = key;
        // qualification (besoin, budget, comptes) : seulement pour les marques
        document.querySelectorAll('[data-brand-only]').forEach(function (el) { el.hidden = key !== 'marques'; });
        if (secHook) secHook.hidden = key !== 'marques';
      });
    });
  }

  /* ---------- Contact form submit ---------- */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var ok = document.querySelector('[data-form-ok]');
    var err = document.querySelector('[data-form-err]');
    var btn = form.querySelector('button[type="submit"]');
    // ancien retour de contact.php (OVH), gardé pour les liens déjà envoyés
    if (/[?&]envoye=1/.test(location.search) && ok) { form.setAttribute('hidden', ''); ok.removeAttribute('hidden'); }
    if (/[?&]erreur=1/.test(location.search) && err) err.hidden = false;
    // Site statique (Vercel) : le formulaire envoie via Formspree, avec repli sur un e-mail pré-rempli vers hello@sense.contact
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var fd = new FormData(form);
      if ((fd.get('website') || '') !== '') return;   // pot de miel : robot
      var get = function (k) { return String(fd.get(k) || '').trim(); };
      var createur = get('audience') === 'createurs';
      var besoins = fd.getAll('besoin[]').join(', ');
      var sect = createur ? '' : get('secteur');
      var lines = [
        'Type : ' + (createur ? 'Créateur' : 'Marque') + (sect ? ' · Secteur ' + sect : ''),
        'Nom : ' + get('name'),
        (createur ? 'Compte : ' : 'Marque : ') + (get('organisation') || '-'),
        'E-mail : ' + get('email')
      ];
      if (!createur) {
        lines.push('Besoins : ' + (besoins || '-'));
        lines.push('Budget/mois : ' + (get('budget') ? get('budget') + ' (hors média)' : '-'));
        lines.push('Comptes : ' + (get('comptes') || '-'));
      }
      lines.push('', 'Message :', get('message') || '-');
      var subject = 'Demande site · ' + (createur ? 'Créateur' : 'Marque') + (sect ? ' ' + sect : '') + ' · ' + get('name') + (get('organisation') ? ' (' + get('organisation') + ')' : '');
      var mailto = 'mailto:hello@sense.contact?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var done = function () {
        if (err) err.hidden = true;
        if (ok) { form.setAttribute('hidden', ''); ok.removeAttribute('hidden'); ok.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
      };
      // Envoi via Formspree (même service que besense.fr) ; si l'envoi échoue, repli sur l'e-mail pré-rempli
      if (btn) btn.disabled = true;
      fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ _subject: subject, email: get('email'), secteur: sect || '-', message: lines.join('\n') })
      }).then(function (r) {
        if (!r.ok) throw new Error('envoi');
        done();
      }).catch(function () {
        location.href = mailto;
        if (err) err.hidden = false;
      }).then(function () { if (btn) btn.disabled = false; });
    });
  }

  /* ---------- Showreel : carte 3D qui se redresse au scroll (perspective) ---------- */
  var reel = document.getElementById('reel');
  if (reel) {
    var rCard = document.getElementById('reelCard');
    var rHeadEl = document.getElementById('reelHead');
    var rVideo = document.getElementById('reelVideo');
    var rHint = document.getElementById('reelHint');
    var rSound = document.getElementById('reelSound');
    var rClamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var rLerp = function (a, b, t) { return a + (b - a) * t; };
    var rEase = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var rTarget = 0, rCur = 0;

    var rMeasure = function () {
      var total = reel.offsetHeight - window.innerHeight;
      rTarget = total > 0 ? rClamp(-reel.getBoundingClientRect().top / total, 0, 1) : 0;
    };
    var rRender = function (p) {
      // la carte penchée se redresse + grossit sur les 78% premiers du scroll
      var e = rEase(rClamp(p / 0.78, 0, 1));
      if (rCard) {
        var rot = rLerp(38, 0, e);          // rotateX : 38° → à plat
        var sc = rLerp(0.84, 1.04, e);      // scale : plus petite → plus grande
        var ty = rLerp(60, 0, e);           // remonte légèrement
        rCard.style.transform = 'translateY(' + ty.toFixed(1) + 'px) rotateX(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        if (!window.SENSE_LOWP) {
          var g = e; // glow bleu qui s'allume quand la carte se met à plat
          rCard.style.boxShadow = '0 40px 90px rgba(0,0,0,.6), 0 0 ' + (70 * g).toFixed(0) + 'px ' + (4 * g).toFixed(0) + 'px rgba(21,0,255,' + (0.4 * g).toFixed(3) + ')';
          rCard.style.borderColor = 'rgb(' + Math.round(rLerp(38, 60, g)) + ',' + Math.round(rLerp(38, 70, g)) + ',' + Math.round(rLerp(43, 160, g)) + ')';
        }
      }
      if (rHeadEl) {
        var hp = rClamp(p / 0.5, 0, 1);
        rHeadEl.style.transform = 'translateY(' + rLerp(0, -80, hp).toFixed(1) + 'px)';
        rHeadEl.style.opacity = (1 - rClamp((p - 0.4) / 0.28, 0, 1)).toFixed(3);
      }
      if (rHint) rHint.style.opacity = (1 - rClamp(p / 0.1, 0, 1)).toFixed(3);
    };
    var rVisible = true, rRaf = 0;
    var rLoop = function () {
      if (!rVisible || window.SENSE_LOWP) { rRaf = 0; return; }   // en pause hors écran / mode dégradé
      rCur += (rTarget - rCur) * 0.22;
      if (Math.abs(rTarget - rCur) < 0.0004) rCur = rTarget;
      rRender(rCur);
      rRaf = window.requestAnimationFrame(rLoop);
    };
    // état statique (reduced-motion ou machine modeste) : carte à plat, titre visible
    var rStatic = function () {
      if (rCard) { rCard.style.transform = 'none'; rCard.style.boxShadow = ''; rCard.style.borderColor = ''; }
      if (rHeadEl) { rHeadEl.style.transform = 'none'; rHeadEl.style.opacity = '1'; }
      if (rHint) rHint.style.opacity = '0';
    };
    if (reduce || window.SENSE_LOWP) { rStatic(); }
    else {
      rMeasure(); rCur = rTarget; rRaf = window.requestAnimationFrame(rLoop);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            rVisible = e.isIntersecting;
            if (rVisible && !rRaf && !window.SENSE_LOWP) rRaf = window.requestAnimationFrame(rLoop);
          });
        }, { rootMargin: '80px' }).observe(reel);
      }
      // bascule tardive : on fige la carte ET on compense la hauteur perdue
      // par le raccourcissement de la section (160vh -> 100vh), sinon le
      // scroll de l'utilisateur saute en arrière.
      window.addEventListener('sense:lowp', function () {
        rStatic();
        var top = reel.offsetTop;
        var delta = Math.round(window.innerHeight * 0.6);
        if (window.scrollY > top + window.innerHeight) window.scrollBy(0, -delta);
        else if (window.scrollY > top) window.scrollTo(0, top);
      }, { once: true });
    }
    window.addEventListener('scroll', rMeasure, { passive: true });
    window.addEventListener('resize', rMeasure);

    // jouer / pauser la vidéo selon qu'elle est à l'écran
    // la vidéo (7,5 Mo) ne se télécharge qu'à l'approche de la section, plus au chargement de la page
    if (rVideo) {
      var rLoad = function () { if (!rVideo.getAttribute('src') && rVideo.getAttribute('data-src')) { if (rVideo.getAttribute('data-poster')) rVideo.poster = rVideo.getAttribute('data-poster'); rVideo.src = rVideo.getAttribute('data-src'); rVideo.play().catch(function () {}); } };   // lance la lecture : l'autre observateur a pu appeler play() avant que la source existe
      if ('IntersectionObserver' in window) {
        var rNear = new IntersectionObserver(function (es) {
          if (es.some(function (e) { return e.isIntersecting; })) { rLoad(); rNear.disconnect(); }
        }, { rootMargin: '50px 0px' });   // le haut de page fait 100vh : une marge plus large le déclencherait dès l'ouverture
        rNear.observe(reel);
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { e.isIntersecting ? rVideo.play().catch(function () {}) : rVideo.pause(); });
        }, { threshold: 0.25 }).observe(reel);
      } else { rLoad(); rVideo.play().catch(function () {}); }
    }
  }

  /* ---------- Hiving Studio : tilt 3D au curseur + curseur custom (WOW) ---------- */
  var sGrid = document.getElementById('studiosGrid');
  if (sGrid && !reduce && window.matchMedia('(pointer:fine)').matches) {
    var sSection = document.getElementById('studios');
    var sCursor = document.getElementById('studiosCursor');
    var studios = sGrid.querySelectorAll('.studio');
    studios.forEach(function (st) {
      st.addEventListener('mousemove', function (e) {
        var r = st.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        st.style.transition = 'none';
        st.style.transform = 'rotateY(' + (px * 13).toFixed(2) + 'deg) rotateX(' + (-py * 13).toFixed(2) + 'deg) translateZ(24px)';
      });
      st.addEventListener('mouseenter', function () { if (sCursor) sCursor.classList.add('is-big'); });
      st.addEventListener('mouseleave', function () {
        st.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1)';
        st.style.transform = '';
        if (sCursor) sCursor.classList.remove('is-big');
      });
    });
    if (sCursor && sSection) {
      sSection.addEventListener('mousemove', function (e) {
        sCursor.style.left = e.clientX + 'px';
        sCursor.style.top = e.clientY + 'px';
        sCursor.classList.add('is-on');
      });
      sSection.addEventListener('mouseleave', function () { sCursor.classList.remove('is-on'); });
    }
  }

  /* ---------- Manifesto : révélation des mots + halo qui suit la souris ---------- */
  var manifesto = document.getElementById('manifesto');
  if (manifesto) {
    if (reduce || !('IntersectionObserver' in window)) {
      manifesto.classList.add('is-in');
    } else {
      new IntersectionObserver(function (es, obs) {
        es.forEach(function (e) { if (e.isIntersecting) { manifesto.classList.add('is-in'); obs.unobserve(manifesto); } });
      }, { threshold: 0.35 }).observe(manifesto);
    }
    var mGlow = manifesto.querySelector('.manifesto__glow');
    if (mGlow && !reduce && window.matchMedia('(pointer:fine)').matches) {
      manifesto.addEventListener('mousemove', function (e) {
        var r = manifesto.getBoundingClientRect();
        mGlow.style.transform = 'translate(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px) translate(-50%,-50%)';
      });
    }
  }

  /* ---------- Maison commune : la lampe suit le curseur ---------- */
  var house = document.getElementById('house');
  if (house) {
    var lamp = house.querySelector('.house__lamp');
    if (lamp && !reduce && window.matchMedia('(pointer:fine)').matches) {
      house.addEventListener('mousemove', function (e) {
        var r = house.getBoundingClientRect();
        lamp.style.transform = 'translate(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px) translate(-50%,-50%)';
      });
    }
  }

  /* ---------- Curseur personnalisé Sënse (global, optimisé) ---------- */
  if (!reduce && !lowp && window.matchMedia('(pointer:fine)').matches) {
    var docEl = document.documentElement;
    var ring = document.createElement('div'); ring.className = 'scursor';
    var sdot = document.createElement('div'); sdot.className = 'scursor-dot';
    document.body.appendChild(ring); document.body.appendChild(sdot);
    docEl.classList.add('has-cursor');
    // si le watchdog dégrade en cours de route : on rend le curseur natif
    window.addEventListener('sense:lowp', function () { ring.remove(); sdot.remove(); docEl.classList.remove('has-cursor'); }, { once: true });

    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;   // cible (souris)
    var rx = cx, ry = cy;                                          // anneau (lissé)
    var ticking = false, shown = false, overLink = false, inStudio = false;
    var LINK = 'a,button,input,textarea,select,label,summary,[role="button"],[data-href],.room,.studio,.proj,.filmframe';

    function frame() {
      rx += (cx - rx) * 0.2; ry += (cy - ry) * 0.2;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      if (Math.abs(cx - rx) > 0.3 || Math.abs(cy - ry) > 0.3) { requestAnimationFrame(frame); }
      else { ticking = false; }
    }
    window.addEventListener('mousemove', function (e) {
      cx = e.clientX; cy = e.clientY;
      sdot.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';   // le point colle au pixel
      if (!shown) { shown = true; docEl.classList.add('cursor-on'); }
      if (!ticking) { ticking = true; requestAnimationFrame(frame); }
      var t = e.target;
      var link = !!(t.closest && t.closest(LINK));
      if (link !== overLink) { overLink = link; docEl.classList.toggle('cursor-link', link); }
      var studio = !!(t.closest && t.closest('#studios'));      // laisse la place au curseur menthe du studio
      if (studio !== inStudio) { inStudio = studio; docEl.classList.toggle('cursor-instudio', studio); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { shown = false; docEl.classList.remove('cursor-on'); });
    document.addEventListener('mouseenter', function () { shown = true; docEl.classList.add('cursor-on'); });
    window.addEventListener('mousedown', function () { docEl.classList.add('cursor-press'); });
    window.addEventListener('mouseup', function () { docEl.classList.remove('cursor-press'); });
  }

  /* (Palmarès = grille statique colorée maintenant, plus de carrousel JS) */

  /* ---------- HERO : mur cinétique de photos bleues (3D + parallaxe + pop d'entrée) ---------- */
  var heroWall = document.getElementById('heroWall');
  var heroEl = document.getElementById('hero');
  if (heroWall && heroEl) {
    var HERO_IMGS = [];
    for (var hi = 1; hi <= 28; hi++) HERO_IMGS.push('assets/img/hero/h' + (hi < 10 ? '0' + hi : hi) + '.webp');
    var nCols = window.innerWidth < 680 ? 3 : window.innerWidth < 1080 ? 5 : 6;
    var perCol = Math.max(4, Math.ceil(HERO_IMGS.length / nCols));
    var gi = 0, ti = 0;
    for (var c = 0; c < nCols; c++) {
      var col = document.createElement('div');
      col.className = 'hero__col ' + (c % 2 ? 'hero__col--down' : 'hero__col--up');
      col.style.setProperty('--dur', (34 + (c % 3) * 9) + 's');
      var picks = [];
      for (var k = 0; k < perCol; k++) { picks.push(HERO_IMGS[gi % HERO_IMGS.length]); gi++; }
      var html = '';
      for (var d = 0; d < 2; d++) {            // pile dupliquée -> boucle sans couture (-50%)
        for (var p = 0; p < picks.length; p++) {
          // les 4 premières vignettes de chaque colonne (celles qu'on voit à l'ouverture) d'abord, le reste à la volée
          html += '<div class="hero__tile" style="--i:' + (ti++) + '"><img src="' + picks[p] + '" alt="" decoding="async"' + (d === 0 && p < 4 ? '' : ' loading="lazy"') + '></div>';
        }
      }
      col.innerHTML = html;
      heroWall.appendChild(col);
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { heroEl.classList.add('is-live'); }); });

    if (!reduce && window.matchMedia('(pointer:fine)').matches) {
      var trx = 0, trY = 0, crx = 0, cry = 0, rafH = 0;
      var heroLoop = function () {
        crx += (trx - crx) * 0.08; cry += (trY - cry) * 0.08;
        heroWall.style.setProperty('--hrx', crx.toFixed(2) + 'deg');
        heroWall.style.setProperty('--hry', cry.toFixed(2) + 'deg');
        if (Math.abs(trx - crx) > 0.04 || Math.abs(trY - cry) > 0.04) rafH = requestAnimationFrame(heroLoop); else rafH = 0;
      };
      heroEl.addEventListener('pointermove', function (e) {
        var r = heroEl.getBoundingClientRect();
        trx = ((e.clientX - r.left) / r.width - 0.5) * 10;     // ±5° rotateY
        trY = ((e.clientY - r.top) / r.height - 0.5) * -6;     // ±3° rotateX
        if (!rafH) rafH = requestAnimationFrame(heroLoop);
      }, { passive: true });
      heroEl.addEventListener('pointerleave', function () { trx = 0; trY = 0; if (!rafH) rafH = requestAnimationFrame(heroLoop); });
    }
  }

  /* ---------- Social-first : effet « algorithme » — voir assets/js/algo-fx.js (canvas) ---------- */

  /* ---------- FAQ : accordéon — SURVOL pour ouvrir (desktop) ; clic/clavier en repli (tactile + a11y) ---------- */
  var faqEl = document.querySelector('.faq');
  if (faqEl) {
    var faqItems = [].slice.call(faqEl.querySelectorAll('.faq__item'));
    var openItem = function (item) {
      faqItems.forEach(function (it) {
        var on = it === item, b = it.querySelector('.faq__q');
        it.classList.toggle('is-open', on);
        if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    };
    var finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (finePointer) {
      // la question survolée s'ouvre (ferme les autres) ; reste ouverte tant qu'on est sur l'item ou sa réponse
      faqEl.addEventListener('mouseover', function (e) {
        var item = e.target.closest ? e.target.closest('.faq__item') : null;
        if (item && !item.classList.contains('is-open')) openItem(item);
      });
      // clavier : ouvre au focus
      faqEl.addEventListener('focusin', function (e) {
        var btn = e.target.closest ? e.target.closest('.faq__q') : null;
        if (btn) openItem(btn.parentNode);
      });
    }
    // clic : repli tactile (ouvre, ou referme si déjà ouverte) ; inoffensif au survol desktop
    faqEl.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.faq__q') : null;
      if (!btn) return;
      var item = btn.parentNode;
      if (!finePointer && item.classList.contains('is-open')) {
        item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
      } else { openItem(item); }
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
