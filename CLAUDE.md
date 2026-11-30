# L'Accord Parfait — site internet

Site du magasin de musique **L'Accord Parfait**, 5 rue Gambetta, 51100 Reims (tél. 03 26 47 33 68).
Projet mené bénévolement par Maxime (cousin du gérant) : il fait la **mise en place**, pas l'animation au quotidien.
Le dépôt contient déjà un site de démonstration statique (HTML/CSS/JS) issu d'une maquette validée. On part de là.

## Le magasin et son gérant

- Ouvert en **1946**, plusieurs propriétaires depuis. Spécialiste guitare de la région.
- **Mathieu** y travaille depuis plus de 20 ans et va le reprendre **seul**. Il fait tout : accueil, conseil, lutherie (luthier diplômé). Pas d'équipe : ne jamais écrire « notre équipe ».
- Ouvert du mardi au samedi, 10h–12h et 14h–19h. Parking Gambetta (1re heure gratuite). Face au conservatoire. Pass Culture accepté.
- Note Google : 4,7/5, environ 100 avis. Fiche Google gérée par Mathieu.
- Avis sur l’accueil (`index.html`, bloc « Ils en parlent ») : 4 extraits en place (copiés depuis Google, fautes de frappe corrigées, passage au pluriel retiré chez Salvador B.), mention « Extraits choisis parmi les avis Google ». Présélection du 30/11/2026, à valider par Mathieu : Christ R. (2026, réglage et réparation), David B. (2025, réglages), Salvador B. (2025, choix), Al D. (2023, accueil). Réserve : Sona, Bruno R., Franck A., Jérémy D. **Écarter les avis qui parlent des « patrons », de « l'équipe » ou de « Christophe »** : Mathieu est désormais seul. L'avis à 1 étoile, affiché en premier sur Google, n'a pas de réponse : proposer à Mathieu d'y répondre.
- Voisin complémentaire : NG Musique (instruments à vent), 32 rue Gambetta.

## Contraintes qui guident tous les choix

