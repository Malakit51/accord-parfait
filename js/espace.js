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
        if (action === 'demandes') return ok({ ok: true, items: ls.get('ap-demo-demandes') || [] });
        if (action === 'traiter') { var dm = ls.get('ap-demo-demandes') || []; dm.forEach(function (x) { if (x.ligne === d.ligne) x.traitee = !!d.traitee; }); ls.set('ap-demo-demandes', dm); return ok({ ok: true }); }
        if (action === 'ajouter') {
          var it = d.item;
          it.id = sansAccents(it.nom).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + Math.random().toString(36).slice(2, 6);
          it.statut = 'disponible'; it.date_ajout = new Date().toISOString().slice(0, 10); it.photo = d.photo || '';
          s.unshift(it);
          if (!ls.set(CLE_DEMO, s)) { s.shift(); return ok({ ok: false, erreur: 'Mémoire du téléphone pleine (mode démo).' }); }
          return ok({ ok: true, item: it });
        }
        for (i = 0; i < s.length; i++) if (s[i].id === d.id) break;
        if (i === s.length) return ok({ ok: false, erreur: 'Instrument introuvable.' });
        if (action === 'modifier') { if (d.champs && d.champs.statut) d.champs.date_vendu = d.champs.statut === 'vendu' ? new Date().toISOString().slice(0, 10) : ''; Object.keys(d.champs || {}).forEach(function (k) { s[i][k] = d.champs[k]; }); if (d.photo) s[i].photo = d.photo; ls.set(CLE_DEMO, s); return ok({ ok: true, photo: s[i].photo }); }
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
    if (!code) { montrer('v-connexion'); setTimeout(function () { $('#code').focus(); }, 50); return; }
    var h = location.hash.replace('#', '');
    if (h === 'ajouter') { preparerAjout(); montrer('v-ajouter'); return; }
    if (h === 'demandes') { montrer('v-demandes'); chargerDemandes(); if (!charge) chargerStock(function () {}); return; }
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
  $('#deconnexion').addEventListener('click', function () { oublierCode(); charge = false; router(); });

  // ───────────── Liste ─────────────
  function chargerStock(suite) {
    $('#chargement').hidden = false; $('#liste').innerHTML = '';
    api('stock').then(function (r) {
      $('#chargement').hidden = true;
      if (!r.ok) { if (code) toast(r.erreur); return; }
      if (window.appliquerRayons(r.rayons)) construireRayons(); // rayons modifiés dans le tableur
      STOCK = r.items.map(window.categoriser); charge = true; chargerDemandes(true);
      if (suite) suite(); else afficherListe();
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
    $('#liste').innerHTML = l.map(function (it) {
      return '<li><button type="button" class="ligne" data-id="' + esc(it.id) + '">' +
        '<span class="mini' + (it.photo ? '' : ' sans-photo') + '">' + (it.photo ? '<img src="' + esc(String(it.photo).replace(/(\/1)\.jpg$/, '$1-640.jpg').replace(/([?&]sz=)w\d+/, '$1w320')) + '" alt="" loading="lazy">' : '') + '</span>' +
        '<span class="txt"><strong>' + esc(it.nom) + '</strong><span>' + euros(it.prix) + ' · ' + esc(court(it)) + ' · ' + esc(it.etat) +
        (photosDe(it).length ? ' · ' + (photosDe(it).length + 1) + ' photos' : '') + '</span></span>' +
        '<span class="pastille s-' + sansAccents(it.statut) + '">' + esc(it.statut) + '</span></button></li>';
    }).join('');
    $('#vide-liste').hidden = l.length !== 0;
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
        '<div class="d-tete"><span class="pastille d-' + sansAccents(d.type) + '">' + esc(NOMS_TYPES[d.type] || d.type) + '</span><span class="d-date">' + esc(d.date) + '</span></div>' +
        '<strong class="d-nom">' + esc(d.nom) + '</strong>' +
        (d.instrument ? '<p class="d-objet">' + esc(d.instrument) + '</p>' : '') +
        (d.message ? '<p class="d-texte">' + esc(d.message) + '</p>' : '') +
        '<p class="d-contact">' + esc(d.contact) + '</p>' +
        '<div class="d-actions">' +
          (tel ? '<a class="btn btn-rouge" href="tel:' + esc(tel) + '">Appeler</a>' : '') +
          (mail ? '<a class="btn btn-noir" href="mailto:' + esc(mail) + '">Écrire</a>' : '') +
          (it && it.statut === 'réservé' ? '<button type="button" class="btn btn-clair d-remettre" data-id="' + esc(it.id) + '">Remettre en vente</button>' : '') +
          '<button type="button" class="btn btn-clair d-traiter">' + (d.traitee ? 'Remettre à traiter' : 'Traitée ✓') + '</button>' +
        '</div></li>';
    }).join('');
    $('#vide-demandes').hidden = l.length !== 0;
  }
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
    var bR = e.target.closest('.d-remettre');
    if (bR) {
      var it = trouver(bR.dataset.id); if (!it) return;
      if (!confirm('Remettre « ' + it.nom + ' » en vente sur le site ?')) return;
      it.statut = 'disponible'; afficherDemandes();
      api('modifier', { id: it.id, champs: { statut: 'disponible' } }).then(function (r) {
        if (!r.ok) { it.statut = 'réservé'; afficherDemandes(); toast(r.erreur); return; }
        toast('De nouveau disponible sur le site.');
      });
    }
  });

  // ───────────── Panneau d’un instrument ─────────────
  var courant = null;
  var AIDES = {
    'disponible': 'Visible sur le site, les clients peuvent le réserver.',
    'réservé': 'Visible sur le site avec la mention « Réservé ». Repassez-le en « Disponible » si le client ne vient pas.',
    'vendu': 'Affiché encore 30 jours sur le site avec la mention « Vendu » (un client peut demander le même), puis retiré tout seul. Il reste dans l’onglet « Vendus ».'
  };
  function trouver(id) { return STOCK.filter(function (x) { return x.id === id; })[0]; }
  function ouvrirPanneau(id) {
    courant = trouver(id); if (!courant) return;
    var img = $('#p-img'); img.hidden = !courant.photo; if (courant.photo) img.src = courant.photo;
    $('#p-nom').textContent = courant.nom;
    $('#p-infos').textContent = courant.categorie + (courant.sous_type ? ' (' + courant.sous_type + ')' : '') + (/^oui$/i.test(courant.gaucher || '') ? ' · gaucher' : '') + ' · ' + courant.etat + ' · ajouté le ' + courant.date_ajout.split('-').reverse().join('/');
    $('#p-prix-champ').value = courant.prix;
    $('#p-voir').href = 'instrument.html?id=' + encodeURIComponent(courant.id);
    $('#p-modifier').href = '#modifier/' + encodeURIComponent(courant.id);
    majStatut();
    $('#panneau').hidden = false; $('#panneau-fond').hidden = false;
    document.body.classList.add('fige');
    $('#p-fermer').focus();
  }
  function majStatut() {
    $$('#p-statuts button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === courant.statut); });
    $('#p-aide').textContent = AIDES[courant.statut] || '';
    $('#p-voir').hidden = courant.statut === 'vendu';
  }
  function fermerPanneau() {
    $('#panneau').hidden = true; $('#panneau-fond').hidden = true;
    document.body.classList.remove('fige'); courant = null;
  }
  $('#p-fermer').addEventListener('click', fermerPanneau);
  $('#panneau-fond').addEventListener('click', fermerPanneau);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && courant) fermerPanneau(); });

  $('#p-statuts').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !courant || b.dataset.v === courant.statut) return;
    var it = courant, avant = it.statut, apres = b.dataset.v;
    it.statut = apres; majStatut(); afficherListe();
    api('modifier', { id: it.id, champs: { statut: apres } }).then(function (r) {
      if (!r.ok) { it.statut = avant; if (courant === it) majStatut(); afficherListe(); toast(r.erreur); return; }
      toast(apres === 'vendu' ? 'Vendu : affiché « Vendu » 30 jours, puis retiré.' : apres === 'réservé' ? 'Marqué réservé.' : 'De nouveau disponible.');
    });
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
    var manque = !aPhoto && !(edition && edition.photo) ? 'Ajoutez une photo.' : !categorie ? 'Choisissez la catégorie.' : (rayon(categorie) || {}).sous && rayon(categorie).sous.length && !sous ? 'Cochez une case dans « ' + rayon(categorie).sousNom + ' ».' : !etat ? 'Neuf ou occasion ?' :
      !marque ? 'Indiquez la marque.' : !modele ? (edition ? 'Indiquez le nom de l’annonce.' : 'Indiquez le modèle.') : !(prix > 0) ? 'Indiquez le prix.' : '';
    if (manque) { err.hidden = false; err.textContent = manque; return; }
    err.hidden = true;
    if (edition) return enregistrerEdition(edition, { nom: modele, marque: marque, categorie: categorie, sous_type: sous, gaucher: gaucher, etat: etat, prix: prix, description: $('#desc').value.trim() }, err, b);
    var nom = sansAccents(modele).indexOf(sansAccents(marque)) === 0 ? modele : marque + ' ' + modele;
    var item = { nom: nom, marque: marque, categorie: categorie, sous_type: sous, gaucher: gaucher, etat: etat, prix: prix, description: $('#desc').value.trim() };
    b.disabled = true; b.textContent = 'Envoi en cours…';
    api('ajouter', { item: item, photo: photoEnvoyee() }).then(function (r) {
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
    Object.keys(champs).forEach(function (k) { if (String(champs[k]) !== String(it[k] == null ? '' : it[k])) change[k] = champs[k]; });
    if (!Object.keys(change).length && !aPhoto) { location.hash = '#stock'; toast('Aucun changement.'); return; }
    b.disabled = true; b.textContent = 'Enregistrement…';
    api('modifier', { id: it.id, champs: change, photo: aPhoto ? photoEnvoyee() : undefined }).then(function (r) {
      b.disabled = false; b.textContent = 'Enregistrer les modifications';
      if (!r.ok) { err.hidden = false; err.textContent = r.erreur; return; }
      Object.keys(change).forEach(function (k) { it[k] = change[k]; });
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
    viderAjout();
    location.hash = '#ok';
    if (echecs) toast(echecs + ' photo(s) non envoyée(s) : ajoutez-les depuis la fiche dans « Mon stock ».');
  }

  // ───────────── Petit message ─────────────
  var tt;
  function toast(m) {
    var t = $('#toast'); t.textContent = m; t.hidden = false;
    clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 3200);
  }

  $('#mode-demo').hidden = !DEMO;
  router();
})();
