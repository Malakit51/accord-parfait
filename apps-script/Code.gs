/**
 * L’Accord Parfait — catalogue du site et Espace Mathieu.
 *
 * Ce script vit dans le tableur Google du magasin (Extensions > Apps Script).
 * Il est déployé en « Application web » : exécuter en tant que « Moi », accès « Tout le monde ».
 *
 *  - GET  ?action=catalogue      → instruments « disponible » et « réservé », pour le site public.
 *  - POST {action, code, …}      → actions de l’Espace Mathieu, protégées par le code à 6 chiffres.
 *  - POST {action: reserver | partition | contact, …} → formulaires publics du site :
 *    une ligne dans l’onglet « Demandes » + un e-mail au magasin. Une réservation passe
 *    l’instrument en « réservé ».
 *
 * E-mails : envoyés au propriétaire du script (le compte Google qui l’a déployé).
 * Pour une autre adresse : Paramètres du projet › Propriétés du script › EMAIL_MAGASIN.
 * Après une mise à jour qui ajoute les e-mails : lancer testerEmail() une fois pour autoriser l’envoi.
 *
 * Première installation : lancer la fonction installer() une fois (menu ▶ Exécuter).
 * Le code de l’Espace Mathieu s’affiche alors dans le journal d’exécution.
 * Il est rangé dans les propriétés du script, jamais dans ce fichier ni dans le dépôt GitHub.
 *
 * Pour changer le code : lancer nouveauCode().
 * Pour remplir le tableur avec les 28 instruments de démonstration : lancer importerDemo().
 */

var FEUILLE = 'Catalogue';
// « photos » : photos supplémentaires facultatives (une adresse par ligne), après la photo principale.
var COLONNES = ['id', 'nom', 'marque', 'type', 'etat', 'prix', 'statut', 'photo', 'description', 'date_ajout', 'photos'];
var PHOTOS_MAX = 15;
var TYPES = ['Électrique', 'Folk', 'Basse', 'Ampli', 'Clavier', 'Pédales'];
var ETATS = ['Neuf', 'Occasion'];
var STATUTS = ['disponible', 'réservé', 'vendu'];
var SITE_DEMO = 'https://malakit51.github.io/accord-parfait/';
var ESSAIS_MAX = 8;          // codes faux tolérés…
var BLOCAGE_SECONDES = 900;  // …avant 15 minutes de blocage
var DEMANDES = 'Demandes';
var COLONNES_DEMANDES = ['date', 'type', 'instrument', 'nom', 'contact', 'message', 'traitée'];
var DEMANDES_MAX_HEURE = 30;  // au-delà, on suppose un robot

// ───────────────────────────── Installation ─────────────────────────────

function installer() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var f = ss.getSheetByName(FEUILLE) || ss.insertSheet(FEUILLE, 0);
  f.getRange(1, 1, 1, COLONNES.length).setValues([COLONNES]).setFontWeight('bold').setBackground('#1C1A19').setFontColor('#E8B84A');
  f.setFrozenRows(1);
  f.getRange('A:A').setNumberFormat('@');
  f.getRange('J:J').setNumberFormat('@');
  f.getRange('F:F').setNumberFormat('#,##0 "€"');
  var liste = function (valeurs) { return SpreadsheetApp.newDataValidation().requireValueInList(valeurs, true).setAllowInvalid(false).build(); };
  f.getRange(2, 4, 999, 1).setDataValidation(liste(TYPES));
  f.getRange(2, 5, 999, 1).setDataValidation(liste(ETATS));
  f.getRange(2, 7, 999, 1).setDataValidation(liste(STATUTS));
  f.setColumnWidth(2, 260); f.setColumnWidth(8, 220); f.setColumnWidth(9, 300);

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('DOSSIER_PHOTOS')) {
    var dossier = DriveApp.createFolder('L’Accord Parfait — photos du site');
    dossier.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    props.setProperty('DOSSIER_PHOTOS', dossier.getId());
  }
  if (!props.getProperty('CODE')) nouveauCode();
  else Logger.log('Installation terminée. Le code de l’Espace Mathieu reste inchangé (lancer nouveauCode() pour en créer un autre).');
}

