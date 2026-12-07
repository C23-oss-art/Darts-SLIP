# Rapport de révision — v1.3.0

## Réalisé
- Chasse au trésor : cibles publiques tirées sans remise dans [20,19,18,17,16,15,14,12,10], 5 ou 7 manches; score par fléchette T=100, D=60, S=30, voisin du plateau=10, autre=0. Toutes les touches s’additionnent.
- Moulin : cible commune à la manche tirée sans remise parmi 1–20, 6 ou 10 manches; secteur cible scoré selon multiplicateur, autres secteurs à 0; bonus +50 si les trois fléchettes de la visite touchent la cible.
- Mise à jour des modules, bot, configuration, scoreboards mobile/TV, progression des manches, classement final, annulation et undo. Plus de règles chaud/froid et de validation jusqu’à 21.
- README, package version, CHANGELOG; cache PWA `slip-darts-v4.23` et précache de `moulin.js`/`treasure.js`.

## Validation
- `node --test` : résultats consignés à la validation de livraison.
- `node --check` : modules, service worker et script inline de `index.html`.
- Vérification de l’archive et présence des fichiers attendus.

## Limites
- Les parties déjà enregistrées sous les anciens modes n’ont pas été migrées vers les nouvelles structures de cibles/rounds. La synchronisation TV en réseau dépend du relais configuré; le rendu a été validé statiquement et par analyse syntaxique, pas sur appareil réel.
