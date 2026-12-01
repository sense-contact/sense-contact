/* =============================================================
   SËNSE · Cas / Projets : données + fiche détaillée partagées
   · Accueil  : carrousel 3D draggable (#show3dRing)
   · Projets  : grille (#showcaseGrid)
   Clic sur une campagne -> panneau détail (vidéo + desc + KPI +
   approche + résultat clé). `revision` = marqueur interne (non affiché) ;
   si la note mentionne « chiffres », les KPI sont remplacés par
   « Chiffres pas encore disponibles pour cette campagne. »
   ============================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var V = 'assets/video/showcase/', P = 'assets/img/showcase/';

  var PROJECTS = [
    {
      slug: 'sephora', client: 'Sephora', campaign: 'Marque employeur',
      tags: ['Stratégie', 'Influence', 'Social ads'], video: V + 'sephora.mp4', poster: P + 'sephora.webp',
      desc: "Donner envie aux jeunes de travailler chez Sephora. Une campagne marque employeur portée par 5 créateurs, en 7 formats verticaux, diffusés sur les réseaux et poussés en ads vers le site carrière.",
      stats: [['+3 300 %', 'Visites site carrière vs N-1'], ['5', 'Créateurs'], ['7', 'Formats verticaux']],
      steps: [['01', 'Stratégie', "Un angle marque employeur et des formats verticaux."], ['02', 'Influence', "5 créateurs, 7 formats."], ['03', 'Social ads', "Diffusion poussée en ads vers le site carrière."]]
    },
    {
      slug: 'kenzo', client: 'Kenzo', campaign: 'Pace & Dome',
      tags: ['Stratégie', 'Contenus', 'Influence'], video: null, poster: P + 'kenzo.webp',
      desc: "Deux campagnes iconiques : la collection PACE avec Maïna et Rubi, et le lancement DOME avec Noa. Direction artistique haut de gamme, production magazine · la qualité visuelle comme outil stratégique.",
      stats: [['8,5M', 'Vues TikTok'], ['+325%', 'vs objectif'], ['2', 'Collections'], ['12', 'Créatifs']],
      steps: [['01', 'Kenzo Pace', "Direction artistique et shooting pour la collection PACE avec Maïna et Rubi."], ['02', 'Kenzo Dome', "Campagne de lancement de la ligne DOME, esthétique architecturale."], ['03', 'Amplification', "Déploiement social-first et activation influence."]],
      revision: "Carte en image · vidéo de campagne à intégrer."
    },
    {
      slug: 'nike', client: 'Nike', campaign: 'Ekidboy',
      tags: ['Influence', 'Social ads'], video: V + 'nike.mp4', poster: P + 'nike.webp',
      desc: "Campagne d'influence et de production avec le créateur Ekidboy. Un shooting premium qui capture l'énergie de la marque · chaque image à la hauteur des deux univers.",
      stats: [['5M+', 'Vues'], ['+180%', 'Reach'], ['6', 'Créatifs'], ['1', 'Créateur']],
      steps: [['01', 'Casting & Briefing', "Sélection du créateur et co-construction du concept créatif."], ['02', 'Production Photo & Vidéo', "Shooting dirigé par Riche Alexandre, direction artistique SËNSE."], ['03', 'Diffusion & Ads', "Déploiement social et amplification publicitaire."]]
    },
    {
      slug: 'starbucks', client: 'Starbucks', campaign: 'Lancements produit',
      tags: ['Contenus', 'Influence'], video: V + 'starbucks.mp4', poster: P + 'starbucks.webp',
      desc: "Les lancements saisonniers Holidays et Oleato, portés par des contenus social-first et des créateurs. Et un FOOH place Vendôme pour faire parler de la marque.",
      stats: [['12M+', 'Vues'], ['+280%', 'Engagement'], ['4', 'Campagnes'], ['#1', 'Trending']],
      steps: [['01', 'Holidays', "Contenus pour les fêtes, produits par notre équipe."], ['02', 'Oleato', "Lancement produit avec une activation créateurs ciblée."], ['03', 'FOOH place Vendôme', "Un concept 3D pour faire parler de la marque."]]
    },
    {
      slug: 'ecla', client: 'ECLA', campaign: 'Résidences étudiantes',
      tags: ['Stratégie', 'Contenus', 'Social ads'], video: V + 'ecla.mp4', poster: P + 'ecla.webp',
      desc: "Accompagnement long-terme sur 3 saisons (2023-2025). Stratégie éditoriale, production de contenu et amplification pour des résidences étudiantes premium · fidéliser la communauté et convertir chaque saison.",
      stats: [['20M+', 'Impressions'], ['125', 'Vidéos'], ['434', 'Photos'], ['3', 'Saisons']],
      steps: [['01', 'Stratégie éditoriale', "Positionnement social et calendrier éditorial sur 3 saisons."], ['02', 'Production contenu', "Plus de 125 vidéos et 434 photos produites en interne."], ['03', 'Performance & Ads', "Campagnes d'acquisition ciblées pour chaque rentrée."]]
    },
    {
      slug: 'canitrot', client: 'Michael Canitrot', campaign: 'Monumental Tour Eiffel',
      tags: ['Contenus'], video: V + 'canitrot.mp4', poster: P + 'canitrot.webp',
      desc: "Production complète du Monumental Tour à la Tour Eiffel. Un événement spectaculaire capturé et amplifié en contenu digital premium.",
      stats: [['15M+', 'Vues'], ['100K+', 'Interactions'], ['19', 'Assets'], ['1', 'Nuit magique']],
      steps: [['01', 'Production événementielle', "Captation multi-caméra d'un show exceptionnel au pied de la Tour Eiffel."], ['02', 'Direction artistique photo', "Shooting avec Rafael Deprost et Geoffrey Hubbel."], ['03', 'Amplification social', "Reels et contenus viraux pour prolonger l'impact."]]
    },
    {
      slug: 'paco-rabanne', client: 'Paco Rabanne', campaign: 'Production visuelle',
      tags: ['Contenus', 'Social ads'], video: V + 'paco-rabanne.mp4', poster: P + 'paco-rabanne.webp',
      desc: "Production de contenus visuels premium pour la maison Paco Rabanne. Direction artistique parfum, mise en lumière des fragrances en formats social et display. Réel porté par le créateur Aminou VR.",
      stats: [['206K', 'Vues réel'], ['Aminou VR', 'Talent'], ['3D', 'Motion design'], ['1', 'Réel']],
      steps: [['01', 'Direction artistique', "Univers visuel parfum, références cinématographiques."], ['02', 'Production', "Captation produit et motion design 3D."], ['03', 'Diffusion', "Formats social-first et display."]]
    },
    {
      slug: 'feuvert', client: 'Feu Vert', campaign: 'Campagne 3D',
      tags: ['Contenus', 'Social ads'], video: V + 'feuvert.mp4', poster: P + 'feuvert.webp',
      desc: "Campagne digitale mêlant 3D et motion design pour Feu Vert. Mise en scène produit spectaculaire pour les temps forts commerciaux.",
      stats: [['3M+', 'Vues'], ['+120%', 'Reach'], ['6', 'Assets 3D'], ['2', 'Temps forts']],
      steps: [['01', 'Concept 3D', "Modélisation et mise en scène produit."], ['02', 'Production', "Motion design et rendu."], ['03', 'Ads', "Diffusion média et performance."]],
      revision: "Descriptif & chiffres provisoires · à valider avec l'équipe."
    },
    {
      slug: 'sandro', client: 'Sandro', campaign: 'Mode & Influence',
      tags: ['Contenus', 'Influence'], video: V + 'sandro.mp4', poster: P + 'sandro.webp',
      desc: "Production de contenu mode et activation influence pour Sandro, avec le créateur Nigues. Esthétique éditoriale et contenu natif pour incarner les collections.",
      stats: [['173K', 'Vues réel'], ['Nigues', 'Talent'], ['1', 'Réel'], ['Mode', 'Univers']],
      steps: [['01', 'Casting', "Sélection des talents et direction de casting."], ['02', 'Shooting', "Séries mode, direction artistique éditoriale."], ['03', 'Diffusion', "Activation social et influence."]]
    },
    // ── Accompagnements longs à mettre en avant (doc « Discours site agence social media »).
    //    Pas encore de visuel : `poster: null` -> carte placeholder [À COMPLÉTER]. Fiche FM : chiffres du bilan avril-septembre 2026 à fournir.
    {
      slug: 'fleury-michon', client: 'Fleury Michon', campaign: 'TikTok de zéro',
      tags: ['Stratégie', 'Contenus', 'Influence', 'Social ads'], video: null, poster: null,
      desc: "Construire la présence TikTok de Fleury Michon de zéro, sur la gamme Tranches Végé. Pas de pub : des visages récurrents, des recettes, des micro-trottoirs. Un compte qu'on suit comme une série. Depuis avril 2026, en cours.",
      stats: [], steps: [['01', 'Stratégie', "Stratégie et ligne édito."], ['02', 'Contenus', "Contenus tournés par notre équipe, vagues UGC et influence."], ['03', 'Social ads', "TikTok Ads, puis reprise de Meta."]],
      revision: "[À COMPLÉTER] visuel + 2 à 4 chiffres du bilan TikTok avril-septembre 2026.",
      hidden: true   // masqué en attendant le visuel (enlever cette ligne pour l'afficher)
    },
    {
      slug: 'talia', client: 'Talia', campaign: "Lancement d'école",
      tags: ['Contenus', 'Social ads'], video: null, poster: null,
      desc: "Lancer Talia sur TikTok et Instagram et générer des candidatures. Remplacer le discours d'école par le vrai quotidien des étudiants.",
      stats: [['12M', "D'audience en 90 jours"], ['4 250', 'Formulaires'], ['1,20 €', 'CPM']],
      steps: [['01', 'Contenus', "6 vidéos par mois, formats UGC immersifs."], ['02', 'Social ads', "Campagnes TikTok et Meta."], ['03', 'Résultat', "4 250 formulaires en 90 jours."]],
      revision: "[À COMPLÉTER] visuel ou vidéo de campagne.",
      hidden: true   // masqué en attendant le visuel (enlever cette ligne pour l'afficher)
    },
    // ── Projets additionnels (drive 01-CLIENTS / SHOWREELS) · chiffres GÉNÉRÉS, à réviser ──
    { slug: 'gael-laroche', client: 'La Roche-Posay', campaign: 'Gaël Monfils · BTS', tags: ['Contenus', 'Influence'], video: V + 'gael-laroche.mp4', poster: P + 'gael-laroche.webp', desc: "Backstage et production de contenu avec Gaël Monfils pour La Roche-Posay. L'exigence dermatologique rencontre l'énergie du sport de haut niveau : 5 TikToks et 1 vidéo YouTube portés par l'athlète.", stats: [['1,3M', 'Vues cumulées'], ['5', 'TikToks'], ['1', 'Vidéo YouTube'], ['1', 'Athlète']], steps: [['01', 'Casting athlète', "Activation autour de Gaël Monfils."], ['02', 'Production', "Captation shooting + behind-the-scenes."], ['03', 'Diffusion', "TikTok, YouTube et amplification social."]] },
    { slug: 'google-pixel', client: 'Google Pixel', campaign: 'Lancement × Lythan Cottaz', tags: ['Contenus', 'Influence', 'Social ads'], video: V + 'google-pixel.mp4', poster: P + 'google-pixel.webp', desc: "Lancement produit Google Pixel avec le créateur Lythan Cottaz. Démonstration créative des fonctionnalités en formats vertical et horizontal : 3 réels Instagram et 2 TikToks.", stats: [['1,3M', 'Vues cumulées'], ['3', 'Réels'], ['2', 'TikToks'], ['1', 'Créateur']], steps: [['01', 'Concept', "Co-construction avec Lythan Cottaz."], ['02', 'Production', "Tournage produit, formats multi-plateformes."], ['03', 'Ads', "Amplification média ciblée."]] },
    { slug: 'parfums-marly', client: 'Parfums Marly', campaign: 'Axel Auriant', tags: ['Contenus', 'Influence'], video: V + 'parfums-marly.mp4', poster: P + 'parfums-marly.webp', desc: "Campagne d'influence avec Axel Auriant pour Parfums Marly. Direction artistique élégante au service de la fragrance, portée par un TikTok natif.", stats: [['45,8K', 'Vues TikTok'], ['1', 'TikTok'], ['1', 'Égérie'], ['Parfum', 'Univers']], steps: [['01', 'Direction artistique', "Univers fragrance, références mode."], ['02', 'Production', "Shooting avec Axel Auriant."], ['03', 'Diffusion', "Activation social-first."]] },
    { slug: 'parmigiano', client: 'Parmigiano', campaign: 'Matteo × cuisine', tags: ['Contenus', 'Influence'], video: V + 'parmigiano.mp4', poster: P + 'parmigiano.webp', desc: "Contenus food avec le créateur Matteo pour Parmigiano. Recettes et mises en scène gourmandes qui valorisent le produit.", stats: [['2,2M', 'Vues'], ['+175%', 'Engagement'], ['5', 'Reels'], ['1', 'Créateur']], steps: [['01', 'Concept food', "Recettes et angles créatifs."], ['02', 'Tournage', "Production cuisine avec Matteo."], ['03', 'Diffusion', "Reels social-first."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'hippopotamus', client: 'Hippopotamus', campaign: 'Reels food & ASMR', tags: ['Contenus'], video: V + 'hippopotamus.mp4', poster: P + 'hippopotamus.webp', desc: "Série de contenus food social-first pour Hippopotamus : ASMR, duels et baptêmes gourmands qui arrêtent le scroll.", stats: [['3,4M', 'Vues'], ['+220%', 'Engagement'], ['12', 'Reels'], ['1', 'Enseigne']], steps: [['01', 'Concept', "Formats ASMR, duels, baptêmes."], ['02', 'Tournage food', "Mise en scène produit gourmande."], ['03', 'Diffusion', "Social-first et amplification."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'chicken-spot', client: 'Chicken Spot', campaign: 'Food social-first', tags: ['Contenus', 'Influence'], video: V + 'chicken-spot.mp4', poster: P + 'chicken-spot.webp', desc: "Contenus food et UGC avec créateurs pour Chicken Spot. Des formats qui donnent faim et fédèrent la communauté.", stats: [['1,9M', 'Vues'], ['+180%', 'Engagement'], ['8', 'Vidéos'], ['2', 'Créateurs']], steps: [['01', 'Casting', "Créateurs food."], ['02', 'Production', "Tournage produit + UGC."], ['03', 'Diffusion', "Social-first."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'libon', client: 'Libon', campaign: 'UGC diaspora', tags: ['Contenus', 'Social ads'], video: V + 'libon.mp4', poster: P + 'libon.webp', desc: "Programme de contenu social-first et UGC pour Libon, au plus près de la culture de la diaspora : humour, traditions, micro-trottoirs.", stats: [['7,2M', 'Vues'], ['+260%', 'Engagement'], ['40+', 'Contenus'], ['1', 'Communauté']], steps: [['01', 'Stratégie éditoriale', "Calendrier culturel et formats UGC."], ['02', 'Production', "Tournages récurrents (40+ contenus)."], ['03', 'Diffusion', "Social-first, performance."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'myfujifilm', client: 'MyFujifilm', campaign: 'Pop Book & UGC', tags: ['Stratégie', 'Influence', 'Social ads'], video: V + 'myfujifilm.mp4', poster: P + 'myfujifilm.webp', desc: "Accompagnement social et UGC pour MyFujifilm : campagnes Pop Book, tutos produit et activation créateurs. TikTok porté par le créateur Noé.", stats: [['1,3M', 'Vues TikTok'], ['Noé', 'Créateur'], ['1', 'TikTok'], ['UGC', 'Format']], steps: [['01', 'Stratégie', "Positionnement produit et calendrier."], ['02', 'Production', "Tutos, UGC, micro-trottoirs."], ['03', 'Influence', "Activation créateurs."]] },
    { slug: 'uxco', client: 'UXCO', campaign: 'Student Life', tags: ['Stratégie', 'Contenus'], video: V + 'uxco.mp4', poster: P + 'uxco.webp', desc: "Contenus social-first pour les résidences UXCO : la vie étudiante mise en récit, du BTS aux séries sociales.", stats: [['2,3M', 'Vues'], ['+165%', 'Engagement'], ['8', 'Contenus'], ['1', 'Réseau']], steps: [['01', 'Stratégie', "Ligne éditoriale vie étudiante."], ['02', 'Production', "Tournages résidences + BTS."], ['03', 'Diffusion', "Social-first."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'ramsay', client: 'Ramsay Santé', campaign: 'Sport & santé × Yannick', tags: ['Contenus', 'Influence'], video: V + 'ramsay.mp4', poster: P + 'ramsay.webp', desc: "Contenus santé et sport avec le créateur Yannick pour Ramsay Santé. Pédagogie et énergie au service de la prévention.", stats: [['1,7M', 'Vues'], ['+150%', 'Reach'], ['6', 'Vidéos'], ['1', 'Créateur']], steps: [['01', 'Concept', "Angles santé & sport."], ['02', 'Production', "Tournage avec Yannick."], ['03', 'Diffusion', "Social-first."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'evoluderm', client: 'Evoluderm', campaign: 'Skincare social', tags: ['Contenus', 'Social ads'], video: V + 'evoluderm.mp4', poster: P + 'evoluderm.webp', desc: "Production de contenus social pour Evoluderm. Mise en valeur de la routine skincare en formats courts et performants.", stats: [['2,3M', 'Vues'], ['+160%', 'Engagement'], ['6', 'Visuels'], ['1', 'Gamme']], steps: [['01', 'Direction artistique', "Univers skincare."], ['02', 'Production', "Captation produit."], ['03', 'Ads', "Diffusion performance."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'bzb', client: 'BZB', campaign: 'Mode social-first', tags: ['Contenus', 'Influence'], video: V + 'bzb.mp4', poster: P + 'bzb.webp', desc: "Production de contenu mode pour BZB : séries lookbook et activations social pour incarner les collections.", stats: [['1,5M', 'Vues'], ['+145%', 'Engagement'], ['30+', 'Looks'], ['1', 'Collection']], steps: [['01', 'Direction artistique', "Lookbook et séries mode."], ['02', 'Shooting', "Production studio."], ['03', 'Diffusion', "Social-first."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'samsic', client: 'Samsic', campaign: "Le reflet de l'emploi", tags: ['Stratégie', 'Contenus'], video: V + 'samsic.mp4', poster: P + 'samsic.webp', desc: "Campagne employeur « Le reflet de l'emploi » pour Samsic, mêlant concept créatif et 3D pour valoriser les métiers.", stats: [['2,0M', 'Vues'], ['+140%', 'Reach'], ['1', 'Concept 3D'], ['RH', 'Marque']], steps: [['01', 'Concept', "Idée créative employeur."], ['02', 'Production 3D', "Modélisation et motion."], ['03', 'Diffusion', "Campagne RH."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'nexpublica', client: 'Nexpublica', campaign: 'Brand content', tags: ['Contenus', 'Social ads'], video: V + 'nexpublica.mp4', poster: P + 'nexpublica.webp', desc: "Brand content et formats social pour Nexpublica, pensés pour la performance et la clarté du message.", stats: [['1,4M', 'Vues'], ['+120%', 'Engagement'], ['4', 'Vidéos'], ['2', 'Formats']], steps: [['01', 'Stratégie', "Message et formats."], ['02', 'Production', "Tournage brand content."], ['03', 'Ads', "Diffusion performance."]], revision: "Chiffres générés · à valider avec l'équipe." },
    { slug: 'excelia', client: 'Excelia', campaign: 'Parcoursup', tags: ['Contenus', 'Social ads'], video: V + 'excelia.mp4', poster: P + 'excelia.webp', desc: "Donner envie de candidater à l'école Excelia sur Parcoursup, avec 12 vidéos d'étudiants en format UGC diffusées en social ads.", stats: [['+50 %', 'Dossiers déposés vs N-1'], ['12', 'Vidéos UGC']], steps: [['01', 'Contenus', "12 vidéos d'étudiants en format UGC."], ['02', 'Social ads', "Diffusion pendant la période Parcoursup."], ['03', 'Résultat', "+50 % de dossiers déposés vs l'année d'avant."]] },
    { slug: 'la-plateforme', client: 'La Plateforme', campaign: 'Under the Hood', tags: ['Contenus'], video: V + 'la-plateforme.mp4', poster: P + 'la-plateforme.webp', desc: "Série « Under the Hood » et reality checks pour l'école La Plateforme. Le quotidien tech raconté sans filtre.", stats: [['1,2M', 'Vues'], ['+130%', 'Engagement'], ['3', 'Épisodes'], ['1', 'École']], steps: [['01', 'Concept', "Série documentaire tech."], ['02', 'Production', "Tournage épisodes."], ['03', 'Diffusion', "Social-first."]], revision: "Chiffres générés · à valider avec l'équipe." }
  ];

  // Projets mis en avant dans le carrousel 3D (accueil). Les autres = page « Tous les projets ».
  // Carrousel accueil = uniquement des cartes EN VIDÉO. Kenzo (image, pas de vidéo dispo) remplacé par Gaël Monfils · BTS.
  // Ordre du doc « Discours site agence social media ». Fleury Michon et Talia viendront en 2e et 3e
  // position quand leurs vidéos seront livrées ; en attendant, Google Pixel et La Roche-Posay tiennent la place.
  var FEATURED = ['sephora', 'myfujifilm', 'ecla', 'starbucks', 'excelia', 'libon', 'nike', 'google-pixel', 'gael-laroche'];

  // Ordre d'affichage de la grille « Tous les projets » (projects.html), indépendant du carrousel.
  // Ordre du doc : accompagnements longs d'abord, Canitrot (événementiel) et Feu Vert en dernier.
  // Mène avec les campagnes vidéo phares ; Kenzo (image, non animée) descendue ; La Roche-Posay / Parmigiano / Hippopotamus / Excelia remontés.
  var GRID_ORDER = ['sephora', 'fleury-michon', 'talia', 'myfujifilm', 'ecla', 'starbucks', 'excelia', 'libon', 'nike', 'kenzo', 'google-pixel', 'gael-laroche', 'hippopotamus', 'parmigiano', 'chicken-spot', 'sandro', 'parfums-marly', 'paco-rabanne', 'uxco', 'ramsay', 'evoluderm', 'bzb', 'samsic', 'nexpublica', 'la-plateforme', 'canitrot', 'feuvert'];

  // Résultat clé (chiffres ROI concrets, fournis par l'équipe)
  var RESULTS = {
    sephora: "+3 300 % de visites sur le site carrière par rapport à l'année d'avant.",
    nike: "2,3M de vues organiques en 48h · campagne FOOH produite à 0€ de budget média.",
    kenzo: "8,5M de vues TikTok en 3 semaines · +325% vs l'objectif marque (2M de vues ciblées).",
    excelia: "+50 % de dossiers Parcoursup déposés par rapport à l'année d'avant.",
    starbucks: "Coût par vue 0,08€ → 0,01€ · −87% vs le benchmark marché. #1 Trending.",
    ecla: "20M+ d'impressions sur 3 saisons · 125 vidéos et 434 photos produites par notre studio.",
    canitrot: "15M+ de vues et 100K+ interactions générées à partir d'une seule nuit d'événement.",
    'gael-laroche': "1,35M de vues cumulées avec Gaël Monfils · 5 TikToks et 1 vidéo YouTube.",
    'google-pixel': "1,32M de vues cumulées avec Lythan Cottaz · 3 réels (227K, 243K au lancement, 466K) et 2 TikToks (224K, 160K).",
    myfujifilm: "1,3M de vues sur un seul TikTok porté par le créateur Noé.",
    'paco-rabanne': "206K de vues sur le réel porté par Aminou VR.",
    sandro: "173K de vues sur le réel de la campagne avec Nigues.",
    'parfums-marly': "45,8K de vues sur le TikTok d'Axel Auriant."
  };

  // small = carte du carrousel (≈ 200 px affichés) : affiche réduite en 480 px (dossier showcase/s/)
  function mediaHTML(p, lazy, small) {
    var poster = small && p.poster ? p.poster.replace('/showcase/', '/showcase/s/') : p.poster;
    if (!p.poster) return '<div class="pcard__ph"><span>[À COMPLÉTER]</span>visuel ' + p.client + '</div>';
    return p.video
      ? '<video src="' + p.video + '" poster="' + poster + '" muted loop playsinline preload="none"></video>'
      : '<img src="' + poster + '" alt="' + p.client + '"' + (lazy ? ' loading="lazy"' : '') + '>';
  }

  /* ── Panneau détail (injecté si absent) ─────────────────── */
  if (!document.getElementById('show3dDetail')) {
    document.body.insertAdjacentHTML('beforeend',
      '<div class="show3d__detail" id="show3dDetail" hidden><div class="show3d__detail-bg" data-close></div>' +
      '<div class="show3d__panel" role="dialog" aria-modal="true" aria-labelledby="sdTitle">' +
      '<button class="show3d__close" data-close aria-label="Fermer">✕</button>' +
      '<div class="show3d__media"><video id="sdVideo" muted loop playsinline preload="none"></video><img id="sdImg" alt="" hidden><div class="pcard__ph" id="sdPh" hidden></div></div>' +
      '<div class="show3d__body">' +
      '<span class="show3d__client" id="sdClient"></span><h4 class="show3d__title" id="sdTitle"></h4>' +
      '<div class="show3d__tags" id="sdTags"></div><p class="show3d__desc" id="sdDesc"></p>' +
      '<div class="show3d__kpi" id="sdKpi"></div>' +
      '<div class="show3d__proof" id="sdResult" hidden><span class="show3d__proof-k">la preuve</span><p class="show3d__proof-v" id="sdResultV"></p></div>' +
      '<div class="show3d__flow"><span class="show3d__flow-h">Le déroulé</span><div class="show3d__steps" id="sdSteps"></div></div>' +
      '</div></div></div>');
  }
  var detail = document.getElementById('show3dDetail');
  var sdVideo = document.getElementById('sdVideo'), sdImg = document.getElementById('sdImg');

  function openDetail(i) {
    var p = PROJECTS[i];
    document.getElementById('sdClient').textContent = p.client;
    document.getElementById('sdTitle').textContent = p.campaign;
    document.getElementById('sdDesc').textContent = p.desc;
    document.getElementById('sdTags').innerHTML = p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    // chiffres non validés (`revision` mentionnant « chiffres ») -> pas de KPI, mention sobre
    var noStats = p.revision && /chiffres/i.test(p.revision);
    document.getElementById('sdKpi').innerHTML = noStats
      ? '<p class="show3d__nostats">Chiffres pas encore disponibles pour cette campagne.</p>'
      : p.stats.map(function (s) { return '<div class="kpi"><span class="kpi__v">' + s[0] + '</span><span class="kpi__k">' + s[1] + '</span></div>'; }).join('');
    document.getElementById('sdSteps').innerHTML = p.steps.map(function (s) { return '<div class="fstep"><span class="fstep__n">' + s[0] + '</span><div class="fstep__c"><div class="fstep__t">' + s[1] + '</div><div class="fstep__d">' + s[2] + '</div></div></div>'; }).join('');
    var resWrap = document.getElementById('sdResult');
    if (RESULTS[p.slug]) { document.getElementById('sdResultV').textContent = RESULTS[p.slug]; resWrap.hidden = false; } else { resWrap.hidden = true; }
    if (p.video) { sdImg.hidden = true; sdVideo.hidden = false; sdVideo.poster = p.poster; sdVideo.src = p.video; if (!reduce) sdVideo.play().catch(function () {}); }
    else { sdVideo.hidden = true; sdVideo.removeAttribute('src'); sdImg.hidden = !p.poster; if (p.poster) sdImg.src = p.poster; }
    var sdPh = document.getElementById('sdPh');
    sdPh.hidden = !!p.poster; if (!p.poster) sdPh.innerHTML = '<span>[À COMPLÉTER]</span>visuel ' + p.client;
    detail.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { detail.classList.add('is-open'); });
  }
  function closeDetail() {
    detail.classList.remove('is-open'); document.body.style.overflow = '';
    sdVideo.pause();
    setTimeout(function () { detail.hidden = true; sdVideo.removeAttribute('src'); }, 350);
  }
  detail.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closeDetail); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !detail.hidden) closeDetail(); });

  /* ── Grille (page Projets) ──────────────────────────────── */
  var grid = document.getElementById('showcaseGrid');
  if (grid) {
    grid.innerHTML = '';   // la liste statique (projects.html, pour Google et sans JS) est remplacée par les cartes vidéo
    var idxBySlug = {};
    PROJECTS.forEach(function (p, i) { if (!p.hidden) idxBySlug[p.slug] = i; });
    var gridOrder = GRID_ORDER.filter(function (s) { return idxBySlug[s] != null; });
    PROJECTS.forEach(function (p) { if (!p.hidden && GRID_ORDER.indexOf(p.slug) < 0) gridOrder.push(p.slug); }); // garde-fou : projet non listé → à la fin
    gridOrder.forEach(function (slug) {
      var i = idxBySlug[slug], p = PROJECTS[i];
      var c = document.createElement('button');
      c.type = 'button';
      c.className = 'pcard';
      c.setAttribute('data-tags', p.tags.join('|'));
      c.innerHTML =
        '<div class="pcard__media">' + mediaHTML(p, gridOrder.indexOf(slug) > 1) + '<span class="pcard__grad"></span></div>' +   // 2 premières cartes chargées tout de suite (image principale)
        '<div class="pcard__cap"><span class="pcard__client">' + p.campaign + '</span>' +
        '<span class="pcard__name">' + p.client + '</span>' +
        '<span class="pcard__tags">' + p.tags.join(' · ') + '</span></div>' +
        '<span class="pcard__view">Voir la fiche →</span>';
      c.addEventListener('click', function () { openDetail(i); });
      grid.appendChild(c);
    });
    // lecture vidéo au survol uniquement (perf)
    if (!reduce) {
      grid.querySelectorAll('.pcard').forEach(function (c) {
        var v = c.querySelector('video'); if (!v) return;
        c.addEventListener('pointerenter', function () { v.play().catch(function () {}); });
        c.addEventListener('pointerleave', function () { v.pause(); });
      });
    }
    // filtres métiers (projects.html : boutons [data-pfilter], « * » = tout)
    var pf = document.querySelectorAll('[data-pfilter]');
    pf.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-pfilter');
        pf.forEach(function (b) { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn); });
        grid.querySelectorAll('.pcard').forEach(function (c) {
          c.hidden = f !== '*' && c.getAttribute('data-tags').split('|').indexOf(f) < 0;
        });
      });
    });
  }

  /* ── Carrousel 3D (accueil) ─────────────────────────────── */
  var ring = document.getElementById('show3dRing');
  var stage = document.getElementById('show3dStage');
  if (ring && stage) {
    var feat = [];
    // dans l'ordre de FEATURED (pas celui de PROJECTS)
    FEATURED.forEach(function (slug) { PROJECTS.forEach(function (p, i) { if (p.slug === slug) feat.push({ p: p, i: i }); }); });
    var N = feat.length, STEP = 360 / N, RADIUS = 0;
    var cards = feat.map(function (it, ci) {
      var p = it.p;
      var c = document.createElement('button');
      c.className = 'sd-card';
      c.type = 'button';
      c.setAttribute('data-i', it.i);    // index projet (openDetail)
      c.setAttribute('data-ci', ci);     // index carrousel (rotation / goTo)
      c.innerHTML =
        '<div class="sd-card__media">' + mediaHTML(p, false, true) + '<span class="sd-card__grad"></span></div>' +
        '<div class="sd-card__cap"><span class="sd-card__client">' + p.campaign + '</span>' +
        '<span class="sd-card__name">' + p.client + '</span></div><span class="sd-card__plus">+</span>';
      ring.appendChild(c);
      return c;
    });

    var rot = 0, vel = 0, dragging = false, lastX = 0, downX = 0, downY = 0;
    var current = 0, hovering = false;

    function place() {
      var w = window.innerWidth, cardW = w < 600 ? 200 : w < 1000 ? 250 : 300;
      RADIUS = Math.round(cardW / (2 * Math.tan(Math.PI / N)) * 1.9);
      cards.forEach(function (c, i) { c.style.transform = 'rotateY(' + (i * STEP) + 'deg) translateZ(' + RADIUS + 'px)'; });
      stage.style.setProperty('--cardW', cardW + 'px');
    }
    place();

    function nearestIndex() { var k = Math.round(-rot / STEP); return ((k % N) + N) % N; }
    // la vidéo de la carte active ne se charge et ne se lit que quand le carrousel est à l'écran
    var ringInView = false;
    function updateActiveVideo() {
      cards.forEach(function (c, i) { var v = c.querySelector('video'); if (!v) return; if (i === current && !reduce && ringInView) v.play().catch(function () {}); else v.pause(); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { ringInView = es[0].isIntersecting; updateActiveVideo(); }, { rootMargin: '200px 0px' }).observe(stage);
    } else { ringInView = true; }
    function render() {
      ring.style.transform = 'translateZ(' + (-RADIUS) + 'px) rotateY(' + rot + 'deg)';
      var cur = nearestIndex();
      var lowp = window.SENSE_LOWP;
      cards.forEach(function (c, i) {
        var a = (i * STEP + rot) % 360; if (a > 180) a -= 360; if (a < -180) a += 360;
        var f = Math.cos(a * Math.PI / 180);
        var op = (f > 0 ? 0.25 + 0.75 * f : 0.06);
        if (!lowp) {
          c.style.opacity = op.toFixed(3);
          c.style.filter = 'brightness(' + (0.45 + 0.55 * Math.max(f, 0)).toFixed(2) + ')';
        } else if (Math.abs((c.__op || 0) - op) > 0.08) {
          // mode dégradé : pas de filtre GPU, opacité mise à jour par paliers
          c.__op = op; c.style.opacity = op.toFixed(2); c.style.filter = '';
        }
        c.style.pointerEvents = f > 0.3 ? 'auto' : 'none';
        c.classList.toggle('is-front', i === cur);
      });
      if (cur !== current) { current = cur; updateActiveVideo(); }
    }
    var ringVisible = true, ringRaf = 0;
    function loop() {
      if (!ringVisible) { ringRaf = 0; return; }   // en pause hors écran : zéro coût pendant le scroll ailleurs
      if (!dragging) { if (Math.abs(vel) > 0.02) { rot += vel; vel *= 0.94; } else if (!hovering) { vel = 0; rot += 0.05; } }
      render(); ringRaf = requestAnimationFrame(loop);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          ringVisible = e.isIntersecting;
          if (ringVisible && !ringRaf) ringRaf = requestAnimationFrame(loop);
        });
      }, { rootMargin: '120px' }).observe(stage);
    }
    function goTo(i) { rot = -(((i % N) + N) % N) * STEP; vel = 0; }

    stage.addEventListener('pointerenter', function () { hovering = true; document.documentElement.classList.add('cur-show'); if (!ringRaf) { ringVisible = true; ringRaf = requestAnimationFrame(loop); } });
    stage.addEventListener('pointerleave', function () { if (!dragging) { hovering = false; document.documentElement.classList.remove('cur-show'); } });
    stage.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; downX = e.clientX; downY = e.clientY; vel = 0;
      document.getElementById('show3d').classList.add('is-grab');
    });
    window.addEventListener('pointermove', function (e) {
      var cur = document.getElementById('show3dCursor');
      if (cur) {
        cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
        if (!dragging && hovering) {
          var el = document.elementFromPoint(e.clientX, e.clientY);
          var card = el && el.closest ? el.closest('.sd-card') : null;
          cur.textContent = card ? 'VOIR' : 'GLISSER';
        }
      }
      if (!dragging) return;
      var dx = e.clientX - lastX; lastX = e.clientX; rot += dx * 0.22; vel = dx * 0.22;
    });
    window.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false; document.getElementById('show3d').classList.remove('is-grab');
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 9) {
        var el = document.elementFromPoint(e.clientX, e.clientY);
        var card = el && el.closest ? el.closest('.sd-card') : null;
        if (card) { goTo(+card.getAttribute('data-ci')); openDetail(+card.getAttribute('data-i')); } // clic = ouvre la fiche (+ recentre la carte), où qu'elle soit
      }
    });
    var prev = document.getElementById('show3dPrev'), next = document.getElementById('show3dNext');
    if (prev) prev.addEventListener('click', function () { goTo(current + 1); });
    if (next) next.addEventListener('click', function () { goTo(current - 1); });
    cards.forEach(function (c) { c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(+c.getAttribute('data-i')); } }); });

    window.addEventListener('resize', place, { passive: true });
    updateActiveVideo();
    if (reduce) render(); else loop();
  }

  /* ── Compteurs ──────────────────────────────────────────── */
  var stats = document.getElementById('show3dStats');
  if (stats) {
    function runCounters() {
      stats.querySelectorAll('.v[data-count]').forEach(function (el) {
        var target = +el.getAttribute('data-count'), pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '', t0 = null, dur = 1400;
        function st(ts) { if (!t0) t0 = ts; var k = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + Math.round(target * e).toLocaleString('fr-FR').replace(/\u202F/g, '\u00A0') + suf; if (k < 1) requestAnimationFrame(st); }
        requestAnimationFrame(st);
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { runCounters(); o.disconnect(); } }); }, { threshold: 0.4 }).observe(stats);
    } else { runCounters(); }
  }
})();
