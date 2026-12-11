# S.L.I.P. Darts — téléphone + widget Samsung TV

Application de score de fléchettes autonome, pensée pour mobile, avec widget Web Tizen pour afficher la partie sur un téléviseur. L’interface mobile adopte une direction « salle de darts » sombre, l’accent rouge vif `#F32B36` et une navigation basse adaptée aux zones de sécurité iPhone.

## Utiliser l’application sur téléphone

### GitHub Pages / PWA
1. Publiez le contenu de la racine de ce dépôt (en particulier `index.html`, `manifest.json`, `sw.js`, `qr.js`, `moulin.js`, `treasure.js` et les icônes) sur GitHub Pages en HTTPS.
2. Ouvrez l’URL Pages sur le téléphone. Sur iPhone, utilisez **Partager > Sur l’écran d’accueil**; sur Android/Chrome, **Installer l’application** ou **Ajouter à l’écran d’accueil**.
3. Les parties, joueurs, statistiques et réglages sont conservés dans le stockage local du navigateur. Une première ouverture en ligne est nécessaire pour installer/charger les ressources.

Aucune étape de compilation ni dépendance npm n’est nécessaire pour la PWA. La racine est prévue pour GitHub Pages; `tv-app/` contient séparément le projet TV Tizen.

## Associer un téléphone au téléviseur

1. Construisez et installez le widget TV selon la section ci-dessous. Au lancement, le téléviseur affiche un QR code et un code de salle à six caractères.
2. Scannez le QR code avec l’appareil photo du téléphone. Le lien ouvre la PWA avec `?join=XXXXXX` (et, si nécessaire, `&relay=...`), sélectionne la même salle et publie immédiatement l’état courant sans action supplémentaire; un heartbeat republie ensuite l’état toutes les 10 secondes. Ouvrir simplement la PWA sans scanner ou saisir ce lien ne peut pas connaître le code aléatoire affiché sur la TV.
3. La TV interroge TextDB toutes les secondes (URL GET unique et `no-store`). Si l’hôte `textdb.online` échoue, elle bascule vers `api.textdb.online`; l’écran affiche `room`, l’âge du dernier poll et le dernier message traité. Dès qu’un état valide avec des joueurs actifs est reçu, l’écran d’appariement est remplacé par le tableau des scores en lecture seule.
4. Les deux appareils doivent avoir accès au réseau et au service relais. Le relais public par défaut est partagé; les états de jeu y sont transmis. Pour un usage de club ou privé, configurez une clé de relais dédiée dans les réglages de l’application avant la partie. Vérifiez que le navigateur/la TV autorise l’accès CORS au relais.

Le QR embarqué pointe vers `https://c23-oss-art.github.io/Darts-SLIP/`. Si vous publiez ailleurs, remplacez cette URL dans `tv-app/index.html` (chaîne `?join=`), puis reconstruisez le WGT.

## Installer / reconstruire le widget Samsung Tizen

Le paquet préconstruit `SLIP-Darts-TV-v1.0.7-unsigned.wgt` est non signé. Les certificats privés ne sont volontairement pas livrés.

1. Installez **Tizen Studio** depuis le site développeur Samsung/Tizen, puis ouvrez Package Manager et installez l’extension de profil **Samsung TV** correspondant à votre téléviseur. Sélectionnez le profil TV / Tizen 5.0 dans l’IDE.
2. Dans Certificate Manager, créez/sélectionnez un profil de certificat de développeur compatible Samsung TV. L’installation sur un téléviseur réel peut demander les certificats auteur et distributeur associés au compte/appareil Samsung.
3. Importez le dossier `tv-app/` comme projet **Web Application** Tizen. `config.xml` conserve l’identifiant de widget `com.dartslip.tv2`, l’ID d’application `comdartssl.app` et le package `comdartssl` du widget existant pour permettre la mise à jour de l’installation antérieure. La version est montée à `1.0.7`.
4. Lancez **Build > Build Signed Package** avec votre profil. Déployez le WGT signé vers le téléviseur en mode développeur avec l’outil Tizen Studio adapté au modèle. Les modalités de mode développeur varient selon le modèle/région : suivez les instructions Samsung pour votre appareil.
5. Pour la distribution, utilisez les procédures de validation Samsung. Ne modifiez pas le WGT après signature.

Le fichier unsigned inclus sert à inspecter/valider les sources; il ne peut pas être installé comme paquet de production tant qu’il n’est pas signé. Ne réutilisez pas le certificat d’un tiers.

## Structure

- `index.html` — application mobile complète (HTML/CSS/JavaScript intégré).
- `moulin.js`, `treasure.js`, `qr.js` — règles et dessin local du QR.
- `manifest.json`, `sw.js`, `icon-*.png` — installation PWA/service worker.
- `tv-app/` — projet Web Tizen, avec écran QR/code, scoreboard et relais.
- `SLIP-Darts-TV-v1.0.7-unsigned.wgt` — archive non signée de la version construite.

## Notes de sécurité / limites

Les données du jeu sont publiées sur TextDB pour la synchronisation TV. N’y entrez aucune donnée confidentielle. Les téléviseurs Tizen anciens peuvent avoir des restrictions réseau/CORS ou de compatibilité web; testez le paquet signé sur le modèle ciblé. La PWA reste utilisable pour le score local même si le relais est indisponible.
