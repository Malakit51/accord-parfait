// Écran « Avis clients » de l’Espace Mathieu : les avis Google cités sur l’accueil du site.
// Mathieu copie un avis depuis sa fiche Google et le colle ici ; le site en montre 4 au hasard à chaque visite.
// Données : onglet « Avis » du tableur (action « avis » du script, mêmes règles que texteAvis_ et nomAvis_).
// Tant que l’onglet n’existe pas, on part des avis écrits dans index.html (le premier enregistrement le crée).
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var MAX_TEXTE = 300, MIN_VISIBLES = 4, MAX = 40;
  var FICHE = 'https://www.google.com/maps/search/?api=1&query=L%27Accord+Parfait+5+rue+Gambetta+Reims';
  var NOTE_REPRISE = { retirer: 'Parle de l’équipe ou de plusieurs personnes : à masquer à la reprise du magasin.',
    raccourcir: 'Parle de plusieurs personnes : à raccourcir à la reprise du magasin.' };

  var ctx = null, AVIS = null, edition = null, occupe = false;

  // ───────────── Mêmes règles que le script ─────────────
  // Texte collé depuis Google : sur une ligne, sans émojis, apostrophes typographiques.
  function texteAvis(t) {
    return String(t == null ? '' : t)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '')
      .replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/'/g, '’').replace(/\s+/g, ' ').trim();
  }
  // « laurent wael » ou « Salvador BADILLO » → « Laurent W. », « Salvador B. » ; « Sona » reste « Sona ».
  function nomAvis(n) {
    var m = String(n == null ? '' : n).replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(String);
    if (!m.length) return '';
    var p = m[0];
    if (p === p.toUpperCase() || p === p.toLowerCase()) p = p.toLowerCase().replace(/(^|[-’'])(\S)/g, function (x, a, b) { return a + b.toUpperCase(); });
    return (m.length > 1 ? p + ' ' + m[1].charAt(0).toUpperCase() + '.' : p).slice(0, 40);
  }
  function etoiles(n) { return '★★★★★'.slice(0, n) + (n < 5 ? '☆' : ''); }
  function visibles(l) { return l.filter(function (a) { return a.visible !== false; }).length; }

  // Avis écrits dans index.html : point de départ tant que l’onglet « Avis » n’existe pas
  function depuisAccueil() {
    return fetch('index.html', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, 'text/html');
      return [].slice.call(doc.querySelectorAll('.r-avis-liste figure')).map(function (f) {
        var cap = f.querySelector('figcaption'), et = cap.querySelector('.etoiles');
        var qui = cap.textContent.replace(et ? et.textContent : '', '').trim().split(' · ');
        return { texte: texteAvis(f.querySelector('blockquote').textContent), nom: qui[0].trim(), annee: Number(qui[1]) || '',
          etoiles: et && (et.textContent.match(/★/g) || []).length === 4 ? 4 : 5, visible: true, note: NOTE_REPRISE[f.dataset.reprise] || '' };
      }).filter(function (a) { return a.texte && a.nom; });
    });
  }

  // ───────────── Affichage ─────────────
  function rendre() {
    var z = $('#avis-contenu'), n = visibles(AVIS), zf = $('#av-form-zone'), form = edition && zf ? zf.firstChild : null;
    z.innerHTML =
      '<p class="astuce">Les avis Google cités sur l’accueil du site. À chaque visite, 4 sont tirés au hasard parmi ceux affichés. ' +
        'Changements visibles sur le site au bout de 2 minutes environ.</p>' +
      '<div class="av-barre"><button type="button" class="btn btn-rouge" id="av-ajouter"' + (AVIS.length >= MAX ? ' disabled' : '') + '>Ajouter un avis</button>' +
        '<a class="btn btn-clair" href="' + FICHE + '" target="_blank" rel="noopener">Ouvrir ma fiche Google</a></div>' +
      '<div id="av-form-zone"></div>' +
      '<p class="av-compte"><strong>' + n + '</strong> ' + (n > 1 ? 'avis affichés' : 'avis affiché') + ' sur le site' +
        (AVIS.length > n ? ' · ' + (AVIS.length - n) + ' masqué' + (AVIS.length - n > 1 ? 's' : '') : '') + ' (' + MIN_VISIBLES + ' au minimum)</p>' +
      '<ul class="av-liste">' + AVIS.map(function (a, i) {
        var vu = a.visible !== false;
        return '<li class="card av-item' + (vu ? '' : ' masque') + '" data-i="' + i + '">' +
          '<span class="pastille ' + (vu ? 'av-affiche' : 'av-masque') + '">' + (vu ? 'Affiché sur le site' : 'Masqué') + '</span>' +
          '<blockquote>' + esc(a.texte) + '</blockquote>' +
          '<p class="av-qui"><span class="av-etoiles" role="img" aria-label="' + a.etoiles + ' étoiles sur 5">' + etoiles(a.etoiles) + '</span> ' + esc(a.nom) + (a.annee ? ' · ' + esc(a.annee) : '') + '</p>' +
          (a.note ? '<p class="av-note">' + esc(a.note) + '</p>' : '') +
          '<div class="d-actions">' +
            '<button type="button" class="btn btn-clair av-basculer">' + (vu ? 'Masquer' : 'Afficher') + '</button>' +
            '<button type="button" class="btn btn-clair av-modifier">Modifier</button>' +
            '<button type="button" class="btn btn-clair av-suppr">Supprimer</button>' +
          '</div></li>';
      }).join('') + '</ul>';
    if (form) $('#av-form-zone').appendChild(form);  // formulaire en cours : gardé tel quel
  }

  // ───────────── Ajouter ou modifier un avis ─────────────
  function formulaire(i) {
    var a = i >= 0 ? AVIS[i] : { texte: '', nom: '', annee: new Date().getFullYear(), etoiles: 5 };
    var an = new Date().getFullYear(), annees = '';
    for (var y = an; y >= an - 15; y--) annees += '<option' + (Number(a.annee) === y ? ' selected' : '') + '>' + y + '</option>';
    edition = { i: i };
    $('#av-form-zone').innerHTML =
      '<form class="card param av-form" id="av-form" novalidate>' +
        '<h2>' + (i >= 0 ? 'Modifier l’avis' : 'Ajouter un avis') + '</h2>' +
        (i >= 0 ? '' : '<p class="astuce">Sur votre fiche Google, ouvrez l’avis et touchez son texte longuement pour le copier, puis collez-le ici. Si le téléphone refuse de copier, recopiez-le. Vous pouvez corriger les fautes de frappe.</p>') +
        '<div class="field"><label for="av-texte">Texte de l’avis</label><textarea id="av-texte" rows="5">' + esc(a.texte) + '</textarea>' +
          '<span class="param-compteur" id="av-compteur" aria-live="polite"></span></div>' +
        '<div class="field"><label for="av-nom">Nom</label><input id="av-nom" autocomplete="off" autocapitalize="words" placeholder="Ex. : Laurent Wael" value="' + esc(a.nom) + '">' +
          '<span class="astuce">Le site n’affiche que l’initiale du nom de famille.</span></div>' +
        '<div class="param-2">' +
          '<div class="field"><label for="av-annee">Année de l’avis</label><select id="av-annee">' + annees + '</select></div>' +
          '<div class="field"><span class="av-label" id="av-et-titre">Étoiles</span><div class="choix choix-2" id="av-etoiles" role="radiogroup" aria-labelledby="av-et-titre">' +
            [5, 4].map(function (n) { return '<label><input type="radio" name="av-et" value="' + n + '"' + (a.etoiles === n ? ' checked' : '') + '><span>' + n + ' ★</span></label>'; }).join('') +
          '</div></div>' +
        '</div>' +
        '<p class="astuce">Google écrit « il y a 2 ans » : comptez à partir de cette année. Seuls les avis à 4 ou 5 étoiles sont cités.</p>' +
        '<div class="av-apercu"><p class="av-apercu-t">Aperçu sur le site</p><blockquote id="av-ap-texte"></blockquote><p id="av-ap-qui"></p></div>' +
        '<p class="erreur" role="alert" hidden></p>' +
        '<div class="d-actions"><button type="submit" class="btn btn-rouge">' + (i >= 0 ? 'Enregistrer' : 'Ajouter') + '</button>' +
          '<button type="button" class="btn btn-clair" id="av-annuler">Annuler</button></div>' +
      '</form>';
    var f = $('#av-form');
    f.addEventListener('input', apercu);
    f.addEventListener('change', apercu);
    f.addEventListener('submit', valider);
    $('#av-annuler').addEventListener('click', fermerFormulaire);
    apercu();
    f.scrollIntoView({ block: 'start' });
    if (i < 0) setTimeout(function () { $('#av-texte').focus(); }, 50);
  }
  function lireFormulaire() {
    var et = $('#av-etoiles input:checked');
    return { texte: texteAvis($('#av-texte').value), nom: nomAvis($('#av-nom').value), annee: Number($('#av-annee').value), etoiles: et ? Number(et.value) : 5 };
  }
  function apercu() {
    var a = lireFormulaire(), c = $('#av-compteur'), trop = a.texte.length > MAX_TEXTE;
    c.textContent = a.texte.length + ' / ' + MAX_TEXTE + (trop ? ' : trop long, raccourcissez-le (vous pouvez couper avec « […] »)' : '');
    c.classList.toggle('trop', trop);
    $('#av-ap-texte').textContent = a.texte || 'Le texte de l’avis s’affichera ici.';
    $('#av-ap-qui').textContent = etoiles(a.etoiles) + ' ' + (a.nom || 'Nom') + ' · ' + a.annee;
  }
  function fermerFormulaire() { edition = null; $('#av-form-zone').innerHTML = ''; }
  function valider(e) {
    e.preventDefault();
    var a = lireFormulaire(), err = $('#av-form .erreur'), msg = '';
    if (!a.texte) msg = 'Collez ou écrivez le texte de l’avis.';
    else if (a.texte.length > MAX_TEXTE) msg = 'Avis trop long : ' + MAX_TEXTE + ' caractères au plus.';
    else if (!a.nom) msg = 'Indiquez le nom affiché sur Google.';
    err.hidden = !msg; err.textContent = msg;
    if (msg) return;
    var l = AVIS.slice(), i = edition.i;
    if (i >= 0) l[i] = Object.assign({}, l[i], a);
    else l.unshift(Object.assign(a, { visible: true, note: '' }));
    enregistrer(l, i >= 0 ? 'Avis modifié.' : 'Avis ajouté : il apparaîtra sur le site.', true);
  }

  // ───────────── Enregistrement (la liste entière, comme dans l’onglet « Avis ») ─────────────
  function enregistrer(l, message, ferme) {
    if (occupe) return;
    if (visibles(l) < MIN_VISIBLES) { ctx.toast('Gardez au moins ' + MIN_VISIBLES + ' avis affichés sur le site.'); return; }
    occupe = true;
    document.querySelectorAll('#avis-contenu button').forEach(function (b) { b.disabled = true; });
    ctx.api('avis', { liste: l }).then(function (r) {
      occupe = false;
      if (!r || !r.ok) {
        document.querySelectorAll('#avis-contenu button').forEach(function (b) { b.disabled = b.id === 'av-ajouter' && AVIS.length >= MAX; });
        var err = $('#av-form .erreur');
        if (err) { err.hidden = false; err.textContent = (r && r.erreur) || 'Enregistrement impossible.'; } else ctx.toast((r && r.erreur) || 'Enregistrement impossible.');
        return;
      }
      AVIS = r.avis || l;
      if (window.InfosSite) window.InfosSite.memoriserAvis(AVIS);  // le site de ce téléphone suit tout de suite
      if (ferme) edition = null;
      rendre();
      ctx.toast(message);
    });
  }

  function clic(e) {
    var b = e.target.closest('button'); if (!b || occupe) return;
    if (b.id === 'av-ajouter') { formulaire(-1); return; }
    var li = b.closest('.av-item'); if (!li) return;
    var i = Number(li.dataset.i), a = AVIS[i], l = AVIS.slice();
    if (b.classList.contains('av-modifier')) { formulaire(i); return; }
    if (b.classList.contains('av-basculer')) {
      l[i] = Object.assign({}, a, { visible: a.visible === false });
      enregistrer(l, l[i].visible ? 'Avis de nouveau affiché sur le site.' : 'Avis masqué : il n’apparaît plus sur le site.');
      return;
    }
    if (b.classList.contains('av-suppr')) {
      if (!confirm('Supprimer l’avis de ' + a.nom + ' ? Pour le retirer du site sans le perdre, touchez plutôt « Masquer ».')) return;
      l.splice(i, 1);
      if (edition && edition.i === i) edition = null; else if (edition && edition.i > i) edition.i--;
      enregistrer(l, 'Avis supprimé.');
    }
  }

  function ouvrir(c) {
    ctx = c;
    var z = $('#avis-contenu');
    if (!z.dataset.pret) { z.addEventListener('click', clic); z.dataset.pret = '1'; }
    if (AVIS) { rendre(); return; }
    z.innerHTML = '<p class="chargement">Chargement des avis…</p>';
    ctx.api('avis').then(function (r) {
      if (!r || !r.ok) { z.innerHTML = '<p class="erreur">' + esc((r && r.erreur) || 'Chargement impossible.') + '</p>'; return; }
      return (r.avis ? Promise.resolve(r.avis) : depuisAccueil()).then(function (l) { AVIS = l; rendre(); });
    }).catch(function () { z.innerHTML = '<p class="erreur">Chargement impossible. Vérifiez le réseau et réessayez.</p>'; });
  }

  window.AvisEspace = { ouvrir: ouvrir, oublier: function () { AVIS = null; edition = null; } };
})();
