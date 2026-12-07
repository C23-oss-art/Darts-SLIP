# Darts-SLIP

Application web de score de fléchettes, publiée sur GitHub Pages : <https://c23-oss-art.github.io/Darts-SLIP/>. L’application est intégrée dans `index.html`; aucun framework ni étape de compilation n’est requis pour publier la version web.

## Modes de jeu

- **Solo** : mode High Score, pour jouer sans adversaire.
- **Entre amis** : partie X01 (501 par défaut), avec Straight Out par défaut.
- **Compétition** : parties X01 (501 par défaut) en Double Out par défaut; les écrans proposent aussi championnat/format de compétition.
- Dans la configuration du championnat X01, on peut choisir **301, 501 ou 701**, **Straight Out ou Double Out** et activer **Double In** (entrée en double). Les modes Entre amis et Compétition démarrent par défaut respectivement en Straight Out et Double Out.

L’interface comprend cinq onglets : Jouer, Joueurs, Stats, Historique et Réglages. Le Mode TV se trouve dans Réglages. Le suivi est enregistré localement dans le navigateur; la synchronisation TV entre appareils peut nécessiter le relais configuré dans les réglages. Ne placez pas de données confidentielles dans un relais public.

## Installation comme application web (PWA)

1. Ouvrez le site en HTTPS avec un navigateur compatible, par exemple Chrome ou Edge.
2. Dans le menu du navigateur, choisissez **Installer l’application** ou **Ajouter à l’écran d’accueil**. Le libellé dépend du navigateur et du téléphone.
3. Confirmez. L’icône Darts-SLIP apparaît sur l’écran d’accueil.

Le manifeste et le service worker fournissent les éléments PWA. Le service worker met en cache la page principale pour aider au chargement ultérieur/hors ligne; une première visite en ligne est nécessaire. Certains contenus distants éventuels ne sont pas garantis hors ligne.

## Application Android avec Capacitor (option pour développeur)

Cette méthode nécessite un ordinateur avec Node.js/npm et Android Studio (SDK Android). Elle n’est pas nécessaire pour utiliser la PWA dans un navigateur.

1. Téléversez/clônez ce dépôt sur l’ordinateur et ouvrez un terminal dans le dossier du dépôt.
2. Installez les dépendances du projet avec `npm install`.
3. Créez le dossier web attendu par Capacitor et copiez dedans les fichiers du site : `index.html`, `manifest.json`, `sw.js`, `icon-192.png` et `icon-512.png` dans un dossier nommé `www`.
4. Initialisez la plateforme Android une seule fois avec `npx cap add android`.
5. Après chaque mise à jour du site, recopiez ces fichiers dans `www`, puis lancez `npx cap sync android`.
6. Ouvrez le projet Android avec `npx cap open android`, puis utilisez Android Studio pour le tester ou créer l’application Android.

`package.json` et `capacitor.config.json` sont inclus comme point de départ. Le dossier `www` et le projet natif `android/` ne sont pas fournis dans cette livraison : ils sont créés localement selon les étapes ci-dessus. L’APK/la publication sur Google Play demandent des étapes Android distinctes.

## Mettre à jour le site à partir d’un ZIP

Téléchargez une nouvelle archive de release et **décompressez-la d’abord** sur votre ordinateur. Dans le dépôt GitHub, remplacez les fichiers de la racine publiée par les fichiers de la nouvelle release (ne déposez pas le ZIP seul en espérant que GitHub le décompresse). Vérifiez que `index.html`, `manifest.json`, `sw.js` et les deux icônes sont à la racine. Voir `INSTRUCTIONS-GITHUB.md` pour la procédure sans ligne de commande.

## Fichiers du dépôt

- `index.html` — application complète (HTML, CSS et JavaScript intégrés).
- `sw.js` — service worker PWA, enregistré par `index.html`.
- `manifest.json`, `icon-192.png`, `icon-512.png` — manifeste et icônes PWA.
- `package.json`, `capacitor.config.json` — fichiers de départ optionnels pour Capacitor/Android.
- `INSTRUCTIONS-GITHUB.md` — publication et vérification de GitHub Pages pas à pas.

