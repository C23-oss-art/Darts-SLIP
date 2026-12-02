# Darts-SLIP — TV V3.0 (relais inter-appareils)

Application statique prête à publier sur GitHub Pages. Décompressez l’archive et téléversez tout son contenu à la racine publiée.

## Mode TV

1. Sur le téléphone scoreur, ouvrez **Réglages > Salon & Compétition · synchronisation**.
2. Pour synchroniser deux appareils distincts, configurez un endpoint de relais JSON public compatible **GET/PUT** et CORS, puis le même ID de salon sur téléphone et TV. Un choix possible est [JSONStorage](https://www.jsonstorage.net/) : son site annonce une API JSON sans authentification pour les essais, avec création (POST), lecture (GET), mise à jour (PUT) et CORS. Créez le bin avec l’interface/API du fournisseur et copiez son URL complète de lecture/écriture dans **URL du relais JSON**. La durée et les quotas de son offre peuvent évoluer; consultez le fournisseur.
3. Enregistrez, puis appuyez sur **Créer le lien TV**. Ouvrez le lien affiché sur l’autre appareil (il comprend `?tv=1`, l’ID `room` et l’URL du relais). Vous pouvez également construire l’URL manuellement en reprenant ces paramètres.
4. Gardez le même relais et le même ID de salon sur les appareils. La TV interroge le relais environ toutes les 1,2 seconde; le scoreur publie le store après sauvegarde, avec une courte temporisation pour regrouper les changements.

**Important — relais public :** l’URL de bin agit comme un secret partagé de fait : quiconque la connaît peut généralement consulter/remplacer le JSON. N’y placez aucune donnée confidentielle et ne partagez pas le lien TV publiquement. N’utilisez qu’un service dont les modalités vous conviennent. Ce relais est une commodité personnelle, pas un canal authentifié ou chiffré de bout en bout.

### Sans relais

Laissez l’URL vide : la synchronisation existante par **BroadcastChannel** reste active dans les onglets/fenêtres de même origine, navigateur et profil. Elle ne traverse pas les appareils. Le relais est optionnel; si sa configuration ou le réseau échoue, le canal local reste utilisable.

### Réglages TV

Les paramètres d’affichage TV se trouvent dans **Réglages > Affichage TV** sur le téléphone scoreur (ambiance, mise en page, logo, règles, dernier lancer, horloge). L’écran TV `?tv=1` est en lecture seule; il n’a pas de bouton paramètres/engrenage en haut à droite.

## Si la TV n’affiche rien

Vérifiez que le scoreur et la TV utilisent le même ID de salon et la même URL de relais, que l’endpoint accepte GET/PUT depuis le navigateur (CORS) et que le bin est accessible. Une ancienne version peut être en cache : **Application > Service Workers > Unregister**, puis **Clear storage**, puis rechargez. Le service worker a été incrémenté pour invalider l’ancien cache.

## Fichiers

- `index.html` : application complète, styles et scripts embarqués, téléphone et TV.
- `sw.js` : cache PWA, version incrémentée.
- `manifest.json`, `icon-192.png`, `icon-512.png` : métadonnées PWA et icônes.
