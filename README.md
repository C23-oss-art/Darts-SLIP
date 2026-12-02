# SLIP Darts — édition raffinée

SLIP Darts est une application française de fléchettes, installable et utilisable hors ligne après le premier chargement. Cette édition améliore la lisibilité en jeu, les commandes tactiles et l’identité visuelle sans retirer les modes ni les outils existants.

## Installation et déploiement

1. Déposez les six fichiers de cette archive à la racine du dépôt GitHub Pages.
2. Dans **Settings > Pages**, choisissez **Deploy from a branch**, la branche `main` et le dossier `/ (root)`.
3. L’application est alors publiée sur l’URL GitHub Pages du dépôt. Tous les chemins sont relatifs.
4. Ouvrez une première fois le site en ligne puis, depuis le menu du navigateur, choisissez **Ajouter à l’écran d’accueil**. Le service worker met en cache l’application pour le jeu hors ligne.

Le cache du service worker était en **v21** dans cette version antérieure; le correctif v22 est décrit en fin de document. En cas d’ancienne version persistante, fermez puis rouvrez l’application ou actualisez le site.

## Jeux et parties

Jouez en **X01 (301, 501 ou 701)** avec options Double In, sortie libre, Double Out ou Master Out, ainsi qu’à **Cricket, Killer, Shanghai, Bob’s 27, Around the Clock, High Score** et **Halve It**. Les manches et sets sont indiqués sur l’écran de partie. En X01, la trajectoire de sortie apparaît au premier plan (par exemple `T20 → T20 → D16`) et chaque segment suggéré peut être saisi directement. Les scores, avertissements de bust, joueurs et résultats restent consultables dans les vues existantes. À la fin d’une partie, une carte graphique au style sombre récapitule le classement, les moyennes X01, le checkout et la meilleure performance ; son aperçu s’ouvre avant le partage ou le téléchargement PNG. La carte est générée localement sur le canevas, sans ressource externe, et les résultats continuent d’être enregistrés dans l’historique. Le Killer attribue désormais des numéros distincts (jusqu’à 20 participants), gère correctement les éliminations et désigne le dernier survivant comme rang 1, y compris dans les vues TV, l’historique et les tournois. Le mode autokill ne peut pas éliminer le dernier survivant.

Le jeu conserve les tournois à élimination directe avec tableau, ainsi que le mode **multi-cibles** où l’on qualifie uniquement le vainqueur de chaque duel; les rencontres peuvent aussi être jouées avec score détaillé. Statistiques, historique, classement de la soirée et partage des résultats sont disponibles dans leurs onglets.

## Interface, thèmes et vue TV

L’accueil propose des cartes tactiles dédiées à l’entraînement, au jeu entre amis et à la compétition, complétées par une barre de navigation à cinq sections : Début, Joueurs, Statistiques, Tous les jeux et Compétition. L’icône ⚙ persistante en haut à droite ouvre les réglages et les thèmes depuis les écrans principaux; un bouton de retour y ramène à l’écran précédent ou à la partie en cours. Les avatars à initiales et couleurs stables facilitent le repérage des joueurs dans la partie, le podium et le tableau. Les animations de score, de sortie, de bust et de victoire respectent le réglage de réduction des animations du système.

Les thèmes **Scène, Arena, Pub et Perso** conservent leurs réglages et palettes propres; les anciens thèmes enregistrés restent pris en charge. L’interface prend en charge les zones de sécurité des téléphones et adapte l’écran de saisie à un usage tactile. Pour l’affichage public, ouvrez l’adresse avec `?tv=1` : le mode TV conserve son tableau en direct, les propositions de sortie et le classement de soirée.

### Appairage TV

Sur le téléphone qui tient les scores, touchez **📺 Mode TV** : un code de salle et un QR code s’affichent. Scannez le QR code avec le téléphone utilisé pour l’écran TV, ou ouvrez/copiez l’adresse correspondante sur le navigateur de la TV. La vue TV se connecte au téléphone par PeerJS (canal de données pair-à-pair via le broker public `0.peerjs.com`); le code est conservé dans le stockage local des deux appareils. Le téléphone affiche l’état de connexion et propose **Reconnecter la TV**. Sur le même navigateur, BroadcastChannel et le stockage local restent utilisés automatiquement; `?tv=1` sans `room` garde ce mode local.

**Dépannage :** gardez le téléphone hôte ouvert et connecté à Internet; vérifiez que la TV utilise le lien avec le même code, puis relancez **Reconnecter la TV** ou rechargez la TV. Si le broker public est momentanément indisponible ou si le code est déjà pris, la liaison distante peut échouer (la synchronisation locale reste disponible); réessayez pour obtenir un nouveau code. GitHub Pages fournit HTTPS, requis pour les fonctions PWA et adapté à la connexion sécurisée PeerJS. Le service worker conserve les fichiers de l’app hors ligne, mais l’appairage distant exige une connexion Internet et le broker PeerJS.

