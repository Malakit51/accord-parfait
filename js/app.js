(function () {
  'use strict';
  var CFG = window.CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var euros = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var sansAccents = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // Réglages simples injectés dans les textes (data-config="DUREE_RESERVATION"…)
  $$('[data-config]').forEach(function (el) { var v = CFG[el.dataset.config]; if (v) el.textContent = v; });

  // ---------- Menu mobile ----------
  var burger = $('.burger'), nav = $('.nav');
  if (burger && nav) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('ouvert');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });

  // ---------- Carte Google Maps : chargée seulement au clic (pas de cookie Google sans action) ----------
  var bc = $('#afficher-carte');
  if (bc) bc.addEventListener('click', function () {
    $('#carte').innerHTML = '<iframe title="Plan d’accès : 5 rue Gambetta, Reims" src="https://www.google.com/maps?q=5+rue+Gambetta+51100+Reims&output=embed" referrerpolicy="no-referrer-when-downgrade"></iframe>';
  });

  // ---------- Formulaires : réservation, partition, contact ----------
  // Envoyés à l’Apps Script (ligne dans l’onglet « Demandes » + e-mail au magasin).
  // Sans adresse d’API (démo) : rien n’est envoyé, on affiche seulement la confirmation.
  var T0 = Date.now();
  $$('form.form[data-action]').forEach(function (f) {
    var err = $('.erreur', f), bouton = $('button[type=submit]', f);
    function erreur(m) { err.hidden = false; err.textContent = m; }
    function confirme() {
      err.hidden = true; f.classList.add('envoye');
      var ok = $('.ok', f); if (ok) { ok.setAttribute('tabindex', '-1'); ok.focus(); }
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var manque = $$('[required]', f).filter(function (el) { return el.type === 'checkbox' ? !el.checked : !el.value.trim(); });
      if (manque.length) {
        erreur(manque[0].type === 'checkbox' ? 'Merci de cocher la case de consentement.' : 'Merci de remplir les champs marqués d’un astérisque.');
        manque[0].focus(); return;
      }
      if (!CFG.API_URL) { confirme(); return; }
      var champs = {};
      $$('input[name], textarea[name]', f).forEach(function (el) { champs[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
      var texte = bouton.innerHTML; bouton.disabled = true; bouton.textContent = 'Envoi…';
      fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: f.dataset.action, champs: champs, duree: Date.now() - T0 }) })
        .then(function (r) { return r.json(); })
        .catch(function () { return { ok: false, erreur: 'Envoi impossible (connexion ?). Réessayez, ou appelez le 03 26 47 33 68.' }; })
        .then(function (r) {
          bouton.disabled = false; bouton.innerHTML = texte;
          if (r && r.ok) {
            confirme();
            if (f.dataset.action === 'reserver') try { localStorage.removeItem(CLE_CACHE); } catch (x) {}
          } else if (r && r.deja && $('#f-reserve')) {
            $('#f-form').hidden = true; $('#f-reserve').hidden = false;
          } else erreur((r && r.erreur) || 'Envoi impossible. Appelez le 03 26 47 33 68.');
        });
    });
    var r = $('.recommencer', f);
    if (r) r.addEventListener('click', function () { f.reset(); f.classList.remove('envoye'); });
  });

  // ---------- Catalogue : chargement ----------
  // Ordre : copie en mémoire (affichage immédiat) puis tableur (mise à jour).
  // Sans adresse d’API : catalogue de démonstration.
  var CLE_CACHE = 'ap-catalogue-v1';
  function normaliser(liste) {
    return (liste || []).filter(function (it) {
      return it && it.id && it.nom && (it.statut === 'disponible' || it.statut === 'réservé');
    }).map(function (it) {
      it.prix = Number(it.prix) || 0;
      it.marque = it.marque || '';
      it.date_ajout = it.date_ajout || '';
      return it;
    });
  }
  function chargerCatalogue(rendre) {
    // Mode démo : on reprend les changements faits dans l’Espace Mathieu de ce navigateur
    if (!CFG.API_URL) { rendre(normaliser(store.get('ap-demo-stock-v' + window.STOCK_DEMO_VERSION) || window.STOCK_DEMO), 'demo'); return; }
    var cache = store.get(CLE_CACHE);
    if (cache && cache.items) rendre(normaliser(cache.items), 'cache');
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 10000);
    fetch(CFG.API_URL + '?action=catalogue', ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(t);
        if (!d || !d.ok) throw new Error('réponse');
        store.set(CLE_CACHE, { t: Date.now(), items: d.items });
        rendre(normaliser(d.items), 'direct');
      })
      .catch(function () {
        clearTimeout(t);
        if (!cache) rendre(normaliser(window.STOCK_DEMO), 'secours');
      });
  }

  function photo(it) { return it.photo || ''; }
  // Version légère pour les vignettes : photos du site (…/1.jpg → …/1-640.jpg) et photos Google Drive (sz=w640)
  function vignette(u) { return String(u || '').replace(/(\/img\/instruments\/[^\/]+\/1)\.jpg$/, '$1-640.jpg').replace(/^(img\/instruments\/[^\/]+\/1)\.jpg$/, '$1-640.jpg').replace(/([?&]sz=)w\d+/, '$1w640'); }
  // Photo principale + photos supplémentaires facultatives (colonne « photos », une adresse par ligne)
  function toutesPhotos(it) {
    var l = it.photo ? [it.photo] : [];
    return l.concat(String(it.photos || '').split(/\s*\n\s*/).filter(function (u) { return /^(https?:|data:image|img\/)/.test(u); }));
  }
  function badgeEtat(it) { return '<span class="badge ' + (it.etat === 'Occasion' ? 'occasion' : 'neuf') + '">' + esc(it.etat) + '</span>'; }
  function carte(it) {
    var res = it.statut === 'réservé';
    return '<a class="card prod' + (res ? ' reserve' : '') + '" href="instrument.html?id=' + encodeURIComponent(it.id) + '">' +
      '<div class="vignette">' + (res ? '<span class="ruban">Réservé</span>' : '') +
      '<img src="' + esc(vignette(photo(it))) + '" alt="" loading="lazy" width="480" height="360" onerror="this.parentNode.classList.add(\'sans-photo\');this.remove()">' +
      (toutesPhotos(it).length > 1 ? '<span class="nb-photos">' + toutesPhotos(it).length + ' photos</span>' : '') + '</div>' +
      '<div class="body"><div class="badges">' + badgeEtat(it) + '<span class="badge">' + esc(it.type) + '</span></div>' +
      '<h3>' + esc(it.nom) + '</h3><span class="prix">' + euros(it.prix) + '</span></div></a>';
  }
  function squelettes(n) { var s = ''; for (var i = 0; i < n; i++) s += '<div class="card prod squelette" aria-hidden="true"><div class="vignette"></div><div class="body"><span></span><span></span></div></div>'; return s; }
  // Plus récents d’abord, réservés en fin de liste.
  function parDate(a, b) {
    var ra = a.statut === 'réservé', rb = b.statut === 'réservé';
    if (ra !== rb) return ra ? 1 : -1;
    return a.date_ajout < b.date_ajout ? 1 : a.date_ajout > b.date_ajout ? -1 : 0;
  }

  // ---------- Accueil : derniers arrivages ----------
  var arr = $('#arrivages');
  if (arr) {
    arr.innerHTML = squelettes(4);
    chargerCatalogue(function (l) { arr.innerHTML = l.sort(parDate).slice(0, 4).map(carte).join(''); });
  }

  // ---------- En rayon ----------
  var grille = $('#catalogue');
  if (grille) {
    var TYPES = ['Électrique', 'Folk', 'Basse', 'Ampli', 'Clavier', 'Pédales'];
    var TRIS = { recent: 'Plus récents', asc: 'Prix croissant', desc: 'Prix décroissant' };
    var DEFAUT = { etat: 'tout', type: '', max: 0, tri: 'recent', q: '' };
    var STOCK = [];
    var S = lireUrl();

    function lireUrl() {
      var p = new URLSearchParams(location.search);
      var etat = p.get('etat');
      return {
        etat: etat === 'neuf' || etat === 'occasion' ? etat : 'tout',
        type: p.get('type') || '',
        max: +p.get('max') || 0,
        tri: TRIS[p.get('tri')] ? p.get('tri') : 'recent',
        q: p.get('q') || ''
      };
    }
    function ecrireUrl() {
      var p = new URLSearchParams();
      Object.keys(DEFAUT).forEach(function (k) { if (S[k] && S[k] !== DEFAUT[k]) p.set(k, S[k]); });
      var qs = p.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    }
    function correspond(it, sauf) {
      if (sauf !== 'etat' && S.etat !== 'tout' && sansAccents(it.etat) !== S.etat) return false;
      if (sauf !== 'type' && S.type && it.type !== S.type) return false;
      if (S.max && it.prix > S.max) return false;
      if (S.q) {
        var hay = sansAccents(it.nom + ' ' + it.marque + ' ' + it.type);
        var mots = sansAccents(S.q).split(/\s+/).filter(Boolean);
        for (var i = 0; i < mots.length; i++) if (hay.indexOf(mots[i]) === -1) return false;
      }
      return true;
    }

    var champQ = $('#recherche'), selMax = $('#prix-max'), selTri = $('#tri');
    champQ.value = S.q;
    selTri.innerHTML = Object.keys(TRIS).map(function (k) { return '<option value="' + k + '">' + TRIS[k] + '</option>'; }).join('');

    function rendu() {
      // Onglets Neuf / Occasions avec compteurs
      $$('#tabs-etat button').forEach(function (b) {
        var v = b.dataset.v;
        var n = STOCK.filter(function (it) { return correspond(it, 'etat') && (v === 'tout' || sansAccents(it.etat) === v); }).length;
        b.setAttribute('aria-pressed', v === S.etat);
        $('.n', b).textContent = STOCK.length ? n : '';
      });
      // Puces de type : seulement les types présents en stock
      var presents = TYPES.filter(function (t) { return STOCK.some(function (it) { return it.type === t; }); });
      STOCK.forEach(function (it) { if (presents.indexOf(it.type) === -1 && it.type) presents.push(it.type); });
      $('#chips-type').innerHTML = [''].concat(presents).map(function (t) {
        var n = STOCK.filter(function (it) { return correspond(it, 'type') && (!t || it.type === t); }).length;
        return '<button type="button" data-v="' + esc(t) + '" aria-pressed="' + (S.type === t) + '"' + (n || S.type === t ? '' : ' disabled') + '>' +
          (t ? esc(t) : 'Tous') + ' <span class="n">' + n + '</span></button>';
      }).join('');
      // Liste des prix : paliers utiles selon le stock
      var paliers = [300, 500, 1000, 1500, 2000];
      selMax.innerHTML = '<option value="0">Tous les prix</option>' + paliers.map(function (p) {
        return '<option value="' + p + '">Jusqu’à ' + euros(p) + '</option>';
      }).join('');
      selMax.value = String(S.max); if (selMax.value !== String(S.max)) { S.max = 0; selMax.value = '0'; }
      selTri.value = S.tri;

      var l = STOCK.filter(function (it) { return correspond(it); });
      if (S.tri === 'asc') l.sort(function (a, b) { return a.prix - b.prix || parDate(a, b); });
      else if (S.tri === 'desc') l.sort(function (a, b) { return b.prix - a.prix || parDate(a, b); });
      else l.sort(parDate);

      var actif = S.type || S.max || S.q || S.etat !== 'tout';
      $('#compte').textContent = l.length + (l.length > 1 ? ' instruments' : ' instrument');
      $('#reset').hidden = !actif;
      $('#vide').hidden = l.length !== 0;
      grille.innerHTML = l.map(carte).join('');
      ecrireUrl();
    }

    $('#tabs-etat').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { S.etat = b.dataset.v; rendu(); } });
    $('#chips-type').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) { S.type = S.type === b.dataset.v ? '' : b.dataset.v; rendu(); } });
    selMax.addEventListener('change', function () { S.max = +selMax.value; rendu(); });
    selTri.addEventListener('change', function () { S.tri = selTri.value; rendu(); });
    var tq; champQ.addEventListener('input', function () { clearTimeout(tq); tq = setTimeout(function () { S.q = champQ.value.trim(); rendu(); }, 150); });
    function toutEffacer() { S = JSON.parse(JSON.stringify(DEFAUT)); champQ.value = ''; rendu(); }
    $('#reset').addEventListener('click', toutEffacer);
    $('#vide-reset').addEventListener('click', toutEffacer);

    // Retour depuis une fiche : on revient au même endroit de la liste
    var CLE_SCROLL = 'ap-scroll:' + location.search;
    grille.addEventListener('click', function (e) {
      if (e.target.closest('a.prod')) try { sessionStorage.setItem('ap-scroll:' + location.search, String(window.scrollY)); } catch (x) {}
    });
    var scrollFait = false;
    grille.innerHTML = squelettes(6);
    chargerCatalogue(function (l, source) {
      STOCK = l; rendu();
      $('#source-demo').hidden = source !== 'demo' && source !== 'secours';
      if (!scrollFait) {
        scrollFait = true;
        try { var y = +sessionStorage.getItem(CLE_SCROLL); if (y) { window.scrollTo(0, y); sessionStorage.removeItem(CLE_SCROLL); } } catch (x) {}
      }
    });
  }

  // ---------- Visionneuse plein écran (fiche instrument) ----------
  function visionneuse(photos, depart, nom) {
    var i = depart, v = document.createElement('div');
    v.className = 'visionneuse'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Photos : ' + nom);
    v.innerHTML = '<img alt=""><p class="v-compte"></p>' +
      '<button type="button" class="v-fermer" aria-label="Fermer">×</button>' +
      (photos.length > 1 ? '<button type="button" class="v-prec" aria-label="Photo précédente">‹</button><button type="button" class="v-suiv" aria-label="Photo suivante">›</button>' : '');
    document.body.appendChild(v); document.body.classList.add('fige');
    var im = $('img', v), retour = document.activeElement;
    function aller(n) { i = (n + photos.length) % photos.length; im.src = photos[i]; im.alt = nom + ', photo ' + (i + 1); $('.v-compte', v).textContent = photos.length > 1 ? (i + 1) + ' / ' + photos.length : ''; }
    function fermer() { document.removeEventListener('keydown', clavier); v.remove(); document.body.classList.remove('fige'); if (retour) retour.focus(); }
    function clavier(e) { if (e.key === 'Escape') fermer(); if (e.key === 'ArrowLeft') aller(i - 1); if (e.key === 'ArrowRight') aller(i + 1); }
    document.addEventListener('keydown', clavier);
    v.addEventListener('click', function (e) {
      if (e.target.closest('.v-fermer') || e.target === v) fermer();
      else if (e.target.closest('.v-prec')) aller(i - 1);
      else if (e.target.closest('.v-suiv')) aller(i + 1);
    });
    var x0 = null;
    v.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    v.addEventListener('pointerup', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 50) aller(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    aller(i); $('.v-fermer', v).focus();
  }

  // ---------- Fiche instrument ----------
  var fiche = $('#fiche');
  if (fiche) {
    var id = new URLSearchParams(location.search).get('id');
    chargerCatalogue(function (liste) {
      var it = liste.filter(function (x) { return x.id === id; })[0];
      if (!it) {
        fiche.hidden = true; $('#introuvable').hidden = false;
        document.title = 'Instrument plus en rayon — L’Accord Parfait';
        var sim0 = liste.sort(parDate).slice(0, 4);
        $('#similaires').innerHTML = sim0.map(carte).join('');
        $('#sim-titre').textContent = 'Derniers arrivages';
        return;
      }
      fiche.hidden = false; $('#introuvable').hidden = true;
      document.title = it.nom + ' — L’Accord Parfait, Reims';
      var img = $('#f-img'), photos = toutesPhotos(it), courante = 0;
      img.onerror = function () { img.parentNode.classList.add('sans-photo'); img.hidden = true; };
      function montrer(i) {
        courante = i; img.hidden = false; img.parentNode.classList.remove('sans-photo');
        img.src = photos[i] || ''; img.alt = it.nom + (photos.length > 1 ? ', photo ' + (i + 1) + ' sur ' + photos.length : '');
        $$('#f-miniatures button').forEach(function (b, j) { b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      }
      var mini = $('#f-miniatures');
      mini.hidden = photos.length < 2;
      mini.innerHTML = photos.length < 2 ? '' : photos.map(function (u, i) {
        return '<button type="button" aria-label="Photo ' + (i + 1) + '"><img src="' + esc(u) + '" alt="" loading="lazy"></button>';
      }).join('');
      mini.onclick = function (e) { var b = e.target.closest('button'); if (b) montrer($$('#f-miniatures button').indexOf(b)); };
      $('#f-agrandir').onclick = function () { if (photos.length) visionneuse(photos, courante, it.nom); };
      montrer(0);
      $('#f-marque').textContent = it.marque;
      $('#f-nom').textContent = it.nom;
      $('#f-prix').textContent = euros(it.prix);
      $('#f-badges').innerHTML = badgeEtat(it) + '<span class="badge">' + esc(it.type) + '</span>';
      var desc = $('#f-desc'); desc.textContent = it.description || ''; desc.hidden = !it.description;
      var res = it.statut === 'réservé';
      $('#f-form').hidden = res; $('#f-reserve').hidden = !res;
      $('#f-instrument').value = it.id;
      var sim = liste.filter(function (x) { return x.type === it.type && x.id !== it.id; }).sort(function (a, b) {
        return Math.abs(a.prix - it.prix) - Math.abs(b.prix - it.prix);
      }).slice(0, 4);
      $('#similaires').innerHTML = sim.map(carte).join('');
      $('#sim-titre').hidden = !sim.length;
    });
  }
})();