- Mathieu fera les mises à jour **seul, depuis son iPhone, en moins de 30 minutes par semaine**, avec un niveau informatique « minimum ». Ajouter ou retirer un instrument doit tenir en quelques gestes.
- Budget : le moins possible. Objectif : ne payer que le nom de domaine.
- Pas de dépendance à Maxime au quotidien : le site ne doit pas « casser » et doit pouvoir être compris par quelqu'un d'autre.
- **Mobile d'abord** : la plupart des visiteurs arrivent sur téléphone.
- Ne rien mettre en ligne qui demande une mise à jour régulière que Mathieu ne pourra pas tenir (pas de « nouveautés partitions », pas d'actualités).

## Décisions prises (ne pas remettre en cause sans demander)

- **5 rubriques** : Accueil · En rayon · Partitions · Services · Infos pratiques.
- **En rayon** = catalogue filtrable (Tout / Neuf / Occasions, type, prix max, tri, recherche par nom ou marque). Lien direct vers les occasions : `en-rayon.html?etat=occasion`.
- Types : Électrique, Folk, Basse, Ampli, Clavier (+ Pédales quand il y aura du stock).
- **Réservation en ligne, paiement en magasin** : l'instrument est gardé 48 h (durée à confirmer). Pas de paiement en ligne pour l'instant, pas d'envoi postal.
- Cordes et accessoires : **non catalogués**, simple bloc « en magasin ». Pédales : bloc dédié, à cataloguer plus tard.
- Partitions : présentation (plus de 5000 en stock, styles, instruments) + formulaire « Commander une partition ». Pas de catalogue de partitions.
- Services : lutherie (tarifs à venir), reprise et dépôt-vente, studio de répétition (**à confirmer**), Pass Culture.
- Infos pratiques : horaires, téléphone, parking, moyens de paiement, carte, formulaire de contact.
- Les e-mails du site (réservations, partitions, contact) partent vers l’**adresse du magasin**, pas vers celle de Mathieu. Le domaine est payé par le compte du magasin.
- Infos éditables par Mathieu (horaires, annonce de fermeture, tarifs) : **pas dans un premier temps**, mais l’architecture doit le permettre plus tard (ex. un onglet « Infos du site » dans le tableur). Ne rien coder qui ferme cette porte.
- **Photos** (décidé le 30/11/2026) : un **coin photo fixe** au magasin (fond uni gris moyen ou mur clair, même pied de guitare, repère au sol, lumière du jour sans flash, instrument entier avec de l’air autour). Les occasions sont toujours photographiées en vrai. Photos du fabricant : seulement pour les neufs, et seulement si la marque ou le distributeur l’autorise (à demander par Mathieu), avec la mention « Photo fabricant, non contractuelle ». Le détourage automatique (photo détourée par le téléphone, posée sur un fond neutre) a été essayé puis retiré : contours ratés quand le fond est peu contrasté. Mathieu pourra en reparler ; le code est récupérable avec `git revert 832221c`.
- Tous les formulaires ont une case de consentement RGPD. Mentions légales et politique de confidentialité obligatoires avant la mise en ligne réelle.

## Identité visuelle (reprise de la devanture)

- Couleurs : noir `#1C1A19`, rouge enseigne `#B3202A` (foncé `#8A1820`), or `#E8B84A`, crème `#F6F2EA`, sable `#EDE6DA`, texte secondaire `#4A4440`. Orange façade `#E8692E` en réserve.
- Polices : **Anton** (titres, prix, nom du magasin, en capitales condensées comme l'enseigne) + **Inter** (texte). Google Fonts.
- Logo : la grenouille guitariste sur planche de bois (`img/logo.webp`).
- Badges : Neuf = fond `#F3E3B8` texte `#5C4410` ; Occasion = fond noir texte or.
- Contrastes AA, cibles tactiles ≥ 44 px, vrais `<button>`/`<a>`/`<label>`.
- Textes en français, apostrophes typographiques (’), espaces insécables avant € et dans les prix (`1 950 €`).

## État actuel du dépôt

- Pages : `index.html`, `en-rayon.html`, `instrument.html?id=…`, `partitions.html`, `services.html`, `infos.html`.
- `css/style.css` (responsive, menu burger < 820 px, barre « Appeler / Itinéraire » collante sur mobile).
- `js/config.js` : **seul réglage** — `API_URL` de l'Apps Script. Vide = mode démo.
- `js/data.js` : catalogue de démonstration (`STOCK_DEMO`, 28 instruments repris de l'ancien site, prix probablement périmés), mêmes colonnes que le tableur. Sert si `API_URL` est vide, ou en secours si le tableur ne répond pas et qu'aucune copie n'est en mémoire.
- `js/app.js` : chargement du catalogue (copie locale affichée tout de suite, puis tableur), filtres en rayon (état, type, prix, tri, recherche sans accents, état dans l'URL), fiche, formulaires encore **factices** (étape 4).
- `espace.html` + `js/espace.js` + `css/espace.css` : Espace Mathieu (photo principale cadrée avec `js/recadrage.js`, jusqu’à 15 photos supplémentaires facultatives, colonne `photos` du tableur, une adresse par ligne). En mode démo, il travaille dans le `localStorage` du navigateur (code `123456`) et le catalogue public de ce même navigateur reflète les changements.
- **Mise à jour du script avec clasp** (installé le 30/11/2026 sur le PC de Maxime, connecté au Gmail de démo, 3 accès seulement : projets, déploiements, application web). `apps-script/.clasp.json` relie le dossier au script. Depuis `apps-script/` : `clasp push --force` puis `clasp redeploy AKfycbz1Y9VaWmdGmrtTLbFV1CGx7p3Sbj3Rn8cYn5qa8AzVuNnexzCh9ZOTdyjkkSTOhHkU --description "…"` (même URL, nouvelle version). Toujours déployer le script **avant** de publier un site qui en dépend. Un nouveau déploiement (au lieu de redeploy) changerait l’URL. Au lancement sur le compte du magasin : nouveau `scriptId`, nouvelle connexion clasp, nouvel ID de déploiement.
- `apps-script/Code.gs` : API (`doGet` catalogue public, `doPost` actions protégées par code). `apps-script/INSTALLATION.md` : pas-à-pas de déploiement.
- Accès à l'Espace Mathieu (décidé le 30/11/2026) : pendant la démo, lien dans le bandeau jaune et en pied de page. **Au lancement, plus aucun lien visible** (retirer celui du pied de page) : un lien inviterait les curieux à tester des codes, et 8 codes faux bloquent aussi Mathieu 15 minutes. Mathieu passe par l'icône « Mon stock » sur l'écran d'accueil de son iPhone. La page reste à son adresse, hors des moteurs (`Disallow: /espace.html` dans `robots.txt` + `noindex`).
- `img/` : photos de l'ancien site, en basse définition (les instruments sont recadrés depuis des captures d'écran). À remplacer.
- Bandeau « Version de démonstration » + `noindex` + `robots.txt` bloquant : **à retirer seulement au lancement**.
- Hébergé sur GitHub Pages (dépôt public `Malakit51/accord-parfait`). **Ne jamais committer de secret** (clés, identifiants, adresses e-mail privées).
- Maquette de référence (canevas Claude) : https://claude.ai/artifact/W3fEb8i7p7HMWW7jTz5VHX
- Ancien site : http://www.accord-parfait.fr (Joomla, HTTPS cassé : le lire dans un navigateur en http). Source des tarifs lutherie/studio, des conditions de dépôt-vente, des mentions légales de la SARL (RCS Reims 494 394 901) et des accessoires livrés avec les instruments. Tout ce qui en vient est marqué « À CONFIRMER » sur le site.

## Architecture cible

1. **Site statique** (garder du HTML/CSS/JS simple, sans framework ni étape de build, pour qu'il reste maintenable).
2. **Catalogue dans un Google Sheets** du compte Google du magasin. Colonnes proposées : `id`, `nom`, `marque`, `type`, `etat` (Neuf/Occasion), `prix`, `statut` (disponible/réservé/vendu), `photo`, `description`, `date_ajout`. Le site affiche les instruments « disponible » et « réservé », triés par date d'ajout (les plus récents alimentent « Derniers arrivages »).
3. **Page « Espace Mathieu »** (`espace.html`, décidé le 30/11/2026 à la place du Formulaire Google) : page du site, aux couleurs du magasin, protégée par un code à 6 chiffres. Depuis l'iPhone : ajouter un instrument (photo prise sur place, redimensionnée dans le navigateur), le passer disponible / réservé / vendu d'un bouton, corriger un prix. Les données vont dans le tableur via l'Apps Script ; les photos dans un dossier Drive partagé en lecture. Le code n'est jamais dans le dépôt (stocké dans les propriétés du script).
4. **Google Apps Script** (déployé en application web, compte du magasin) :
   - `doGet` : renvoie le catalogue en JSON pour le site (avec URL d'image publique utilisable) ;
   - `doPost` : reçoit réservations, commandes de partitions et messages de contact → ligne dans le tableur + e-mail à Mathieu. Protection anti-spam simple (champ piège, contrôle de longueur).
   - Une réservation passe l'instrument en « réservé » ; Mathieu le remet en « disponible » si le client ne vient pas.
5. **Domaine** : `accord-parfait.fr`, chez **Ikoula** (environ 30 €/an avec l'hébergement actuel, un site Joomla en http). Au lancement : pointer le DNS vers GitHub Pages, forcer le HTTPS, puis résilier l'hébergement Ikoula en **gardant le domaine**.
6. **Propriété** : à terme, domaine, compte Google, tableur et idéalement le dépôt doivent appartenir à Mathieu/au magasin, pas à Maxime. Prévoir le transfert.

## Feuille de route

1. [ ] Validation de la démo par Mathieu. À lui faire confirmer : tarifs de lutherie et du studio repris de l'ancien site (studio encore proposé ?), « réglages et entretien offerts » sur les guitares achetées, moyens de paiement, durée de réservation, 2 avis Google à citer (sinon le bouton « Lire les avis » suffit), date de reprise officielle et société qui éditera le site (mentions légales), adresse e-mail du magasin, durée de conservation des données (12 mois proposés).
2. [ ] Accès : identifiants Ikoula + titulaire du domaine (doit être Mathieu ou le magasin) ; adresse du compte Google du magasin.
3. [x] Tableur + Espace Mathieu + Apps Script : déployés le 30/11/2026 sur le Gmail de démo (`API_URL` dans `js/config.js`). À refaire sur le compte du magasin au lancement (nouveau tableur, nouveau déploiement, nouvelle URL).
4. [x] Formulaires réels (réservation, partition, contact) : onglet « Demandes » + e-mail (Gmail de démo pour l’instant ; au lancement, propriété `EMAIL_MAGASIN` ou script déployé par le compte du magasin).
5. [ ] Séance photo au magasin + saisie du stock initial (100 à 200 instruments) avec Mathieu.
6. [~] Pages légales rédigées (`mentions-legales.html`, `confidentialite.html`), repères « À CONFIRMER » à lever. Pas de bandeau cookies : la carte Google Maps ne se charge qu'au clic.
7. [ ] SEO local : titres et descriptions par page, données structurées `MusicStore` (adresse, horaires, téléphone), cohérence nom/adresse/téléphone avec la fiche Google, Google Search Console.
8. [ ] Lancement : retirer le bandeau démo (et son lien vers l'Espace), le lien « Espace Mathieu » du pied de page, `noindex` et `robots.txt` bloquant (garder `Disallow: /espace.html`) ; DNS Ikoula ; HTTPS ; lien du site sur la fiche Google.
9. [ ] Fiche mémo pour Mathieu (ajouter un instrument, le marquer vendu, traiter une réservation, répondre à un avis) + séance de prise en main, pendant laquelle on installe l'Espace sur l'écran d'accueil de son iPhone (Safari › Partager › « Sur l'écran d'accueil »).

- **Démo** : le tableur et le script de démonstration sont montés sur un compte Gmail de Maxime (déjà partagé avec Mathieu sur un autre projet), à transférer au compte du magasin au lancement. Ne jamais écrire cette adresse dans le dépôt.

## Idées pour plus tard (Espace Mathieu)

Proposées le 30/11/2026, appréciées par Maxime, **à trancher avant le déploiement définitif** (avec Mathieu). Rien n’est codé.

1. ✅ **Fait le 30/11/2026** — **Les demandes dans l’Espace** : réservations, commandes de partitions et messages listés dans l’Espace, avec bouton « Appeler » (`tel:`) et case « traité » (déjà présente dans l’onglet « Demandes » du tableur). Mathieu gère tout depuis son téléphone, sans Gmail ni tableur. Actions protégées `demandes` et `traiter` ; colonne `id_instrument` dans « Demandes » pour le bouton « Remettre en vente ».
2. **Réservations qui traînent** : afficher « réservé depuis N jours » dans l’onglet Réservés ; option : remise en « disponible » automatique après la durée de réservation, avec e-mail de rappel la veille (déclencheur horaire Apps Script). Nécessite d’enregistrer la date de réservation.
3. **Dupliquer une annonce** : pour les neufs en plusieurs exemplaires ou modèles proches ; seuls la photo et le prix changent.
4. **Badge « Nouveau »** automatique sur le site pour les instruments ajoutés depuis moins de 15 jours (calculé à partir de `date_ajout`, ne demande rien à Mathieu).
5. **Petit bilan** : nombre de ventes et chiffre du mois, à partir des instruments passés en « vendu ». Nécessite une colonne `date_vente`.

## Façon de travailler

- Tester en local (`python3 -m http.server`) et sur une largeur de 390 px avant chaque push.
- **Cache des téléphones** : les liens CSS/JS portent un numéro (`style.css?v=4`). À chaque push qui modifie un fichier CSS ou JS, augmenter ce numéro dans **toutes** les pages (`sed -i -E 's#\?v=[0-9]+"#?v=N"#g' *.html`). Sinon Safari mélange nouvelle page et ancien script, et la page reste blanche (vu le 30/11/2026).
- Petits commits clairs, en français.
- Demander à Maxime avant toute décision qui change ce qui est listé dans « Décisions prises » ou qui ajoute un coût.
- Quand une information manque (tarif, texte), mettre un repère `[À COMPLÉTER : …]` plutôt qu'inventer.
