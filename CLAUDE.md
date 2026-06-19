# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projet

Portfolio web statique pour Imag'In (peinture decorative). Les photos sont uploadees via GitHub Mobile dans `content/inbox/`, un script Node.js genere le site statique dans `public/`, et GitHub Actions deploie sur GitHub Pages a `www.imagin-deco.be`.

## Commandes

```bash
npm install        # installer les dependances (sharp)
npm run build      # generer le site (node scripts/generate.js)
```

Pas de linter, pas de tests unitaires. `npm run test` execute le meme script que `build`.

## Architecture

Un seul script principal : `scripts/generate.js`. Il fait tout :

1. Lit les images de `content/inbox/` (nouvelles photos) et `data/` (projets existants)
2. Redimensionne chaque image en 4 tailles (768, 1280, 1920, 2560px) x 2 formats (WebP, JPEG) via Sharp
3. Genere une page HTML par projet dans `public/portfolio/<slug>/`
4. Genere `public/index.html` (page d'accueil split-screen : grille portfolio a gauche, presentation a droite)
5. Genere `public/sitemap.xml`
6. Vide `content/inbox/` apres traitement

## Structure des donnees

- `data/` : projets existants, chaque sous-dossier numerote (01, 02, ...) contient des images + un `.txt` (ligne 1 = titre, reste = description). Les dossiers contenant "video" sont ignores.
- `data/presentation.txt` : texte de presentation affiche sur la page d'accueil
- `content/inbox/` : point d'entree pour les nouvelles photos (JPG/PNG)
- `public/styles.css` : CSS vanilla, police Sora, layout split-screen (desktop) / single-column (mobile)
- `public/script.js` : micro-script pour marquer les images lazy-loaded comme `.loaded`

## Deploiement

GitHub Actions (`.github/workflows/refresh.yml`) se declenche sur :
- Push dans `content/inbox/**` ou `data/**`
- Declenchement manuel (workflow_dispatch)

Deploie `public/` sur la branche `gh-pages` via `peaceiris/actions-gh-pages@v4`.

## Points d'attention

- Le HTML est genere en dur dans `generate.js` (template strings), pas de moteur de template
- Les formats AVIF sont definis dans la config `FORMATS` mais actuellement seuls WebP et JPEG sont actifs (qualite 75% et 80%)
- Les slugs de projet sont limites a 50 caracteres pour eviter les problemes de chemin Windows
- `public/styles.css` et `public/script.js` sont versionnes et ne sont PAS generes par le script
