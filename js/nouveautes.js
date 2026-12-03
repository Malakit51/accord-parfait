// Fenêtre « Du nouveau sur le site », montrée une seule fois par téléphone ou ordinateur (pour Mathieu).
// Pour une prochaine mise à jour : changer VERSION et la liste NOTES. Pour la revoir : ajouter ?nouveautes à l’adresse.
// À retirer au lancement public (avec le bandeau de démonstration) : ce fichier et sa ligne <script> dans les pages.
(function () {
  'use strict';
  var VERSION = '2026-12-03';
  var DATE = '3 décembre 2026';
  var NOTES = [
    ['Une nouvelle présentation', 'Les couleurs et la grenouille de la devanture, de grandes photos, et le dernier instrument arrivé en vitrine sur l’accueil.'],
    ['Vos réglages', 'Dans votre Espace, la mécanique « Réglages » en haut à droite : fermeture (congés…), message en haut du site, horaires, couleurs, durée de réservation.'],
    ['Les instruments vendus', 'Une occasion vendue disparaît tout de suite. Un neuf vendu reste affiché 30 jours, avec « Je veux le même ».'],
    ['Un Espace plus rapide', 'Votre stock s’affiche dès l’ouverture, puis se met à jour tout seul.']
  ];
  var CLE = 'ap-nouveautes';
  var force = /[?&]nouveautes\b/.test(location.search);
  try { if (!force && localStorage.getItem(CLE) === VERSION) return; } catch (e) { return; }

  var espace = document.body.classList.contains('espace');
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var style = document.createElement('style');
  style.textContent =
    '.nv{border:none;padding:0;width:min(520px,calc(100% - 32px));max-height:calc(100% - 32px);border-radius:12px;background:#F6F2EA;color:#161413;box-shadow:0 20px 60px rgba(0,0,0,.45);font-family:inherit}' +
    '.nv[open]{display:flex;flex-direction:column;overflow:hidden}' +
    '.nv::backdrop{background:rgba(22,20,19,.6)}' +
    '.nv-tete{flex:0 0 auto;background:#161413;color:#E8B84A;padding:18px 22px 14px;border-bottom:4px solid #B3202A}' +
    '.nv-tete p{margin:0 0 4px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#F6F2EA;opacity:.8}' +
    '.nv-tete h2{margin:0;font-family:var(--f-titre,Anton,Impact,sans-serif);text-transform:uppercase;font-size:28px;line-height:1.05;letter-spacing:.5px;color:#E8B84A}' +
    '.nv-corps{flex:1 1 auto;min-height:0;padding:4px 22px;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.nv ol{list-style:none;margin:0;padding:0}' +
    '.nv li{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #E2D8C8}' +
    '.nv li:last-child{border-bottom:none}' +
    '.nv-n{flex:0 0 28px;height:28px;border-radius:50%;background:#B3202A;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}' +
    '.nv li strong{display:block;font-size:16px;margin-bottom:2px}' +
    '.nv li span{font-size:15px;line-height:1.45;color:#4A4440}' +
    '.nv-pied{flex:0 0 auto;display:flex;flex-wrap:wrap;gap:10px;padding:12px 22px 18px;border-top:1px solid #E2D8C8}' +
    '.nv-pied a,.nv-pied button{flex:1 1 180px;min-height:48px;border-radius:8px;font:inherit;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}' +
    '.nv-ok{background:#B3202A;color:#fff;border:none}' +
    '.nv-ok:hover{background:#8A1820}' +
    '.nv-voir{background:#fff;color:#161413;border:2px solid #161413}' +
    '.nv-voir:hover{background:#EDE6DA;color:#161413}';
  document.head.appendChild(style);

  var d = document.createElement('dialog');
  d.className = 'nv';
  d.setAttribute('aria-labelledby', 'nv-titre');
  d.innerHTML =
    '<div class="nv-tete"><p>Mise à jour du ' + esc(DATE) + '</p><h2 id="nv-titre">Du nouveau sur le site</h2></div>' +
    '<div class="nv-corps"><ol>' + NOTES.map(function (n, i) {
      return '<li><span class="nv-n" aria-hidden="true">' + (i + 1) + '</span><div><strong>' + esc(n[0]) + '</strong><span>' + esc(n[1]) + '</span></div></li>';
    }).join('') + '</ol></div>' +
    '<div class="nv-pied"><a class="nv-voir" href="' + (espace ? '#parametres' : 'espace.html#parametres') + '">Voir mes réglages</a>' +
    '<button type="button" class="nv-ok">C’est noté</button></div>';
  document.body.appendChild(d);

  function vu() { try { localStorage.setItem(CLE, VERSION); } catch (e) {} }
  d.addEventListener('close', vu);
  d.querySelector('.nv-ok').addEventListener('click', function () { d.close(); });
  d.querySelector('.nv-voir').addEventListener('click', function () { vu(); if (espace) d.close(); });
  // Toucher à côté de la fenêtre la ferme aussi
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });

  function ouvrir() {
    if (typeof d.showModal !== 'function') return;  // très vieux navigateur : tant pis
    try { d.showModal(); d.querySelector('.nv-ok').focus(); } catch (e) {}
  }
  if (document.readyState === 'complete') setTimeout(ouvrir, 600);
  else window.addEventListener('load', function () { setTimeout(ouvrir, 600); });
})();
