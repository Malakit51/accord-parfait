// Partager un instrument (fiche du site et Espace Mathieu) : menu de partage du téléphone
// (WhatsApp, SMS, Facebook, Instagram…) avec la photo et un texte prêt, sinon lien copié.
// La photo est préparée dès l’ouverture de la fiche : Safari refuse un partage lancé trop
// longtemps après le geste, on ne peut donc pas la télécharger au moment du clic.
(function () {
  'use strict';
  var prete = {};  // adresse de la photo → fichier prêt (ou null si impossible)

  // Photo Google Drive : l’adresse « thumbnail » redirige sans autoriser la lecture par la page ;
  // l’adresse finale (lh3.googleusercontent.com) l’autorise.
  function adresseLisible(u) {
    var m = String(u || '').match(/drive\.google\.com\/thumbnail\?(?:[^#]*&)?id=([\w-]+)/) || String(u || '').match(/[?&]id=([\w-]+)/);
    if (m && /drive\.google\.com/.test(u)) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w1200';
    return u;
  }
  function enFichier(blob) {
    try { return new File([blob], 'instrument.jpg', { type: blob.type || 'image/jpeg' }); } catch (e) { return null; }
  }
  function peutJoindre(f) {
    try { return !!(f && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; }
  }

  // À appeler à l’ouverture : télécharge la photo en arrière-plan (sans effet si le partage de fichiers n’existe pas)
  function preparer(photo) {
    if (!photo || photo in prete || !navigator.canShare) return;
    prete[photo] = null;
    if (/^data:image\//.test(photo)) {
      fetch(photo).then(function (r) { return r.blob(); }).then(function (b) { var f = enFichier(b); if (peutJoindre(f)) prete[photo] = f; }).catch(function () {});
      return;
    }
    var ctrl = window.AbortController ? new AbortController() : null;
    if (ctrl) setTimeout(function () { ctrl.abort(); }, 8000);
    fetch(adresseLisible(photo), { mode: 'cors', credentials: 'omit', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (b) { if (!/^image\//.test(b.type)) return; var f = enFichier(b); if (peutJoindre(f)) prete[photo] = f; })
      .catch(function () {});
  }

  function copier(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).catch(function () { return copierVieux(t); });
    return copierVieux(t);
  }
  function copierVieux(t) {
    return new Promise(function (ok, ko) {
      var z = document.createElement('textarea'); z.value = t; z.setAttribute('readonly', ''); z.style.position = 'fixed'; z.style.opacity = '0';
      document.body.appendChild(z); z.select();
      try { document.execCommand('copy') ? ok() : ko(); } catch (e) { ko(e); } finally { z.remove(); }
    });
  }

  // o = { texte, url, photo, message(texte) } ; message() affiche un petit retour (« Lien copié »)
  function partager(o) {
    var dire = o.message || function () {};
    var fichier = prete[o.photo] || null;
    if (navigator.share) {
      var d = fichier ? { files: [fichier], text: o.texte + '\n' + o.url } : { text: o.texte, url: o.url };
      return navigator.share(d).catch(function (e) {
        if (e && e.name === 'AbortError') return;              // l’utilisateur a fermé le menu
        if (fichier) return navigator.share({ text: o.texte, url: o.url }).catch(function () {});
      });
    }
    return copier(o.texte + '\n' + o.url).then(function () { dire('Lien copié : collez-le où vous voulez.'); },
      function () { dire('Copie impossible : ' + o.url); });
  }

  // « Gretsch Hot Rod, occasion, 1 950 € » (sans l’état pour les partitions)
  function resume(it, euros, sansEtat) {
    return [it.nom, sansEtat ? '' : String(it.etat || '').toLowerCase(), Number(it.prix) ? euros(it.prix) : ''].filter(Boolean).join(', ');
  }

  window.Partage = { preparer: preparer, partager: partager, resume: resume };
})();
