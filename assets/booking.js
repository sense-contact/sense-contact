/* Prise de rendez-vous en ligne (30 min) · Sense (SËNSE)
   Coller entre les apostrophes l'adresse de la page de réservation Google Agenda (compte maxime@sense.contact).
   Tant que BOOKING_URL est vide, les boutons [data-booking] gardent leur lien de repli (/contact.html?secteur=food).
   Fichier volontairement hors de /assets/js/ : il n'a pas le cache long d'un an (vercel.json), donc pas de ?v= à changer.
   Aucun script tiers chargé : on ouvre seulement la page Google Agenda dans un nouvel onglet. */
(function () {
  var BOOKING_URL = '';

  var url = /^https:\/\/[^\s"'<>]+$/.test(BOOKING_URL) ? BOOKING_URL : '';
  var links = document.querySelectorAll('[data-booking]');
  for (var i = 0; i < links.length; i++) {
    var a = links[i];
    if (url) {
      a.setAttribute('href', url);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }
  }
  // blocs affichés seulement quand la réservation en ligne est active (ex. contact.html)
  var blocks = document.querySelectorAll('[data-booking-block]');
  for (var j = 0; j < blocks.length; j++) blocks[j].hidden = !url;
})();
