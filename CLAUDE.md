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
- **En rayon** : navigation à **deux niveaux** (décidé le 01/12/2026, **pas encore codé**, voir la section « Rayon : catégories, filtres et commande »). Le site actuel a encore un seul niveau : catalogue filtrable (Tout / Neuf / Occasions, type, prix max, tri, recherche), types Électrique, Folk, Basse, Ampli, Clavier. Lien direct vers les occasions : `en-rayon.html?etat=occasion`.
- **Réservation en ligne, paiement en magasin** : l'instrument est gardé 48 h (durée à confirmer). Pas de paiement en ligne pour l'instant, pas d'envoi postal.
- **Limites des réservations** (décidé le 03/12/2026 avec Maxime, à présenter à Mathieu) : pas de limite par adresse IP (Apps Script ne la donne pas). À la place : numéro de téléphone **cohérent** obligatoire (10 chiffres ou +33, ou étranger en +XX ; faux évidents refusés : chiffres identiques, suites, motifs répétés ; `telephone_` dans `Code.gs`, `telValide` dans `js/app.js`), **une réservation en cours par numéro** (non traitée, moins de 7 jours), une par navigateur dans l’heure (`ap-derniere-reservation`), **5 par heure** pour tout le site (compteur séparé des autres formulaires, lu sous verrou).
- **Quantité** (demandée par Mathieu le 03/12/2026) : colonnes `quantite` (exemplaires en magasin, vide = 1) et `reserves` (vide = tous si « réservé », sinon 0). Champ « Quantité reçue » dans l’Espace. Le statut se calcule (`mouvement_` dans `Code.gs`, `mouvement` dans `js/espace.js`, mêmes règles) : « Vendu » retire un exemplaire, la fiche passe en « vendu » au dernier ; une réservation prend un exemplaire, « réservé » quand tous le sont. Plusieurs exemplaires : panneau « Vendu −1 / Réservé +1 / Réservation venue chercher / Réservation annulée » ; à 1 exemplaire, les trois statuts habituels. Sur la fiche publique : « N disponibles au magasin ».
- **Mon bilan** (demandé par Mathieu le 03/12/2026, codé le même jour) : écran de l’Espace (`#bilan`, `js/bilan.js`, lien « Mon bilan » sous « Demandes des clients », avec la valeur du rayon). Valeur du rayon en direct (par rayon, neuf/occasion, réservés), puis sur 7 jours / 30 jours / 12 mois : visiteurs, réservations, ventes (€) avec flèche par rapport à la période d’avant, courbe des visiteurs et barres des ventes (à toucher), podium des rayons, fiches les plus regardées, provenance des visiteurs, demandes de commande et de partitions, records. Données : onglet **« Ventes »** (une ligne par exemplaire vendu, écrite par `mouvement_` ; reprend à sa création les fiches déjà « vendu » ; « vendu » annulé = ligne retirée), onglet **« Visites »** (une ligne par jour, jour en cours dans la propriété `VISITES_JOUR`, 13 mois au plus), action protégée `bilan`. **Compteur de visites maison** (`compterVisite` dans `js/infos.js`, doGet `?action=vu`) : sans cookie ni IP, une visite par onglet (`sessionStorage`), pas compté en démo, en local, sur l’Espace ni sur un téléphone où Mathieu s’est connecté (`ap-pas-compter`). Provenance : `?src=fiche` sur le lien de la fiche Google, sinon le site d’où l’on vient. **E-mail « Bilan du mois »** le 1er (envoyé à la première visite ou ouverture de l’Espace du mois, `bilanDuMois_`, premier envoi le 1er janvier 2027). Mentionné dans `confidentialite.html`.
- **Règle de catalogage** : on ne catalogue en ligne que ce qui coûte cher et existe en un ou quelques exemplaires (instruments, amplis, pédales, éventuellement beaux étuis). Le reste (petit prix, nombreux, rotation rapide) est présenté en blocs, sans fiche produit.
- **Ne jamais masquer une catégorie ni laisser le client sur une impasse** : tout ce qui est vide mène vers « Mathieu peut vous le commander » (voir plus bas).
- Cordes, médiators, câbles, sangles, accordeurs : **non catalogués**. Bloc « Cordes et accessoires » avec la **liste des marques suivies** (Elixir, D’Addario, Ernie Ball, DR, GHS, Dean Markley, Augustine, Savarez ; accessoires : Dunlop, Fender, D’Addario, Boss, Korg, Ernie Ball ; **validées par Mathieu le 03/12/2026**) + « votre référence n'est pas en rayon ? on la commande ».
- Micros : présentés comme un **service de lutherie** (« changement de micros, conseil et pose par Mathieu »), pas comme des produits.
- Partitions : **pas de catalogue complet** (5000 titres, rotation, petit prix : ingérable). La page présente l'ampleur du rayon (styles, instruments), une **sélection fixe d'environ 30 « incontournables »** (4 ou 5 par instrument, méthodes et recueils toujours en stock, saisis une seule fois) et le formulaire « Commander une partition ». Plus tard seulement : une liste texte « est-ce que vous l'avez ? » générée depuis un export du logiciel de stock, si les partitions y sont enregistrées avec ISBN ou code-barres.
- Services : lutherie, reprise et dépôt-vente, studio de répétition, Pass Culture. Tarifs de lutherie et du studio repris de l’ancien site **validés par Mathieu le 03/12/2026**.
- Infos pratiques : horaires, téléphone, parking, moyens de paiement (carte bancaire, espèces, chèque, virement, Pass Culture : validés le 03/12/2026), carte, formulaire de contact.
- Les e-mails du site (réservations, partitions, contact) partent vers l’**adresse du magasin**, pas vers celle de Mathieu. Le domaine est payé par le compte du magasin.
- **Paramètres du site** (décidé le 03/12/2026 avec Maxime, remplace « pas dans un premier temps ») : écran « Paramètres du site » dans l’Espace (ouvert par l’icône « Réglages » du bandeau noir : une mécanique de guitare à pignon cranté, pastille rouge quand une fermeture ou un message est affiché), 4 réglages rangés dans l’onglet **« Infos du site »** du tableur (cle / valeur / aide, créé au premier enregistrement) et lus par toutes les pages via `js/infos.js` (doGet `?action=infos`, action protégée `reglages`) : **fermeture exceptionnelle** (premier et dernier jour : bandeau 3 semaines avant, « Fermé » et date de réouverture sur Infos pratiques), **message** en haut du site (160 caractères, date de fin facultative), **horaires** par jour (pied de page, menu, accueil et Infos pratiques suivent), **couleurs** (ambiances Noir par défaut / Rouge / Clair : mêmes couleurs de la devanture, rangées autrement ; aperçu `?ambiance=…`) et **durée de réservation** (24 h, 48 h, 3 jours, 1 semaine). Pas les textes des pages ni les tarifs (trop facile de casser une mise en page depuis un téléphone).
- **Photos** (décidé le 30/11/2026) : un **coin photo fixe** au magasin (fond uni gris moyen ou mur clair, même pied de guitare, repère au sol, lumière du jour sans flash, instrument entier avec de l’air autour). Les occasions sont toujours photographiées en vrai. Photos du fabricant : seulement pour les neufs, et seulement si la marque ou le distributeur l’autorise (à demander par Mathieu), avec la mention « Photo fabricant, non contractuelle ». Le détourage automatique (photo détourée par le téléphone, posée sur un fond neutre) a été essayé puis retiré : contours ratés quand le fond est peu contrasté. Mathieu pourra en reparler ; le code est récupérable avec `git revert 832221c`.
- Tous les formulaires ont une case de consentement RGPD. Mentions légales et politique de confidentialité obligatoires avant la mise en ligne réelle.

