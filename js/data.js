// Catalogue de démonstration (repris de l’ancien site, prix à vérifier).
// Utilisé seulement si js/config.js ne donne pas d’adresse d’Apps Script,
// ou si le tableur est injoignable et qu’aucune copie récente n’est en mémoire.
// Mêmes colonnes que le tableur : id, nom, marque, categorie, sous_type, etat, prix, statut, photo, photos, description, date_ajout (+ date_vendu).
// Changer ce numéro quand la liste change : les téléphones qui ont joué avec l’Espace Mathieu en mode démo repartent de cette liste.
window.STOCK_DEMO_VERSION = 5;
window.STOCK_DEMO = [
  {id:"gretsch-hot-rod-setzer", nom:"Gretsch Hot Rod Brian Setzer", marque:"Gretsch", categorie:"Guitares électriques", sous_type:"", etat:"Occasion", prix:1950, statut:"réservé", photo:"img/instruments/gretsch-hot-rod-setzer/1.jpg", photos:"img/instruments/gretsch-hot-rod-setzer/2.jpg\nimg/instruments/gretsch-hot-rod-setzer/3.jpg\nimg/instruments/gretsch-hot-rod-setzer/4.jpg\nimg/instruments/gretsch-hot-rod-setzer/5.jpg", description:"", date_ajout:"2026-11-28"},
  {id:"eastman-ac622ce", nom:"Eastman AC622CE", marque:"Eastman", categorie:"Guitares folk", sous_type:"Électro-acoustique", etat:"Neuf", prix:2299, statut:"disponible", photo:"img/instruments/eastman-ac622ce/1.jpg", photos:"img/instruments/eastman-ac622ce/2.jpg\nimg/instruments/eastman-ac622ce/3.jpg\nimg/instruments/eastman-ac622ce/4.jpg\nimg/instruments/eastman-ac622ce/5.jpg\nimg/instruments/eastman-ac622ce/6.jpg\nimg/instruments/eastman-ac622ce/7.jpg\nimg/instruments/eastman-ac622ce/8.jpg\nimg/instruments/eastman-ac622ce/9.jpg\nimg/instruments/eastman-ac622ce/10.jpg", description:"", date_ajout:"2026-11-26"},
  {id:"taylor-gp-317", nom:"Taylor GP-317", marque:"Taylor", categorie:"Guitares folk", sous_type:"Acoustique", etat:"Occasion", prix:1550, statut:"disponible", photo:"img/instruments/taylor-gp-317/1.jpg", photos:"img/instruments/taylor-gp-317/2.jpg\nimg/instruments/taylor-gp-317/3.jpg\nimg/instruments/taylor-gp-317/4.jpg", description:"Étui fourni.", date_ajout:"2026-11-24"},
  {id:"maybach-teleman-t54", nom:"Maybach Teleman T54 Vintage Cream", marque:"Maybach", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:1990, statut:"disponible", photo:"img/instruments/maybach-teleman-t54/1.jpg", photos:"img/instruments/maybach-teleman-t54/2.jpg\nimg/instruments/maybach-teleman-t54/3.jpg\nimg/instruments/maybach-teleman-t54/4.jpg\nimg/instruments/maybach-teleman-t54/5.jpg\nimg/instruments/maybach-teleman-t54/6.jpg\nimg/instruments/maybach-teleman-t54/7.jpg\nimg/instruments/maybach-teleman-t54/8.jpg\nimg/instruments/maybach-teleman-t54/9.jpg\nimg/instruments/maybach-teleman-t54/10.jpg", description:"Finition Vintage Cream vieillie (aged).", date_ajout:"2026-11-22"},
  {id:"musicman-stingray-iv", nom:"Music Man Stingray IV (années 90)", marque:"Music Man", categorie:"Basses", sous_type:"", etat:"Occasion", prix:2000, statut:"disponible", photo:"img/instruments/musicman-stingray-iv/1.jpg", photos:"img/instruments/musicman-stingray-iv/2.jpg\nimg/instruments/musicman-stingray-iv/3.jpg\nimg/instruments/musicman-stingray-iv/4.jpg\nimg/instruments/musicman-stingray-iv/5.jpg", description:"", date_ajout:"2026-11-20"},
  {id:"mesa-boogie-lonestar", nom:"Mesa Boogie Lonestar Special", marque:"Mesa/Boogie", categorie:"Amplis", sous_type:"Guitare électrique", etat:"Occasion", prix:2000, statut:"disponible", photo:"img/instruments/mesa-boogie-lonestar/1.jpg", photos:"img/instruments/mesa-boogie-lonestar/2.jpg\nimg/instruments/mesa-boogie-lonestar/3.jpg", description:"Housse et footswitch fournis.", date_ajout:"2026-11-18"},
  {id:"gibson-les-paul-studio", nom:"Gibson Les Paul Studio", marque:"Gibson", categorie:"Guitares électriques", sous_type:"", etat:"Occasion", prix:950, statut:"disponible", photo:"img/instruments/gibson-les-paul-studio/1.jpg", photos:"img/instruments/gibson-les-paul-studio/2.jpg\nimg/instruments/gibson-les-paul-studio/3.jpg\nimg/instruments/gibson-les-paul-studio/4.jpg\nimg/instruments/gibson-les-paul-studio/5.jpg", description:"", date_ajout:"2026-11-16"},
  {id:"martin-d1", nom:"Martin D1 USA", marque:"Martin", categorie:"Guitares folk", sous_type:"Acoustique", etat:"Occasion", prix:950, statut:"disponible", photo:"img/instruments/martin-d1/1.jpg", photos:"img/instruments/martin-d1/2.jpg\nimg/instruments/martin-d1/3.jpg\nimg/instruments/martin-d1/4.jpg\nimg/instruments/martin-d1/5.jpg\nimg/instruments/martin-d1/6.jpg", description:"", date_ajout:"2026-11-14"},
  {id:"fender-am-pro-p-bass", nom:"Fender American Pro P Bass", marque:"Fender", categorie:"Basses", sous_type:"", etat:"Occasion", prix:1300, statut:"disponible", photo:"img/instruments/fender-am-pro-p-bass/1.jpg", photos:"img/instruments/fender-am-pro-p-bass/2.jpg\nimg/instruments/fender-am-pro-p-bass/3.jpg\nimg/instruments/fender-am-pro-p-bass/4.jpg\nimg/instruments/fender-am-pro-p-bass/5.jpg", description:"Étui fourni.", date_ajout:"2026-11-12"},
  {id:"eastman-l-om-qs", nom:"Eastman Luthier L-OM-QS", marque:"Eastman", categorie:"Guitares folk", sous_type:"Acoustique", etat:"Neuf", prix:1799, statut:"disponible", photo:"img/instruments/eastman-l-om-qs/1.jpg", photos:"img/instruments/eastman-l-om-qs/2.jpg\nimg/instruments/eastman-l-om-qs/3.jpg\nimg/instruments/eastman-l-om-qs/4.jpg\nimg/instruments/eastman-l-om-qs/5.jpg\nimg/instruments/eastman-l-om-qs/6.jpg\nimg/instruments/eastman-l-om-qs/7.jpg", description:"Étui luxe fourni.", date_ajout:"2026-11-10"},
  {id:"gl-fullerton-s500", nom:"G&L Fullerton Deluxe S500", marque:"G&L", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:2450, statut:"disponible", photo:"img/instruments/gl-fullerton-s500/1.jpg", photos:"img/instruments/gl-fullerton-s500/2.jpg\nimg/instruments/gl-fullerton-s500/3.jpg\nimg/instruments/gl-fullerton-s500/4.jpg\nimg/instruments/gl-fullerton-s500/5.jpg", description:"Étui fourni.", date_ajout:"2026-11-08"},
  {id:"gl-fullerton-legacy", nom:"G&L Fullerton Deluxe Legacy", marque:"G&L", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:2199, statut:"disponible", photo:"img/instruments/gl-fullerton-legacy/1.jpg", photos:"img/instruments/gl-fullerton-legacy/2.jpg\nimg/instruments/gl-fullerton-legacy/3.jpg\nimg/instruments/gl-fullerton-legacy/4.jpg\nimg/instruments/gl-fullerton-legacy/5.jpg", description:"", date_ajout:"2026-11-06"},
  {id:"maybach-lester-60s", nom:"Maybach Lester 60s Tobacco Sunburst", marque:"Maybach", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:2490, statut:"disponible", photo:"img/instruments/maybach-lester-60s/1.jpg", photos:"img/instruments/maybach-lester-60s/2.jpg\nimg/instruments/maybach-lester-60s/3.jpg\nimg/instruments/maybach-lester-60s/4.jpg\nimg/instruments/maybach-lester-60s/5.jpg", description:"", date_ajout:"2026-11-04"},
  {id:"eastman-ar580ce", nom:"Eastman AR580CE-HB", marque:"Eastman", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:2249, statut:"disponible", photo:"img/instruments/eastman-ar580ce/1.jpg", photos:"img/instruments/eastman-ar580ce/2.jpg\nimg/instruments/eastman-ar580ce/3.jpg\nimg/instruments/eastman-ar580ce/4.jpg\nimg/instruments/eastman-ar580ce/5.jpg\nimg/instruments/eastman-ar580ce/6.jpg", description:"Étui luxe fourni.", date_ajout:"2026-11-02"},
  {id:"eastman-t486", nom:"Eastman T486-GB", marque:"Eastman", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:1699, statut:"disponible", photo:"img/instruments/eastman-t486/1.jpg", photos:"img/instruments/eastman-t486/2.jpg\nimg/instruments/eastman-t486/3.jpg\nimg/instruments/eastman-t486/4.jpg\nimg/instruments/eastman-t486/5.jpg\nimg/instruments/eastman-t486/6.jpg", description:"Étui fourni.", date_ajout:"2026-10-31"},
  {id:"sigma-sj200", nom:"Sigma SJ200 Antique électro", marque:"Sigma", categorie:"Guitares folk", sous_type:"Électro-acoustique", etat:"Neuf", prix:1250, statut:"disponible", photo:"img/instruments/sigma-sj200/1.jpg", photos:"img/instruments/sigma-sj200/2.jpg\nimg/instruments/sigma-sj200/3.jpg\nimg/instruments/sigma-sj200/4.jpg\nimg/instruments/sigma-sj200/5.jpg", description:"", date_ajout:"2026-10-29"},
  {id:"magneto-rd3", nom:"Magneto Eric Gayles RD3", marque:"Magneto", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:1195, statut:"disponible", photo:"img/instruments/magneto-rd3/1.jpg", photos:"img/instruments/magneto-rd3/2.jpg\nimg/instruments/magneto-rd3/3.jpg\nimg/instruments/magneto-rd3/4.jpg\nimg/instruments/magneto-rd3/5.jpg", description:"", date_ajout:"2026-10-27"},
  {id:"eastman-ac720ce", nom:"Eastman AC720CE", marque:"Eastman", categorie:"Guitares folk", sous_type:"Électro-acoustique", etat:"Occasion", prix:950, statut:"disponible", photo:"img/instruments/eastman-ac720ce/1.jpg", photos:"img/instruments/eastman-ac720ce/2.jpg\nimg/instruments/eastman-ac720ce/3.jpg\nimg/instruments/eastman-ac720ce/4.jpg\nimg/instruments/eastman-ac720ce/5.jpg\nimg/instruments/eastman-ac720ce/6.jpg", description:"Étui fourni.", date_ajout:"2026-10-25"},
  {id:"sigma-hummingbird", nom:"Sigma Hummingbird électro", marque:"Sigma", categorie:"Guitares folk", sous_type:"Électro-acoustique", etat:"Neuf", prix:890, statut:"disponible", photo:"img/instruments/sigma-hummingbird/1.jpg", photos:"img/instruments/sigma-hummingbird/2.jpg\nimg/instruments/sigma-hummingbird/3.jpg", description:"", date_ajout:"2026-10-23"},
  {id:"tokai-firebird-60", nom:"Tokai Firebird 60 Violin Finish", marque:"Tokai", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:760, statut:"disponible", photo:"img/instruments/tokai-firebird-60/1.jpg", photos:"img/instruments/tokai-firebird-60/2.jpg\nimg/instruments/tokai-firebird-60/3.jpg\nimg/instruments/tokai-firebird-60/4.jpg\nimg/instruments/tokai-firebird-60/5.jpg", description:"", date_ajout:"2026-10-21"},
  {id:"eastman-e1p-cla", nom:"Eastman E1P-CLA", marque:"Eastman", categorie:"Guitares folk", sous_type:"Acoustique", etat:"Neuf", prix:679, statut:"disponible", photo:"img/instruments/eastman-e1p-cla/1.jpg", photos:"img/instruments/eastman-e1p-cla/2.jpg\nimg/instruments/eastman-e1p-cla/3.jpg\nimg/instruments/eastman-e1p-cla/4.jpg\nimg/instruments/eastman-e1p-cla/5.jpg\nimg/instruments/eastman-e1p-cla/6.jpg\nimg/instruments/eastman-e1p-cla/7.jpg", description:"Housse Deluxe fournie.", date_ajout:"2026-10-19"},
  {id:"koch-studiotone", nom:"Koch Studiotone", marque:"Koch", categorie:"Amplis", sous_type:"Guitare électrique", etat:"Occasion", prix:650, statut:"disponible", photo:"img/instruments/koch-studiotone/1.jpg", photos:"img/instruments/koch-studiotone/2.jpg\nimg/instruments/koch-studiotone/3.jpg", description:"Housse et footswitch fournis.", date_ajout:"2026-10-17"},
  {id:"magneto-us-2300", nom:"Magneto US-2300RC", marque:"Magneto", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:525, statut:"disponible", photo:"img/instruments/magneto-us-2300/1.jpg", photos:"img/instruments/magneto-us-2300/2.jpg\nimg/instruments/magneto-us-2300/3.jpg\nimg/instruments/magneto-us-2300/4.jpg\nimg/instruments/magneto-us-2300/5.jpg\nimg/instruments/magneto-us-2300/6.jpg\nimg/instruments/magneto-us-2300/7.jpg", description:"", date_ajout:"2026-10-15"},
  {id:"ltd-ec256", nom:"LTD EC256 Naturel", marque:"LTD", categorie:"Guitares électriques", sous_type:"", etat:"Occasion", prix:489, statut:"disponible", photo:"img/instruments/ltd-ec256/1.jpg", photos:"img/instruments/ltd-ec256/2.jpg\nimg/instruments/ltd-ec256/3.jpg\nimg/instruments/ltd-ec256/4.jpg", description:"", date_ajout:"2026-10-13"},
  {id:"magneto-us-1200", nom:"Magneto US-1200MC", marque:"Magneto", categorie:"Guitares électriques", sous_type:"", etat:"Neuf", prix:465, statut:"disponible", photo:"img/instruments/magneto-us-1200/1.jpg", photos:"img/instruments/magneto-us-1200/2.jpg\nimg/instruments/magneto-us-1200/3.jpg\nimg/instruments/magneto-us-1200/4.jpg", description:"Housse fournie.", date_ajout:"2026-10-11"},
  {id:"artesia-performer", nom:"Artesia Performer", marque:"Artesia", categorie:"Claviers", sous_type:"", etat:"Neuf", prix:300, statut:"disponible", photo:"img/instruments/artesia-performer/1.jpg", photos:"img/instruments/artesia-performer/2.jpg\nimg/instruments/artesia-performer/3.jpg", description:"Piano numérique 88 touches, toucher dynamique réglable. Un excellent rapport qualité-prix.", date_ajout:"2026-10-09"},
  {id:"peavey-valveking-8", nom:"Peavey Valveking Royal 8", marque:"Peavey", categorie:"Amplis", sous_type:"Guitare électrique", etat:"Occasion", prix:140, statut:"disponible", photo:"img/instruments/peavey-valveking-8/1.jpg", photos:"img/instruments/peavey-valveking-8/2.jpg", description:"", date_ajout:"2026-10-07"},
  {id:"fender-champion-600", nom:"Fender Champion 600", marque:"Fender", categorie:"Amplis", sous_type:"Guitare électrique", etat:"Occasion", prix:120, statut:"disponible", photo:"img/instruments/fender-champion-600/1.jpg", photos:"img/instruments/fender-champion-600/2.jpg", description:"", date_ajout:"2026-10-05"}
];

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
// Anciennes adresses de rayons → nouvelles (liens déjà partagés)
window.ANCIENS_SLUGS = { acoustiques: 'folk' };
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
// Ancienne colonne « type » → catégorie (copie d’un ancien catalogue gardée par un téléphone)
window.ANCIENS_TYPES = { 'Électrique': ['Guitares électriques', ''], 'Folk': ['Guitares folk', 'Acoustique'], 'Basse': ['Basses', ''],
  'Ampli': ['Amplis', 'Guitare électrique'], 'Clavier': ['Claviers', ''], 'Pédales': ['Pédales d’effets', ''] };
