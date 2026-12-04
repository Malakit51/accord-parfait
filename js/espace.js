// Espace Mathieu : ajouter un instrument, modifier sa fiche, changer son statut, depuis le téléphone.
// Sans adresse d’API dans js/config.js, tout fonctionne en « mode démo » dans ce navigateur (localStorage).
(function () {
  'use strict';
  var CFG = window.CONFIG || {};
  var DEMO = !CFG.API_URL;
  var RAYONS = window.RAYONS || [];
  var rayon = function (nom) { return RAYONS.filter(function (r) { return r.nom === nom; })[0] || null; };
  var court = function (it) { var r = rayon(it.categorie); return (it.sous_type || (r ? r.court : it.categorie || '')) + (/^oui$/i.test(it.gaucher || '') ? ' · gaucher' : ''); };
  var ETATS = ['Neuf', 'Occasion'];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var euros = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var sansAccents = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var prixSaisi = function (v) { return Math.round(Number(String(v).replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, ''))); };
  // Quantité : exemplaires en magasin (q) et réservés (r). Fiches d’avant la quantité : 1 exemplaire.
  function stockDe(it) {
    var q = Math.max(1, Math.min(99, Math.floor(Number(it.quantite)) || 1)), rs = String(it.reserves == null ? '' : it.reserves).trim();
    var r = rs === '' ? (it.statut === 'réservé' ? q : 0) : Math.max(0, Math.min(q, Math.floor(Number(rs)) || 0));
    return { q: q, r: r };
  }
  // Un mouvement (vendu / réservé / disponible, ou nouvelle quantité) : même calcul que le script, pour afficher tout de suite
  function mouvement(it, statut, quantite, resa) {
    var s = stockDe(it), st = it.statut;
    if (quantite >= 1) { if (st === 'vendu') { st = 'disponible'; s.r = 0; } s.q = Math.min(99, quantite); s.r = Math.min(s.r, s.q); }
    if (statut === 'vendu' && st !== 'vendu') {
      if (s.q > 1) { if (s.r > 0 && (resa || s.r >= s.q)) s.r--; s.q--; } else { st = 'vendu'; s.r = 0; }
    } else if (statut === 'réservé') { if (st === 'vendu') { st = 'disponible'; s.r = 0; } if (s.r < s.q) s.r++; }
    else if (statut === 'disponible') { if (st === 'vendu') { st = 'disponible'; s.r = 0; } else if (s.r > 0) s.r--; }
    if (st !== 'vendu') st = s.r >= s.q ? 'réservé' : 'disponible';
    return { quantite: s.q, reserves: s.r, statut: st, date_vendu: st === 'vendu' ? (it.statut === 'vendu' && it.date_vendu || new Date().toISOString().slice(0, 10)) : '' };
  }
  var ls = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
  };

  // ───────────── Accès aux données ─────────────
  var CLE_DEMO = 'ap-demo-stock-v' + window.STOCK_DEMO_VERSION;
  function stockDemo() {
    var s = ls.get(CLE_DEMO);
    if (!s) { s = JSON.parse(JSON.stringify(window.STOCK_DEMO || [])); ls.set(CLE_DEMO, s); }
    return s;
  }
  function apiDemo(action, d) {
    return new Promise(function (ok) {
      setTimeout(function () {
        if (d.code !== '123456') return ok({ ok: false, erreur: 'Code incorrect (mode démo : 123456).', code: 'refuse' });
        var s = stockDemo(), i;
        if (action === 'connexion') return ok({ ok: true });
        if (action === 'stock') return ok({ ok: true, items: s });
        if (action === 'bilan') return ok(window.Bilan.demo(s));
        if (action === 'demandes') return ok({ ok: true, items: ls.get('ap-demo-demandes') || [] });
        if (action === 'reglages') {
          if (d.infos) { var inf = window.InfosSite.completer(Object.assign(window.InfosSite.lire(), d.infos)); window.InfosSite.memoriser(inf); return ok({ ok: true, infos: inf }); }
          return ok({ ok: true, infos: window.InfosSite.lire() });
        }
        if (action === 'avis') {  // même clé que le site de ce navigateur (js/infos.js) : l’accueil suit
          if (d.liste) { ls.set('ap-demo-avis', d.liste); return ok({ ok: true, avis: d.liste }); }
          return ok({ ok: true, avis: ls.get('ap-demo-avis') });
        }
        if (action === 'supprimerDemandes') {
          var lignes = (d.items || []).map(function (y) { return y.ligne; });
          ls.set('ap-demo-demandes', (ls.get('ap-demo-demandes') || []).filter(function (y) { return lignes.indexOf(y.ligne) === -1; }));
          return ok({ ok: true, n: lignes.length });
        }
        if (action === 'prolonger') {  // démo : une durée de plus, sans le report à la fermeture du script
          var dp = ls.get('ap-demo-demandes') || [], x = dp.filter(function (y) { return y.ligne === d.ligne; })[0];
          if (!x || !x.garde_jusqu_au) return ok({ ok: false, erreur: 'Demande introuvable.' });
          var h = { '24 h': 24, '48 h': 48, '3 jours': 72, '1 semaine': 168 }[(window.InfosSite ? window.InfosSite.lire() : {}).duree_reservation] || 48;
          var base = Math.max(Date.now(), new Date(x.garde_jusqu_au.replace(' ', 'T')).getTime()), n = new Date(base + h * 3600e3);
          var dd = function (v) { return ('0' + v).slice(-2); };
          x.garde_jusqu_au = n.getFullYear() + '-' + dd(n.getMonth() + 1) + '-' + dd(n.getDate()) + ' 19:00'; x.fin_reservation = '';
          ls.set('ap-demo-demandes', dp); return ok({ ok: true, garde_jusqu_au: x.garde_jusqu_au, fin_reservation: '' });
        }
        if (action === 'traiter') { var dm = ls.get('ap-demo-demandes') || []; dm.forEach(function (x) { if (x.ligne === d.ligne) x.traitee = !!d.traitee; }); ls.set('ap-demo-demandes', dm); return ok({ ok: true }); }
        if (action === 'ajouter') {
          var it = d.item;
          it.id = sansAccents(it.nom).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + Math.random().toString(36).slice(2, 6);
          it.statut = 'disponible'; it.quantite = it.quantite || 1; it.reserves = 0; it.date_ajout = new Date().toISOString().slice(0, 10); it.photo = d.photo || '';
          s.unshift(it);
          if (!ls.set(CLE_DEMO, s)) { s.shift(); return ok({ ok: false, erreur: 'Mémoire du téléphone pleine (mode démo).' }); }
          return ok({ ok: true, item: it });
        }
        for (i = 0; i < s.length; i++) if (s[i].id === d.id) break;
        if (i === s.length) return ok({ ok: false, erreur: 'Instrument introuvable.' });
        if (action === 'modifier') {
          var ch = d.champs || {}, stk = ch.statut || ch.quantite ? mouvement(s[i], ch.statut, ch.quantite, d.reservation) : null;
          Object.keys(ch).forEach(function (k) { if (k !== 'statut' && k !== 'quantite') s[i][k] = ch[k]; });
          if (stk) Object.assign(s[i], stk);
          if (d.photo) s[i].photo = d.photo; ls.set(CLE_DEMO, s); return ok({ ok: true, photo: s[i].photo, stock: stk });
        }
        if (action === 'photoPrincipale') { var l2 = photosDe(s[i]), k2 = l2.indexOf(d.url); if (k2 < 0) return ok({ ok: false, erreur: 'Photo introuvable.' }); l2[k2] = s[i].photo; s[i].photo = d.url; s[i].photos = l2.join('\n'); ls.set(CLE_DEMO, s); return ok({ ok: true, photo: d.url, photos: l2 }); }
        if (action === 'supprimer') { s.splice(i, 1); ls.set(CLE_DEMO, s); return ok({ ok: true }); }
        if (action === 'ajouterPhoto') { var l = photosDe(s[i]).concat([d.photo]); s[i].photos = l.join('\n'); if (!ls.set(CLE_DEMO, s)) return ok({ ok: false, erreur: 'Mémoire du téléphone pleine (mode démo).' }); return ok({ ok: true, url: d.photo, photos: l }); }
        if (action === 'retirerPhoto') { var r2 = photosDe(s[i]).filter(function (u) { return u !== d.url; }); s[i].photos = r2.join('\n'); ls.set(CLE_DEMO, s); return ok({ ok: true, photos: r2 }); }
        ok({ ok: false, erreur: 'Action inconnue' });
      }, 350);
    });
  }
  function api(action, d) {
    d = d || {}; d.action = action; d.code = code;
    if (d.id) touches[d.id] = 1;  // changé par Mathieu pendant le chargement : on garde sa version
    if (DEMO) return apiDemo(action, d);
    return fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, erreur: 'Pas de connexion. Vérifiez le réseau et réessayez.' }; })
      .then(function (r) {
        if (r && r.code === 'refuse') { oublierCode(); router(); }
        return r;
      });
  }

  // ───────────── Photos supplémentaires (facultatives) ─────────────
  function photosDe(it) {
    var p = it && it.photos;
    if (Array.isArray(p)) return p;
    return String(p || '').split(/\s*\n\s*/).filter(Boolean);
  }
  // Réduit une photo (sans recadrage) : moins de données mobiles, envoi plus rapide
  function reduireFichier(fichier, max, qualite) {
    return new Promise(function (ok, ko) {
      var url = URL.createObjectURL(fichier), img = new Image();
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', qualite));
      };
      img.onerror = function () { URL.revokeObjectURL(url); ko(new Error('photo')); };
      img.src = url;
    });
  }
  function vignettes(zone, liste, retirer, principale) {
    zone.innerHTML = liste.map(function (u, i) {
      return '<div class="vignette-plus"><img src="' + esc(u) + '" alt="Photo ' + (i + 2) + '" loading="lazy">' +
        (principale ? '<button type="button" class="principale" data-i="' + i + '" aria-label="Mettre la photo ' + (i + 2) + ' en photo principale" title="Photo principale">★</button>' : '') +
        '<button type="button" class="retirer" data-i="' + i + '" aria-label="Retirer la photo ' + (i + 2) + '">×</button></div>';
    }).join('');
    zone.onclick = function (e) {
      var b = e.target.closest('.retirer'); if (b) return retirer(+b.dataset.i);
      var p = e.target.closest('.principale'); if (p && principale) principale(+p.dataset.i);
    };
  }
  // Envoie les photos une par une, en affichant la progression
  function envoyerPhotos(id, liste, progression) {
    var echecs = 0, faites = [];
    return liste.reduce(function (p, photo, i) {
      return p.then(function () {
        progression(i + 1, liste.length);
        return api('ajouterPhoto', { id: id, photo: photo }).then(function (r) { if (r.ok) faites = r.photos; else echecs++; });
      });
    }, Promise.resolve()).then(function () { return { echecs: echecs, photos: faites }; });
  }

  // ───────────── Code d’accès ─────────────
  var code = null;
  try { code = localStorage.getItem('ap-code') || sessionStorage.getItem('ap-code'); } catch (e) {}
  function oublierCode() { code = null; ls.del('ap-code'); }

  // ───────────── Navigation ─────────────
  var STOCK = [], charge = false, onglet = 'disponible', filtreType = '', edition = null;
  function montrer(id) {
    $$('.vue').forEach(function (v) { v.hidden = v.id !== id; });
    window.scrollTo(0, 0);
  }
  function router() {
    var sc = $('#secours'); if (sc) sc.hidden = true;
    fermerPanneau();
    var reg = $('#entete-reglages'), h0 = location.hash.replace('#', '');
    reg.hidden = !code;
    if (h0 === 'parametres' || h0 === 'avis') reg.setAttribute('aria-current', 'page'); else reg.removeAttribute('aria-current');
    var aide = $('#entete-aide'); aide.hidden = !code;
    if (h0 === 'aide' || h0.indexOf('aide/') === 0) aide.setAttribute('aria-current', 'page'); else aide.removeAttribute('aria-current');
    if (!code) { montrer('v-connexion'); setTimeout(function () { $('#code').focus(); }, 50); return; }
    // Ce téléphone est celui de Mathieu : ses propres passages sur le site ne comptent pas dans le bilan
    if (!DEMO) try { localStorage.setItem('ap-pas-compter', '1'); } catch (x) {}
    var h = location.hash.replace('#', '');
    if (h === 'ajouter') { preparerAjout(); montrer('v-ajouter'); return; }
    if (h === 'parametres') { montrer('v-parametres'); chargerParametres(); return; }
    if (h === 'aide' || h.indexOf('aide/') === 0) { montrer('v-aide'); ouvrirAide(h.slice(5)); return; }
    if (h === 'avis') { montrer('v-avis'); window.AvisEspace.ouvrir(CTX_AVIS); return; }
    if (h === 'bilan') {
      montrer('v-bilan');
      var bilan = function () { window.Bilan.ouvrir(CTX_BILAN); };
      if (charge) bilan(); else chargerStock(bilan);
      return;
    }
    if (h === 'demandes') { montrer('v-demandes'); if (charge) chargerDemandes(); else { $('#chargement-demandes').hidden = false; chargerStock(function () {}); } return; }
    if (h.indexOf('modifier/') === 0) {
      if (!charge) { chargerStock(router); return; }
      var it = trouver(decodeURIComponent(h.slice(9)));
      if (!it) { location.hash = '#stock'; return; }
      preparerEdition(it); montrer('v-ajouter'); return;
    }
    if (h === 'ok' && dernier) { montrer('v-ok'); return; }
    montrer('v-stock');
    if (!charge) chargerStock(); else afficherListe();
  }
  window.addEventListener('hashchange', router);
  var CTX_AVIS = { api: function (a, d) { return api(a, d); }, toast: function (m) { toast(m); } };
  var CTX_BILAN = { stock: function () { return STOCK; }, demandes: function () { return DEMANDES; }, stockDe: stockDe, api: api, demo: DEMO };

  // ───────────── Connexion ─────────────
  $('#f-connexion').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = $('#code').value.trim(), err = $('#f-connexion .erreur'), b = $('#f-connexion button');
    if (!/^\d{6}$/.test(c)) { err.hidden = false; err.textContent = 'Le code fait 6 chiffres.'; return; }
    b.disabled = true; b.textContent = 'Vérification…';
    code = c;
    api('connexion').then(function (r) {
      b.disabled = false; b.textContent = 'Entrer';
      if (!r.ok) { code = null; err.hidden = false; err.textContent = r.erreur; $('#code').select(); return; }
      err.hidden = true; $('#code').value = '';
      try { ($('#rester').checked ? localStorage : sessionStorage).setItem('ap-code', c); } catch (x) {}
      if (!location.hash || location.hash === '#ok') location.hash = '#stock'; else router();
    });
  });
  $('#deconnexion').addEventListener('click', function () { oublierCode(); window.AvisEspace.oublier(); ls.del(CLE_COPIE); charge = false; STOCK = []; router(); });

  // ───────────── Liste ─────────────
  // Le stock s’affiche tout de suite avec la dernière copie gardée sur ce téléphone (pas les demandes
  // des clients : données personnelles), puis le tableur répond (2 à 4 s) avec stock, demandes et paramètres.
  var CLE_COPIE = 'ap-espace-stock';
  var touches = {};
  function chargerStock(suite) {
    touches = {};
    var copie = !DEMO && !charge && ls.get(CLE_COPIE);
    if (copie && copie.items) {
      window.appliquerRayons(copie.rayons) && construireRayons();
      STOCK = copie.items.map(window.categoriser); charge = true;
      if (suite) suite(); else afficherListe();
      suite = null; $('#chargement').hidden = true;  // la mise à jour se fait ensuite en silence
    } else { $('#chargement').hidden = false; $('#chargement').textContent = 'Chargement du stock…'; $('#liste').innerHTML = ''; }
    api('stock').then(function (r) {
      $('#chargement').hidden = true;
      if (!r.ok) { if (code) toast(r.erreur); return; }
      if (window.appliquerRayons(r.rayons)) construireRayons(); // rayons modifiés dans le tableur
      // Rien n’a changé depuis la copie : on ne touche pas à l’écran
      var pareil = copie && copie.items && JSON.stringify(copie.items) === JSON.stringify(r.items) && JSON.stringify(copie.rayons) === JSON.stringify(r.rayons);
      // Mise à jour des fiches déjà affichées (sans les remplacer : une fiche ouverte reste la même)
      var avant = {}; STOCK.forEach(function (it) { avant[it.id] = it; });
      STOCK = r.items.map(function (x) { x = window.categoriser(x); return avant[x.id] ? (touches[x.id] ? avant[x.id] : Object.assign(avant[x.id], x)) : x; });
      charge = true;
      if (!DEMO) ls.set(CLE_COPIE, { items: r.items, rayons: r.rayons });
      if (r.demandes) { DEMANDES = r.demandes; $('#chargement-demandes').hidden = true; afficherDemandes(); } else chargerDemandes(true);
      if (r.infos) { var inf = IS.completer(r.infos); if (!DEMO) IS.memoriser(inf); resumeParam(inf); }
      if (suite) suite();
      else if (!pareil && !$('#v-stock').hidden) { afficherListe(); if (courant && !$('#panneau').hidden) majStatut(); }
    });
  }
  function parDate(a, b) { return a.date_ajout < b.date_ajout ? 1 : a.date_ajout > b.date_ajout ? -1 : 0; }
  function afficherListe() {
    var q = sansAccents($('#cherche').value).trim(), etat = $('#f-etat').value, tri = $('#f-tri').value;
    function filtre(it, sauf) {
      return (sauf === 'statut' || it.statut === onglet) &&
        (sauf === 'type' || !filtreType || it.categorie === filtreType) &&
        (!etat || it.etat === etat) &&
        (!q || sansAccents(it.nom + ' ' + it.marque + ' ' + it.categorie + ' ' + it.sous_type).indexOf(q) !== -1);
    }
    // Onglets de statut, avec le nombre d’instruments selon les autres filtres
    $$('#onglets button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.v === onglet));
      $('.n', b).textContent = STOCK.filter(function (it) { return filtre(it, 'statut') && it.statut === b.dataset.v; }).length;
    });
    // Rayons : seulement ceux qui ont des instruments
    var types = RAYONS.filter(function (r) { return STOCK.some(function (it) { return it.categorie === r.nom; }); });
    $('#f-types').innerHTML = [null].concat(types).map(function (r) {
      var t = r ? r.nom : '';
      var n = STOCK.filter(function (it) { return filtre(it, 'type') && (!t || it.categorie === t); }).length;
      return '<button type="button" data-v="' + esc(t) + '" aria-pressed="' + (filtreType === t) + '">' + (r ? esc(r.court) : 'Tous') + ' <span class="n">' + n + '</span></button>';
    }).join('');
    var l = STOCK.filter(function (it) { return filtre(it); });
    l.sort(tri === 'asc' ? function (a, b) { return a.prix - b.prix; } :
      tri === 'desc' ? function (a, b) { return b.prix - a.prix; } :
      tri === 'nom' ? function (a, b) { return sansAccents(a.nom) < sansAccents(b.nom) ? -1 : 1; } :
      tri === 'ancien' ? function (a, b) { return -parDate(a, b); } : parDate);
    $('#f-compte').textContent = l.length + (l.length > 1 ? ' instruments' : ' instrument');
    // Valeur du rayon sur le lien « Mon bilan »
    var valeur = 0; STOCK.forEach(function (it) { if (it.statut !== 'vendu') valeur += stockDe(it).q * (Number(it.prix) || 0); });
    $('#valeur-bilan').textContent = euros(valeur) + ' en rayon';
    $('#liste').innerHTML = l.map(function (it) {
      return '<li><button type="button" class="ligne" data-id="' + esc(it.id) + '">' +
        '<span class="mini' + (it.photo ? '' : ' sans-photo') + '">' + (it.photo ? '<img src="' + esc(String(it.photo).replace(/(\/1)\.jpg$/, '$1-640.jpg').replace(/([?&]sz=)w\d+/, '$1w320')) + '" alt="" loading="lazy">' : '') + '</span>' +
        '<span class="txt"><strong>' + esc(it.nom) + '</strong><span>' + euros(it.prix) + ' · ' + esc(court(it)) + ' · ' + esc(it.etat) +
        (photosDe(it).length ? ' · ' + (photosDe(it).length + 1) + ' photos' : '') + texteStock(it, ' · ') + '</span></span>' +
        '<span class="pastille s-' + sansAccents(it.statut) + '">' + esc(it.statut) + '</span></button></li>';
    }).join('');
    $('#vide-liste').hidden = l.length !== 0;
  }
  // « 3 en stock, dont 1 réservé » (seulement s’il y a plusieurs exemplaires)
  function texteStock(it, avant) {
    var s = stockDe(it);
    if (s.q < 2 || it.statut === 'vendu') return '';
    return avant + s.q + ' en stock' + (s.r ? ', dont ' + s.r + ' réservé' + (s.r > 1 ? 's' : '') : '');
  }
  $('#onglets').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { onglet = b.dataset.v; afficherListe(); } });
  $('#f-types').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { filtreType = b.dataset.v; afficherListe(); } });
  $('#f-etat').addEventListener('change', afficherListe);
  $('#f-tri').addEventListener('change', afficherListe);
  $('#cherche').addEventListener('input', afficherListe);
  $('#liste').addEventListener('click', function (e) { var b = e.target.closest('.ligne'); if (b) ouvrirPanneau(b.dataset.id); });

  // ───────────── Demandes des clients ─────────────
  var DEMANDES = [], ongletDemandes = 'a-traiter';
  var NOMS_TYPES = { 'réservation': 'Réservation', 'commande': 'Commande', 'partition': 'Partition', 'message': 'Message' };
  function chargerDemandes(silencieux) {
    if (!silencieux) { $('#chargement-demandes').hidden = false; }
    api('demandes').then(function (r) {
      $('#chargement-demandes').hidden = true;
      if (!r.ok) { if (!silencieux && code) toast(r.erreur); return; }
      DEMANDES = r.items || []; afficherDemandes();
    });
  }
  function telephone(c) { var t = String(c || '').replace(/[^\d+]/g, ''); return t.length >= 9 ? t : ''; }
  // Réservations en ligne : « gardé jusqu’au … » (aaaa-mm-jj hh:mm, heure de Paris), remise en vente automatique
  var JOURS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function jourIso(t) { return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function quand(e) {
    var j = e.slice(0, 10), h = +e.slice(11, 13) + ' h' + (e.slice(14, 16) === '00' ? '' : ' ' + e.slice(14, 16));
    var auj = new Date(), dem = new Date(auj.getTime() + 864e5);
    if (j === jourIso(auj)) return 'aujourd’hui à ' + h;
    if (j === jourIso(dem)) return 'demain à ' + h;
    var t = new Date(+j.slice(0, 4), +j.slice(5, 7) - 1, +j.slice(8, 10));
    return JOURS_FR[t.getDay()] + ' ' + (t.getDate() === 1 ? '1er' : t.getDate()) + ' ' + MOIS_FR[t.getMonth()] + ' à ' + h;
  }
  function blocGarde(d) {
    var e = d.garde_jusqu_au || '', fin = d.fin_reservation || '';
    if (d.type !== 'réservation' || !e) return '';
    if (!fin) {
      var bientot = e.slice(0, 10) <= jourIso(new Date(Date.now() + 864e5));
      return '<p class="d-garde' + (bientot ? ' bientot' : '') + '">Gardé jusqu’' + (/^(aujourd|demain)/.test(quand(e)) ? 'à ' : 'au ') + esc(quand(e)) +
        '<span class="d-garde-aide">Sans nouvelles, remis en vente tout seul.</span></p>';
    }
    return '<p class="d-garde ' + (fin.indexOf('Expirée') === 0 ? 'expiree' : 'close') + '">' + esc(fin) + '</p>';
  }
  // Une réservation en ligne encore en cours ne se supprime pas (l’instrument resterait réservé)
  function enCours(d) { return d.type === 'réservation' && !!d.garde_jusqu_au && !d.fin_reservation; }
  function boutonProlonger(d) {
    if (d.type !== 'réservation' || !d.garde_jusqu_au) return '';
    if (!d.fin_reservation) return '<button type="button" class="btn btn-clair d-prolonger">Prolonger</button>';
    return d.fin_reservation.indexOf('Expirée') === 0 ? '<button type="button" class="btn btn-clair d-prolonger">Garder quand même</button>' : '';
  }
  function courriel(c) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(c || '').trim()) ? String(c).trim() : ''; }
  function afficherDemandes() {
    var aTraiter = DEMANDES.filter(function (d) { return !d.traitee; });
    var nb = $('#nb-demandes'); nb.hidden = !aTraiter.length; nb.textContent = aTraiter.length;
    $('#onglets-demandes [data-v="a-traiter"] .n').textContent = aTraiter.length;
    $('#onglets-demandes [data-v="traitees"] .n').textContent = DEMANDES.length - aTraiter.length;
    $$('#onglets-demandes button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === ongletDemandes)); });
    var l = DEMANDES.filter(function (d) { return ongletDemandes === 'traitees' ? d.traitee : !d.traitee; });
    $('#liste-demandes').innerHTML = l.map(function (d) {
      var tel = telephone(d.contact), mail = courriel(d.contact);
      var it = d.id_instrument ? trouver(d.id_instrument) : null;
      return '<li class="card demande" data-ligne="' + d.ligne + '">' +
        '<div class="d-tete"><span class="pastille d-' + sansAccents(d.type) + '">' + esc(NOMS_TYPES[d.type] || d.type) + '</span>' +
          (d.type === 'réservation' && /^Expirée/.test(d.fin_reservation || '') ? '<span class="pastille d-expiree">Expirée</span>' : '') +
          '<span class="d-date">' + esc(d.date) + '</span></div>' +
        '<strong class="d-nom">' + esc(d.nom) + '</strong>' +
        (d.instrument ? '<p class="d-objet">' + esc(d.instrument) + '</p>' : '') +
        (d.message ? '<p class="d-texte">' + esc(d.message) + '</p>' : '') +
        '<p class="d-contact">' + esc(d.contact) + '</p>' + blocGarde(d) +
        '<div class="d-actions">' +
          (tel ? '<a class="btn btn-rouge" href="tel:' + esc(tel) + '">Appeler</a>' : '') +
          (mail ? '<a class="btn btn-noir" href="mailto:' + esc(mail) + '">Écrire</a>' : '') +
          boutonProlonger(d) +
          (it && it.statut !== 'vendu' && stockDe(it).r > 0 && !/^Expirée/.test(d.fin_reservation || '') && !(d.garde_jusqu_au && d.fin_reservation) ? '<button type="button" class="btn btn-clair d-remettre" data-id="' + esc(it.id) + '">Remettre en vente</button>' : '') +
          '<button type="button" class="btn btn-clair d-traiter">' + (d.traitee ? 'Remettre à traiter' : 'Traitée ✓') + '</button>' +
          (enCours(d) ? '' : '<button type="button" class="btn btn-clair d-supprimer">Supprimer</button>') +
        '</div></li>';
    }).join('');
    $('#vide-demandes').hidden = l.length !== 0;
    var aVider = ongletDemandes === 'traitees' ? l.filter(function (d) { return !enCours(d); }) : [];
    $('#vider-traitees').hidden = aVider.length < 2;
    $('#vider-traitees button').textContent = 'Supprimer les ' + aVider.length + ' demandes traitées';
  }
  function supprimerDemandes(liste, texte) {
    if (!liste.length || !confirm(texte + '\n\nLe nom et les coordonnées du client seront effacés. Ça ne s’annule pas.')) return;
    var avant = DEMANDES.slice();
    DEMANDES = DEMANDES.filter(function (x) { return liste.indexOf(x) === -1; }); afficherDemandes();
    api('supprimerDemandes', { items: liste.map(function (x) { return { ligne: x.ligne, date: x.date }; }) }).then(function (r) {
      if (!r.ok) { DEMANDES = avant; afficherDemandes(); toast(r.erreur); return; }
      if (r.refusees) { toast('Certaines demandes n’ont pas pu être supprimées : rechargez la liste.'); chargerDemandes(true); return; }
      toast(r.n > 1 ? r.n + ' demandes supprimées.' : 'Demande supprimée.');
    });
  }
  $('#vider-traitees button').addEventListener('click', function () {
    var l = DEMANDES.filter(function (d) { return d.traitee && !enCours(d); });
    supprimerDemandes(l, 'Supprimer les ' + l.length + ' demandes traitées ?');
  });
  $('#onglets-demandes').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { ongletDemandes = b.dataset.v; afficherDemandes(); } });
  $('#liste-demandes').addEventListener('click', function (e) {
    var li = e.target.closest('.demande'); if (!li) return;
    var d = DEMANDES.filter(function (x) { return String(x.ligne) === li.dataset.ligne; })[0]; if (!d) return;
    if (e.target.closest('.d-traiter')) {
      var avant = d.traitee; d.traitee = !avant; afficherDemandes();
      api('traiter', { ligne: d.ligne, date: d.date, traitee: d.traitee }).then(function (r) {
        if (!r.ok) { d.traitee = avant; afficherDemandes(); toast(r.erreur); return; }
        toast(d.traitee ? 'Demande traitée.' : 'Demande remise à traiter.');
      });
    }
    if (e.target.closest('.d-supprimer')) { supprimerDemandes([d], 'Supprimer la demande de ' + d.nom + ' ?'); return; }
    var bP = e.target.closest('.d-prolonger');
    if (bP) {
      bP.disabled = true; bP.textContent = 'Un instant…';
      api('prolonger', { ligne: d.ligne, date: d.date }).then(function (r) {
        if (!r.ok) { afficherDemandes(); toast(r.erreur); return; }
        d.garde_jusqu_au = r.garde_jusqu_au; d.fin_reservation = '';
        var it2 = r.stock && trouver(r.id); if (it2) Object.assign(it2, r.stock);
        afficherDemandes(); toast('Gardé jusqu’' + (/^(aujourd|demain)/.test(quand(r.garde_jusqu_au)) ? 'à ' : 'au ') + quand(r.garde_jusqu_au) + '.');
      });
    }
    var bR = e.target.closest('.d-remettre');
    if (bR) {
      var it = trouver(bR.dataset.id); if (!it) return;
      if (!confirm('Remettre « ' + it.nom + ' » en vente sur le site ?' + (stockDe(it).q > 1 ? '\n\n(Une réservation de moins.)' : ''))) return;
      var avantR = { statut: it.statut, reserves: it.reserves, quantite: it.quantite, date_vendu: it.date_vendu };
      Object.assign(it, mouvement(it, 'disponible')); afficherDemandes();
      api('modifier', { id: it.id, champs: { statut: 'disponible' } }).then(function (r) {
        if (!r.ok) { Object.assign(it, avantR); afficherDemandes(); toast(r.erreur); return; }
        if (r.stock) Object.assign(it, r.stock);
        if (d.garde_jusqu_au && !d.fin_reservation) d.fin_reservation = 'Remis en vente à la main';
        afficherDemandes(); toast('De nouveau disponible sur le site.');
      });
    }
  });

  // ───────────── Panneau d’un instrument ─────────────
  var courant = null;
  var AIDES = {
    'disponible': 'Visible sur le site, les clients peuvent le réserver.',
    'réservé': 'Visible sur le site avec la mention « Réservé ». Repassez-le en « Disponible » si le client ne vient pas.',
    'vendu': 'Neuf : affiché encore 30 jours avec la mention « Vendu » (un client peut demander le même), puis retiré tout seul. Occasion : retirée du site tout de suite. Il reste dans l’onglet « Vendus ».',
    'plusieurs': 'Un bouton = un exemplaire. « Vendu −1 » : vendu au magasin. « Réservé +1 » : mis de côté pour un client (téléphone). Quand il n’en reste qu’un, les boutons habituels reviennent.'
  };
  function trouver(id) { return STOCK.filter(function (x) { return x.id === id; })[0]; }
  function ouvrirPanneau(id) {
    courant = trouver(id); if (!courant) return;
    var img = $('#p-img'); img.hidden = !courant.photo; if (courant.photo) img.src = courant.photo;
    $('#p-nom').textContent = courant.nom;
    $('#p-infos').textContent = courant.categorie + (courant.sous_type ? ' (' + courant.sous_type + ')' : '') + (/^oui$/i.test(courant.gaucher || '') ? ' · gaucher' : '') + ' · ' + courant.etat + ' · ajouté le ' + courant.date_ajout.split('-').reverse().join('/');
    $('#p-prix-champ').value = courant.prix;
    $('#p-voir').href = 'instrument.html?id=' + encodeURIComponent(courant.id);
    if (window.Partage && courant.photo) Partage.preparer(courant.photo);
    $('#p-modifier').href = '#modifier/' + encodeURIComponent(courant.id);
    majStatut();
    $('#panneau').hidden = false; $('#panneau-fond').hidden = false;
    document.body.classList.add('fige');
    $('#p-fermer').focus();
  }
  function majStatut() {
    var s = stockDe(courant), plusieurs = s.q > 1 && courant.statut !== 'vendu';
    $('#p-statuts').hidden = plusieurs; $('#p-stock').hidden = !plusieurs;
    $('#p-k-statut').textContent = plusieurs ? 'Stock' : 'Statut';
    $$('#p-statuts button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === courant.statut); });
    if (plusieurs) {
      $('#p-stock-txt').innerHTML = '<strong>' + (s.q - s.r) + '</strong> disponible' + (s.q - s.r > 1 ? 's' : '') + ' sur ' + s.q + ' en magasin' + (s.r ? ' · ' + s.r + ' réservé' + (s.r > 1 ? 's' : '') : '');
      var b = $$('#p-mouv button');
      b[0].hidden = s.r >= s.q; b[1].hidden = s.r >= s.q;   // tout est réservé : on ne vend ou réserve qu’une réservation
      b[2].hidden = !s.r; b[3].hidden = !s.r;
    }
    $('#p-aide').textContent = plusieurs ? AIDES.plusieurs : AIDES[courant.statut] || '';
    $('#p-voir').hidden = courant.statut === 'vendu';
    $('#p-partager').hidden = courant.statut === 'vendu' || !window.Partage;
  }
  function fermerPanneau() {
    $('#panneau').hidden = true; $('#panneau-fond').hidden = true;
    document.body.classList.remove('fige'); courant = null;
  }
  $('#p-fermer').addEventListener('click', fermerPanneau);
  $('#panneau-fond').addEventListener('click', fermerPanneau);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && courant) fermerPanneau(); });

  // Statut (1 exemplaire) ou mouvement d’un exemplaire (plusieurs) : affiché tout de suite, puis confirmé par le tableur
  function changerStatut(apres, resa) {
    var it = courant; if (!it) return;
    var avant = { statut: it.statut, reserves: it.reserves, quantite: it.quantite, date_vendu: it.date_vendu };
    var q0 = stockDe(it).q;
    Object.assign(it, mouvement(it, apres, 0, resa)); majStatut(); afficherListe();
    var d = { id: it.id, champs: { statut: apres } }; if (resa) d.reservation = true;
    api('modifier', d).then(function (r) {
      if (!r.ok) { Object.assign(it, avant); if (courant === it) majStatut(); afficherListe(); toast(r.erreur); return; }
      if (r.stock) { Object.assign(it, r.stock); if (courant === it) majStatut(); afficherListe(); }
      var s = stockDe(it);
      toast(q0 > 1 ? (apres === 'vendu' ? 'Vendu : il en reste ' + s.q + '.' : apres === 'réservé' ? 'Un exemplaire réservé.' : 'Réservation annulée : de nouveau disponible.') :
        it.statut === 'vendu' ? (it.etat === 'Occasion' ? 'Vendu : retiré du site.' : 'Vendu : affiché « Vendu » 30 jours, puis retiré.') : it.statut === 'réservé' ? 'Marqué réservé.' : 'De nouveau disponible.');
    });
  }
  $('#p-statuts').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !courant || b.dataset.v === courant.statut) return;
    changerStatut(b.dataset.v);
  });
  $('#p-mouv').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !courant) return;
    changerStatut(b.dataset.v, !!b.dataset.resa);
  });
  $('#f-prix').addEventListener('submit', function (e) {
    e.preventDefault();
    var it = courant, p = prixSaisi($('#p-prix-champ').value);
    if (!(p > 0)) { toast('Prix invalide.'); return; }
    if (p === it.prix) { fermerPanneau(); return; }
    var avant = it.prix; it.prix = p; afficherListe();
    api('modifier', { id: it.id, champs: { prix: p } }).then(function (r) {
      if (!r.ok) { it.prix = avant; afficherListe(); toast(r.erreur); return; }
      toast('Prix enregistré : ' + euros(p)); fermerPanneau();
    });
  });
  $('#p-suppr').addEventListener('click', function () {
    var it = courant;
    if (!confirm('Supprimer définitivement « ' + it.nom + ' » ?\n\nS’il a été vendu, choisissez plutôt « Vendu ».')) return;
    api('supprimer', { id: it.id }).then(function (r) {
      if (!r.ok) { toast(r.erreur); return; }
      STOCK = STOCK.filter(function (x) { return x !== it; }); fermerPanneau(); afficherListe(); toast('Supprimé.');
    });
  });

  // ───────────── Ajout ─────────────
  var dernier = null, extras = [];
  function choix(id, valeurs, nom) {
    $(id).innerHTML = valeurs.map(function (v) {
      return '<label><input type="radio" name="' + nom + '" value="' + esc(v) + '"><span>' + esc(v) + '</span></label>';
    }).join('');
  }
  // Rayons : liste de l’onglet « Rayons » du tableur (reconstruite si elle change, en gardant le choix en cours)
  function construireRayons() {
    var avant = ($('#f-ajout input[name=categorie]:checked') || {}).value, sous = ($('#f-ajout input[name=sous_type]:checked') || {}).value;
    $('#choix-type').innerHTML = RAYONS.map(function (r) {
      return '<label><input type="radio" name="categorie" value="' + esc(r.nom) + '"' + (r.nom === avant ? ' checked' : '') + '><span>' + esc(r.court) + '</span></label>';
    }).join('');
    majSous(sous || '');
  }
  // Sous-type : seulement pour les rayons qui en ont (folk, classiques, amplis…). Obligatoire dans ce cas.
  function majSous(valeur) {
    var cat = ($('#f-ajout input[name=categorie]:checked') || {}).value, r = rayon(cat), opts = r && r.sous ? r.sous : [];
    $('#f-sous').hidden = !opts.length;
    $('#f-gaucher').hidden = !(r && r.gaucher);
    $('#lib-sous').textContent = r && r.sousNom ? r.sousNom : 'Type';
    $('#choix-sous').className = 'choix' + (opts.length === 2 ? ' choix-2' : '');
    $('#choix-sous').innerHTML = opts.map(function (o) {
      return '<label><input type="radio" name="sous_type" value="' + esc(o) + '"' + (o === valeur ? ' checked' : '') + '><span>' + esc(o) + '</span></label>';
    }).join('');
  }
  construireRayons();
  $('#choix-type').addEventListener('change', function () {
    majSous('');
    // Partitions : toujours neuves
    var r = rayon(($('#f-ajout input[name=categorie]:checked') || {}).value), neuf = $('#f-ajout input[name=etat][value="Neuf"]');
    if (r && r.slug === 'partitions' && neuf) neuf.checked = true;
  });
  choix('#choix-etat', ETATS, 'etat');
  function marques() {
    var marques = {};
    (STOCK.length ? STOCK : (window.STOCK_DEMO || [])).forEach(function (it) { if (it.marque) marques[it.marque] = 1; });
    $('#marques').innerHTML = Object.keys(marques).sort().map(function (m) { return '<option value="' + esc(m) + '">'; }).join('');
  }
  function preparerAjout() {
    var etait = edition; edition = null;
    if (etait) viderAjout();
    marques();
    $('#a-titre').textContent = 'Nouvel instrument';
    $('#lib-modele').textContent = 'Modèle *';
    $('#btn-ajout').textContent = 'Mettre en rayon';
    $('#lib-quantite').textContent = 'Quantité reçue';
    $('#a-photos-aide').textContent = 'Dos, tête, détails, défauts d’une occasion… jusqu’à 15 photos. Elles apparaissent sur la fiche, après la photo principale.';
  }
  // Édition : même formulaire que l’ajout, prérempli. Les photos supplémentaires sont modifiées tout de suite.
  function preparerEdition(it) {
    viderAjout(); edition = it; marques();
    $('#a-titre').textContent = 'Modifier la fiche';
    $('#lib-modele').textContent = 'Nom de l’annonce *';
    $('#btn-ajout').textContent = 'Enregistrer les modifications';
    $('#a-photos-aide').textContent = '★ : en faire la photo principale. × : retirer. Les changements de photos sont enregistrés tout de suite.';
    $$('#f-ajout input[name=categorie]').forEach(function (x) { x.checked = x.value === it.categorie; });
    majSous(it.sous_type || '');
    $('#gaucher').checked = /^oui$/i.test(it.gaucher || '');
    var e = $('#f-ajout input[name=etat][value="' + it.etat + '"]'); if (e) e.checked = true;
    $('#marque').value = it.marque || ''; $('#modele').value = it.nom || '';
    $('#prix').value = it.prix || ''; $('#desc').value = it.description || '';
    $('#lib-quantite').textContent = it.statut === 'vendu' ? 'Nouvel arrivage' : 'Quantité en magasin';
    $('#quantite').value = it.statut === 'vendu' ? '' : stockDe(it).q;
    if (it.photo) { $('#photo-actuelle').src = it.photo; $('#photo-actuelle').hidden = false; $('#photo-vide').hidden = true; }
    $('#lib-camera').textContent = 'Remplacer';
    majExtras();
  }
  function viderAjout() {
    $('#f-ajout').reset(); majSous(''); aPhoto = false; recadreur.vider(); extras = []; majExtras();
    $('#toile').hidden = true; $('#outils-photo').hidden = true; $('#photo-vide').hidden = false;
    $('#photo-actuelle').hidden = true; $('#photo-actuelle').removeAttribute('src'); $('#a-progression').hidden = true;
    $('#lib-camera').textContent = 'Photographier';
    $('#f-ajout .erreur').hidden = true;
  }

  // Recadrage : la photo est chargée dans un cadre 4:3 (js/recadrage.js), Mathieu ajuste
  // (glisser, pincer, pivoter), et c’est le cadre qui est envoyé, réduit (moins de données mobiles).
  var recadreur = window.Recadrage($('#toile'), majZoom);
  var aPhoto = false;
  function majZoom() {
    var e = recadreur.etat(), t = Math.log(e.z / e.zMin) / Math.log(e.zMax / e.zMin);
    $('#zoom').value = Math.round(100 * Math.max(0, Math.min(1, t)));
  }
  $('#zoom').addEventListener('input', function () {
    var e = recadreur.etat();
    recadreur.zoom(e.zMin * Math.pow(e.zMax / e.zMin, this.value / 100));
  });
  $('#pivoter').addEventListener('click', function () { recadreur.pivoter(); });
  $('#recentrer').addEventListener('click', function () { recadreur.recentrer(); });
  function majExtras() {
    if (!edition) { vignettes($('#a-photos'), extras, function (i) { extras.splice(i, 1); majExtras(); }); return; }
    var it = edition;
    vignettes($('#a-photos'), photosDe(it), function (i) {
      if (!confirm('Retirer cette photo ?')) return;
      api('retirerPhoto', { id: it.id, url: photosDe(it)[i] }).then(function (r) {
        if (!r.ok) { toast(r.erreur); return; }
        it.photos = r.photos; if (edition === it) majExtras(); toast('Photo retirée.');
      });
    }, function (i) {
      api('photoPrincipale', { id: it.id, url: photosDe(it)[i] }).then(function (r) {
        if (!r.ok) { toast(r.erreur); return; }
        it.photo = r.photo; it.photos = r.photos;
        if (edition === it && !aPhoto) { $('#photo-actuelle').src = it.photo; }
        if (edition === it) majExtras();
        toast('Photo principale changée.');
      });
    });
  }
  $('#a-photos-input').addEventListener('change', function () {
    var input = this, fichiers = Array.prototype.slice.call(input.files || []);
    var dejaLa = edition ? photosDe(edition).length : extras.length;
    if (dejaLa + fichiers.length > 15) { toast('15 photos supplémentaires au maximum.'); fichiers = fichiers.slice(0, Math.max(0, 15 - dejaLa)); }
    var prets = Promise.all(fichiers.map(function (f) { return reduireFichier(f, DEMO ? 900 : 1600, DEMO ? 0.72 : 0.8).catch(function () { return null; }); }));
    if (!edition) { prets.then(function (l) { extras = extras.concat(l.filter(Boolean)); majExtras(); input.value = ''; }); return; }
    var it = edition, prog = $('#a-progression'); prog.hidden = false; prog.textContent = 'Préparation des photos…';
    prets.then(function (l) {
      return envoyerPhotos(it.id, l.filter(Boolean), function (n, t) { prog.textContent = 'Envoi de la photo ' + n + ' sur ' + t + '…'; });
    }).then(function (r) {
      input.value = ''; prog.hidden = true;
      if (r.photos.length) it.photos = r.photos;
      if (edition === it) majExtras();
      toast(r.echecs ? r.echecs + ' photo(s) non envoyée(s). Réessayez.' : 'Photos ajoutées.');
    });
  });
  function photoEnvoyee() { return aPhoto ? recadreur.exporter(DEMO ? 900 : 1600, DEMO ? 0.72 : 0.82) : null; }

  // Deux boutons : l’appareil photo directement (capture), ou la photothèque.
  function photoChoisie() {
    var input = this, f = input.files && input.files[0]; if (!f) return;
    $('#photo-vide').textContent = 'Préparation…';
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      recadreur.charger(img); URL.revokeObjectURL(url);
      aPhoto = true;
      $('#toile').hidden = false; $('#photo-vide').hidden = true; $('#outils-photo').hidden = false; $('#photo-actuelle').hidden = true;
      $('#lib-camera').textContent = 'Reprendre';
      $('#photo-vide').textContent = 'Photo de l’instrument *'; input.value = '';
    };
    img.onerror = function () {
      URL.revokeObjectURL(url); toast('Impossible de lire cette photo.');
      $('#photo-vide').textContent = 'Photo de l’instrument *'; input.value = '';
    };
    img.src = url;
  }
  $('#photo-camera').addEventListener('change', photoChoisie);
  $('#photo-galerie').addEventListener('change', photoChoisie);

  $('#f-ajout').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this, err = $('.erreur', f), b = $('#btn-ajout');
    var categorie = ($('input[name=categorie]:checked', f) || {}).value;
    var sous = ($('input[name=sous_type]:checked', f) || {}).value || '';
    var gaucher = !$('#f-gaucher').hidden && $('#gaucher').checked ? 'oui' : '';
    var etat = ($('input[name=etat]:checked', f) || {}).value;
    var marque = $('#marque').value.trim(), modele = $('#modele').value.trim(), prix = prixSaisi($('#prix').value);
    var qTxt = String($('#quantite').value).trim(), quantite = qTxt === '' && edition ? 0 : Number(qTxt || 1);
    var manque = !aPhoto && !(edition && edition.photo) ? 'Ajoutez une photo.' : !categorie ? 'Choisissez la catégorie.' : (rayon(categorie) || {}).sous && rayon(categorie).sous.length && !sous ? 'Cochez une case dans « ' + rayon(categorie).sousNom + ' ».' : !etat ? 'Neuf ou occasion ?' :
      !marque ? 'Indiquez la marque.' : !modele ? (edition ? 'Indiquez le nom de l’annonce.' : 'Indiquez le modèle.') : !(prix > 0) ? 'Indiquez le prix.' :
      quantite && !(quantite >= 1 && quantite <= 99 && quantite % 1 === 0) ? 'Quantité : un nombre entre 1 et 99.' :
      edition && quantite && quantite < stockDe(edition).r && edition.statut !== 'vendu' ? 'Quantité : il y a déjà ' + stockDe(edition).r + ' exemplaires réservés.' : '';
    if (manque) { err.hidden = false; err.textContent = manque; return; }
    err.hidden = true;
    if (edition) {
      var ch = { nom: modele, marque: marque, categorie: categorie, sous_type: sous, gaucher: gaucher, etat: etat, prix: prix, description: $('#desc').value.trim() };
      if (quantite && (edition.statut === 'vendu' || quantite !== stockDe(edition).q)) ch.quantite = quantite;
      return enregistrerEdition(edition, ch, err, b);
    }
    var nom = sansAccents(modele).indexOf(sansAccents(marque)) === 0 ? modele : marque + ' ' + modele;
    var item = { nom: nom, marque: marque, categorie: categorie, sous_type: sous, gaucher: gaucher, etat: etat, prix: prix, quantite: quantite || 1, description: $('#desc').value.trim() };
    b.disabled = true; b.textContent = 'Envoi en cours…';
    var photoLocale = photoEnvoyee();
    api('ajouter', { item: item, photo: photoLocale }).then(function (r) {
      if (r.ok && r.item) r.item.photoLocale = photoLocale;
      b.disabled = false; b.textContent = 'Mettre en rayon';
      if (!r.ok) { err.hidden = false; err.textContent = r.erreur; return; }
      var aEnvoyer = extras.slice();
      if (!aEnvoyer.length) return fini(r.item, 0);
      b.disabled = true;
      envoyerPhotos(r.item.id, aEnvoyer, function (n, t) { b.textContent = 'Envoi de la photo ' + n + ' sur ' + t + '…'; })
        .then(function (rp) {
          b.disabled = false; b.textContent = 'Mettre en rayon';
          r.item.photos = rp.photos; fini(r.item, rp.echecs);
        });
    });
  });
  function enregistrerEdition(it, champs, err, b) {
    var change = {};
    Object.keys(champs).forEach(function (k) { if (k === 'quantite' || String(champs[k]) !== String(it[k] == null ? '' : it[k])) change[k] = champs[k]; });
    if (!Object.keys(change).length && !aPhoto) { location.hash = '#stock'; toast('Aucun changement.'); return; }
    b.disabled = true; b.textContent = 'Enregistrement…';
    api('modifier', { id: it.id, champs: change, photo: aPhoto ? photoEnvoyee() : undefined }).then(function (r) {
      b.disabled = false; b.textContent = 'Enregistrer les modifications';
      if (!r.ok) { err.hidden = false; err.textContent = r.erreur; return; }
      Object.keys(change).forEach(function (k) { if (k !== 'quantite') it[k] = change[k]; });
      if (r.stock) Object.assign(it, r.stock);
      if (r.photo) it.photo = r.photo;
      edition = null; viderAjout();
      location.hash = '#stock';
      toast('Fiche enregistrée.');
    });
  }
  function fini(item, echecs) {
    if (charge) STOCK.unshift(item);
    dernier = item;
    $('#ok-nom').textContent = item.nom;
    $('#ok-voir').href = 'instrument.html?id=' + encodeURIComponent(item.id);
    if (window.Partage) Partage.preparer(item.photoLocale || item.photo);
    viderAjout();
    location.hash = '#ok';
    if (echecs) toast(echecs + ' photo(s) non envoyée(s) : ajoutez-les depuis la fiche dans « Mon stock ».');
  }

  // ───────────── Paramètres du site ─────────────
  // Fermeture exceptionnelle, message, horaires, couleurs, durée de réservation (onglet « Infos du site »).
  var IS = window.InfosSite, PARAM = null;
  var JOURS_ORDRE = [2, 3, 4, 5, 6, 0, 1];  // semaine du magasin : mardi d’abord
  var DUREES = ['24 h', '48 h', '3 jours', '1 semaine'];
  var AMBIANCES = [
    { v: 'noir', nom: 'Noir', txt: 'Bandeaux noirs, boutons rouges (comme aujourd’hui).', c: ['#161413', '#D9A93F', '#F3EEE6', '#A51E27', '#fff'] },
    { v: 'rouge', nom: 'Rouge', txt: 'Bandeaux rouges, boutons noirs.', c: ['#A51E27', '#F4CD6B', '#FFF8EE', '#161413', '#fff'] },
    { v: 'clair', nom: 'Clair', txt: 'Bandeaux sable, titres et boutons rouges.', c: ['#EEE6D8', '#A51E27', '#161413', '#A51E27', '#fff'] }
  ];
  var maj = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  function resumeParam(inf) {
    var l = [], auj = IS.maintenant().jour;
    if (inf.fermeture_debut && inf.fermeture_fin >= auj) l.push('fermeture prévue');
    if (inf.annonce && (!inf.annonce_fin || inf.annonce_fin >= auj)) l.push('message affiché');
    // Pastille sur la mécanique du bandeau : quelque chose est affiché sur le site (fermeture, message)
    $('#pastille-reglages').hidden = !l.length;
    $('#entete-reglages').title = 'Réglages du site' + (l.length ? ' : ' + l.join(', ') : '');
    $('#entete-reglages').setAttribute('aria-label', $('#entete-reglages').title);
  }
  function construireParam() {
    $('#pr-horaires').innerHTML = JOURS_ORDRE.map(function (j) {
      var n = IS.JOURS[j];
      return '<li class="ph" data-j="' + n + '"><label class="ph-jour"><input type="checkbox" class="ph-ouvert"> <span>' + maj(n) + '</span><em class="ph-ferme">Fermé</em></label>' +
        '<div class="ph-plages">' +
        '<span class="ph-k">Matin</span><input type="time" class="ph-t" aria-label="' + maj(n) + ', ouverture le matin"><span>–</span><input type="time" class="ph-t" aria-label="' + maj(n) + ', fermeture le midi">' +
        '<span class="ph-k">Après-midi</span><input type="time" class="ph-t" aria-label="' + maj(n) + ', réouverture l’après-midi"><span>–</span><input type="time" class="ph-t" aria-label="' + maj(n) + ', fermeture le soir">' +
        '</div></li>';
    }).join('');
    $('#pr-ambiances').innerHTML = AMBIANCES.map(function (a) {
      var c = a.c;
      return '<label class="amb"><input type="radio" name="ambiance" value="' + a.v + '">' +
        '<span class="amb-carte"><span class="amb-mini" aria-hidden="true">' +
          '<span class="amb-tete" style="background:' + c[0] + ';color:' + c[1] + '">L’ACCORD PARFAIT</span>' +
          '<span class="amb-corps"><span class="amb-ligne"></span><span class="amb-ligne court"></span><span class="amb-bouton" style="background:' + c[3] + ';color:' + c[4] + '">Réserver</span></span>' +
          '<span class="amb-pied" style="background:' + c[0] + ';border-top-color:' + c[3] + '"><span style="background:' + c[2] + '"></span></span>' +
        '</span><span class="amb-txt"><strong>' + a.nom + '</strong><span>' + esc(a.txt) + '</span></span></span></label>' +
        '<a class="amb-voir" href="index.html?ambiance=' + a.v + '" target="_blank" rel="noopener">Voir le site en « ' + a.nom + ' » ↗</a>';
    }).join('');
    $('#pr-duree').innerHTML = DUREES.map(function (d) { return '<label><input type="radio" name="duree" value="' + d + '"><span>' + d + '</span></label>'; }).join('');
  }
  construireParam();
  function majLigneHoraire(li) {
    var o = $('.ph-ouvert', li).checked;
    li.classList.toggle('ferme', !o);
    $$('.ph-t', li).forEach(function (t) { t.disabled = !o; });
  }
  function remplirParam(inf) {
    PARAM = inf;
    $('#pr-fd').value = inf.fermeture_debut; $('#pr-ff').value = inf.fermeture_fin;
    $('#pr-annonce').value = inf.annonce; $('#pr-af').value = inf.annonce_fin;
    $$('#pr-horaires .ph').forEach(function (li) {
      var p = IS.plages(inf['horaires_' + li.dataset.j]), t = $$('.ph-t', li);
      $('.ph-ouvert', li).checked = p.length > 0;
      var hh = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
      t[0].value = p[0] ? hh(p[0][0]) : '10:00'; t[1].value = p[0] ? hh(p[0][1]) : (p.length ? '' : '12:00');
      t[2].value = p[1] ? hh(p[1][0]) : (p.length ? '' : '14:00'); t[3].value = p[1] ? hh(p[1][1]) : (p.length ? '' : '19:00');
      if (p.length === 1) { t[2].value = ''; t[3].value = ''; }
      majLigneHoraire(li);
    });
    $$('#pr-ambiances input').forEach(function (r) { r.checked = r.value === inf.ambiance; });
    $$('#pr-duree input').forEach(function (r) { r.checked = r.value === inf.duree_reservation; });
    apercusParam(); resumeParam(inf);
  }
  function lireParam() {
    var o = {
      fermeture_debut: $('#pr-fd').value, fermeture_fin: $('#pr-ff').value,
      annonce: $('#pr-annonce').value.replace(/\s+/g, ' ').trim(), annonce_fin: $('#pr-annonce').value.trim() ? $('#pr-af').value : '',
      ambiance: ($('#pr-ambiances input:checked') || {}).value || 'noir',
      duree_reservation: ($('#pr-duree input:checked') || {}).value || '48 h'
    }, err = '';
    $$('#pr-horaires .ph').forEach(function (li) {
      var t = $$('.ph-t', li).map(function (x) { return x.value; }), nom = maj(li.dataset.j), p = [];
      if ($('.ph-ouvert', li).checked) {
        if (!t[0] || !t[1]) err = err || nom + ' : indiquez les heures du matin (ou de la journée).';
        else if (t[0] >= t[1]) err = err || nom + ' : l’heure de fermeture est avant l’ouverture.';
        else p.push(t[0] + '-' + t[1]);
        if (t[2] || t[3]) {
          if (!t[2] || !t[3]) err = err || nom + ' : indiquez les deux heures de l’après-midi, ou videz-les.';
          else if (t[2] >= t[3]) err = err || nom + ' : l’après-midi, l’heure de fermeture est avant la réouverture.';
          else if (t[1] && t[2] < t[1]) err = err || nom + ' : l’après-midi commence avant la fin du matin.';
          else p.push(t[2] + '-' + t[3]);
        }
        if (!err && !p.length) err = nom + ' : indiquez les horaires, ou décochez la case.';
      }
      o['horaires_' + li.dataset.j] = p.join(', ');
    });
    if (!!o.fermeture_debut !== !!o.fermeture_fin) err = err || 'Fermeture : indiquez le premier et le dernier jour.';
    else if (o.fermeture_fin && o.fermeture_fin < o.fermeture_debut) err = err || 'Fermeture : le dernier jour est avant le premier.';
    if (!err && !Object.keys(o).some(function (k) { return k.indexOf('horaires_') === 0 && o[k]; })) err = 'Le magasin doit être ouvert au moins un jour.';
    return { infos: o, erreur: err };
  }
  // Aperçu du bandeau tel qu’il apparaîtra sur le site
  function apercusParam() {
    var o = lireParam().infos, inf = IS.completer(Object.assign({}, PARAM || {}, o)), ap = $('#pr-ferm-apercu');
    if (o.fermeture_debut && o.fermeture_fin && o.fermeture_fin >= o.fermeture_debut) {
      var m = IS.messages(Object.assign({}, inf, { annonce: '' }), IS.decaler(o.fermeture_debut, -1))[0];
      ap.hidden = !m; ap.textContent = m ? 'Sur le site : « ' + m + ' »' : '';
    } else ap.hidden = true;
    $('#pr-ferm-effacer').hidden = !(o.fermeture_debut || o.fermeture_fin);
    $('#pr-annonce-effacer').hidden = !$('#pr-annonce').value;
    $('#pr-compteur').textContent = $('#pr-annonce').value.length + ' / 160';
  }
  // Affichage immédiat avec les derniers réglages connus sur ce téléphone, puis relecture du tableur
  // (2 à 4 secondes) : on remplace seulement si Mathieu n’a encore rien touché.
  var paramTouche = false;
  function paramEnMemoire() { try { var c = JSON.parse(localStorage.getItem('ap-infos')); return c && c.infos; } catch (e) { return null; } }
  function chargerParametres() {
    var m = !DEMO && paramEnMemoire();
    paramTouche = false; $('#f-param .erreur').hidden = true;
    if (m) remplirParam(IS.completer(m));
    $('#chargement-param').hidden = !!m; $('#f-param').hidden = !m;
    api('reglages').then(function (r) {
      $('#chargement-param').hidden = true;
      if (!r.ok) { if (code) toast(r.erreur); return; }
      var inf = IS.completer(r.infos);
      if (!DEMO) IS.memoriser(inf);
      if (!paramTouche || $('#f-param').hidden) remplirParam(inf);
      $('#f-param').hidden = false;
    });
  }
  $('#f-param').addEventListener('input', function () { paramTouche = true; apercusParam(); });
  $('#f-param').addEventListener('change', function (e) { paramTouche = true; if (e.target.classList.contains('ph-ouvert')) majLigneHoraire(e.target.closest('.ph')); apercusParam(); });
  $('#pr-ferm-effacer').addEventListener('click', function () { $('#pr-fd').value = ''; $('#pr-ff').value = ''; apercusParam(); });
  $('#pr-annonce-effacer').addEventListener('click', function () { $('#pr-annonce').value = ''; $('#pr-af').value = ''; apercusParam(); });
  // Fin de fermeture = début par défaut (une seule journée), pour aller plus vite
  $('#pr-fd').addEventListener('change', function () { if (this.value && (!$('#pr-ff').value || $('#pr-ff').value < this.value)) $('#pr-ff').value = this.value; apercusParam(); });
  $('#f-param').addEventListener('submit', function (e) {
    e.preventDefault();
    var l = lireParam(), err = $('#f-param .erreur'), b = $('#pr-ok');
    if (l.erreur) { err.hidden = false; err.textContent = l.erreur; return; }
    err.hidden = true; b.disabled = true; b.textContent = 'Enregistrement…';
    api('reglages', { infos: l.infos }).then(function (r) {
      b.disabled = false; b.textContent = 'Enregistrer';
      if (!r.ok) { err.hidden = false; err.textContent = r.erreur; return; }
      var inf = IS.completer(r.infos);
      if (!DEMO) IS.memoriser(inf);  // ce téléphone voit le changement tout de suite
      try { sessionStorage.removeItem('ap-ambiance-essai'); } catch (x) {}
      remplirParam(inf); toast('Paramètres enregistrés.'); location.hash = '#stock';
    });
  });
  // Le résumé (« fermeture prévue », « message affiché ») arrive avec le stock

  // ───────────── Petit message ─────────────
  var tt;
  // Partager un instrument (Facebook, Instagram, WhatsApp…) avec sa photo et un texte prêt
  function partagerInstrument(it, nouveau) {
    if (!it || !window.Partage) return;
    var resume = Partage.resume(it, euros, /^partitions$/i.test(it.categorie || ''));
    Partage.partager({ photo: it.photoLocale || it.photo, message: toast,
      url: new URL('instrument.html?id=' + encodeURIComponent(it.id), location.href).href,
      texte: (nouveau ? 'Nouveau au magasin : ' : '') + resume + '. À essayer à L’Accord Parfait, 5 rue Gambetta, Reims' });
  }
  $('#ok-partager').addEventListener('click', function () { partagerInstrument(dernier, true); });
  $('#p-partager').addEventListener('click', function () { partagerInstrument(courant, false); });

  // Aide : guides repliés (balises <details> dans espace.html) ; #aide/<id> ouvre directement un guide
  function ouvrirAide(id) {
    $$('#v-aide details').forEach(function (x) { x.open = !!id && x.id === 'aide-' + id; });
    var cible = id && $('#aide-' + id);
    if (cible) setTimeout(function () { cible.scrollIntoView({ block: 'start' }); }, 30); else window.scrollTo(0, 0);
  }

  function toast(m) {
    var t = $('#toast'); t.textContent = m; t.hidden = false;
    clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 3200);
  }

  $('#mode-demo').hidden = !DEMO;
  router();
})();