## Rayon : catégories, filtres et commande

Décidé le 01/12/2026, **à coder** (étape 4 bis de la feuille de route). Maquette : https://claude.ai/artifact/W3fEb8i7p7HMWW7jTz5VHX (écrans « En rayon », « Catégorie » et leurs versions iPhone ; peut-être accessible seulement avec le compte de Maxime : en cas de doute, se fier à ce fichier).

**Rayons** (liste donnée par Mathieu le 02/12/2026, remplace les 7 catégories du 01/12 ; sous-types **obligatoires** à la saisie) :
1. Guitares électriques
2. Guitares folk : Voyage, Acoustique, Électro-acoustique
3. Guitares classiques : Enfant, Classique 4/4, Classique électro-acoustique
4. Basses
5. Amplis : Basse, Guitare électrique, Guitare acoustique (titre du filtre « Pour »)
6. Claviers
7. Pédales d’effets
8. Autres instruments (violons, ukulélés, percussions… à confirmer)
9. Partitions : **vraie catégorie** où Mathieu saisit lui-même ses incontournables (pas de neuf/occasion, toujours « Neuf »), formulaire de commande toujours visible en bas ; ils apparaissent aussi sur `partitions.html` (« Les incontournables »). Refonte (02/12/2026) : la tuile et le raccourci « Partitions » d’En rayon mènent à `partitions.html` (pas de doublon), et `en-rayon.html?cat=partitions` y redirige.

**La liste vit dans l'onglet « Rayons » du tableur** (nom, adresse, nom_court, titre_sous_types, sous_types, photo_secours, gaucher), lue par le site et l'Espace : ajouter, retirer, réordonner un rayon ou changer ses sous-types = modifier l'onglet, sans toucher au code. Garde-fous : l'adresse (`?cat=`) se fixe toute seule et ne change plus ; renommer un rayon qui contient des instruments → `renommerRayon('Ancien', 'Nouveau')` dans l'éditeur ; un instrument dont le rayon a disparu s'affiche dans « Autres instruments » ; `verifierRayons()` liste les fiches mal rangées. Pas d'écran d'administration pour Mathieu (décidé le 02/12/2026 : changements rares, faits par Maxime ou Claude). **Gaucher** (décidé le 02/12/2026 avec Mathieu) : pas un sous-type (un instrument peut être « voyage » et gaucher) mais une colonne `gaucher` (« oui » / vide) dans le Catalogue. Case « Gaucher » dans l'Espace seulement pour les rayons dont la colonne `gaucher` de l'onglet Rayons vaut « oui » (électriques, folk, classiques, basses) ; sur le site : petite étiquette « Gaucher » sur la vignette et la fiche, case « Gauchers uniquement » en bas des filtres **seulement si le rayon en contient**, recherche « gaucher », pré-remplissage de la demande de commande. `js/data.js` garde une liste de départ (mode démo, avant la réponse du tableur). Tuile d'un rayon : photo du dernier instrument ajouté, sinon `photo_secours`.

