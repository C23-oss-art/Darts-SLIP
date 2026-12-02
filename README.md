# SLIP Darts — version 26

Application de fléchettes prête pour GitHub Pages. Déposer ces fichiers à la racine du dépôt (ou du dossier publié).

## Affichage TV
Ouvrir la même adresse dans un second onglet/appareil avec `?tv=1` (par exemple `https://exemple.github.io/Darts/?tv=1`). Le contrôleur et l’écran TV communiquent via `BroadcastChannel` (`slip-darts-sync`) sur la même origine : l’application envoie l’état complet après chaque sauvegarde, et la TV demande l’état initial si elle s’ouvre après le contrôleur. Aucun service tiers ou réseau externe n’est utilisé.

Les deux appareils doivent ouvrir le site sur la même origine et le navigateur doit prendre en charge `BroadcastChannel` (utiliser HTTPS pour GitHub Pages).

## Fichiers
- `index.html` : structure et mode TV activé par `?tv=1`.
- `app.js`, `app.css` : logique applicative conservée et styles. Chargements relatifs avec cache-buster `v26`.
- `sw.js` : service worker avec cache `v26`.
- `manifest.json`, `icon-192.png`, `icon-512.png` : installation et icônes.