Les anciens prototypes, variantes d’index, archives précédentes et fichiers `app.js`/`app.css` séparés ne font pas partie de cette version : ils ne sont pas appelés par l’index final et risqueraient de créer de la confusion.

## Le moulin

Le moulin est disponible dans **Autres jeux** (sélection du mode). Chaque joueur reçoit une cible individuelle aléatoire parmi les secteurs 1–20 et Bull (secteur 25). Le bon secteur valide la cible quel que soit le multiplicateur et entraîne un nouveau tirage; un manqué ou mauvais secteur ne la change pas. Le premier à valider 21 cibles gagne. Voir ci-dessous les règles détaillées de v1.2.0.

## Mode TV — fonctionnement et test

Le Mode TV est une **page web d’affichage**, pas une intégration Chromecast/Google Cast, AirPlay, Miracast, WebRTC ni Presentation API. Le lien `?tv=1` charge la page TV; `BroadcastChannel` ne synchronise que les onglets du même navigateur/profil, tandis que des appareils séparés échangent l’état par le relais HTTP(S) configuré (par défaut TextDB, transport externe non garanti). Aucun `localhost` n’est joignable depuis le téléviseur comme s’il s’agissait du téléphone.

Pour tester : (1) publier/ouvrir l’application via HTTPS sur une URL accessible depuis les deux appareils; (2) sur le téléphone, dans Réglages, conserver ou saisir la même clé de relais et le même salon; (3) lancer **Tester le relais** et vérifier écriture/lecture; (4) créer le lien Mode TV, l’ouvrir dans le navigateur intégré au téléviseur ou un appareil branché; (5) commencer une partie et vérifier l’état; (6) si échec, vérifier clé/salon identiques, Wi-Fi/réseau, accès HTTPS/CORS du relais et le message d’état TV. Le relais par défaut est une clé publique partagée de démonstration : créez une clé/salle propre pour un usage privé. Vérifier sur le matériel TV réel reste nécessaire.


## Jeux ajoutés / variantes livrées en v1.2.0

### Le moulin — cibles aléatoires individuelles
Chaque joueur possède sa propre cible tirée au hasard parmi les secteurs simples 1 à 20 et Bull (25). Une fléchette sur le secteur exact valide une cible, quel que soit le multiplicateur; la validation déclenche immédiatement un nouveau tirage, avec répétition possible. Une erreur ou un manqué ne change pas la cible. Une visite reste limitée à trois fléchettes. Le premier joueur à valider 21 cibles gagne. Le Bull est un seul choix parmi 21 et n’est pas automatiquement la dernière cible.

### La chasse au trésor — variante proposée, modifiable
Partie en cinq manches. Au début de chaque manche, un secteur trésor (1–20 ou Bull) est tiré et partagé, caché à l’écran des joueurs. Chaque joueur dispose de sa visite normale de trois fléchettes pour le chercher. Après chaque lancer, son indice compare la distance avec son lancer précédent selon l’ordre des secteurs sur la couronne du plateau: « Plus chaud », « Plus froid » ou « Même distance »; le premier lancer affiche « Premier indice ». Bull est traité comme un voisin distinct des secteurs extérieurs; un manqué est distant de 10 secteurs. Le premier joueur qui touche le secteur exact pendant la manche marque 5 points; chaque trésor ne rapporte ces points qu’une seule fois. Les manches se terminent après la visite de tous les joueurs. Le total de points après cinq manches détermine le gagnant (égalité départagée par l’ordre des joueurs). Le bot choisit un secteur au hasard, sans accès privilégié à la cible.

Cette règle de Chasse au trésor est une hypothèse de jeu intégrée faute de spécification préalable; la valeur de cinq manches, la récompense et les indices peuvent être modifiés dans les règles du jeu.
