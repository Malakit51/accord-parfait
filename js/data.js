// Catalogue de démonstration (repris de l’ancien site, prix à vérifier).
// Utilisé seulement si js/config.js ne donne pas d’adresse d’Apps Script,
// ou si le tableur est injoignable et qu’aucune copie récente n’est en mémoire.
// Mêmes colonnes que le tableur : id, nom, marque, type, etat, prix, statut, photo, description, date_ajout.
// Changer ce numéro quand la liste change : les téléphones qui ont joué avec l’Espace Mathieu en mode démo repartent de cette liste.
window.STOCK_DEMO_VERSION = 2;
window.STOCK_DEMO = [
  {id:"gretsch-hot-rod-setzer", nom:"Gretsch Hot Rod Brian Setzer", marque:"Gretsch", type:"Électrique", etat:"Occasion", prix:1950, statut:"réservé", photo:"img/instruments/gretsch-hot-rod-setzer.jpg", description:"", date_ajout:"2026-11-28"},
  {id:"eastman-ac622ce", nom:"Eastman AC622CE", marque:"Eastman", type:"Folk", etat:"Neuf", prix:2299, statut:"disponible", photo:"img/instruments/eastman-ac622ce.jpg", description:"", date_ajout:"2026-11-26"},
  {id:"taylor-gp-317", nom:"Taylor GP-317", marque:"Taylor", type:"Folk", etat:"Occasion", prix:1550, statut:"disponible", photo:"img/instruments/taylor-gp-317.jpg", description:"Étui fourni.", date_ajout:"2026-11-24"},
  {id:"maybach-teleman-t54", nom:"Maybach Teleman T54 Vintage Cream", marque:"Maybach", type:"Électrique", etat:"Neuf", prix:1990, statut:"disponible", photo:"img/instruments/maybach-teleman-t54.jpg", description:"Finition Vintage Cream vieillie (aged).", date_ajout:"2026-11-22"},
  {id:"musicman-stingray-iv", nom:"Music Man Stingray IV (années 90)", marque:"Music Man", type:"Basse", etat:"Occasion", prix:2000, statut:"disponible", photo:"img/instruments/musicman-stingray-iv.jpg", description:"", date_ajout:"2026-11-20"},
  {id:"mesa-boogie-lonestar", nom:"Mesa Boogie Lonestar Special", marque:"Mesa/Boogie", type:"Ampli", etat:"Occasion", prix:2000, statut:"disponible", photo:"img/instruments/mesa-boogie-lonestar.jpg", description:"Housse et footswitch fournis.", date_ajout:"2026-11-18"},
  {id:"gibson-les-paul-studio", nom:"Gibson Les Paul Studio", marque:"Gibson", type:"Électrique", etat:"Occasion", prix:950, statut:"disponible", photo:"img/instruments/gibson-les-paul-studio.jpg", description:"", date_ajout:"2026-11-16"},
  {id:"martin-d1", nom:"Martin D1 USA", marque:"Martin", type:"Folk", etat:"Occasion", prix:950, statut:"disponible", photo:"img/instruments/martin-d1.jpg", description:"", date_ajout:"2026-11-14"},
  {id:"fender-am-pro-p-bass", nom:"Fender American Pro P Bass", marque:"Fender", type:"Basse", etat:"Occasion", prix:1300, statut:"disponible", photo:"img/instruments/fender-am-pro-p-bass.jpg", description:"Étui fourni.", date_ajout:"2026-11-12"},
  {id:"eastman-l-om-qs", nom:"Eastman Luthier L-OM-QS", marque:"Eastman", type:"Folk", etat:"Neuf", prix:1799, statut:"disponible", photo:"img/instruments/eastman-l-om-qs.jpg", description:"Étui luxe fourni.", date_ajout:"2026-11-10"},
  {id:"gl-fullerton-s500", nom:"G&L Fullerton Deluxe S500", marque:"G&L", type:"Électrique", etat:"Neuf", prix:2450, statut:"disponible", photo:"img/instruments/gl-fullerton-s500.jpg", description:"Étui fourni.", date_ajout:"2026-11-08"},
  {id:"gl-fullerton-legacy", nom:"G&L Fullerton Deluxe Legacy", marque:"G&L", type:"Électrique", etat:"Neuf", prix:2199, statut:"disponible", photo:"img/instruments/gl-fullerton-legacy.jpg", description:"", date_ajout:"2026-11-06"},
  {id:"maybach-lester-60s", nom:"Maybach Lester 60s Tobacco Sunburst", marque:"Maybach", type:"Électrique", etat:"Neuf", prix:2490, statut:"disponible", photo:"img/instruments/maybach-lester-60s.jpg", description:"", date_ajout:"2026-11-04"},
  {id:"eastman-ar580ce", nom:"Eastman AR580CE-HB", marque:"Eastman", type:"Électrique", etat:"Neuf", prix:2249, statut:"disponible", photo:"img/instruments/eastman-ar580ce.jpg", description:"Étui luxe fourni.", date_ajout:"2026-11-02"},
  {id:"eastman-t486", nom:"Eastman T486-GB", marque:"Eastman", type:"Électrique", etat:"Neuf", prix:1699, statut:"disponible", photo:"img/instruments/eastman-t486.jpg", description:"Étui fourni.", date_ajout:"2026-10-31"},
  {id:"sigma-sj200", nom:"Sigma SJ200 Antique électro", marque:"Sigma", type:"Folk", etat:"Neuf", prix:1250, statut:"disponible", photo:"img/instruments/sigma-sj200.jpg", description:"", date_ajout:"2026-10-29"},
  {id:"magneto-rd3", nom:"Magneto Eric Gayles RD3", marque:"Magneto", type:"Électrique", etat:"Neuf", prix:1195, statut:"disponible", photo:"img/instruments/magneto-rd3.jpg", description:"", date_ajout:"2026-10-27"},
  {id:"eastman-ac720ce", nom:"Eastman AC720CE", marque:"Eastman", type:"Folk", etat:"Occasion", prix:950, statut:"disponible", photo:"img/instruments/eastman-ac720ce.jpg", description:"Étui fourni.", date_ajout:"2026-10-25"},
  {id:"sigma-hummingbird", nom:"Sigma Hummingbird électro", marque:"Sigma", type:"Folk", etat:"Neuf", prix:890, statut:"disponible", photo:"img/instruments/sigma-hummingbird.jpg", description:"", date_ajout:"2026-10-23"},
  {id:"tokai-firebird-60", nom:"Tokai Firebird 60 Violin Finish", marque:"Tokai", type:"Électrique", etat:"Neuf", prix:760, statut:"disponible", photo:"img/instruments/tokai-firebird-60.jpg", description:"", date_ajout:"2026-10-21"},
  {id:"eastman-e1p-cla", nom:"Eastman E1P-CLA", marque:"Eastman", type:"Folk", etat:"Neuf", prix:679, statut:"disponible", photo:"img/instruments/eastman-e1p-cla.jpg", description:"Housse Deluxe fournie.", date_ajout:"2026-10-19"},
  {id:"koch-studiotone", nom:"Koch Studiotone", marque:"Koch", type:"Ampli", etat:"Occasion", prix:650, statut:"disponible", photo:"img/instruments/koch-studiotone.jpg", description:"Housse et footswitch fournis.", date_ajout:"2026-10-17"},
  {id:"magneto-us-2300", nom:"Magneto US-2300RC", marque:"Magneto", type:"Électrique", etat:"Neuf", prix:525, statut:"disponible", photo:"img/instruments/magneto-us-2300.jpg", description:"", date_ajout:"2026-10-15"},
  {id:"ltd-ec256", nom:"LTD EC256 Naturel", marque:"LTD", type:"Électrique", etat:"Occasion", prix:489, statut:"disponible", photo:"img/instruments/ltd-ec256.jpg", description:"", date_ajout:"2026-10-13"},
  {id:"magneto-us-1200", nom:"Magneto US-1200MC", marque:"Magneto", type:"Électrique", etat:"Neuf", prix:465, statut:"disponible", photo:"img/instruments/magneto-us-1200.jpg", description:"Housse fournie.", date_ajout:"2026-10-11"},
  {id:"artesia-performer", nom:"Artesia Performer", marque:"Artesia", type:"Clavier", etat:"Neuf", prix:300, statut:"disponible", photo:"img/instruments/artesia-performer.jpg", description:"Piano numérique 88 touches, toucher dynamique réglable. Un excellent rapport qualité-prix.", date_ajout:"2026-10-09"},
  {id:"peavey-valveking-8", nom:"Peavey Valveking Royal 8", marque:"Peavey", type:"Ampli", etat:"Occasion", prix:140, statut:"disponible", photo:"img/instruments/peavey-valveking-8.jpg", description:"", date_ajout:"2026-10-07"},
  {id:"fender-champion-600", nom:"Fender Champion 600", marque:"Fender", type:"Ampli", etat:"Occasion", prix:120, statut:"disponible", photo:"img/instruments/fender-champion-600.jpg", description:"", date_ajout:"2026-10-05"}
];
