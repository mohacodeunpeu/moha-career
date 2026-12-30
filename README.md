# MOHA Career · The Business Room

Portfolio d’Amine Ben Mansour, chargé d’affaires B2B. Le visiteur peut ouvrir la mallette pour lire le parcours, essayer une qualification commerciale ou accéder directement au mode Express. Interface en français, anglais et espagnol.

![Bureau parisien en 3D](screenshots/room-1440.png)

[Visiter le portfolio](https://moha-career-2027.netlify.app/) · [Voir le CV](https://moha-career-2027.netlify.app/#cv) · [Essayer Sales Intelligence](https://moha-career-2027.netlify.app/#business)

## Lancer le projet

Utiliser Node.js 24 et npm depuis la racine du dépôt.

```sh
npm ci
npm run build
npm run preview
```

Ouvrir [l’aperçu local](http://127.0.0.1:4277/). Pour développer avec rechargement automatique, utiliser `npm run dev`.

## Architecture

- TypeScript et Vite pour la navigation, les traductions et les fichiers statiques.
- Three.js pour les volumes, la caméra et les lumières. Le menu et les raccourcis HTML restent accessibles sans WebGL.
- `src/atelier.ts` et `src/glass.ts` construisent la pièce. `src/room.ts` relie les objets à leurs actions.
- `src/workspace.ts` gère les fenêtres. `src/sales.ts` simule trois prospects fictifs et prépare une fiche CRM. Les notes restent en mémoire le temps de la visite.
- Les panoramas sont des créations générées pour cette scène. La géométrie des objets est définie dans le code.

## Profil et tests

Le PDF et les coordonnées personnelles restent hors de Git. La compilation standard produit `dist` sans ces fichiers. Pour reproduire les tests du propriétaire, préparer le CV original autorisé avec Python, PyMuPDF et Poppler (`pdftoppm`). Le script vérifie le format et le contenu de ce document spécifique.

```sh
python scripts/profile.py "chemin/vers/le-cv.pdf"
```

Avec l’aperçu actif sur le port 4277 et Playwright Python avec Chromium installé, lancer `npm test` dans un second terminal. La suite teste les langues, le tactile, la navigation clavier, le téléchargement et les scénarios commerciaux.

La commande propriétaire `node scripts/release.mjs` prépare une version statique avec le profil dans `.qa-private/career-web`. Vérifier son contenu avant diffusion. Aucun déploiement automatique.

![Applications du bureau](screenshots/bureau-1280.png)

<img src="screenshots/room-390.png" width="320" alt="Navigation tactile et accès direct au CV">
