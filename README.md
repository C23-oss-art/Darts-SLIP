# SLIP Darts

SLIP Darts est une application web pour jouer aux fléchettes. Elle peut être installée comme application et fonctionne hors ligne après son premier chargement.

## Déploiement sur GitHub Pages

1. Ajoutez les fichiers de ce pack à la racine du dépôt GitHub `C23-oss-art/Darts`, puis poussez-les sur la branche `main`.
2. Dans le dépôt, ouvrez **Settings > Pages** et choisissez **Deploy from a branch**, puis **main** et **/ (root)**. Enregistrez.
3. Après publication, l’application sera accessible à l’adresse : `https://c23-oss-art.github.io/Darts/`.

Les chemins des ressources sont relatifs pour permettre le déploiement dans le sous-chemin du dépôt. Si une ancienne version reste affichée après une mise à jour, le service worker peut servir une copie en cache : vérifiez le site dans une fenêtre privée.

## Mode Compétition

L’onglet **Compétition** permet de tirer au sort un tournoi à élimination directe avec les joueurs du carnet, en X01 (301/501/701, Double In/Out au choix) ou dans les autres jeux. Les exemptions sont attribuées automatiquement lorsque le nombre de joueurs n’est pas une puissance de deux. Chaque rencontre ouvre le jeu habituel ; résultats et gagnant sont conservés sur cet appareil. La vue TV `?tv=1` annonce le prochain match et le vainqueur du tournoi via la synchronisation locale du navigateur.
