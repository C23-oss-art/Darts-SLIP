# SLIP Darts — TV V3.0 (synchronisation BroadcastChannel)

Application statique prête à publier sur GitHub Pages. Pour mettre à jour le dépôt, décompressez l’archive et téléversez/remplacez tout son contenu à la racine publiée.

## Mode TV

1. Ouvrez l’application sur le téléphone scoreur et démarrez ou reprenez une partie.
2. Ouvrez la même URL dans un autre onglet ou une autre fenêtre du même navigateur/profil, avec `?tv=1` (par exemple `https://VOTRE-NOM.github.io/Darts-SLIP/?tv=1`).
3. Pour isoler plusieurs parties dans des onglets du même navigateur, utilisez le même paramètre `room` sur le scoreur et l’écran : `?room=club&tv=1` côté TV.

La TV demande un instantané complet à l’ouverture et si aucun état n’a été reçu depuis plus de 3 secondes. Le scoreur diffuse le store complet à chaque sauvegarde et répond à `hello`/`state-request`. Si aucun scoreur n’est ouvert, la TV reste simplement sur l’écran d’attente. Le mode TV est en lecture seule.

**Limite BroadcastChannel :** cette API relie les onglets/fenêtres de la même origine dans un même navigateur et profil de stockage. Elle ne transmet pas les données entre deux appareils distincts (téléphone et téléviseur séparé). Il faut servir les deux vues dans le même navigateur/profil pour cette étape basée uniquement sur BroadcastChannel.

## Fichiers

- `index.html` : application complète, styles et scripts embarqués, mode téléphone et mode TV.
- `sw.js` : cache PWA mis à jour pour invalider l’ancien shell lors de la mise à jour.
- `manifest.json`, `icon-192.png`, `icon-512.png` : métadonnées d’installation et icônes.
