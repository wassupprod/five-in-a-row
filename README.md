# 2 Minutes of English

Un quiz de deux minutes par jour pour apprendre ses expressions en anglais : la phrase s'affiche en français, on l'écrit en anglais, et il faut la réussir cinq fois pour la valider.

## Contenu

- `public/` : l'application (une seule page, sans étape de build), le logo, les icônes et `seed.json` (les 140 phrases de départ).
- `public/sw.js` : le mode hors ligne. Il garde les fichiers de l'application sur l'appareil pour qu'elle s'ouvre sans réseau.
- `src/worker.js` : le petit Worker Cloudflare qui sert l'application et enregistre la progression, pour la retrouver sur tous les appareils.
- `wrangler.jsonc` : la configuration du déploiement (dossier `public`, stockage KV `FIVE_KV`).

## Déployer sur Cloudflare

1. Dans Cloudflare : **Workers & Pages → Create → Import a repository**, puis choisir ce dépôt.
2. Laisser les réglages proposés : **Build command** vide, **Deploy command** `npx wrangler deploy`.
3. Cliquer sur **Deploy**.

L'espace de stockage KV est créé automatiquement au premier déploiement (wrangler 4.45 ou plus récent). Si le déploiement signale que `FIVE_KV` n'existe pas, créez un espace KV dans **Storage & Databases → KV**, puis ajoutez son identifiant dans `wrangler.jsonc` : `{ "binding": "FIVE_KV", "id": "..." }`.

## Sauvegarde

Au premier lancement, l'application demande un code personnel (8 caractères minimum). Le même code sur un autre appareil retrouve la même progression. Le code n'est pas stocké côté serveur, seulement son empreinte. Toute personne qui connaît le code peut lire et modifier les phrases associées.
