// Mise en valeur automatique d’une photo détourée (fond transparent).
//
// L’iPhone (iOS 16+) et les Samsung récents savent isoler un objet : appui long
// sur l’instrument dans Photos / Galerie, puis « Enregistrer l’image ».
// On obtient un PNG sans fond. Cette fonction le pose, centré, sur un fond neutre
// aux couleurs du site, avec une ombre douce et des marges toujours identiques.
//
// Une photo normale (sans transparence) renvoie null : on la garde telle quelle.
//
// Utilisé par l’Espace Mathieu (js/espace.js) et par la page apercu-photos.html.
// Pour désactiver : CONFIG.MISE_EN_VALEUR = false dans js/config.js.
(function () {
  'use strict';

  var FOND_HAUT = '#FBF8F2', FOND_BAS = '#E9E0D2';

  // source : canvas ou image déjà chargée ; largeur : largeur de l’image produite (format 4:3)
  window.miseEnValeur = function (source, largeur) {
    var sw = source.naturalWidth || source.width, sh = source.naturalHeight || source.height;
    if (!sw || !sh) return null;

    // 1. Analyse de la transparence sur une copie réduite (rapide, même sur un vieux téléphone)
    var k = Math.min(1, 800 / Math.max(sw, sh));
    var aw = Math.max(1, Math.round(sw * k)), ah = Math.max(1, Math.round(sh * k));
    var a = document.createElement('canvas'); a.width = aw; a.height = ah;
    var actx = a.getContext('2d');
    actx.drawImage(source, 0, 0, aw, ah);
    var px;
    try { px = actx.getImageData(0, 0, aw, ah).data; } catch (e) { return null; }
    var transparents = 0, opaques = 0, x0 = aw, y0 = ah, x1 = -1, y1 = -1;
    for (var y = 0; y < ah; y++) {
      for (var x = 0; x < aw; x++) {
        var al = px[(y * aw + x) * 4 + 3];
        if (al < 128) transparents++;
        if (al > 24) { opaques++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
    }
    var total = aw * ah;
    // Pas (ou trop peu) de transparence : ce n’est pas une photo détourée.
    if (transparents < total * 0.05 || opaques < total * 0.02 || x1 < 0) return null;

    // 2. Contour de l’instrument, ramené à la taille d’origine
    var bx = x0 / k, by = y0 / k, bw = (x1 - x0 + 1) / k, bh = (y1 - y0 + 1) / k;

    // 3. Composition 4:3 : fond dégradé, instrument centré, marges fixes, ombre douce
    var W = largeur || 1600, H = Math.round(W * 3 / 4);
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, FOND_HAUT); g.addColorStop(1, FOND_BAS);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    var marge = 0.09;
    var boiteL = W * (1 - 2 * marge), boiteH = H * (1 - 2 * marge) - W * 0.012;
    var e = Math.min(boiteL / bw, boiteH / bh, 2.5); // pas d’agrandissement excessif (flou)
    var dw = bw * e, dh = bh * e;
    var dx = (W - dw) / 2, dy = (H - dh) / 2 - W * 0.006;

    ctx.imageSmoothingQuality = 'high';
    ctx.shadowColor = 'rgba(28,26,25,0.30)';
    ctx.shadowBlur = W * 0.028;
    ctx.shadowOffsetY = W * 0.012;
    ctx.drawImage(source, bx, by, bw, bh, dx, dy, dw, dh);
    return c;
  };
})();
