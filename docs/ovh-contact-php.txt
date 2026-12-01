<?php
/* =============================================================
   SËNSE · envoi du formulaire de contact (contact.html)
   Reçoit le POST du formulaire (fetch, assets/js/main.js) et envoie
   la demande par mail à hello@sense.contact. Répond en JSON.
   · Pot de miel « website » : rempli = robot, on répond OK sans envoyer.
   · Valeurs à choix (besoins, budget, onglet) filtrées sur liste blanche.
   ============================================================= */

ini_set('display_errors', '0');            // un avertissement PHP casserait la réponse JSON
date_default_timezone_set('Europe/Paris');
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

// Compatible PHP 5.4 (version de l'hébergement OVH) : pas de « ?? », pas de const tableau.
$TO   = 'hello@sense.contact';
$FROM = 'noreply@sense.contact';

$BESOINS = array('Stratégie social media', 'Contenus', 'Influence & UGC', 'Social ads', 'Tout le dispositif');
$BUDGETS = array('Moins de 5 k€', '5 à 15 k€', '15 à 50 k€', 'Plus de 50 k€');

function post($key, $default = '') { return isset($_POST[$key]) ? $_POST[$key] : $default; }
function server($key) { return isset($_SERVER[$key]) ? $_SERVER[$key] : ''; }

function reply($code, $data) {
  // envoi sans JavaScript (POST classique) : on renvoie vers la page plutôt que d'afficher du JSON
  if (strpos(server('HTTP_ACCEPT'), 'application/json') === false) {
    header('Location: contact.html' . (!empty($data['ok']) ? '?envoye=1' : '?erreur=1'), true, 303);
    exit;
  }
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}

// texte libre : sans balises, sans retours ligne (pour les champs courts), longueur bornée
function field($key, $max, $multiline = false) {
  $v = is_string(post($key)) ? trim(post($key)) : '';
  $v = strip_tags($v);
  if (!$multiline) $v = preg_replace('/[\r\n\t]+/', ' ', $v);
  return mb_substr($v, 0, $max, 'UTF-8');
}

if (server('REQUEST_METHOD') !== 'POST') { header('Location: contact.html', true, 303); exit; }   // ouverture directe de l'URL

if (field('website', 200) !== '') reply(200, array('ok' => true));   // robot

$audience = field('audience', 20) === 'createurs' ? 'createurs' : 'marques';
$name     = field('name', 120);
$orga     = field('organisation', 160);
$email    = field('email', 160);
$comptes  = field('comptes', 300);
$message  = field('message', 5000, true);
$besoins  = array_values(array_intersect($BESOINS, (array) post('besoin', array())));
$budget   = in_array(post('budget'), $BUDGETS, true) ? post('budget') : '';

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) reply(422, array('ok' => false, 'error' => 'fields'));

$who = $audience === 'createurs' ? 'Créateur' : 'Marque';
$lines = array(
  'Nouvelle demande depuis le site sense.contact',
  '',
  'Type        : ' . $who,
  'Nom         : ' . $name,
  ($audience === 'createurs' ? 'Compte      : ' : 'Marque      : ') . ($orga !== '' ? $orga : '-'),
  'Email       : ' . $email,
);
if ($audience === 'marques') {
  $lines[] = 'Besoins     : ' . ($besoins ? implode(', ', $besoins) : '-');
  $lines[] = 'Budget/mois : ' . ($budget !== '' ? $budget . ' (hors média)' : '-');
  $lines[] = 'Comptes     : ' . ($comptes !== '' ? $comptes : '-');
}
$lines[] = '';
$lines[] = 'Message :';
$lines[] = $message !== '' ? $message : '-';
$lines[] = '';
$lines[] = '--';
$lines[] = 'Envoyé le ' . date('d/m/Y à H:i') . ' · IP ' . server('REMOTE_ADDR');

$subject = 'Demande site · ' . $who . ' · ' . $name . ($orga !== '' ? ' (' . $orga . ')' : '');
$headers = implode("\r\n", array(
  'From: =?UTF-8?B?' . base64_encode('Site SËNSE') . '?= <' . $FROM . '>',
  'Reply-To: ' . $email,
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
));

$sent = mail($TO, '=?UTF-8?B?' . base64_encode($subject) . '?=', implode("\n", $lines), $headers, '-f' . $FROM);

reply($sent ? 200 : 500, array('ok' => (bool) $sent));