function nouveauCode() {
  var code = String(Math.floor(100000 + Math.random() * 900000));
  PropertiesService.getScriptProperties().setProperty('CODE', code);
  Logger.log('Code de l’Espace Mathieu : ' + code + '  (à noter, puis à transmettre à Mathieu de vive voix)');
}

function importerDemo() {
  // Même liste que js/data.js : id, nom, marque, type, état, prix, statut, description
  var demo = [
    ['gretsch-hot-rod-setzer','Gretsch Hot Rod Brian Setzer','Gretsch','Électrique','Occasion',1950,'réservé',''],
    ['eastman-ac622ce','Eastman AC622CE','Eastman','Folk','Neuf',2299,'disponible',''],
    ['taylor-gp-317','Taylor GP-317','Taylor','Folk','Occasion',1550,'disponible','Étui fourni.'],
    ['maybach-teleman-t54','Maybach Teleman T54 Vintage Cream','Maybach','Électrique','Neuf',1990,'disponible','Finition Vintage Cream vieillie (aged).'],
    ['musicman-stingray-iv','Music Man Stingray IV (années 90)','Music Man','Basse','Occasion',2000,'disponible',''],
    ['mesa-boogie-lonestar','Mesa Boogie Lonestar Special','Mesa/Boogie','Ampli','Occasion',2000,'disponible','Housse et footswitch fournis.'],
    ['gibson-les-paul-studio','Gibson Les Paul Studio','Gibson','Électrique','Occasion',950,'disponible',''],
    ['martin-d1','Martin D1 USA','Martin','Folk','Occasion',950,'disponible',''],
    ['fender-am-pro-p-bass','Fender American Pro P Bass','Fender','Basse','Occasion',1300,'disponible','Étui fourni.'],
    ['eastman-l-om-qs','Eastman Luthier L-OM-QS','Eastman','Folk','Neuf',1799,'disponible','Étui luxe fourni.'],
    ['gl-fullerton-s500','G&L Fullerton Deluxe S500','G&L','Électrique','Neuf',2450,'disponible','Étui fourni.'],
    ['gl-fullerton-legacy','G&L Fullerton Deluxe Legacy','G&L','Électrique','Neuf',2199,'disponible',''],
    ['maybach-lester-60s','Maybach Lester 60s Tobacco Sunburst','Maybach','Électrique','Neuf',2490,'disponible',''],
    ['eastman-ar580ce','Eastman AR580CE-HB','Eastman','Électrique','Neuf',2249,'disponible','Étui luxe fourni.'],
    ['eastman-t486','Eastman T486-GB','Eastman','Électrique','Neuf',1699,'disponible','Étui fourni.'],
    ['sigma-sj200','Sigma SJ200 Antique électro','Sigma','Folk','Neuf',1250,'disponible',''],
    ['magneto-rd3','Magneto Eric Gayles RD3','Magneto','Électrique','Neuf',1195,'disponible',''],
    ['eastman-ac720ce','Eastman AC720CE','Eastman','Folk','Occasion',950,'disponible','Étui fourni.'],
    ['sigma-hummingbird','Sigma Hummingbird électro','Sigma','Folk','Neuf',890,'disponible',''],
    ['tokai-firebird-60','Tokai Firebird 60 Violin Finish','Tokai','Électrique','Neuf',760,'disponible',''],
    ['eastman-e1p-cla','Eastman E1P-CLA','Eastman','Folk','Neuf',679,'disponible','Housse Deluxe fournie.'],
    ['koch-studiotone','Koch Studiotone','Koch','Ampli','Occasion',650,'disponible','Housse et footswitch fournis.'],
    ['magneto-us-2300','Magneto US-2300RC','Magneto','Électrique','Neuf',525,'disponible',''],
    ['ltd-ec256','LTD EC256 Naturel','LTD','Électrique','Occasion',489,'disponible',''],
    ['magneto-us-1200','Magneto US-1200MC','Magneto','Électrique','Neuf',465,'disponible','Housse fournie.'],
    ['artesia-performer','Artesia Performer','Artesia','Clavier','Neuf',300,'disponible','Piano numérique 88 touches, toucher dynamique réglable. Un excellent rapport qualité-prix.'],
    ['peavey-valveking-8','Peavey Valveking Royal 8','Peavey','Ampli','Occasion',140,'disponible',''],
    ['fender-champion-600','Fender Champion 600','Fender','Ampli','Occasion',120,'disponible','']
  ];
  var t0 = new Date(2026, 10, 28).getTime();
  var lignes = demo.map(function (d, i) {
    var date = Utilities.formatDate(new Date(t0 - i * 2 * 864e5), 'Europe/Paris', 'yyyy-MM-dd');
    return [d[0], d[1], d[2], d[3], d[4], d[5], d[6], SITE_DEMO + 'img/instruments/' + d[0] + '.jpg', d[7], date, ''];
  });
  var f = feuille_();
  f.getRange(f.getLastRow() + 1, 1, lignes.length, COLONNES.length).setValues(lignes);
  viderCache_();
  Logger.log(lignes.length + ' instruments de démonstration ajoutés.');
}

