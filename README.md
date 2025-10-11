# Imagin'In - Portfolio Automatique

Système ultra-simple pour publier automatiquement un portfolio de peinture décorative à partir de photos uploadées sur GitHub.

## Objectif

Uploader 10 photos par mois via l'app GitHub Mobile → Cliquer sur "Refresh" → Le site est automatiquement généré et publié sur **www.imagin-deco.be**

## Architecture

- **Stack:** Node.js 20 + GitHub Actions + GitHub Pages
- **Librairie images:** Sharp (conversion AVIF/WebP/JPEG)
- **Hébergement:** GitHub Pages avec domaine personnalisé

## Structure du projet

```
root/
├─ content/
│  └─ inbox/               # Photos brutes uploadées (via GitHub Mobile)
├─ data/
│  ├─ presentation.txt     # Texte de présentation principal
│  ├─ 01/                  # Projet 1 (exemples existants)
│  ├─ 02/                  # Projet 2
│  └─ ...
├─ public/                 # Site généré (publié automatiquement)
│  ├─ index.html          # Page principale
│  ├─ styles.css          # Styles
│  ├─ sitemap.xml         # SEO
│  └─ portfolio/
│     └─ YYYY-MM-DD_slug/
│        ├─ index.html
│        └─ images/
├─ scripts/
│  └─ generate.js         # Script principal
├─ .github/
│  └─ workflows/
│     └─ refresh.yml      # Automatisation GitHub Actions
├─ CNAME                  # Domaine personnalisé
├─ package.json
└─ README.md
```

## Utilisation

### 1. Upload de photos (depuis mobile)

1. Ouvrir l'app **GitHub Mobile**
2. Aller dans le dépôt `IMAGIN`
3. Naviguer vers `content/inbox/`
4. Cliquer sur **"+"** → **"Upload files"**
5. Sélectionner jusqu'à 10 photos
6. Commit avec message simple : "Ajout photos janvier 2025"

### 2. Génération automatique du site

**Option A - Automatique (recommandé):**
Le site se génère automatiquement dès que vous uploadez dans `content/inbox/`

**Option B - Manuel:**
1. Aller dans l'onglet **"Actions"** sur GitHub
2. Cliquer sur **"Refresh Portfolio"**
3. Cliquer sur **"Run workflow"**
4. Attendre 2-3 minutes

### 3. Résultat

Le site est automatiquement publié sur **https://www.imagin-deco.be**

## Ce que fait le script automatiquement

Pour chaque image uploadée :

1. ✅ Correction automatique de l'orientation (EXIF)
2. ✅ Conversion en **AVIF** (50% qualité), **WebP** (60%), **JPEG** (75%)
3. ✅ Génération de 4 tailles : **768px, 1280px, 1920px, 2560px**
4. ✅ Suppression des métadonnées sensibles (GPS, etc.)
5. ✅ Création d'une page HTML avec images optimisées
6. ✅ Mise à jour du sitemap.xml
7. ✅ Nettoyage de `content/inbox/`

## Configuration du domaine

### DNS (chez votre registrar)

Ajouter ces enregistrements DNS :

```
Type    Nom    Valeur
A       @      185.199.108.153
A       @      185.199.109.153
A       @      185.199.110.153
A       @      185.199.111.153
CNAME   www    <votre-username>.github.io
```

### GitHub Pages

1. Aller dans **Settings** → **Pages**
2. Source : `gh-pages` branch
3. Custom domain : `www.imagin-deco.be`
4. Activer **"Enforce HTTPS"**

## Installation locale (optionnel)

Si vous voulez tester en local avant de publier :

```bash
# Installer les dépendances
npm install

# Placer des photos test dans content/inbox/
# Puis lancer la génération
npm run build

# Le site sera dans public/
# Ouvrir public/index.html dans un navigateur
```

## Formats d'images générés

| Format | Qualité | Poids moyen | Support navigateur |
|--------|---------|-------------|-------------------|
| AVIF   | 50%     | ~150 KB     | Chrome, Edge (moderne) |
| WebP   | 60%     | ~200 KB     | Chrome, Firefox, Safari |
| JPEG   | 75%     | ~350 KB     | Tous (fallback) |

Le navigateur choisit automatiquement le meilleur format disponible.

## HTML généré

Exemple de balise image optimisée :

```html
<picture>
  <source type="image/avif"
    srcset="images/photo_768.avif 768w,
            images/photo_1280.avif 1280w,
            images/photo_1920.avif 1920w"
    sizes="(max-width: 768px) 100vw, 50vw">
  <source type="image/webp"
    srcset="images/photo_768.webp 768w,
            images/photo_1280.webp 1280w,
            images/photo_1920.webp 1920w"
    sizes="(max-width: 768px) 100vw, 50vw">
  <img
    src="images/photo_1280.webp"
    alt="Description"
    loading="lazy"
    width="1280"
    height="720">
</picture>
```

## SEO

Le site est optimisé pour le référencement :

- ✅ Sitemap.xml généré automatiquement
- ✅ Balises meta (title, description)
- ✅ Images lazy-load
- ✅ URL propres et descriptives
- ✅ Responsive design
- ✅ Performance optimale (images optimisées)

## Limitations

- **10 photos max** par upload recommandé (limite GitHub Mobile)
- Images acceptées : **JPG, JPEG, PNG**
- Taille max par image : **100 MB** (limite GitHub)

## Résolution de problèmes

### Le workflow ne démarre pas
- Vérifier que les photos sont bien dans `content/inbox/`
- Vérifier dans l'onglet **Actions** si le workflow a des erreurs

### Les images ne s'affichent pas
- Attendre 2-3 minutes après le workflow
- Vider le cache du navigateur (Ctrl+Shift+R)
- Vérifier que GitHub Pages est activé dans Settings

### Le domaine ne fonctionne pas
- Vérifier les DNS (propagation = 24-48h)
- Vérifier le CNAME dans Settings → Pages
- Essayer en HTTPS : https://www.imagin-deco.be

## Support

Pour toute question technique :
1. Vérifier les logs dans l'onglet **Actions**
2. Consulter la documentation GitHub Pages
3. Ouvrir une issue sur ce dépôt

## Licence

MIT © 2025 Imagin'In
