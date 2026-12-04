// Recadrage et rotation d’une photo dans un cadre 4:3 (le format des fiches du site).
// Glisser pour déplacer, pincer (ou molette, ou curseur) pour zoomer, bouton pour pivoter d’un quart de tour.
// Si on dézoome au-delà de l’image, les bords sont remplis par la photo elle-même, agrandie, floutée
// et assombrie (fond flou, 04/12/2026 : le sable d’avant faisait des bandes sur les photos sombres).
// Utilisé par l’Espace Mathieu (js/espace.js).
(function () {
  'use strict';
  var FOND = '#EDE6DA', ZOOM_MAX = 4;

  window.Recadrage = function (toile, surChangement) {
    var W = toile.width, H = toile.height, ctx = toile.getContext('2d');
    var src = null, flou = null, base = 1, zMin = 1, z = 1, cx = 0, cy = 0;
    var doigts = {}, ecartPrec = 0;

    function bornes() {
      var e = base * z, hw = W / (2 * e), hh = H / (2 * e);
      // si l’image dépasse le cadre, on l’empêche de laisser apparaître le fond ; sinon on la centre
      cx = src.width >= 2 * hw ? Math.min(Math.max(cx, hw), src.width - hw) : src.width / 2;
      cy = src.height >= 2 * hh ? Math.min(Math.max(cy, hh), src.height - hh) : src.height / 2;
    }
    function dessiner(c, w, h) {
      var k = c.getContext('2d'), e = base * z * (w / W);
      k.fillStyle = FOND; k.fillRect(0, 0, w, h);
      k.imageSmoothingQuality = 'high';
      if (flou) {  // fond flou : la photo réduite à quelques pixels puis agrandie (marche sur tous les navigateurs)
        var f = Math.max(w / flou.width, h / flou.height);
        k.drawImage(flou, (w - flou.width * f) / 2, (h - flou.height * f) / 2, flou.width * f, flou.height * f);
        k.fillStyle = 'rgba(0,0,0,.3)'; k.fillRect(0, 0, w, h);
      }
      k.save(); k.translate(w / 2, h / 2); k.scale(e, e);
      k.drawImage(src, -cx, -cy);
      k.restore();
    }
    function rendu() { if (src) { bornes(); dessiner(toile, W, H); if (surChangement) surChangement(); } }
    // Deux réductions successives : un flou doux, sans effet de pavés
    function preparerFlou() {
      var r = function (c, l) { var o = document.createElement('canvas'); o.width = l; o.height = Math.max(1, Math.round(l * c.height / c.width));
        var k = o.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(c, 0, 0, o.width, o.height); return o; };
      var petit = r(r(src, 96), 24);
      flou = r(petit, 192);
    }
    function cadrer(initial) {
      var cover = Math.max(W / src.width, H / src.height), contain = Math.min(W / src.width, H / src.height);
      base = cover; zMin = contain / cover;
      // photo en hauteur (guitare debout) : on la montre entière ; sinon on remplit le cadre
      z = initial && src.height > src.width ? zMin : 1;
      cx = src.width / 2; cy = src.height / 2;
      rendu();
    }

    var api = {
      charger: function (img) {
        var k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
        src = document.createElement('canvas');
        src.width = Math.round(img.naturalWidth * k); src.height = Math.round(img.naturalHeight * k);
        src.getContext('2d').drawImage(img, 0, 0, src.width, src.height);
        preparerFlou(); cadrer(true);
      },
      pivoter: function () {
        if (!src) return;
        var r = document.createElement('canvas'); r.width = src.height; r.height = src.width;
        var k = r.getContext('2d'); k.translate(r.width, 0); k.rotate(Math.PI / 2); k.drawImage(src, 0, 0);
        src = r; preparerFlou(); cadrer(true);
      },
      recentrer: function () { if (src) cadrer(true); },
      zoom: function (v) { if (src) { z = Math.min(ZOOM_MAX, Math.max(zMin, v)); rendu(); } },
      etat: function () { return { z: z, zMin: zMin, zMax: ZOOM_MAX }; },
      exporter: function (largeur, qualite) {
        var c = document.createElement('canvas'); c.width = largeur; c.height = Math.round(largeur * 3 / 4);
        dessiner(c, c.width, c.height);
        return c.toDataURL('image/jpeg', qualite);
      },
      vider: function () { src = null; flou = null; ctx.clearRect(0, 0, W, H); }
    };

    // Gestes : un doigt déplace, deux doigts zooment
    function pos(e) { var r = toile.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
    toile.addEventListener('pointerdown', function (e) { if (!src) return; toile.setPointerCapture(e.pointerId); doigts[e.pointerId] = pos(e); ecartPrec = 0; });
    toile.addEventListener('pointermove', function (e) {
      if (!src || !doigts[e.pointerId]) return;
      var p = pos(e), ids = Object.keys(doigts);
      if (ids.length === 1) {
        var d = doigts[e.pointerId], e2 = base * z;
        cx -= (p.x - d.x) / e2; cy -= (p.y - d.y) / e2;
      }
      doigts[e.pointerId] = p;
      if (ids.length === 2) {
        var a = doigts[ids[0]], b = doigts[ids[1]], ecart = Math.hypot(a.x - b.x, a.y - b.y);
        if (ecartPrec) z = Math.min(ZOOM_MAX, Math.max(zMin, z * ecart / ecartPrec));
        ecartPrec = ecart;
      }
      rendu();
    });
    function lacher(e) { delete doigts[e.pointerId]; ecartPrec = 0; }
    toile.addEventListener('pointerup', lacher);
    toile.addEventListener('pointercancel', lacher);
    toile.addEventListener('wheel', function (e) { if (!src) return; e.preventDefault(); api.zoom(z * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
    return api;
  };
})();
