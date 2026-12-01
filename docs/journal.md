# Journal du site sense.contact

Le plus récent en haut : date, qui, quoi.

- 2026-12-01 · Maxime (avec Claude) · Pages projet statiques indexables : `scripts/build-projets.mjs` (Node, sans dépendance, lancé à la main après chaque modif de `projects.json`) génère `projets/<slug>/index.html` pour les 24 projets (13 indexables, 11 `placeholder` en noindex,follow), avec title/description uniques, canonical, Open Graph, JSON-LD CreativeWork + BreadcrumbList. Bloc « Fiches projets » ajouté (généré) dans projects.html. `case.html?slug=X` redirige vers `/projets/X/` ; liens de `cases.js` (v=3) et `admin.html` mis à jour. URL listées dans `docs/urls.md` et `docs/new-urls-projets.txt`.

- 2026-12-01 · Maxime (avec Claude) · Passage de GitHub Pages à Vercel (équipe SENSE, projet `sense-contact`) : DNS OVH basculés (`@` A 216.150.1.1, `www` CNAME Vercel, AAAA GitHub retirées), redirections OVH me2024 et 3d-casestudy et entrée `ftp` supprimées. `CNAME` et `.nojekyll` retirés (inutiles sur Vercel). Formulaire de contact branché sur Formspree avec repli e-mail ; `main.js?v=17`. Lien Hiving Studio vers hivingstudio.fr. CLAUDE.md mis à jour.

- 2026-12-01 · Maxime (avec Claude) · Import du site OVH (branche `import-site`, poussée depuis le Mac de Maxime) fusionné dans `main`. Adaptations pour GitHub Pages : `CNAME` = www.sense.contact (adresse canonique du site) ; `.htaccess` et `contact.php` (inopérants sur GitHub Pages) déplacés dans `docs/` pour mémoire ; le formulaire de contact prépare désormais un e-mail pré-rempli vers hello@sense.contact ; `main.js?v=16` ; robots.txt exclut admin.html et lab/. Liste des URL dans `docs/urls.md`.

- 2026-12-01 · Maxime (avec Claude) · Création de l'organisation GitHub `sense-contact` (séparée de Hiving, offre gratuite), Antonin invité en Owner. Dépôt public `sense-contact/sense-contact` avec hébergement GitHub Pages (branche `main`, racine), fichiers `CNAME` et `.nojekyll`, règles du dépôt dans `CLAUDE.md`. Le site OVH reste en ligne tant que les fichiers du site ne sont pas importés et vérifiés.
