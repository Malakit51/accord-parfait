// Réglages du site. C’est le seul fichier à modifier pour brancher le tableur.
//
// API_URL : l’adresse de l’application web Apps Script (se termine par /exec).
//   Vide = le site affiche le catalogue de démonstration de js/data.js.
//   Cette adresse n’est pas un secret : le site public l’utilise pour lire le catalogue.
//   Ce qui protège l’Espace Mathieu, c’est le code à 6 chiffres, qui n’est jamais dans ce dépôt.
window.CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbz1Y9VaWmdGmrtTLbFV1CGx7p3Sbj3Rn8cYn5qa8AzVuNnexzCh9ZOTdyjkkSTOhHkU/exec',
  TELEPHONE: '03 26 47 33 68',
  DUREE_RESERVATION: '48 h'
};
