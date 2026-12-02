# SLIP Darts — version 25

Application française de fléchettes, installable et utilisable localement. Les fonctions de jeu (X01, tournois, thèmes, joueurs, statistiques et historique) restent dans le cœur de l’application.

## Stabilité du cœur

Le transport et l’appairage TV sont isolés dans `tv-sync.js`, chargé uniquement pour `?tv=1` ou un code valide `?room=ABC123`. Le cœur ne contient plus de pont de sauvegarde ni de code de transport. Le rendu TV dédié demeure dans le cœur pour préserver le tableau grand écran, mais il est actif uniquement lorsque le chargeur a défini `window.__tvMode` pour `?tv=1`; ce drapeau vaut faux en mode normal. Sans les paramètres ci-dessus, aucun script d’appairage ni appel réseau TV n’est exécuté.

## Utiliser le mode TV (facultatif)

1. Publiez tous les fichiers du dossier sur un hébergement web HTTPS.
2. Sur l’écran TV, ouvrez `index.html?tv=1`. Le panneau d’appairage affiche le lien, le QR et l’état d’attente.
3. Scannez le QR avec le téléphone qui tient les scores. La page téléphone rejoint automatiquement `?room=CODE`; les états de partie sont envoyés à ntfy.sh.

Le mode TV et l’appairage nécessitent Internet sur les deux appareils. Le service public ntfy.sh n’assure pas la confidentialité des salons : ne partagez pas d’informations sensibles.

## Fichiers

- `index.html` : application et chargeur conditionnel.
- `tv-sync.js` : appairage, synchronisation et encodeur QR embarqué, utilisé seulement avec les paramètres TV/salle.
- `sw.js` : cache de l’application (v25).
- `manifest.json`, `icon-192.png`, `icon-512.png` : installation et icônes.
