# Five in a row

Un quiz d'une minute par jour pour apprendre ses expressions en anglais : la phrase s'affiche en français, on l'écrit en anglais, et il faut la réussir cinq fois pour la valider.

## Contenu

- `public/` : l'application (une seule page, sans étape de build), le logo, les icônes et `seed.json` (les 140 phrases de départ).
- `functions/api/state.js` : la petite fonction Cloudflare qui enregistre la progression, pour la retrouver sur tous les appareils.

## Déployer sur Cloudflare Pages

1. Dans Cloudflare : **Workers & Pages → Create → Pages → Connect to Git**, puis choisir ce dépôt.
2. Réglages de build : aucun framework, **Build command** vide, **Build output directory** : `public`.
3. Créer l'espace de stockage : **Storage & Databases → KV → Create**, par exemple `five-in-a-row`.
4. Dans le projet Pages : **Settings → Bindings → Add → KV namespace**, nom de variable `FIVE_KV`, en choisissant l'espace créé à l'étape 3.
5. Relancer un déploiement (**Deployments → Retry deployment**) pour que la liaison soit prise en compte.

Sans l'étape 4, l'application fonctionne quand même, mais la progression reste sur l'appareil.

## Sauvegarde

Au premier lancement, l'application demande un code personnel (8 caractères minimum). Le même code sur un autre appareil retrouve la même progression. Le code n'est pas stocké côté serveur, seulement son empreinte. Toute personne qui connaît le code peut lire et modifier les phrases associées.