**Niveau 1 : page « En rayon »**
- Une tuile photo par catégorie, avec compteur (« 13 en rayon · dont 3 d'occasion »). Une catégorie sans stock reste visible avec l'étiquette **« Sur commande »**.
- Bandeau « Toutes les occasions ».
- Recherche par modèle ou marque, résultats immédiats.
- Bloc « Cordes et accessoires » présenté en liste de marques (cordes ; médiators, câbles, sangles, accordeurs), comme « Les marques du magasin » sur l’accueil. Liste validée par Mathieu le 03/12/2026. **Pas de bloc « Micros » ici** (retiré le 02/12/2026 à la demande de Maxime) : les micros n’apparaissent que dans la lutherie (page Services).

**Niveau 2 : page d'une catégorie** (une URL par catégorie, ex. `/en-rayon/basses`, pour le référencement et le partage ; sur GitHub Pages sans build, prévoir un fichier par catégorie ou `en-rayon.html?cat=basses`)
- Bouton « ← Tous les rayons » en haut. **Pas de raccourcis vers les autres catégories** (retirés le 02/12/2026 à la demande de Maxime : écran surchargé).
- Onglets **Neuf / Occasions / Tout** + tri (nouveautés par défaut, prix croissant, prix décroissant).
- Filtres, dans cet ordre, **3 ou 4 au maximum** :
  1. **Marque** : cases à cocher avec compteur ; seules les marques présentes dans la catégorie apparaissent.
  2. **Prix** en tranches : moins de 300 €, 300 à 800 €, 800 à 1 500 €, plus de 1 500 €.
  3. **Filtre propre à la catégorie**, seulement s'il est utile : acoustiques → folk / électro-acoustique / classique ; amplis → guitare / basse ; électriques → éventuellement « gaucher ».
- Compteurs calculés à la volée ; une option qui donnerait 0 résultat est masquée ou grisée.
- Filtres actifs affichés en étiquettes retirables au-dessus des résultats.
- **Mobile** : bouton « Filtrer (n) » ouvrant un panneau plein écran, terminé par « Voir les N résultats ».

**Jamais d'impasse : la commande comme filet**
- **Catégorie vide** : page « Sur commande » avec les marques que Mathieu peut commander + formulaire « Demande de commande » (modèle recherché, budget, nom, téléphone/e-mail, consentement RGPD).
- **Recherche ou filtres sans résultat** : « Pas en rayon en ce moment, mais Mathieu peut vous le commander » + le même formulaire, **pré-rempli** avec la recherche et les filtres (ex. « Gibson SG, moins de 1 500 € »).
- **Instrument vendu** : reste affiché **30 jours** avec la mention « Vendu » et un bouton « Je veux le même ou un modèle proche » (même formulaire), puis disparaît automatiquement. Les vendus sont placés après les disponibles. **Seulement pour les neufs** (décidé le 03/12/2026 avec Maxime, branche `refonte`) : une occasion vendue disparaît tout de suite, puisque Mathieu ne peut pas en recommander une (filtre dans `normaliser`, `js/app.js` ; le script renvoie encore les occasions vendues, sans effet).
- **Pas de catalogue fournisseur** (milliers de références, concurrence frontale avec les grands sites) : liste des marques par catégorie + « toute la gamme sur commande ».

**Impact sur l'existant** (à prévoir en codant) : dans le tableur et l'Espace Mathieu, la colonne `type` devient `categorie` (une des 7) + `sous_type` facultatif ; ajouter `date_vendu` (remplie automatiquement quand Mathieu passe un instrument en « vendu » ; sert aussi à l'idée 5 « Petit bilan ») ; un onglet « Marques sur commande » par catégorie ; une action `doPost` « commande » qui arrive dans les Demandes de l'Espace. Reprendre les instruments déjà saisis (conversion `type` → `categorie`), sans rien demander à Mathieu.

## Identité visuelle (reprise de la devanture)

- Couleurs : noir `#1C1A19`, rouge enseigne `#B3202A` (foncé `#8A1820`), or `#E8B84A`, crème `#F6F2EA`, sable `#EDE6DA`, texte secondaire `#4A4440`. Orange façade `#E8692E` en réserve.
- Polices : **Anton** (titres, prix, nom du magasin, en capitales condensées comme l'enseigne) + **Inter** (texte). Google Fonts.
- Logo : la grenouille guitariste sur planche de bois (`img/logo.webp`).
- Badges : Neuf = fond `#F3E3B8` texte `#5C4410` ; Occasion = fond noir texte or.
- Contrastes AA, cibles tactiles ≥ 44 px, vrais `<button>`/`<a>`/`<label>`.
- Textes en français, apostrophes typographiques (’), espaces insécables avant € et dans les prix (`1 950 €`).
- **Décidé par Mathieu le 02/12/2026** : on **garde les couleurs de la devanture** (rouge, or, noir) **et la grenouille**, qui est le logo du magasin. Ne pas proposer d’autre palette.

### Refonte graphique (fusionnée dans `main` le 03/12/2026)

- Commencée le 02/12/2026 avec Maxime, menée sur la branche `refonte` sans toucher `main`. Essai visible pendant la refonte sur https://malakit51.github.io/accord-parfait-essai/ (dépôt `Malakit51/accord-parfait-essai`, remote git `essai` ; mise à jour : `git push essai refonte:main`). Le site d’essai lit le vrai tableur : ses formulaires sont réels.
- `css/pistes.css` : 2 thèmes par variables, **Enseigne** (par défaut : couleurs de la devanture raffinées, Big Shoulders Display + Libre Franklin) et **Origine** (couleurs et polices actuelles). **Enseigne choisi le 03/12/2026** : thème fixé dans toutes les pages, sélecteur « Thème » retiré ; les variables d’Origine restent dans le CSS (inutilisées). Atelier, Nuit et Bordeaux ont été essayés puis retirés (historique git).
- Fait : accueil (ouverture plein écran, dernier arrivé en vitrine, services en photo fixe + textes qui défilent, histoire en bas), page rayon (bandeau photo, nouvelles cartes), fiche instrument « vitrine ». Photos du site agrandies par IA (Real-ESRGAN), sauf `luthier.webp` (visage lissé) ; à remplacer par de vraies photos haute définition.
- Fait le 03/12/2026 : thème Enseigne, fusion de `refonte` dans `main`, fenêtre « Du nouveau sur le site » (`js/nouveautes.js`, une fois par appareil, `?nouveautes` pour la revoir). Reste : supprimer le dépôt d’essai.

## État actuel du dépôt

- Pages : `index.html`, `en-rayon.html`, `instrument.html?id=…`, `partitions.html`, `services.html`, `infos.html`.
- `css/style.css` (responsive, menu burger < 820 px, barre « Appeler / Itinéraire » collante sur mobile).
- `js/config.js` : **seul réglage** — `API_URL` de l'Apps Script. Vide = mode démo.
- `js/data.js` : catalogue de démonstration (`STOCK_DEMO`, 28 instruments repris de l'ancien site, prix probablement périmés), mêmes colonnes que le tableur. Sert si `API_URL` est vide, ou en secours si le tableur ne répond pas et qu'aucune copie n'est en mémoire.
- `js/app.js` : chargement du catalogue (copie locale affichée tout de suite, puis tableur), filtres en rayon (état, type, prix, tri, recherche sans accents, état dans l'URL), fiche, formulaires réels (`data-action` reserver / partition / contact, envoyés à l'Apps Script).
- `espace.html` + `js/espace.js` + `css/espace.css` : Espace Mathieu (photo principale cadrée avec `js/recadrage.js`, jusqu’à 15 photos supplémentaires facultatives, colonne `photos` du tableur, une adresse par ligne). En mode démo, il travaille dans le `localStorage` du navigateur (code `123456`) et le catalogue public de ce même navigateur reflète les changements.
- **Mise à jour du script avec clasp** (installé le 30/11/2026 sur le PC de Maxime ; **depuis la bascule du 03/12/2026, connecté au compte Google du magasin** (identifiant : la Hotmail du magasin) ; l’ancienne connexion au Gmail de démo est sauvegardée dans `~/.clasprc-demo.json`, à supprimer après le nettoyage). `apps-script/.clasp.json` relie le dossier au script du magasin. Depuis `apps-script/` : `clasp push --force` puis `clasp redeploy AKfycbwanLqBi6D3xbBH4YOxwa_6TMBpLJKDgQ1aGlBAkfnOveCk4_jzM8cEtLBj1J9m-3-i --description "…"` (même URL, nouvelle version). Toujours déployer le script **avant** de publier un site qui en dépend. Un nouveau déploiement (au lieu de redeploy) changerait l’URL.
- `apps-script/Code.gs` : API (`doGet` catalogue public, `doPost` actions protégées par code). **Mémoire 6 h** (branche `refonte`, 03/12/2026) : catalogue public et écran de l’Espace (action `stock` = stock + demandes + paramètres en une réponse) gardés dans `CacheService`, vidés par `viderCache_()` à chaque écriture et par `onEdit` (modification à la main dans le tableur ; ne se déclenche pas pour une suppression de ligne ou un onglet ajouté : relancer `viderCache_` dans l’éditeur). Les lectures de l’Espace se font sans verrou. L’Espace affiche d’abord la dernière copie du stock gardée sur le téléphone (`ap-espace-stock`, jamais les demandes des clients). `apps-script/INSTALLATION.md` : pas-à-pas de déploiement.
- Accès à l'Espace Mathieu (décidé le 30/11/2026) : pendant la démo, lien dans le bandeau jaune et en pied de page. **Au lancement, plus aucun lien visible** (retirer celui du pied de page) : un lien inviterait les curieux à tester des codes, et 8 codes faux bloquent aussi Mathieu 15 minutes. Mathieu passe par l'icône « Mon stock » sur l'écran d'accueil de son iPhone. La page reste à son adresse, hors des moteurs (`Disallow: /espace.html` dans `robots.txt` + `noindex`).
- `img/` : photos de l'ancien site, en basse définition (les instruments sont recadrés depuis des captures d'écran). À remplacer.
- Bandeau « Version de démonstration » + `noindex` + `robots.txt` bloquant : **à retirer seulement au lancement**.
- Hébergé sur GitHub Pages (dépôt public `Malakit51/accord-parfait`). **Ne jamais committer de secret** (clés, identifiants, adresses e-mail privées).
- Maquette de référence (canevas Claude) : https://claude.ai/artifact/W3fEb8i7p7HMWW7jTz5VHX (contient aussi la nouvelle organisation du rayon).
- Ancien site : http://www.accord-parfait.fr (Joomla, HTTPS cassé : le lire dans un navigateur en http). Source des tarifs lutherie/studio, des conditions de dépôt-vente, des mentions légales de la SARL (RCS Reims 494 394 901) et des accessoires livrés avec les instruments. Tout ce qui en vient est marqué « À CONFIRMER » sur le site.

## Architecture cible

1. **Site statique** (garder du HTML/CSS/JS simple, sans framework ni étape de build, pour qu'il reste maintenable).
2. **Catalogue dans un Google Sheets** du compte Google du magasin. Colonnes actuelles : `id`, `nom`, `marque`, `type`, `etat` (Neuf/Occasion), `prix`, `statut` (disponible/réservé/vendu), `photo`, `description`, `date_ajout`, `photos` (+ `quantite`, `reserves` depuis le 03/12/2026). Cible (refonte du rayon) : `type` remplacé par `categorie` (une des 7) + `sous_type` (folk/électro/classique, guitare/basse… facultatif), et `date_vendu` en plus. Le site affiche les « disponible » et « réservé », puis (cible) les « vendu » de moins de 30 jours ; tri par date d'ajout (les plus récents alimentent « Derniers arrivages »). Compteurs, marques disponibles et tranches de prix sont **calculés**, jamais saisis. Une seconde feuille liste, par catégorie, les marques disponibles sur commande.
3. **Page « Espace Mathieu »** (`espace.html`, décidé le 30/11/2026 à la place du Formulaire Google) : page du site, aux couleurs du magasin, protégée par un code à 6 chiffres. Depuis l'iPhone : ajouter un instrument (photo prise sur place, redimensionnée dans le navigateur), le passer disponible / réservé / vendu d'un bouton, corriger un prix. Les données vont dans le tableur via l'Apps Script ; les photos dans un dossier Drive partagé en lecture. Le code n'est jamais dans le dépôt (stocké dans les propriétés du script).
4. **Google Apps Script** (déployé en application web, compte du magasin) :
   - `doGet` : renvoie le catalogue en JSON pour le site (avec URL d'image publique utilisable) ;
   - `doPost` : reçoit réservations, **demandes de commande d'instrument** (à ajouter avec la refonte du rayon), commandes de partitions et messages de contact → ligne dans le tableur + e-mail à Mathieu. Protection anti-spam simple (champ piège, contrôle de longueur).
   - Une réservation passe l'instrument en « réservé » ; Mathieu le remet en « disponible » si le client ne vient pas.
5. **Domaine** : `accord-parfait.fr`, chez **Ikoula** (environ 30 €/an avec l'hébergement actuel, un site Joomla en http). Au lancement : pointer le DNS vers GitHub Pages, forcer le HTTPS, puis résilier l'hébergement Ikoula en **gardant le domaine**.
   **Compte Ikoula vu le 03/12/2026** (identifiants chez Maxime) : domaine payé jusqu’au **23/11/2027**, renouvellement automatique par carte (12,90 € TTC/an) ; hébergement « Starter » (Plesk, ancien Joomla) renouvelé jusqu’au **04/12/2027**, sans engagement ; service « frhb25862ndd » = gestion DNS incluse, **à garder** (le lien « Résiliation de service » de la page DNS le supprimerait). Contact du compte : la Hotmail du magasin. Pas de validation en 2 étapes proposée. **Titulaire du domaine : l’ancien associé** → à passer au nom de la SARL L’Accord Parfait à la reprise des parts (« Changer le propriétaire », avec son accord). Zone DNS : A `accord-parfait.fr` et sous-domaines `ipv4`, `mail`, `ns`, `webmail` → 213.246.62.69 ; CNAME `www`, `ftp`, `*.webmail` → `accord-parfait.fr` ; MX → `mail.accord-parfait.fr` ; SPF `v=spf1 +a +mx -all`. Aucune boîte mail utilisée (Mathieu n’a que la Hotmail) : après la résiliation de l’hébergement, remplacer MX/SPF par un domaine « qui n’envoie pas d’e-mail » (`v=spf1 -all` + DMARC `p=reject`) pour que personne ne puisse se faire passer pour le magasin.
6. **Propriété** : à terme, domaine, compte Google, tableur et idéalement le dépôt doivent appartenir à Mathieu/au magasin, pas à Maxime. Prévoir le transfert.

## Feuille de route

1. [ ] Validation de la démo par Mathieu. À lui faire confirmer : tarifs de lutherie et du studio repris de l'ancien site (studio encore proposé ?), « réglages et entretien offerts » sur les guitares achetées, moyens de paiement, durée de réservation, 2 avis Google à citer (sinon le bouton « Lire les avis » suffit), date de reprise officielle et société qui éditera le site (mentions légales), durée de conservation des données. **Réponses du 03/12/2026** : e-mails du site vers sa Hotmail (seule adresse du magasin, aucune boîte @accord-parfait.fr utilisée : la messagerie Ikoula peut être abandonnée) ; conservation 12 mois validée ; d’accord pour un compte GitHub ; identifiants Google et Ikoula transmis à Maxime ; mentions légales inchangées (SARL L’Accord Parfait) jusqu’à la reprise des parts. Et aussi :
   - tarif de la pose de micros ;
   - place des guitares classiques, violons, ukulélés et percussions dans ses ventes ;
   - **commandes** : marques et fournisseurs avec lesquels il commande, délais habituels, acompte ou non ;
   - marques de cordes et d'accessoires suivies ;
   - partitions : ses ~30 meilleures ventes stables, et si ses partitions sont enregistrées une par une (ISBN / code-barres) dans son logiciel de stock.
2. [ ] Accès : identifiants Ikoula + titulaire du domaine (doit être Mathieu ou le magasin) ; adresse du compte Google du magasin. Mathieu gère sa fiche Google Maps avec une adresse **Hotmail** : son compte Google existe donc déjà sous cette adresse (Drive, Sheets, Apps Script disponibles, pas de Gmail nécessaire). Probable cible de la bascule ; à confirmer avec lui (ou création d'un Gmail du magasin). Les e-mails partent avec `MailApp` : vérifier avec la fonction de test qu'ils n'arrivent pas en indésirables chez Hotmail. Bascule faite ensemble sur le PC de Maxime, Mathieu tape lui-même son mot de passe (jamais transmis par écrit), puis déconnexion.
3. [x] Tableur + Espace Mathieu + Apps Script : déployés le 30/11/2026 sur le Gmail de démo, **basculés le 03/12/2026 sur le compte Google du magasin** : copie du tableur « L’accord Parfait - Catalogue du site », `basculerSurCeCompte()` (477 photos recopiées dans « L’Accord Parfait — photos du site » de ce compte, réglages remis à zéro, même code de l’Espace saisi à la main), nouveau déploiement (`API_URL` dans `js/config.js`). Les e-mails du script arrivent en **indésirables** chez Hotmail : Mathieu doit les marquer « Pas indésirable ». L’ancien tableur et l’ancien script (Gmail de démo) restent en place jusqu’au nettoyage.
4. [x] Formulaires réels (réservation, partition, contact) : onglet « Demandes » + e-mail vers la Hotmail du magasin (compte qui exécute le script, pas de propriété `EMAIL_MAGASIN`).
4 bis. [~] Refonte du rayon en deux niveaux : **faite le 01/12/2026** (commit 3720740, script @6). Tuiles, page catégorie `en-rayon.html?cat=<slug>` (slugs dans `window.RAYONS`, `js/data.js`), filtres, panneau mobile, « Demande de commande » (action `commande`, visible dans les Demandes de l'Espace), vendus affichés 30 jours, catégorie + sous-type dans l'Espace. Le tableur a été converti automatiquement (`migrer_`) : les électro-acoustiques existantes sont restées en « Folk » et tous les amplis en « Guitare », à corriger par Mathieu si besoin. Reste : onglet « Marques sur commande » à remplir avec Mathieu (repère `[À COMPLÉTER]` affiché sinon), marques de cordes à confirmer, sélection des ~30 partitions « incontournables » (attend la liste de Mathieu).
4 ter. [~] Rayons du 02/12/2026 (liste de Mathieu, onglet « Rayons », Partitions en catégorie) : **déployé le 02/12/2026** (script @7). Conversion automatique des fiches à la création de l'onglet (`migrerRayons_`) : acoustiques → folk « Acoustique » / « Électro-acoustique » (ou classiques « Classique 4/4 »), amplis « Guitare » → « Guitare électrique », « Pédales et effets » → « Pédales d’effets ». Photos de secours manquantes : classique, pédale, autre instrument (à demander à Mathieu, coin photo).
5. [ ] Séance photo au magasin + saisie du stock initial (100 à 200 instruments) avec Mathieu.
6. [~] Pages légales rédigées (`mentions-legales.html`, `confidentialite.html`), repères « À CONFIRMER » à lever. Pas de bandeau cookies : la carte Google Maps ne se charge qu'au clic.
7. [~] SEO local : **préparé le 03/12/2026**. Titres et descriptions par page (rayons et fiches : description écrite par `js/app.js`), aperçus de partage (`og:*`, image `img/partage.jpg` 1200×630 tirée de la devanture), `canonical` sur les pages fixes (pas sur `en-rayon.html` ni `instrument.html`, qui vivent de leurs paramètres), fiche `MusicStore` (JSON-LD `#ld-magasin` sur l’accueil et Infos pratiques ; horaires et fermeture tenus à jour par `js/infos.js` d’après les Paramètres), fiche `Product` sur chaque instrument (prix, état, disponibilité ; `ficheGoogle` dans `js/app.js`), `sitemap.xml`. Pas de note Google dans les données (Google refuse les avis « maison » pour un commerce). Reste au lancement : Google Search Console (vérifier le domaine, envoyer `sitemap.xml`), cohérence nom/adresse/téléphone avec la fiche Google.
8. [ ] Lancement : retirer `js/nouveautes.js` (et sa ligne dans les pages), le bandeau démo (et son lien vers l'Espace), le lien « Espace Mathieu » du pied de page, `noindex` et `robots.txt` bloquant (garder `Disallow: /espace.html`) ; DNS Ikoula ; HTTPS ; lien du site sur la fiche Google, **avec `?src=fiche`** (`https://accord-parfait.fr/?src=fiche`) pour que le Bilan reconnaisse ces visiteurs.
   **Adresses à réécrire au lancement** : `https://malakit51.github.io/accord-parfait/` → `https://accord-parfait.fr/` dans toutes les pages (`og:*`, `canonical`, JSON-LD), dans `sitemap.xml` et dans les photos du tableur (16 instruments de l’ancien site) ; `robots.txt` devient `User-agent: *` / `Disallow: /espace.html` / `Sitemap: https://accord-parfait.fr/sitemap.xml`.
9. [ ] Fiche mémo pour Mathieu (ajouter un instrument, le marquer vendu, traiter une réservation, répondre à un avis) + séance de prise en main, pendant laquelle on installe l'Espace sur l'écran d'accueil de son iPhone (Safari › Partager › « Sur l'écran d'accueil »).

- **Démo** : le tableur et le script de démonstration sont montés sur un compte Gmail de Maxime (déjà partagé avec Mathieu sur un autre projet), à transférer au compte du magasin au lancement. Ne jamais écrire cette adresse dans le dépôt. Depuis le 02/12/2026, Mathieu y saisit son vrai stock : tout (lignes et photos) sera recopié sur son compte à la bascule. Instruments de l’ancien site : **les 16 encore en vente sont du vrai stock** (confirmé par Mathieu le 03/12/2026 : toujours au magasin, prix justes) ; ils se gèrent comme les autres. Les 13 « vendu » saisis les 1er et 2/12/2026 sont des ventes d’avant le site (hors bilan : `VENTES_DEPUIS`). Leurs photos sont servies par le dépôt (`https://malakit51.github.io/accord-parfait/img/instruments/…`) : à la bascule (transfert du dépôt, nouveau domaine), **réécrire ces adresses** dans le tableur, sinon les photos disparaissent. Valeur du rayon au 03/12/2026 : 106 pièces, 85 820 €. Le site de démo n'est diffusé qu'à qui reçoit le lien (non référencé).

## Travaux à prévoir : code et sécurité

Relecture du 02/12/2026. Rien d'urgent ; à faire **au moment de la bascule** sur le compte de Mathieu (code) et **avant le lancement** (sécurité).

**Sécurité et confidentialité**
1. ✅ **Purge des demandes** (fait le 03/12/2026) : `purgerDemandes_()` efface les demandes de plus de 12 mois (traitées ou non), une fois par mois, au même moment que le bilan du mois (`bilanDuMois_`, première visite ou ouverture de l’Espace du mois) : pas de déclencheur à installer. S’arrête à la première date illisible, par prudence.
2. ✅ **Polices hébergées avec le site** (fait le 03/12/2026) : `fonts/` (Anton, Inter, Big Shoulders Display, Libre Franklin ; sous-ensembles latin et latin étendu, licence OFL) et `css/polices.css`, chargé par toutes les pages à la place de Google Fonts. Plus aucune requête vers Google à l’affichage d’une page.
3. **Blocage après 8 codes faux** : il est global, donc quelqu'un qui connaît l'adresse de l'Espace peut bloquer Mathieu. Acceptable tant qu'aucun lien n'est visible ; si ça arrive, envisager un code plus long ou un blocage plus court mais progressif.
4. **Après la bascule** : supprimer le tableur, le dossier photos et les demandes du Gmail de démo de Maxime ; déconnecter clasp de ce compte.
5. Rappeler à Mathieu : « rester connecté » garde le code sur l'iPhone (ne pas prêter le téléphone déverrouillé).
Vérifié et correct : textes des clients échappés dans l'Espace (pas d'injection), formules bloquées dans le tableur, catalogue public sans donnée client, aucun secret dans le dépôt.

**Code (maintenance)**
1. **Retirer le code de conversion** devenu inutile une fois le tableur recréé sur le compte du magasin : `migrer_`, `migrerRayons_`, `ANCIENS_TYPES`, `ANCIENNES_CATEGORIES`, `ANCIENS_SLUGS`, `colonneGaucher_`, et leurs doublons dans `js/data.js` (`categoriser` ne garde que le repli vers « Autres instruments »).
2. **Découper `js/app.js`** (≈ 550 lignes) en un fichier par page : `commun.js` (formulaires, menu, chargement du catalogue, cartes), `rayon.js`, `fiche.js`. Chaque page ne charge que ce qu'elle utilise.
3. **Doublons script / site** : stock de démo et photos de démo existent dans `Code.gs` (`importerDemo`, `PHOTOS_DEMO`) et `js/data.js`. Au lancement, retirer `importerDemo` et `PHOTOS_DEMO` (plus de démo).
4. **En-tête et pied de page recopiés dans les 9 pages** : accepté (pas d'étape de build). Si le menu change souvent, envisager un petit `entete.js` qui les insère.
5. **Liste de vérifications avant mise en ligne** (fichier `VERIFIER.md`) : rayons, filtre, fiche, réservation, commande, Espace (ajout, vendu, gaucher), largeur 390 px, numéro `?v=`.

## Idées pour plus tard (Espace Mathieu)

Proposées le 30/11/2026, appréciées par Maxime, **à trancher avant le déploiement définitif** (avec Mathieu). Rien n’est codé.

1. ✅ **Fait le 30/11/2026** — **Les demandes dans l’Espace** : réservations, commandes de partitions et messages listés dans l’Espace, avec bouton « Appeler » (`tel:`) et case « traité » (déjà présente dans l’onglet « Demandes » du tableur). Mathieu gère tout depuis son téléphone, sans Gmail ni tableur. Actions protégées `demandes` et `traiter` ; colonne `id_instrument` dans « Demandes » pour le bouton « Remettre en vente ».
2. **Réservations qui traînent** : afficher « réservé depuis N jours » dans l’onglet Réservés ; option : remise en « disponible » automatique après la durée de réservation, avec e-mail de rappel la veille (déclencheur horaire Apps Script). Nécessite d’enregistrer la date de réservation.
3. **Dupliquer une annonce** : pour les neufs en plusieurs exemplaires ou modèles proches ; seuls la photo et le prix changent.
4. **Badge « Nouveau »** automatique sur le site pour les instruments ajoutés depuis moins de 15 jours (calculé à partir de `date_ajout`, ne demande rien à Mathieu).
5. ✅ **Fait le 03/12/2026** (écran « Mon bilan », voir Décisions prises) — **Petit bilan** : nombre de ventes et chiffre du mois, à partir des instruments passés en « vendu ». Utilise la colonne `date_vendu` prévue par la refonte du rayon.
6. **Prix d’achat et marges** (idée de Maxime, 03/12/2026, notée pour plus tard) : champ facultatif « Prix d’achat » dans l’Espace (colonne privée, jamais publiée : liste blanche des colonnes), marge en € et % sur la fiche ; dans le Bilan, marge réalisée sur la période, marge par rayon, marge « en attente » du stock ; **inventaire au prix d’achat** en un bouton (au 31/12, pour le comptable). **À trancher avec Mathieu avant de coder** : prix d’achat HT ou TTC, régime de TVA sur la marge pour les occasions rachetées à des particuliers. Pas de comptabilité (expert-comptable de la SARL).
7. **Instruments qui dorment** : dans le Bilan, en rayon depuis plus de 3 ou 6 mois (fiable seulement pour les nouveaux arrivages : les `date_ajout` actuelles ne sont pas les vraies dates d’arrivée) ; avec le prix d’achat, voir jusqu’où baisser sans perte.
8. **Prix barré** : champ « ancien prix », « −15 % » et prix barré sur le site (complément de l’idée 7).
9. **Regardés mais pas vendus** : dans le Bilan, fiches très consultées jamais réservées (signal de prix ou de photos).
Ordre proposé : 6 (débloque 7 et 8), puis 7, 8, 9 ; ensuite 2, 3, 4.

## Façon de travailler

- Tester en local (`python3 -m http.server`) et sur une largeur de 390 px avant chaque push.
- **Cache des téléphones** : les liens CSS/JS portent un numéro (`style.css?v=4`). À chaque push qui modifie un fichier CSS ou JS, augmenter ce numéro dans **toutes** les pages (`sed -i -E 's#\?v=[0-9]+"#?v=N"#g' *.html`). Sinon Safari mélange nouvelle page et ancien script, et la page reste blanche (vu le 30/11/2026).
- Petits commits clairs, en français.
- Demander à Maxime avant toute décision qui change ce qui est listé dans « Décisions prises » ou qui ajoute un coût.
- Quand une information manque (tarif, texte), mettre un repère `[À COMPLÉTER : …]` plutôt qu'inventer.
