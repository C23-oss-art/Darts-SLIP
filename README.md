# SLIP Darts — application téléphone

Application web progressive (PWA) en français pour le comptage de fléchettes, avec modes de jeu, carnet/statistiques, son et voix, et synchronisation avec une page TV. L’interface téléphone conserve le thème sombre et citron vert intégré aux sources fournies, adapté à une utilisation tactile.

## Publication sur GitHub Pages

1. Créez un dépôt GitHub et ajoutez le contenu de ce dossier à sa racine (notamment `index.html`, `moulin.js`, `treasure.js`, `manifest.json`, les icônes et `sw.js`).
2. Dans **Settings → Pages**, choisissez **Deploy from a branch**, la branche voulue et **/(root)**, puis enregistrez.
3. Ouvrez l’URL HTTPS publiée. HTTPS est nécessaire pour le service worker/PWA et requis pour les appels de relais.
4. Lancez le compteur depuis le téléphone et ouvrez l’onglet **Réglages → Salon & Compétition** pour vérifier la clé et l’ID du salon. La page TV doit utiliser les mêmes valeurs. Le réglage par défaut historique du projet est conservé (`slip-darts-pommiers` / `pommiers`).

Un dépôt de projet peut aussi être publié depuis `/docs` si tous les fichiers présents ici sont déplacés ensemble dans ce répertoire. Ne placez pas `index.html` seul : les deux scripts de règles et les fichiers d’installation font partie de l’application.

## Synchronisation téléphone → TV

La synchronisation entre onglets/appareils proches utilise `BroadcastChannel`. Pour des appareils distincts, le téléphone publie un instantané (`brand`, `tv`, `activeMatch`) vers TextDB et la TV le lit périodiquement. Les écritures TextDB utilisent le POST form-encoded documenté par le service (`key` et `value` dans le corps) et vérifient son indicateur applicatif `status: 1`, pas seulement le code HTTP. JSONBlob reste accepté par l’app téléphone comme solution de secours historique.

Dans **Réglages**, comparez bien la clé et l’ID du salon des deux côtés et utilisez **Tester le relais**. L’application renouvelle l’état périodiquement et réessaie en cas d’erreur. Le service TextDB est tiers et public : toute personne disposant de la clé peut accéder au contenu/écrire sur cette clé. N’y stockez pas d’informations confidentielles; choisissez une clé suffisamment spécifique. L’accès depuis un navigateur dépend également des règles CORS du service et du réseau.

## Voix

La voix française activée annonce le total de la volée, une seule fois quand celle-ci est terminée (ou annonce prioritaire de bust/victoire/fin de manche). Les annonces de test/aperçu des voix dans les réglages restent disponibles. La synthèse neuronale utilise des ressources distantes au premier usage; la voix système est le repli.

## Développement et validation

Aucun outil de compilation ni dépendance npm n’est requis : il s’agit de fichiers web statiques. Avec Node.js :

```sh
node scripts/validate.mjs
```

Ce contrôle vérifie les fichiers référencés, les scripts JavaScript inline et les invariants de synchronisation/annonce. Il ne remplace pas un test sur navigateur, un essai réel de l’API distante, ni un test matériel TV.

## Sources et portée

- `index.html` : interface téléphone et mode TV web de la version fournie.
- `moulin.js`, `treasure.js` : règles pures de ces modes.
- `manifest.json`, `icon-*.png`, `sw.js` : installation PWA et cache local.
- `patches/phone-textdb-visit-announcement.patch` : diff des changements fonctionnels par rapport à l’`index.html` fourni.

Aucun fichier WGT neuf n’est inclus : le livrable fourni dans les sources est un paquet TV préexistant, mais aucun build Tizen/émulateur ou test matériel de la version assemblée n’a été effectué ici. La page TV web déjà incluse dans `index.html` reste utilisable avec la même clé et le même salon.
