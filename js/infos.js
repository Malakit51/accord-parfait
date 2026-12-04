// Infos du site : réglages que Mathieu change lui-même dans l’Espace (écran « Paramètres »),
// rangés dans l’onglet « Infos du site » du tableur et lus par toutes les pages :
// ambiance des couleurs, annonce, fermeture exceptionnelle, horaires, durée de réservation.
// Copie en mémoire (affichage immédiat), puis relecture du tableur toutes les 2 minutes au plus.
(function () {
  'use strict';
  var CFG = window.CONFIG || {};
  var DEMO = !CFG.API_URL;
  var CLE = DEMO ? 'ap-demo-infos' : 'ap-infos';
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var SEMAINE = [1, 2, 3, 4, 5, 6, 0];  // lundi → dimanche
  var DEFAUT = { ambiance: 'noir', duree_reservation: CFG.DUREE_RESERVATION || '48 h', fermeture_debut: '', fermeture_fin: '', annonce: '', annonce_fin: '' };
  JOURS.forEach(function (j, n) { DEFAUT['horaires_' + j] = n === 0 || n === 1 ? '' : '10:00-12:00, 14:00-19:00'; });

  var lireMemoire = function () { try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch (e) { return null; } };
  function completer(o) { var r = {}; Object.keys(DEFAUT).forEach(function (k) { r[k] = o && o[k] != null ? o[k] : DEFAUT[k]; }); return r; }
  function lire() { var m = lireMemoire(); return completer(m && m.infos); }
  function memoriser(infos) { try { localStorage.setItem(CLE, JSON.stringify({ t: Date.now(), infos: infos })); } catch (e) {} }
  // Avis clients de l’accueil (écran « Avis clients » de l’Espace) : liste gardée à part ; null = ceux d’index.html
  var CLE_AVIS = DEMO ? 'ap-demo-avis' : 'ap-avis';
  function avis() {
    var l; try { l = JSON.parse(localStorage.getItem(CLE_AVIS)); } catch (e) {}
    l = Array.isArray(l) ? l.filter(function (a) { return a && a.texte && a.visible !== false; }) : [];
    return l.length >= 4 ? l : null;
  }
  function memoriserAvis(l) {
    try { if (l) localStorage.setItem(CLE_AVIS, JSON.stringify(l)); else localStorage.removeItem(CLE_AVIS); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('ap-avis')); } catch (e) {}
  }

  // « 10:00-12:00, 14:00-19:00 » → [[600, 720], [840, 1140]] (minutes depuis minuit)
  function plages(t) {
    return String(t || '').split(/\s*[,;]\s*/).map(function (p) {
      var m = p.match(/^(\d{1,2})[:h](\d{2})?\s*[-–à]+\s*(\d{1,2})[:h](\d{2})?$/i);
      return m ? [+m[1] * 60 + +(m[2] || 0), +m[3] * 60 + +(m[4] || 0)] : null;
    }).filter(function (c) { return c && c[0] < c[1]; });
  }
  function heure(m) { return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + ('0' + m % 60).slice(-2) : ''); }
  function enFrancais(l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l.join(''); }
  function texteHeures(t) {
    var p = plages(t);
    return p.length ? enFrancais(p.map(function (c) { return heure(c[0]) + ' – ' + heure(c[1]); })) : 'Fermé';
  }
  var maj = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  // Jours qui se suivent avec les mêmes horaires : « Mardi au samedi », « 10 h – 12 h et 14 h – 19 h »
  function resume(infos) {
    var groupes = [];
    SEMAINE.forEach(function (j) {
      var h = plages(infos['horaires_' + JOURS[j]]).join(';'), g = groupes[groupes.length - 1];
      if (!h) return;
      if (g && g.h === h && g.fin === SEMAINE.indexOf(j) - 1) { g.jours.push(j); g.fin++; }
      else groupes.push({ h: h, jours: [j], fin: SEMAINE.indexOf(j) });
    });
    return groupes.map(function (g) {
      var n = g.jours.map(function (j) { return JOURS[j]; });
      return { jours: maj(n.length > 2 ? n[0] + ' au ' + n[n.length - 1] : n.join(' et ')), heures: texteHeures(infos['horaires_' + JOURS[g.jours[0]]]) };
    });
  }

  // Dates (toujours à l’heure de Reims)
  function maintenant() {
    var p = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    } catch (e) { var d = new Date(); return { jour: d.toISOString().slice(0, 10), min: d.getHours() * 60 + d.getMinutes() }; }
    return { jour: p.year + '-' + p.month + '-' + p.day, min: (+p.hour % 24) * 60 + (+p.minute) };
  }
  function decaler(jour, n) { var d = new Date(jour + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function joursEntre(a, b) { return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5); }
  function numJour(jour) { return new Date(jour + 'T12:00:00Z').getUTCDay(); }
  function dateLongue(jour) {
    try { return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(jour + 'T12:00:00Z')); }
    catch (e) { return jour.split('-').reverse().join('/'); }
  }
  function ferme(infos, jour) { return !!infos.fermeture_debut && jour >= infos.fermeture_debut && jour <= infos.fermeture_fin; }
  // Créneaux d’un jour donné (vide si fermeture exceptionnelle)
  function creneaux(infos, jour) { return ferme(infos, jour) ? [] : plages(infos['horaires_' + JOURS[numJour(jour)]]); }
  // Prochaine ouverture après (jour, minute) : { jour, min } ou null
  function prochaineOuverture(infos, jour, min) {
    for (var k = 0; k < 120; k++) {
      var j = decaler(jour, k), c = creneaux(infos, j).filter(function (c) { return k > 0 || c[0] > min; })[0];
      if (c) return { jour: j, min: c[0], dans: k };
    }
    return null;
  }

  // Messages du bandeau : fermeture exceptionnelle (annoncée 3 semaines avant) puis annonce libre
  var AVANCE_FERMETURE = 21;
  function messages(infos, auj) {
    var l = [];
    if (infos.fermeture_debut && auj <= infos.fermeture_fin && joursEntre(auj, infos.fermeture_debut) <= AVANCE_FERMETURE) {
      var r = prochaineOuverture(infos, decaler(infos.fermeture_fin, 1), -1);
      var reo = r ? ' Réouverture le ' + dateLongue(r.jour) + ' à ' + heure(r.min) + '.' : '';
      if (auj >= infos.fermeture_debut) l.push('Le magasin est fermé jusqu’au ' + dateLongue(infos.fermeture_fin) + ' inclus.' + reo);
      else if (infos.fermeture_debut === infos.fermeture_fin) l.push('Fermeture exceptionnelle le ' + dateLongue(infos.fermeture_debut) + '.' + reo);
      else l.push('Fermeture exceptionnelle du ' + dateLongue(infos.fermeture_debut) + ' au ' + dateLongue(infos.fermeture_fin) + ' inclus.' + reo);
    }
    if (infos.annonce && (!infos.annonce_fin || auj <= infos.annonce_fin)) l.push(infos.annonce);
    return l;
  }

  // Pour l’Espace (écran « Paramètres ») et l’accueil (avis)
  window.InfosSite = {
    JOURS: JOURS, lire: lire, memoriser: memoriser, completer: completer, plages: plages, maintenant: maintenant,
    messages: messages, decaler: decaler, avis: avis, memoriserAvis: memoriserAvis,
    enMemoire: function () { var m = lireMemoire(); return m && m.infos; }  // null si rien n’a encore été lu
  };

  // ───────────── Pages du site (pas l’Espace) ─────────────
  if (document.body.classList.contains('espace')) return;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function lignes(el, l) {  // texte sur plusieurs lignes, sans HTML
    el.textContent = '';
    l.forEach(function (t, i) { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(t)); });
  }

  function appliquer(infos) {
    var racine = document.documentElement, essai = null;
    try { essai = sessionStorage.getItem('ap-ambiance-essai'); } catch (e) {}
    var amb = essai || infos.ambiance;
    if (amb === 'rouge' || amb === 'clair') racine.setAttribute('data-ambiance', amb); else racine.removeAttribute('data-ambiance');

    $$('[data-config="DUREE_RESERVATION"]').forEach(function (el) { el.textContent = infos.duree_reservation; });

    var g = resume(infos);
    if (g.length) {
      $$('[data-horaires="pied"]').forEach(function (el) { lignes(el, [].concat.apply([], g.map(function (x) { return [x.jours, x.heures]; }))); });
      $$('[data-horaires="ligne"]').forEach(function (el) { el.textContent = g.map(function (x) { return x.jours + ' · ' + x.heures; }).join(' ; '); });
      $$('[data-horaires="jours"]').forEach(function (el) { el.textContent = g.length === 1 ? 'Du ' + g[0].jours.charAt(0).toLowerCase() + g[0].jours.slice(1) : g[0].jours; });
      $$('[data-horaires="heures"]').forEach(function (el) { el.textContent = [g[0].heures].concat(g.slice(1).map(function (x) { return x.jours + ' : ' + x.heures; })).join(' · '); });
    }
    $$('#horaires li[data-jour]').forEach(function (li) { var s = li.querySelector('strong'); if (s) s.textContent = texteHeures(infos['horaires_' + JOURS[+li.dataset.jour]]); });
    // Fiche du magasin lue par Google (accueil, Infos pratiques) : mêmes horaires et fermeture que le site
    var ld = document.getElementById('ld-magasin');
    if (ld) try {
      var o = JSON.parse(ld.textContent), EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], hh = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
      o.openingHoursSpecification = [];
      SEMAINE.forEach(function (j) { plages(infos['horaires_' + JOURS[j]]).forEach(function (c) { o.openingHoursSpecification.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: EN[j], opens: hh(c[0]), closes: hh(c[1]) }); }); });
      if (infos.fermeture_debut && infos.fermeture_fin) o.specialOpeningHoursSpecification = [{ '@type': 'OpeningHoursSpecification', validFrom: infos.fermeture_debut, validThrough: infos.fermeture_fin, opens: '00:00', closes: '00:00' }];
      else delete o.specialOpeningHoursSpecification;
      ld.textContent = JSON.stringify(o);
    } catch (e) {}

    // Bandeau en haut de chaque page
    var n = maintenant(), msg = messages(infos, n.jour), b = $('#annonce-site');
    if (!msg.length) { if (b) b.remove(); }
    else {
      if (!b) {
        b = document.createElement('div'); b.id = 'annonce-site'; b.className = 'annonce-site'; b.setAttribute('role', 'note');
        var h = $('.site-header'); if (h) h.parentNode.insertBefore(b, h); else document.body.insertBefore(b, document.body.firstChild);
      }
      b.textContent = '';
      msg.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; b.appendChild(p); });
    }
    statut(infos);
  }

  // Infos pratiques : ouvert ou fermé en ce moment
  var minuterie = null, courant = null;
  // « Ouvert en ce moment · ferme à 19 h » / « Fermé en ce moment · ouvre demain à 10 h »
  function etatMaintenant(infos) {
    var n = maintenant();
    var ouvert = creneaux(infos, n.jour).filter(function (c) { return n.min >= c[0] && n.min < c[1]; })[0], titre, detail = '';
    if (ouvert) { titre = 'Ouvert en ce moment'; detail = '· ferme à ' + heure(ouvert[1]); }
    else {
      titre = ferme(infos, n.jour) ? 'Fermeture exceptionnelle' : 'Fermé en ce moment';
      var r = prochaineOuverture(infos, n.jour, n.min);
      if (r) detail = '· ouvre ' + (r.dans === 0 ? 'à ' : r.dans === 1 ? 'demain à ' : r.dans < 7 ? JOURS[numJour(r.jour)] + ' à ' : 'le ' + dateLongue(r.jour) + ' à ') + heure(r.min);
    }
    return { ouvert: !!ouvert, titre: titre, detail: detail, jour: n.jour };
  }
  function statut(infos) {
    var el = $('#statut'); if (!el) return;
    courant = infos;
    var e = etatMaintenant(infos), auj = numJour(e.jour);
    el.hidden = false; el.classList.toggle('ouvert', e.ouvert);
    $('#statut-titre').textContent = e.titre; $('#statut-detail').textContent = e.detail;
    $$('#horaires li').forEach(function (li) { li.classList.toggle('aujourdhui', +li.dataset.jour === auj); });
    if (!minuterie) minuterie = setInterval(function () { statut(courant); }, 60000);
  }

  // Aperçu d’une ambiance depuis l’Espace (?ambiance=rouge) : seulement dans cet onglet
  var essai = (location.search.match(/[?&]ambiance=(\w+)/) || [])[1];
  if (essai) try { sessionStorage.setItem('ap-ambiance-essai', essai); } catch (e) {}

  // Compteur de visites (écran « Mon bilan » de l’Espace) : seulement des nombres, ni cookie ni adresse IP.
  // Une visite = un passage sur le site (même onglet) ; chaque page vue est comptée à part.
  // Pas compté : mode démo, ordinateur de test, Espace Mathieu, téléphone où Mathieu s’est connecté, robots.
  function compterVisite() {
    try {
      if (DEMO || /^(localhost|127\.|\[::1\])/.test(location.hostname) || /espace\.html$/.test(location.pathname)) return;
      if (localStorage.getItem('ap-pas-compter') || /bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent) || navigator.webdriver) return;
      var q = new URLSearchParams(location.search), fichier = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
      var page = fichier === 'index' ? 'accueil' : fichier === 'instrument' ? 'fiche:' + (q.get('id') || '') :
        fichier === 'en-rayon' ? 'rayon' + (q.get('cat') ? ':' + q.get('cat') : q.get('etat') === 'occasion' ? ':occasions' : '') : fichier;
      var nouvelle = !sessionStorage.getItem('ap-visite'), src = '';
      if (nouvelle) {
        sessionStorage.setItem('ap-visite', '1');
        var ref = '', marque = (q.get('src') || q.get('utm_source') || '').toLowerCase();
        try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
        src = /^(fiche|gmb|maps)/.test(marque) ? 'fiche' : /facebook|fb/.test(marque) ? 'facebook' : /instagram|ig/.test(marque) ? 'instagram' :
          !ref || ref === location.hostname ? 'direct' : /(^|\.)google\./.test(ref) ? 'google' :
          /bing|qwant|duckduckgo|ecosia|yahoo|lilo|brave/.test(ref) ? 'moteurs' : /facebook|fb\.|messenger/.test(ref) ? 'facebook' :
          /instagram/.test(ref) ? 'instagram' : 'autre';
      }
      setTimeout(function () {
        fetch(CFG.API_URL + '?action=vu&p=' + encodeURIComponent(page.slice(0, 60)) + '&n=' + (nouvelle ? 1 : 0) + (src ? '&s=' + src : ''),
          { keepalive: true, credentials: 'omit' }).catch(function () {});
      }, 1200);
    } catch (e) {}
  }

  // Liens « Appeler » sur ordinateur (souris) : au lieu de lancer une application de téléphone,
  // une bulle avec le numéro, l’état du magasin, « Copier le numéro » et « Écrire un message ».
  // Téléphones et tablettes (écran tactile) : rien ne change, le lien appelle.
  var bulle = null, lienAppel = null;
  function numeroLisible(href) {
    var t = String(href).replace(/^tel:/, '').replace(/[^\d+]/g, '');
    if (/^\+33\d{9}$/.test(t)) t = '0' + t.slice(3);
    return t.replace(/(\d\d)(?=\d)/g, '$1 ');
  }
  function fermerBulle(rendreFocus) {
    if (!bulle || bulle.hidden) return;
    bulle.hidden = true;
    if (rendreFocus && lienAppel) lienAppel.focus();
  }
  function creerBulle() {
    bulle = document.createElement('div');
    bulle.className = 'bulle-tel'; bulle.hidden = true;
    bulle.setAttribute('role', 'dialog'); bulle.setAttribute('aria-label', 'Appeler le magasin');
    bulle.innerHTML = '<button type="button" class="bt-fermer" aria-label="Fermer">×</button>' +
      '<p class="bt-titre">Appelez le magasin</p><p class="bt-num"></p><p class="bt-etat"></p>' +
      '<div class="bt-actions"><button type="button" class="btn btn-rouge bt-copier">Copier le numéro</button>' +
      '<a class="btn btn-noir bt-ecrire" href="infos.html#ecrire">Écrire un message</a></div>' +
      '<p class="bt-msg" role="status"></p>';
    document.body.appendChild(bulle);
    bulle.querySelector('.bt-fermer').addEventListener('click', function () { fermerBulle(true); });
    bulle.querySelector('.bt-ecrire').addEventListener('click', function () { fermerBulle(false); });
    bulle.querySelector('.bt-copier').addEventListener('click', function () {
      var num = bulle.querySelector('.bt-num').textContent, msg = bulle.querySelector('.bt-msg');
      var fini = function (ok) { msg.textContent = ok ? 'Numéro copié.' : 'Copie impossible : notez le ' + num + '.'; };
      var vieux = function () {
        var z = document.createElement('textarea'); z.value = num; z.setAttribute('readonly', ''); z.style.position = 'fixed'; z.style.opacity = '0';
        document.body.appendChild(z); z.select();
        try { fini(document.execCommand('copy')); } catch (e) { fini(false); } finally { z.remove(); }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(num).then(function () { fini(true); }, vieux);
      else vieux();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerBulle(true); });
    document.addEventListener('click', function (e) { if (!bulle.hidden && !bulle.contains(e.target) && !e.target.closest('a[href^="tel:"]')) fermerBulle(false); });
    window.addEventListener('resize', function () { fermerBulle(false); });
  }
  function ouvrirBulle(a) {
    if (!bulle) creerBulle();
    lienAppel = a;
    var e = etatMaintenant(lire());
    bulle.querySelector('.bt-num').textContent = numeroLisible(a.getAttribute('href'));
    var et = bulle.querySelector('.bt-etat');
    et.textContent = e.titre + ' ' + e.detail; et.classList.toggle('ouvert', e.ouvert);
    bulle.querySelector('.bt-msg').textContent = '';
    bulle.hidden = false;
    // Placée sous le lien (au-dessus s’il n’y a pas la place), sans sortir de l’écran
    var r = a.getBoundingClientRect(), l = bulle.offsetWidth, h = bulle.offsetHeight, marge = 12;
    var x = Math.min(Math.max(marge, r.left + r.width / 2 - l / 2), document.documentElement.clientWidth - l - marge);
    var y = r.bottom + 10 + h > window.innerHeight && r.top - 10 - h > 0 ? r.top - 10 - h : r.bottom + 10;
    bulle.style.left = (x + window.scrollX) + 'px'; bulle.style.top = (y + window.scrollY) + 'px';
    bulle.querySelector('.bt-copier').focus();
  }
  if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="tel:"]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (bulle && !bulle.hidden && lienAppel === a) fermerBulle(false); else ouvrirBulle(a);
    });
  }

  appliquer(lire());
  compterVisite();
  var m = lireMemoire();
  if (DEMO || (m && Date.now() - m.t < 120000)) return;
  fetch(CFG.API_URL + '?action=infos')
    .then(function (r) { return r.json(); })
    .then(function (d) { if (d && d.ok && d.infos) { memoriser(d.infos); appliquer(completer(d.infos)); memoriserAvis(d.avis || null); } })
    .catch(function () {});
})();
