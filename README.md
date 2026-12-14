# SLIP Darts — téléphone + Samsung Tizen TV

Ce dépôt GitHub Pages reprend l’interface et le comportement de `SLIP-equipes-v4_6.html` (source téléversée), intégrés à la page `index.html` pour le téléphone et le mode TV. Les scripts des jeux, les icônes, le manifeste et le service worker complètent les sources statiques. La page `index.html` contenue dans le WGT est cette même application et son URL d’entrée force `?tv=1`.

## Publication GitHub Pages
1. Importez le contenu de `GitHub-Repository/` à la racine d’un dépôt GitHub.
2. Dans **Settings → Pages**, choisissez le déploiement depuis la branche principale et le dossier `/(root)`.
3. Utilisez l’URL HTTPS publiée; elle est requise pour l’installation PWA et les appels du relais.

## Relais téléphone → TV
Dans **Réglages → Écran TV, Audio & Réglages fins**, configurez une clé TextDB et un ID de salon. Enregistrez, puis ouvrez le lien TV généré (ou installez le WGT préconfiguré avec `slip-darts-pommiers` / `pommiers`). Les deux appareils doivent employer les mêmes valeurs. Les mises à jour utilisent un POST `application/x-www-form-urlencoded` (champs `key` et `value`) et le téléphone vérifie la réponse JSON applicative `status: 1`; la TV interroge le relais régulièrement. BroadcastChannel et MQTT restent des moyens supplémentaires existants. TextDB est un service public tiers: les données peuvent être lues/modifiées par quiconque connaît la clé; n’y publiez aucune donnée confidentielle. La disponibilité dépend de son service, du réseau et de CORS.

## Installation / publication WGT
`TV-WGT/SLIP-Darts-TV-v103.wgt` est l’archive WGT générée ici; `TV-WGT/config.xml` en est le manifeste source. Installez un WGT signé avec **Tizen Studio / Device Manager** ou le mécanisme développeur Samsung/Tizen prévu pour le modèle. Pour republier via Seller Office, ouvrez le projet correspondant dans Tizen Studio, mettez à jour les identifiants selon votre compte, créez/choisissez le profil de certificats Samsung, signez et vérifiez la conformité du profil TV et des droits avant soumission. Les certificats de développement et de distribution sont spécifiques au compte; aucun certificat privé n’est inclus.

## Vérification et état
Exécutez `node scripts/validate.mjs` dans le dossier du dépôt. Les contrôles statiques de l’archive et des scripts passent (résultat à la livraison). Le WGT est un ZIP applicatif assemblé avec `config.xml`, la page d’entrée et une icône; ce n’est **pas** un package Tizen Studio construit ni signé avec un certificat Samsung. Aucun test sur émulateur ou téléviseur physique n’a été effectué. Il faut signer puis installer/tester sur le modèle cible avant usage ou publication.
