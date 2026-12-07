# Portfolio de Miyu

Site statique + une fonction Vercel (`api/portfolio.js`) qui enregistre le contenu dans Upstash Redis.

- **Visiteurs** : voient le portfolio. Mention « en cours de création » tant qu'il n'est pas publié (et la page n'est pas indexée par Google).
- **Modifier** : lien « Modifier » en bas de page, mot de passe du calendrier. Tout se modifie sur la page, enregistrement automatique.
- **Réglages** (en mode édition) : couleur, e-mail, LinkedIn, téléphone, CV en PDF, publication, export PDF.

## Mise en ligne
1. Nouveau repo GitHub avec ce dossier, puis « Add New → Project » sur Vercel.
2. Storage → Create → Upstash for Redis → connecter au projet (préfixe `KV`).
3. Settings → Environments → Production : ajouter `EDITOR_TOKENS` (voir le fichier SECRETS).
4. Redeploy. Puis Settings → Domains pour brancher le nom de domaine.