// Catégories du 01/12/2026 → rayons du 02/12/2026 (« catégorie|sous-type », * = n’importe lequel). Même table que le script.
window.ANCIENNES_CATEGORIES = {
  'Guitares acoustiques|Folk': ['Guitares folk', 'Acoustique'], 'Guitares acoustiques|': ['Guitares folk', 'Acoustique'],
  'Guitares acoustiques|Électro-acoustique': ['Guitares folk', 'Électro-acoustique'],
  'Guitares acoustiques|Classique': ['Guitares classiques', 'Classique 4/4'],
  'Amplis|Guitare': ['Amplis', 'Guitare électrique'], 'Pédales et effets|*': ['Pédales d’effets', null]
};
window.categoriser = function (it) {
  if (!it.categorie && it.type && window.ANCIENS_TYPES[it.type]) {
    it.categorie = window.ANCIENS_TYPES[it.type][0];
    if (!it.sous_type) it.sous_type = window.ANCIENS_TYPES[it.type][1];
  }
  it.sous_type = it.sous_type || '';
  var noms = window.RAYONS.map(function (r) { return r.nom; });
  if (noms.indexOf(it.categorie) === -1) {
    var a = window.ANCIENNES_CATEGORIES, c = a[it.categorie + '|' + it.sous_type] || a[it.categorie + '|*'];
    if (c) { it.categorie = c[0]; if (c[1] != null) it.sous_type = c[1]; }
  }
  // Rayon disparu ou inconnu : l’instrument reste visible dans « Autres instruments »
  if (noms.indexOf(it.categorie) === -1) it.categorie = noms.indexOf(window.RAYON_SECOURS) !== -1 ? window.RAYON_SECOURS : noms[noms.length - 1];
  return it;
};
// Marques que Mathieu peut commander, par rayon : remplacées par l’onglet « Marques sur commande » du tableur quand il est rempli.
// Vide = on montre les marques déjà vues en rayon. [À COMPLÉTER avec Mathieu]
window.MARQUES_COMMANDE = {};
