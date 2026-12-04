// Mode démo (js/config.js sans adresse d’Apps Script, pour essayer le site et l’Espace en local) :
// on part d’un rayon vide ; l’Espace (code 123456) range ses essais dans ce navigateur.
// Changer ce numéro efface les essais déjà faits dans les navigateurs.
window.STOCK_DEMO_VERSION = 6;
window.STOCK_DEMO = [];

// ─── Les rayons (catégories) ───
// Partagé par le site et l’Espace Mathieu. Valeurs de départ : le tableur (onglet « Rayons ») les remplace dès qu’il répond,
// et la dernière version reçue est gardée dans le navigateur (affichage juste dès l’ouverture suivante).
// « slug » : adresse de la page (en-rayon.html?cat=basses). « sous » : sous-types (obligatoires à la saisie s’il y en a).
// « image » : tuile quand le rayon est vide (sinon, photo du dernier instrument ajouté). « gaucher » : case « Gaucher » proposée.
window.RAYONS = [
  { nom: 'Guitares électriques', slug: 'electriques', court: 'Électrique', image: 'img/interieur.webp?v=2', sousNom: 'Type', sous: [] , gaucher: true },
  { nom: 'Guitares folk', slug: 'folk', court: 'Folk', image: 'img/interieur.webp?v=2', sousNom: 'Type', sous: ['Voyage', 'Acoustique', 'Électro-acoustique'] , gaucher: true },
  { nom: 'Guitares classiques', slug: 'classiques', court: 'Classique', image: 'img/interieur.webp?v=2', sousNom: 'Type', sous: ['Enfant', 'Classique 4/4', 'Classique électro-acoustique'] , gaucher: true },
  { nom: 'Basses', slug: 'basses', court: 'Basse', image: 'img/interieur.webp?v=2', sousNom: 'Type', sous: [] , gaucher: true },
  { nom: 'Amplis', slug: 'amplis', court: 'Ampli', image: 'img/interieur.webp?v=2', sousNom: 'Pour', sous: ['Basse', 'Guitare électrique', 'Guitare acoustique'] },
  { nom: 'Claviers', slug: 'claviers', court: 'Clavier', image: 'img/interieur.webp?v=2', sousNom: 'Type', sous: [] },
  { nom: 'Pédales d’effets', slug: 'pedales', court: 'Pédale', image: 'img/interieur.webp?v=2', sousNom: 'Type', sous: [] },
  { nom: 'Autres instruments', slug: 'autres', court: 'Autre', image: 'img/interieur.webp?v=2', sousNom: 'Type', sous: [] },
  { nom: 'Partitions', slug: 'partitions', court: 'Partition', image: 'img/librairie.webp?v=2', sousNom: 'Type', sous: [] }
];
window.RAYON_SECOURS = 'Autres instruments';
// Remplace la liste des rayons sans changer d’objet (les scripts gardent une référence). Garde la copie dans le navigateur.
window.appliquerRayons = function (liste, garder) {
  if (!Array.isArray(liste) || !liste.length || !liste.every(function (r) { return r && r.nom && r.slug; })) return false;
  liste.forEach(function (r) { r.court = r.court || r.nom; r.sous = Array.isArray(r.sous) ? r.sous : []; r.sousNom = r.sousNom || 'Type'; r.image = r.image || 'img/interieur.webp?v=2'; r.gaucher = !!r.gaucher; });
  var avant = JSON.stringify(window.RAYONS), apres = JSON.stringify(liste);
  if (garder !== false) try { localStorage.setItem('ap-rayons', apres); } catch (e) {}
  if (avant === apres) return false;
  window.RAYONS.length = 0;
  Array.prototype.push.apply(window.RAYONS, liste);
  return true;
};
try { window.appliquerRayons(JSON.parse(localStorage.getItem('ap-rayons')), false); } catch (e) {}
window.categoriser = function (it) {
  it.sous_type = it.sous_type || '';
  var noms = window.RAYONS.map(function (r) { return r.nom; });
  // Rayon disparu ou inconnu : l’instrument reste visible dans « Autres instruments »
  if (noms.indexOf(it.categorie) === -1) it.categorie = noms.indexOf(window.RAYON_SECOURS) !== -1 ? window.RAYON_SECOURS : noms[noms.length - 1];
  return it;
};
// Exemplaires en magasin (q) et réservés (r) : colonnes « quantite » et « reserves » (vides = 1 exemplaire ;
// « reserves » vide = tous si la fiche est « réservé »). Même calcul que stockDe_ dans Code.gs.
window.stockDe = function (it) {
  var q = Math.max(1, Math.min(99, Math.floor(Number(it.quantite)) || 1)), rs = String(it.reserves == null ? '' : it.reserves).trim();
  var r = rs === '' ? (it.statut === 'réservé' ? q : 0) : Math.max(0, Math.min(q, Math.floor(Number(rs)) || 0));
  return { q: q, r: r };
};
window.estGaucher = function (it) { return /^oui$/i.test(String(it.gaucher || '').trim()); };
// Version légère d’une photo pour les vignettes (photos Google Drive : sz=w…)
window.vignette = function (u, largeur) {
  return String(u || '').replace(/([?&]sz=)w\d+/, '$1w' + (largeur || 640));
};
// Exemples de marques à commander, par rayon (Mathieu commande toutes les marques) : remplacés par l’onglet
// « Marques sur commande » du tableur quand il est rempli. Vide = on montre les marques déjà vues en rayon.
window.MARQUES_COMMANDE = {};
