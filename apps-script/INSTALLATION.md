# Brancher le site sur le tableur Google (environ 10 minutes)

À faire une fois, depuis un ordinateur, connecté au compte Google qui gardera le catalogue (compte Gmail de démo maintenant, compte du magasin au lancement).

## 1. Créer le tableur

1. Ouvrir <https://sheets.new>.
2. Le renommer **L’Accord Parfait — catalogue**.

## 2. Coller le script

1. Dans le tableur : menu **Extensions › Apps Script**.
2. Effacer tout le contenu de `Code.gs`.
3. Coller à la place le contenu de [`apps-script/Code.gs`](Code.gs). Sur GitHub, le bouton « Copy raw file » copie tout d’un coup.
4. Cliquer sur l’icône disquette (Enregistrer).

## 3. Lancer l’installation

1. En haut, dans la liste des fonctions, choisir **installer**, puis cliquer sur **▶ Exécuter**.
2. Google demande une autorisation :
   - « Examiner les autorisations » › choisir le compte ;
   - écran « Google n’a pas validé cette application » : cliquer sur **Paramètres avancés**, puis **Accéder à … (non sécurisé)**. C’est normal : c’est votre propre script ;
   - **Autoriser**.
3. Le **journal d’exécution** affiche : `Code de l’Espace Mathieu : 123456`. **Noter ce code** (il ne sera plus affiché). Le transmettre à Mathieu de vive voix ou par SMS, jamais par écrit dans le dépôt.
4. *(Facultatif, pour la démo)* choisir **importerDemo** puis **▶ Exécuter** : le tableur se remplit avec les 28 instruments de démonstration.

L’onglet **Catalogue** apparaît dans le tableur, avec des listes déroulantes pour le type, l’état et le statut. Un dossier **L’Accord Parfait — photos du site** est créé dans Google Drive.

## 4. Déployer en application web

1. En haut à droite : **Déployer › Nouveau déploiement**.
2. Roue dentée › **Application web**.
3. Réglages :
   - Description : `Site`
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
4. **Déployer**, puis copier l’**URL de l’application web** (elle se termine par `/exec`).

## 5. Brancher le site

Mettre cette URL dans [`js/config.js`](../js/config.js), à la ligne `API_URL: ''`, puis publier (commit et push). Le bandeau « Catalogue de démonstration » disparaît, et le site lit le tableur.

## Plus tard

- **Modifier le script** : coller la nouvelle version, enregistrer, puis **Déployer › Gérer les déploiements › ✏️ › Version : Nouvelle version › Déployer**. L’URL ne change pas.
- **Changer le code de Mathieu** : exécuter la fonction **nouveauCode** ; le nouveau code s’affiche dans le journal.
- **Corriger à la main** : on peut toujours modifier une case du tableur directement. Le site suit en moins d’une minute.
- **Code tapé 8 fois faux** : l’Espace Mathieu se bloque 15 minutes, puis se débloque tout seul.

## Avec clasp (si installé)

Une fois `clasp login` fait sur le bon compte, depuis le dossier `apps-script/` : `clasp push --force`, puis `clasp redeploy <ID de déploiement> --description "…"`. Plus besoin de copier-coller.
