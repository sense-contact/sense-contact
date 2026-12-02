# Prise de rendez-vous en ligne (30 min)

Pour activer la réservation : dans `assets/booking.js`, coller l'adresse de la page de réservation Google Agenda (compte maxime@sense.contact) entre les apostrophes de `var BOOKING_URL = '';`, commiter, pousser : tous les boutons « Réserver 30 min » l'ouvriront dans un nouvel onglet (aucun `?v=` à changer).

Détails : tant que `BOOKING_URL` est vide, les boutons (`data-booking`) mènent à `/contact.html?secteur=food` et le bloc « Rendez-vous » de contact.html reste masqué. Boutons présents sur contact.html, les 3 pages food, /budget-formats/, /diagnostic-social-media-food/, /ressources/ et les 7 guides. Aucun script Google n'est chargé.
