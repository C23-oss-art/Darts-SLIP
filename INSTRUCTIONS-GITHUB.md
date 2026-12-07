# Publier Darts-SLIP sur GitHub Pages — pas à pas

Ces étapes se font dans un navigateur; aucune ligne de commande n’est nécessaire pour publier le site web. Elles remplacent le contenu du dépôt par la version prête à publier.

## 1. Décompresser la livraison

1. Téléchargez le dossier `darts-slip-release` sur votre ordinateur. Si vous avez besoin de déplacer le dossier sous forme d’archive, compressez-le en ZIP, transférez-le, puis extrayez-le avant le téléversement GitHub.
2. Si vous avez un ZIP, ouvrez-le puis choisissez **Extraire tout**. Entrez dans le dossier `darts-slip-release`.
3. Vérifiez que vous voyez directement `index.html`, `manifest.json`, `sw.js`, les deux icônes, `moulin.js` et `README.md`. Ne téléversez pas un dossier contenant un deuxième dossier `darts-slip-release` à l’intérieur : les fichiers du site doivent être à la racine du dépôt.

## 2. Mettre les fichiers dans le dépôt GitHub

1. Connectez-vous à GitHub et ouvrez le dépôt **C23-oss-art/Darts** (vérifiez que c’est bien le dépôt relié au site Darts-SLIP).
2. Ouvrez la page **Code**. Si l’interface propose **Add file > Upload files**, choisissez cette option. Vous pouvez aussi ouvrir `https://github.com/C23-oss-art/Darts/upload/main` si la branche principale est `main`.
3. Dans le dossier local décompressé, sélectionnez les fichiers **du contenu** (par exemple `index.html`, `sw.js`, `manifest.json`, `icon-192.png`, `icon-512.png`, `README.md`, `INSTRUCTIONS-GITHUB.md`, `package.json`, `capacitor.config.json`, `moulin.js`, `CHANGELOG.md`) et déposez-les dans la page GitHub. Ne téléversez ni le dossier parent seul ni les archives ZIP.
4. GitHub peut garder des anciens fichiers qu’on ne sélectionne pas. Pour une racine propre, supprimez les anciens prototypes/fichiers non utilisés restés à la racine (par exemple anciens `index` renommés, anciens service workers, ressources JS/CSS séparées non référencées), un par un via leur page GitHub (**… > Delete file**). Ne supprimez pas les fichiers inconnus si vous n’êtes pas sûr; demandez de l’aide plutôt que d’effacer du contenu utile. Dans cette release, `index.html` charge `moulin.js` et seul `sw.js` est enregistré comme service worker.
5. En bas, choisissez **Commit changes**. Vous pouvez mettre un message comme `Publier la version Darts-SLIP` et confirmer.

> Si la page refuse de déposer le contenu d’une archive, décompressez le ZIP sur l’ordinateur et téléversez les fichiers contenus. GitHub ne publie pas automatiquement le contenu d’un ZIP téléversé.

## 3. Vérifier/régler GitHub Pages

1. Dans le dépôt, ouvrez **Settings > Pages**.
2. Dans **Build and deployment**, choisissez **Deploy from a branch**.
3. Choisissez la branche principale (souvent `main`) et le dossier **/(root)**, puis cliquez **Save**. Si Pages est déjà configuré sur cette branche et ce dossier, ne changez rien.
4. Attendez la fin du déploiement. La page Pages affiche normalement un lien vers le site. Ouvrez <https://c23-oss-art.github.io/Darts-SLIP/> dans un nouvel onglet.
5. Contrôlez que l’accueil affiche Solo, Entre amis et Compétition, puis ouvrez les onglets et Réglages. Essayez le Mode TV si nécessaire. Le premier déploiement après un commit peut prendre quelques minutes.

**Attention au nom du dépôt et à l’URL :** le dépôt de travail est indiqué comme `C23-oss-art/Darts`, tandis que l’URL publiée est `c23-oss-art.github.io/Darts-SLIP/`. La présente livraison ne peut pas vérifier à distance quel dépôt/branche/configuration sont réellement connectés à cette URL. Dans **Settings > Pages**, utilisez le dépôt où est activé le déploiement qui fournit cette URL; si l’URL ne change pas après déploiement, vérifiez avec l’administrateur du dépôt que la source Pages est la bonne.

## 4. Si l’ancien site reste affiché (cache)

1. Rechargez la page. Sur ordinateur, essayez une fenêtre privée ou un autre navigateur.
2. Sur Android/Chrome : ouvrez les informations du site ou **Paramètres > Paramètres des sites > Tous les sites**, recherchez `c23-oss-art.github.io`, puis faites **Effacer et réinitialiser** / **Effacer les données** (le nom varie selon Chrome). Rouvrez le site en ligne.
3. Si le site est installé comme application, fermez-le complètement puis relancez-le. Au besoin, retirez l’ancienne icône installée et réinstallez depuis le site à jour.
4. Un délai de publication GitHub Pages est normal. Confirmez d’abord que le commit apparaît dans le dépôt et que le déploiement est terminé dans l’onglet **Actions** ou **Settings > Pages**.

Le service worker de cette release utilise une version de cache nouvelle afin de renouveler le cache de l’application au prochain chargement. Évitez de distribuer une version tant que Pages ne sert pas le nouvel `index.html`.
