# L’Accord Parfait — site internet

Site du magasin de musique L’Accord Parfait, 5 rue Gambetta, Reims. Version de démonstration : non indexée par les moteurs de recherche, formulaires encore factices.

- **Site** : pages HTML statiques, sans framework ni étape de construction. Test en local : `python -m http.server`.
- **Catalogue** : un tableur Google, lu par un petit script Google Apps Script (`apps-script/`). Tant que `js/config.js` est vide, le site affiche le catalogue de démonstration de `js/data.js`.
- **Espace Mathieu** (`espace.html`) : depuis le téléphone, ajouter un instrument avec sa photo, le passer réservé ou vendu, corriger un prix.
- **Installation du tableur** : voir [apps-script/INSTALLATION.md](apps-script/INSTALLATION.md).
- **Contexte, décisions et feuille de route** : voir [CLAUDE.md](CLAUDE.md).
