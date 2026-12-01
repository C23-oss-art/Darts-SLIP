# SLIP Darts

SLIP Darts est une application web pour jouer aux fléchettes. Elle peut être installée comme application et fonctionne hors ligne après son premier chargement.

## Déploiement sur GitHub Pages

1. Ajoutez les fichiers de ce pack à la racine du dépôt GitHub `C23-oss-art/Darts`, puis poussez-les sur la branche `main`.
2. Dans le dépôt, ouvrez **Settings > Pages** et choisissez **Deploy from a branch**, puis **main** et **/ (root)**. Enregistrez.
3. Après publication, l’application sera accessible à l’adresse : `https://c23-oss-art.github.io/Darts/`.

Les chemins des ressources sont relatifs pour permettre le déploiement dans le sous-chemin du dépôt. Le cache du service worker est passé en version v10 pour appliquer cette mise à jour. Si une ancienne version reste affichée, fermez puis rouvrez l’application ou vérifiez le site dans une fenêtre privée.


## Thèmes et installation

Dans **Réglages**, quatre ambiances sont proposées : **Scène** (projecteurs magenta et tableau de score géant), **Arena** (noir et rouge), **Pub** (bois, vert bouteille et tons crème) et **Perso** (couleurs, taille des scores et arrondi des cartes personnalisables). Le choix et les réglages perso sont conservés sur l’appareil. Installez l’application depuis le menu de partage/du navigateur (« Ajouter à l’écran d’accueil ») après son premier chargement en ligne ; le service worker met ensuite les fichiers en cache pour un usage hors ligne.

## Mode Compétition

L’onglet **Compétition** propose un tournoi à élimination directe : chaque rencontre oppose exactement deux joueurs, le perdant est éliminé et le vainqueur avance jusqu’à la **Finale**. Les exemptions du premier tour sont tirées au sort et réparties équitablement quand le nombre de joueurs n’est pas une puissance de deux. Les tours sont affichés avec leur nom français. Choisissez X01 (301/501/701, options d’entrée/sortie) ou un autre jeu ; les résultats, le champion et l’historique sont conservés sur cet appareil. À la création du tournoi, activez **Mode multi-cibles : saisir seulement les vainqueurs** pour afficher ensemble les duels du tour et qualifier chaque joueur en touchant son nom, sans saisir de score ; **Jouer quand même** ouvre facultativement la partie détaillée. Le mode classique avec score détaillé reste le choix par défaut. La vue TV `?tv=1` annonce le prochain match puis le champion.

## Classement du soir et partage

Le **Classement du soir** cumule les résultats sur cet appareil : une victoire rapporte 3 points et le vainqueur d’un tournoi reçoit 5 points bonus. Le podium se met à jour dans l’application et apparaît également sur la vue TV `?tv=1`. Dans **Réglages**, choisissez **Nouvelle soirée** pour remettre ce classement à zéro.

Le bouton **Partager le résultat** prépare un texte convivial pour la dernière partie, le tournoi ou le classement du soir. L’application ouvre le partage natif du téléphone si disponible, sinon copie le texte pour le coller dans un SMS ou WhatsApp.