// ───────────────────────────── Site public ─────────────────────────────

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'catalogue';
  if (action !== 'catalogue') return json_({ ok: false, erreur: 'Action inconnue' });
  var cache = CacheService.getScriptCache();
  var enCache = cache.get('catalogue');
  if (enCache) return ContentService.createTextOutput(enCache).setMimeType(ContentService.MimeType.JSON);
  var items = lire_().filter(function (it) { return it.statut === 'disponible' || it.statut === 'réservé'; });
  var sortie = JSON.stringify({ ok: true, items: items });
  if (sortie.length < 90000) cache.put('catalogue', sortie, 60);
  return ContentService.createTextOutput(sortie).setMimeType(ContentService.MimeType.JSON);
}

// ───────────────────────────── Espace Mathieu ─────────────────────────────

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, erreur: 'Requête illisible' }); }
  if (d.action === 'reserver' || d.action === 'partition' || d.action === 'contact') return json_(demande_(d));
  var verif = verifierCode_(d.code);
  if (verif) return json_({ ok: false, erreur: verif, code: 'refuse' });

  var verrou = LockService.getScriptLock();
  try {
    verrou.waitLock(20000);
    switch (d.action) {
      case 'connexion': return json_({ ok: true });
      case 'stock':     return json_({ ok: true, items: lire_() });
      case 'ajouter':   return json_(ajouter_(d));
      case 'modifier':  return json_(modifier_(d));
      case 'supprimer': return json_(supprimer_(d));
      case 'ajouterPhoto': return json_(ajouterPhoto_(d));
      case 'retirerPhoto': return json_(retirerPhoto_(d));
      default:          return json_({ ok: false, erreur: 'Action inconnue' });
    }
  } catch (x) {
    return json_({ ok: false, erreur: 'Erreur : ' + x.message });
  } finally {
    try { verrou.releaseLock(); } catch (x) {}
  }
}

function verifierCode_(code) {
  var cache = CacheService.getScriptCache();
  var echecs = Number(cache.get('echecs') || 0);
  if (echecs >= ESSAIS_MAX) return 'Trop d’essais. Réessayez dans 15 minutes.';
  var bon = PropertiesService.getScriptProperties().getProperty('CODE');
  if (!bon || String(code) !== bon) {
    cache.put('echecs', String(echecs + 1), BLOCAGE_SECONDES);
    return 'Code incorrect.';
  }
  cache.remove('echecs');
  return null;
}

function ajouter_(d) {
  var it = nettoyer_(d.item || {});
  if (!it.nom) return { ok: false, erreur: 'Il manque le nom.' };
  if (TYPES.indexOf(it.type) === -1) return { ok: false, erreur: 'Type inconnu.' };
  if (ETATS.indexOf(it.etat) === -1) return { ok: false, erreur: 'Choisissez Neuf ou Occasion.' };
  if (!(it.prix > 0)) return { ok: false, erreur: 'Prix invalide.' };
  it.id = identifiant_(it.nom);
  it.statut = 'disponible';
  it.date_ajout = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd');
  it.photo = d.photo ? enregistrerPhoto_(d.photo, it.id) : '';
  feuille_().appendRow(COLONNES.map(function (c) { return it[c] == null ? '' : it[c]; }));
  viderCache_();
  return { ok: true, item: it };
}

