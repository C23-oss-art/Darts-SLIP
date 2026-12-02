# SLIP Darts — édition TV v24

Application française de fléchettes, installable et locale. Les parties et fonctions de score restent utilisables sans appairage; seule la synchronisation vers une télévision requiert une connexion Internet. Le jumelage utilise ntfy.sh sans compte ni bibliothèque externe, via HTTP et Server-Sent Events.

## Installation

1. Décompressez les fichiers à la racine du dépôt publié (par exemple GitHub Pages).
2. Publiez en HTTPS puis ouvrez le site une première fois. Le service worker met uniquement `index.html` en cache; les icônes et le manifeste restent accessibles comme ressources normales.
3. Pour l’écran TV, ouvrez l’adresse publiée avec `?tv=1`. Cette URL démarre directement en mode TV et affiche immédiatement le panneau de code et le QR.

## Démarrer une partie et la projeter

1. Sur la TV, ouvrez `https://votre-site/.../index.html?tv=1`. Un salon aléatoire est créé et le panneau guidé affiche le lien, le QR et l’état d’attente.
2. Scannez le QR avec le téléphone qui tient les scores. Le lien `?room=CODE` rejoint automatiquement la salle. En cas d’échec du scan, utilisez le bouton **Se connecter à la TV** sur le téléphone puis le code replié sous le QR.
3. Gardez les deux pages ouvertes et connectées à Internet. Les scores sont envoyés à chaque sauvegarde. **Appairer** rouvre le panneau TV; **Tester sans téléphone** simule localement la réception d’un état.

## Connecter la TV en 30 secondes

1. Sur la télévision, ouvrez l’adresse du site suivie de `?tv=1` : le QR et le lien complets s’affichent.
2. Sur le téléphone, scannez le QR : la page rejoint automatiquement la TV. Si le scan échoue, appuyez sur **Se connecter à la TV** et saisissez le code replié sous le QR.
3. La TV affiche **✓ Téléphone connecté** dès le premier état reçu; laissez les deux pages ouvertes. **Tester sans téléphone** vérifie l’écran TV sans autre appareil.

## Protocole d’échange ntfy.sh

- Salon : topic public `slip-<code>`. Le topic est `slip-` suivi du code aléatoire normalisé en minuscules (par exemple `slip-ab12cd`). Il n’y a ni compte, ni secret ni contrôle d’accès; le code sert uniquement à rendre le topic difficile à deviner. Les messages publiés sur ntfy sont publics. Créez un nouveau code après la session si nécessaire.
- TV : abonnement navigateur `EventSource` en GET à `https://ntfy.sh/slip-<code>/sse`.
- Téléphone → TV : POST à `https://ntfy.sh/slip-<code>` avec le corps JSON sérialisé en texte (`Content-Type: text/plain; charset=utf-8`). Le message `type: "state"` porte `room`, `client`, `ts`, `brand`, `ambiance`, `customColors`, `tv`, `roster`, `stats`, `tournament`, `evening` et `activeMatch`; ce sont les mêmes champs de l’instantané TV existant, avec suppression du journal d’annulation et réduction des champs volumineux si nécessaire pour rester dans les limites usuelles de message.
- TV → téléphone : après réception valide, la TV publie un petit message `type: "ack"` sur le même topic, avec `room`, `client` (identifiant de la page téléphone) et `ts`. Le téléphone affiche « Télévision connectée — scores synchronisés » quand l’accusé lui revient.
- Le flux SSE ntfy enveloppe le texte publié dans `message`; le client parse ce JSON et filtre sur `room`. La TV ignore les snapshots anciens grâce à leur horodatage. À la réception du premier état du téléphone, le panneau TV affiche **✓ Téléphone connecté**.

L’API de publication utilise bien la forme documentée POST `/topic` lorsque le corps est du texte brut; le POST JSON ntfy, lui, doit être adressé à la racine du serveur avec une propriété `topic`. L’abonnement SSE suit le format `/topic/sse` pris en charge par EventSource. Documentation : [publication ntfy](https://docs.ntfy.sh/publish/) et [abonnement API ntfy](https://docs.ntfy.sh/subscribe/api/).

## Hors ligne et dépannage

Le téléphone fonctionne seul hors ligne et le mode TV reste affiché; les mises à jour distantes nécessitent toutefois Internet sur les deux appareils. L’absence de connexion ntfy est signalée dans le panneau, sans bloquer la partie locale. Vérifiez que les deux appareils utilisent le même code et une connexion Internet. Le service public ntfy.sh n’offre pas de confidentialité pour ces topics; ne transmettez pas d’informations sensibles.

Le cache du service worker s’appelle `slip-darts-v24` et précache uniquement `index.html`. Le badge à l’écran indique également `v24`.
