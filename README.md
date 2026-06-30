# Qada Tracker

Webapp pour suivre tes prières à rattraper (qada) : estimation initiale, suivi par salat, historique, et sauvegarde cloud via un **lien personnel fixe**.

## Utilisation

1. Ouvre l'app et clique sur **Commencer un nouveau suivi**
2. Configure ton estimation (par période ou saisie manuelle)
3. Récupère ton **lien personnel** — il ne changera jamais
4. Mets-le en favori pour y accéder depuis n'importe quel appareil
5. Chaque +1 est sauvegardé automatiquement

## Développement local

```bash
npm install
npm run dev
```

L'API de développement est intégrée au serveur Vite (pas besoin de Cloudflare en local).

## Déploiement

### Frontend (Vercel)

```bash
npm run build
```

Connecte le repo à Vercel. Le fichier `vercel.json` gère le routing SPA.

### API (Cloudflare Workers)

```bash
cd worker
npm install
# Crée un namespace KV dans le dashboard Cloudflare et mets l'ID dans wrangler.toml
npx wrangler deploy
```

Puis configure `VITE_API_URL` sur Vercel avec l'URL du Worker (ex. `https://qada-tracker-api.xxx.workers.dev`).

## Stack

- Vite + React + TypeScript + Tailwind CSS
- localStorage (offline-first)
- Cloudflare Workers + KV (sauvegarde cloud)
- Lien fixe `/m/:id` — les données sont sur le serveur, pas dans l'URL
