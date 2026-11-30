(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var euros = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0€'; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };

  // Menu mobile
  var burger = $('.burger'), nav = $('.nav');
  if (burger && nav) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('ouvert');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });

  // Formulaires de démonstration
  $$('form.form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = $('.rgpd input', f);
      if (c && !c.checked) { c.focus(); alert('Merci de cocher la case de consentement.'); return; }
      f.classList.add('envoye');
    });
    var r = $('.recommencer', f);
    if (r) r.addEventListener('click', function () { f.reset(); f.classList.remove('envoye'); });
  });

  function carte(it) {
    var badge = it.etat === 'Occasion' ? 'occasion' : 'neuf';
    return '<a class="card prod' + (it.reserve ? ' reserve' : '') + '" href="instrument.html?id=' + it.id + '">' +
      '<img src="img/instruments/' + it.id + '.jpg" alt="' + esc(it.nom) + '" loading="lazy" width="480" height="320">' +
      '<div class="body"><div class="badges"><span class="badge ' + badge + '">' + it.etat + '</span><span class="badge">' + it.type + '</span></div>' +
      '<h3>' + esc(it.nom) + '</h3><span class="prix">' + euros(it.prix) + '</span>' +
      '<div class="cta"><span>' + (it.reserve ? 'Déjà réservé' : 'Voir et réserver') + '</span></div></div></a>';
  }

  // Derniers arrivages (accueil)
  var arr = $('#arrivages');
  if (arr && window.STOCK) arr.innerHTML = window.STOCK.slice(0, 4).map(carte).join('');

  // Catalogue
  var grille = $('#catalogue');
  if (grille && window.STOCK) {
    var params = new URLSearchParams(location.search);
    var S = { etat: params.get('etat') === 'occasion' ? 'Occasion' : (params.get('etat') === 'neuf' ? 'Neuf' : 'Tout'),
              type: 'Tous', max: 2500, tri: 'Nouveautés', q: '' };
    function bindChips(sel, key) {
      $$(sel + ' button').forEach(function (b) {
        b.addEventListener('click', function () { S[key] = b.dataset.v; rendu(); });
      });
    }
    bindChips('#tabs-etat', 'etat'); bindChips('#chips-type', 'type'); bindChips('#chips-tri', 'tri');
    $('#prix-max').addEventListener('input', function (e) { S.max = +e.target.value; rendu(); });
    $('#recherche').addEventListener('input', function (e) { S.q = e.target.value; rendu(); });
    $('#reset').addEventListener('click', function () {
      S = { etat: 'Tout', type: 'Tous', max: 2500, tri: 'Nouveautés', q: '' };
      $('#recherche').value = ''; $('#prix-max').value = 2500; rendu();
    });
    var bf = $('.btn-filtres'), fl = $('.filtres');
    bf.addEventListener('click', function () {
      var o = fl.classList.toggle('ferme') === false;
      bf.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    function rendu() {
      $$('#tabs-etat button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === S.etat); });
      $$('#chips-type button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === S.type); });
      $$('#chips-tri button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === S.tri); });
      $('#prix-label').textContent = euros(S.max);
      var q = S.q.trim().toLowerCase();
      var l = window.STOCK.filter(function (it) {
        return (S.etat === 'Tout' || it.etat === S.etat) && (S.type === 'Tous' || it.type === S.type) &&
          it.prix <= S.max && (!q || it.nom.toLowerCase().indexOf(q) !== -1);
      });
      if (S.tri === 'Prix croissant') l.sort(function (a, b) { return a.prix - b.prix; });
      if (S.tri === 'Prix décroissant') l.sort(function (a, b) { return b.prix - a.prix; });
      $('#compte').textContent = l.length;
      $('#vide').hidden = l.length !== 0;
      grille.innerHTML = l.map(carte).join('');
    }
    rendu();
  }

  // Fiche instrument
  var fiche = $('#fiche');
  if (fiche && window.STOCK) {
    var id = new URLSearchParams(location.search).get('id');
    var it = window.STOCK.filter(function (x) { return x.id === id; })[0] || window.STOCK[0];
    document.title = it.nom + ' — L’Accord Parfait';
    $('#f-img').src = 'img/instruments/' + it.id + '.jpg'; $('#f-img').alt = it.nom;
    $('#f-nom').textContent = it.nom; $('#f-prix').textContent = euros(it.prix);
    $('#f-badges').innerHTML = '<span class="badge ' + (it.etat === 'Occasion' ? 'occasion' : 'neuf') + '">' + it.etat + '</span><span class="badge">' + it.type + '</span>';
    if (it.reserve) { $('#f-form').hidden = true; $('#f-reserve').hidden = false; }
    var sim = window.STOCK.filter(function (x) { return x.type === it.type && x.id !== it.id; }).slice(0, 4);
    $('#similaires').innerHTML = sim.map(carte).join('');
  }
})();
