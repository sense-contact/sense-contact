# Journal du site sense.contact

Le plus récent en haut : date, qui, quoi.

- 2026-12-01 · Maxime (avec Claude) · SEO marque « Sense » (branche `seo/marque-schema`) : « Sense (SËNSE) » dans les title, descriptions, og:title et og:site_name des 5 pages ; mention « SËNSE, aussi écrit Sense » dans le pied de page de l'accueil. JSON-LD : Organization + ProfessionalService enrichie (variantes du nom, SIREN, TVA, services), WebSite, et WebPage/AboutPage/ContactPage/CollectionPage + fil d'Ariane sur les 4 autres pages. sitemap.xml : 23 adresses (5 pages, 5 pages services, 13 fiches /projets/<slug>/ non « placeholder »), lastmod 2026-12-01. robots.txt : design-system.html exclu, robots IA et Bingbot autorisés explicitement.

- 2026-12-01 · Maxime (avec Claude) · Passage de GitHub Pages à Vercel (équipe SENSE, projet `sense-contact`) : DNS OVH basculés (`@` A 216.150.1.1, `www` CNAME Vercel, AAAA GitHub retirées), redirections OVH me2024 et 3d-casestudy et entrée `ftp` supprimées. `CNAME` et `.nojekyll` retirés (inutiles sur Vercel). Formulaire de contact branché sur Formspree avec repli e-mail ; `main.js?v=17`. Lien Hiving Studio vers hivingstudio.fr. CLAUDE.md mis à jour.

- 2026-12-01 · Maxime (avec Claude) · Import du site OVH (branche `import-site`, poussée depuis le Mac de Maxime) fusionné dans `main`. Adaptations pour GitHub Pages : `CNAME` = www.sense.contact (adresse canonique du site) ; `.htaccess` et `contact.php` (inopérants sur GitHub Pages) déplacés dans `docs/` pour mémoire ; le formulaire de contact prépare désormais un e-mail pré-rempli vers hello@sense.contact ; `main.js?v=16` ; robots.txt exclut admin.html et lab/. Liste des URL dans `docs/urls.md`.

- 2026-12-01 · Maxime (avec Claude) · Création de l'organisation GitHub `sense-contact` (séparée de Hiving, offre gratuite), Antonin invité en Owner. Dépôt public `sense-contact/sense-contact` avec hébergement GitHub Pages (branche `main`, racine), fichiers `CNAME` et `.nojekyll`, règles du dépôt dans `CLAUDE.md`. Le site OVH reste en ligne tant que les fichiers du site ne sont pas importés et vérifiés.