## Classement du soir

Une victoire rapporte 3 points et le champion du tournoi reçoit 5 points bonus. Le podium est local à l’appareil et peut être remis à zéro dans **Réglages > Nouvelle soirée**. Le bouton de partage utilise le partage natif si disponible, sinon copie le texte du résultat.

## Corrections et améliorations (édition v14)

Le classement Killer suit maintenant une convention cohérente : le dernier survivant obtient le rang 1 et les éliminations précédentes des rangs inférieurs, afin que le vainqueur affiché par l’écran de jeu, l’écran TV, le tournoi et le classement du soir soit le même. Une partie Killer exige de 2 à 20 joueurs pour conserver un numéro unique par joueur. La navigation comporte cinq destinations principales et les réglages/thèmes sont accessibles par l’icône ⚙ persistante, avec un raccourci de retour (y compris vers une partie en cours). High Score se termine après 10 volées par joueur; High Score, Bob’s 27 et Halve It attribuent le rang 1 au meilleur score final, tandis que Shanghai conserve sa victoire instantanée si un joueur réalise un Shanghai; le compteur de réussites de double en X01 ne double plus les impacts.


En X01, l’annonce vocale intervient à la fin de la volée et annonce le total marqué (au lieu du score restant); un 180 est annoncé « Cent quatre-vingts ! ». Le réglage de voix reste disponible dans ⚙, avec sélection prioritaire d’une voix française (Google, Amélie ou Thomas si présente) et débit légèrement ralenti. L’écran de partie affiche les trois dernières volées X01 et met en évidence les 180.


La version v14 ajoute une carte de résultat partageable en image (aperçu, partage natif de fichier lorsque disponible et téléchargement PNG de secours) après les parties terminées. Elle affiche le vainqueur, les résultats par joueur et la meilleure performance ; l’historique existant reste inchangé.


## Correctifs appairage TV (v17–v19)

Le panneau d’appairage est contraint à la hauteur visible (`100vh` avec surcharge `100dvh`) et conserve le défilement si nécessaire; le QR est produit en image GIF avec largeur et hauteur intrinsèques explicites, puis limité à l’espace écran disponible. PeerJS 1.5.4 est servi localement depuis `peerjs.min.js` et précaché par le service worker; l’affichage initial du code et du QR sur la TV est indépendant de la connexion au broker. Les erreurs distinguent le broker inaccessible et les codes déjà occupés; les nouvelles tentatives réseau utilisent un délai exponentiel et détruisent l’instance Peer précédente. Un code de salle est généré de nouveau si le broker signale `unavailable-id`.


## Correctif appairage TV v19

La version v19 a introduit l’affichage du QR sur la vue TV indépendamment du broker PeerJS. Depuis v21, le code QR est rendu en grille HTML/CSS locale. Le lien affiché ouvre la salle sur le téléphone (`?room=CODE`); l’état de connexion est séparé du code.

Le cache service worker a été `slip-darts-v21` avant le correctif v22 décrit en fin de document.


PeerJS 1.5.4 est inclus dans `peerjs.min.js`, chargé localement avant le code de l’application; aucun CDN PeerJS n’est requis. En cas d’échec du broker public `0.peerjs.com`, le code et le QR restent affichés et le statut indique de vérifier la connexion Internet de la TV.

## Correctif appairage vérifié v21

Le QR de la vue TV est généré uniquement avec l’encodeur QR intégré et une grille HTML/CSS; l’affichage ne nécessite ni canvas ni data-URI. Le panneau s’ouvre automatiquement en mode TV, conserve le code/lien si l’encodeur échoue, et le statut indique clairement l’état de la liaison PeerJS. L’ouverture de `?room=CODE` sur un téléphone affiche le code et l’état d’hébergement pendant la tentative de connexion. Le cache du service worker de cette version était `slip-darts-v21`; le correctif v22 ci-dessous le met à jour.

## Correctif démarrage TV et appairage v22

En mode `?tv=1`, l’écran attend maintenant les données du téléphone au lieu de réafficher un tournoi ou une partie restaurés du stockage local. Le panneau QR/code s’ouvre à chaque démarrage. Le bouton fixe « Appairer » permet de le rouvrir à tout moment et la version `v22` reste affichée en permanence. Le cache du service worker est `slip-darts-v22`. Le générateur QR en grille HTML/CSS et la bibliothèque locale `peerjs.min.js` sont conservés.