function modifier_(d) {
  var f = feuille_(), n = ligneDe_(d.id);
  if (!n) return { ok: false, erreur: 'Instrument introuvable.' };
  var champs = nettoyer_(d.champs || {});
  var permis = ['nom', 'marque', 'type', 'etat', 'prix', 'statut', 'description'];
  Object.keys(champs).forEach(function (k) {
    if (permis.indexOf(k) === -1) return;
    if (k === 'statut' && STATUTS.indexOf(champs[k]) === -1) return;
    if (k === 'type' && TYPES.indexOf(champs[k]) === -1) return;
    if (k === 'etat' && ETATS.indexOf(champs[k]) === -1) return;
    if (k === 'prix' && !(champs[k] > 0)) return;
    if (k === 'nom' && !champs[k]) return;
    f.getRange(n, COLONNES.indexOf(k) + 1).setValue(champs[k]);
  });
  if (d.photo) f.getRange(n, COLONNES.indexOf('photo') + 1).setValue(enregistrerPhoto_(d.photo, d.id));
  viderCache_();
  return { ok: true };
}

function supprimer_(d) {
  var f = feuille_(), n = ligneDe_(d.id);
  if (!n) return { ok: false, erreur: 'Instrument introuvable.' };
  var urls = [String(f.getRange(n, COLONNES.indexOf('photo') + 1).getValue())]
    .concat(listePhotos_(f.getRange(n, COLONNES.indexOf('photos') + 1).getValue()));
  urls.forEach(corbeille_);
  f.deleteRow(n);
  viderCache_();
  return { ok: true };
}

// Photos supplémentaires (facultatives) : envoyées une par une pour rester rapide sur mobile
function ajouterPhoto_(d) {
  var f = feuille_(), n = ligneDe_(d.id);
  if (!n || !d.photo) return { ok: false, erreur: 'Instrument introuvable.' };
  var cellule = f.getRange(n, COLONNES.indexOf('photos') + 1);
  var liste = listePhotos_(cellule.getValue());
  if (liste.length >= PHOTOS_MAX) return { ok: false, erreur: PHOTOS_MAX + ' photos supplémentaires au maximum.' };
  var url = enregistrerPhoto_(d.photo, d.id + '-' + (liste.length + 2));
  liste.push(url);
  cellule.setValue(liste.join('\n'));
  viderCache_();
  return { ok: true, url: url, photos: liste };
}

function retirerPhoto_(d) {
  var f = feuille_(), n = ligneDe_(d.id);
  if (!n) return { ok: false, erreur: 'Instrument introuvable.' };
  var cellule = f.getRange(n, COLONNES.indexOf('photos') + 1);
  var liste = listePhotos_(cellule.getValue());
  var reste = liste.filter(function (u) { return u !== d.url; });
  if (reste.length === liste.length) return { ok: false, erreur: 'Photo introuvable.' };
  corbeille_(d.url);
  cellule.setValue(reste.join('\n'));
  viderCache_();
  return { ok: true, photos: reste };
}

