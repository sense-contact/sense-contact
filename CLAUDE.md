# CLAUDE.md — SËNSE (sense.contact)

Ce fichier est lu automatiquement par Claude Code au début de chaque session. C'est la **loi du dépôt** : il gagne sur la mémoire et les habitudes. Dépôt : `sense-contact/sense-contact`. Valideur du site : **Maxime**. Associé SËNSE et administrateur : **Antonin**.

## 1. Le site en 3 lignes

- sense.contact est le site vitrine de SËNSE : pages Accueil, Expertise, Projets, À propos, Contact.
- Public visé : marques et institutions qui cherchent une agence de contenus et de production. Objectif principal : prise de contact (hello@sense.contact).
- Site **statique** (HTML, CSS, JavaScript), sans étape de construction et sans code serveur.

## 2. Hébergement : Vercel (équipe « SENSE », offre Pro)

- SËNSE est une société **distincte de Hiving** : organisation GitHub `sense-contact` et équipe Vercel « SENSE » à part, rien chez Hiving (ni GitHub `hivingweb`, ni équipe Vercel « Hiving », ni base Supabase du CRM Hiving).
- Le site est servi par **Vercel** (projet `sense-contact`, équipe SENSE) depuis la branche `main`. Pousser sur `main` = mettre en ligne sur sense.contact en moins d'une minute. Chaque branche a son lien de prévisualisation.
- Les commits doivent être signés avec une adresse e-mail liée à un compte GitHub membre de l'équipe, sinon Vercel bloque la mise en ligne.
- Adresse officielle : **https://www.sense.contact/** (balises canonical, sitemap). Vercel redirige sense.contact vers www (308).
- Vercel n'exécute ni PHP ni `.htaccess` : l'ancien `.htaccess` et l'ancien `contact.php` d'OVH sont gardés pour mémoire dans `docs/`. Le formulaire de contact envoie via **Formspree** (validé par Maxime le 2026-12-01), avec repli sur un e-mail pré-rempli vers hello@sense.contact (`assets/js/main.js`).
- Après une modification de `assets/js/main.js` ou `assets/css/styles.css`, augmenter le numéro `?v=` dans toutes les pages.
- `admin.html` est un outil interne d'édition de `assets/data/projects.json` (sans mot de passe, sans secret) ; `lab/` contient des essais. Les deux sont exclus des moteurs (robots.txt).
- Pas de dépendance ni d'étape de construction ajoutée sans la justifier en une phrase dans le commit.
- Les fichiers de plus de 15 Mo (vidéos) ne vont pas dans Git : héberger ailleurs et mettre l'adresse dans le code.

## 3. DNS et e-mails (zone OVH de sense.contact)

- **Les e-mails de sense.contact sont chez Google Workspace** : ne jamais toucher aux enregistrements **MX, SPF (TXT v=spf1), DKIM, DMARC**, ni à la vérification Google (TXT google-site-verification).
- Le site n'utilise que : `@` en A vers Vercel (216.150.1.1, sans AAAA) et `www` en CNAME vers l'adresse Vercel indiquée dans le projet (Settings > Domains).
- Les anciens sous-domaines de redirection (me2024, 3d-casestudy) ont été supprimés le 2026-12-01 à la demande de Maxime.
- Toute autre question DNS : demander à Maxime.

## 4. Règles de contenu et SEO

1. Ne jamais casser une URL existante : une page renommée ou supprimée reçoit une page de redirection (meta refresh + lien canonique vers la nouvelle adresse), listée dans `docs/urls.md`.
2. `sitemap.xml` à jour (adresses absolues en `https://www.sense.contact/…`).
3. Chaque page : `<title>` unique (moins de 60 caractères), `<meta name="description">` unique (moins de 160), un seul `<h1>`, `<html lang="fr">`, `<link rel="canonical">`, balises Open Graph.
4. Images : `alt` descriptif, `width` et `height`, `loading="lazy"` sous la ligne de flottaison.
5. Références clients, noms, photos, chiffres : seulement ce que Maxime ou Antonin ont validé.
6. Mentions légales et politique de confidentialité : ne pas modifier sans accord de Maxime.

## 5. Nouveau site (refonte) : l'ancien est gardé, la data n'est jamais écrasée

- Avant toute refonte : créer la branche `sauvegarde/ancien-site-AAAA-MM-JJ` depuis `main` et la pousser ; ne jamais la modifier ni la supprimer.
- Une refonte remplace le design et le texte des pages, jamais la data : images et médias, logos clients, `sitemap.xml`, `robots.txt`, `docs/`, `CLAUDE.md`, mentions légales.

## 6. Travailler à plusieurs

- Avant toute modification : `git pull`. Fichiers modifiés inconnus dans `git status` : s'arrêter et demander.
- Petits commits, un sujet chacun, message clair en français. Jamais `git push --force`, jamais réécrire l'historique de `main`.
- Toute modification notable : une ligne en haut de `docs/journal.md` (date, qui, quoi) dans le même commit.
- Écrire journal, docs et messages de commit avec l'outil d'édition de fichier, jamais via une commande terminal contenant des accents graves ou caractères spéciaux.
- Vérifier en local avant de pousser : `npx serve .` puis http://localhost:3000.

## 7. Interdits

- Aucune clé, aucun mot de passe, aucun jeton dans le code (le dépôt est public).
- Aucun script de suivi, pixel ou outil tiers (analytics, chat, cookies) sans accord de Maxime.
- Ne jamais toucher aux e-mails ni aux DNS hors des lignes du site (§3).
- **Anciens stagiaires et collaborateurs partis** : aucun accès (GitHub, hébergement, Google, sites). Ne jamais les inviter ; toute trace trouvée est retirée et signalée à Maxime, qui tient la liste des noms hors de ce dépôt.