function listePhotos_(v) { return String(v || '').split(/\s*\n\s*/).filter(function (u) { return /^https?:\/\//.test(u); }); }

function corbeille_(url) {
  var m = String(url || '').match(/[?&]id=([\w-]+)/);
  if (m) try { DriveApp.getFileById(m[1]).setTrashed(true); } catch (x) {}
}

// ───────────────────────────── Formulaires du site ─────────────────────────────

function demande_(d) {
  var c = d.champs || {};
  // Anti-spam : champ piège invisible rempli, ou formulaire envoyé en moins de 3 secondes → on fait semblant d’accepter
  if (c.site_web || (Number(d.duree) || 0) < 3000) return { ok: true };
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get('demandes-heure') || 0);
  if (n >= DEMANDES_MAX_HEURE) return { ok: false, erreur: 'Trop de demandes en ce moment. Appelez le 03 26 47 33 68.' };

  var t = function (k, max) { return texte_(c[k], max); };
  var nom = t('nom', 80), tel = t('tel', 40), contact = t('contact', 120);
  if (!c.consentement) return { ok: false, erreur: 'Merci de cocher la case de consentement.' };
  if (!nom) return { ok: false, erreur: 'Indiquez votre nom.' };

  var verrou = LockService.getScriptLock();
  try {
    verrou.waitLock(20000);
    var ligne, sujet, corps, repondreA = '';
    if (d.action === 'reserver') {
      if (!tel) return { ok: false, erreur: 'Indiquez votre téléphone.' };
      var n0 = ligneDe_(String(c.id || ''));
      if (!n0) return { ok: false, erreur: 'Cet instrument n’est plus en rayon.' };
      var f = feuille_(), v = f.getRange(n0, 1, 1, COLONNES.length).getValues()[0];
      var it = {}; COLONNES.forEach(function (k, i) { it[k] = v[i]; });
      if (it.statut !== 'disponible') return { ok: false, erreur: 'Désolé, cet instrument vient d’être réservé. Appelez le 03 26 47 33 68 : il sera peut-être de nouveau disponible.', deja: true };
      f.getRange(n0, COLONNES.indexOf('statut') + 1).setValue('réservé');
      viderCache_();
      ligne = ['réservation', it.nom + ' (' + it.prix + ' €)', nom, tel, ''];
      sujet = 'Réservation : ' + it.nom + ' — ' + nom;
      corps = 'Nouvelle réservation depuis le site.\n\n' +
        'Instrument : ' + it.nom + ' — ' + it.prix + ' €\n' +
        'Client : ' + nom + '\nTéléphone : ' + tel + '\n\n' +
        'L’instrument est passé en « réservé » sur le site.\n' +
        'Rappelez le client pour confirmer. S’il ne vient pas, remettez l’instrument en « disponible » dans l’Espace Mathieu.\n\n' +
        'Fiche : ' + SITE_DEMO + 'instrument.html?id=' + encodeURIComponent(it.id);
    } else if (d.action === 'partition') {
      var titre = t('titre', 200), instr = t('instrument', 80);
      if (!titre || !tel) return { ok: false, erreur: 'Indiquez la partition et votre téléphone.' };
      ligne = ['partition', '', nom, tel, titre + (instr ? ' (' + instr + ')' : '')];
      sujet = 'Commande de partition : ' + titre + ' — ' + nom;
      corps = 'Nouvelle commande de partition depuis le site.\n\n' +
        'Partition : ' + titre + '\nInstrument : ' + (instr || '—') + '\n' +
        'Client : ' + nom + '\nTéléphone : ' + tel + '\n\nRappelez le client quand elle arrive au magasin.';
    } else {
      var msg = t('message', 2000);
      if (!contact || !msg) return { ok: false, erreur: 'Indiquez un moyen de vous répondre et votre message.' };
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)) repondreA = contact;
      ligne = ['message', '', nom, contact, msg];
      sujet = 'Message du site — ' + nom;
      corps = 'Nouveau message depuis le site.\n\nDe : ' + nom + '\nContact : ' + contact + '\n\n' + msg +
        (repondreA ? '\n\n(Répondre à cet e-mail écrit directement au client.)' : '');
    }
    var fd = feuilleDemandes_();
    fd.appendRow([Utilities.formatDate(new Date(), 'Europe/Paris', 'dd/MM/yyyy HH:mm')].concat(ligne).concat([false]));
    fd.getRange(fd.getLastRow(), 7).insertCheckboxes();
    cache.put('demandes-heure', String(n + 1), 3600);
    var mail = { to: destinataire_(), subject: '[Site] ' + sujet, body: corps, name: 'Site L’Accord Parfait' };
    if (repondreA) mail.replyTo = repondreA;
    try { MailApp.sendEmail(mail); } catch (x) { /* la demande reste dans l’onglet Demandes */ }
    return { ok: true };
  } finally {
    try { verrou.releaseLock(); } catch (x) {}
  }
}

function feuilleDemandes_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var f = ss.getSheetByName(DEMANDES);
  if (!f) {
    f = ss.insertSheet(DEMANDES);
    f.getRange(1, 1, 1, COLONNES_DEMANDES.length).setValues([COLONNES_DEMANDES]).setFontWeight('bold').setBackground('#1C1A19').setFontColor('#E8B84A');
    f.setFrozenRows(1);
    f.getRange('A:G').setNumberFormat('@');
    f.setColumnWidth(3, 260); f.setColumnWidth(6, 400);
  }
  return f;
}

function destinataire_() {
  return PropertiesService.getScriptProperties().getProperty('EMAIL_MAGASIN') || Session.getEffectiveUser().getEmail();
}

// À lancer une fois depuis l’éditeur après la mise à jour : autorise l’envoi d’e-mails et vérifie l’adresse.
function testerEmail() {
  MailApp.sendEmail(destinataire_(), '[Site] Test d’envoi', 'Les demandes du site arriveront à cette adresse.');
  Logger.log('E-mail de test envoyé à ' + destinataire_() + '. Il reste ' + MailApp.getRemainingDailyQuota() + ' envois possibles aujourd’hui.');
}

function texte_(v, max) {
  var x = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').trim().slice(0, max);
  return /^[=+\-@]/.test(x) ? "'" + x : x;
}

// ───────────────────────────── Outils ─────────────────────────────

function feuille_() {
  var f = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FEUILLE);
  if (!f) throw new Error('Onglet « ' + FEUILLE + ' » introuvable : lancer installer().');
  if (f.getLastColumn() < COLONNES.length) {
    f.getRange(1, 1, 1, COLONNES.length).setValues([COLONNES]).setFontWeight('bold').setBackground('#1C1A19').setFontColor('#E8B84A');
    f.setColumnWidth(COLONNES.length, 220);
  }
  return f;
}

function lire_() {
  var v = feuille_().getDataRange().getValues();
  var tete = v.shift();
  return v.filter(function (l) { return l[0] && l[1]; }).map(function (l) {
    var it = {};
    tete.forEach(function (c, i) {
      var x = l[i];
      if (x instanceof Date) x = Utilities.formatDate(x, 'Europe/Paris', 'yyyy-MM-dd');
      it[c] = c === 'prix' ? Number(x) || 0 : String(x == null ? '' : x).trim();
    });
    return it;
  });
}

function ligneDe_(id) {
  if (!id) return 0;
  var ids = feuille_().getRange('A:A').getValues();
  for (var i = 1; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 1;
  return 0;
}

function nettoyer_(o) {
  var r = {};
  ['nom', 'marque', 'type', 'etat', 'statut', 'description'].forEach(function (k) {
    if (o[k] != null) r[k] = String(o[k]).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').trim().slice(0, k === 'description' ? 1500 : 120);
  });
  // Une cellule qui commence par = + - @ serait lue comme une formule : l’apostrophe force du texte (invisible dans le tableur)
  ['nom', 'marque', 'description'].forEach(function (k) { if (r[k] && /^[=+\-@]/.test(r[k])) r[k] = "'" + r[k]; });
  if (o.prix != null) r.prix = Math.round(Number(String(o.prix).replace(/[^\d.,]/g, '').replace(',', '.')));
  return r;
}

function identifiant_(nom) {
  var base = String(nom).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'instrument';
  return base + '-' + Math.random().toString(36).slice(2, 6);
}

function enregistrerPhoto_(base64, id) {
  var donnees = String(base64).replace(/^data:image\/\w+;base64,/, '');
  if (donnees.length > 4000000) throw new Error('Photo trop lourde.');
  var blob = Utilities.newBlob(Utilities.base64Decode(donnees), 'image/jpeg', id + '.jpg');
  var dossier = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('DOSSIER_PHOTOS'));
  var fichier = dossier.createFile(blob);
  fichier.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/thumbnail?sz=w1600&id=' + fichier.getId();
}

function viderCache_() { CacheService.getScriptCache().remove('catalogue'); }

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
