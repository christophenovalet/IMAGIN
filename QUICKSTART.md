# Guide Rapide - Imagin'In Portfolio

## Pour commencer (première fois)

### 1. Créer le dépôt GitHub

1. Aller sur [github.com](https://github.com)
2. Cliquer sur **"New repository"**
3. Nom : `imagin-portfolio` (ou autre nom)
4. **Public** (pour GitHub Pages gratuit)
5. Ne pas ajouter README, .gitignore, licence (déjà présents)
6. Cliquer sur **"Create repository"**

### 2. Pousser le code

Dans le terminal (sur votre ordinateur) :

```bash
cd U:\CLIENTS\IMAGIN

# Initialiser git
git init
git add .
git commit -m "Initial commit - Portfolio Imagin'In"

# Connecter au dépôt GitHub (remplacer USERNAME)
git remote add origin https://github.com/USERNAME/imagin-portfolio.git
git branch -M main
git push -u origin main
```

### 3. Activer GitHub Pages

1. Sur GitHub, aller dans **Settings** → **Pages**
2. Source : **Deploy from a branch**
3. Branch : Sélectionner **`gh-pages`** → **`/ (root)`**
4. Cliquer **Save**

> **Note :** Le branch `gh-pages` sera créé automatiquement au premier lancement du workflow.

### 4. Premier lancement du workflow

1. Aller dans l'onglet **Actions**
2. Accepter l'activation des workflows (si demandé)
3. Cliquer sur **"Refresh Portfolio"** (à gauche)
4. Cliquer sur **"Run workflow"** → **"Run workflow"**
5. Attendre 2-3 minutes

Le site sera accessible à : `https://USERNAME.github.io/imagin-portfolio/`

### 5. Configurer le domaine personnalisé (optionnel)

#### Chez votre registrar (ex: OVH, Gandi, etc.)

Ajouter ces DNS :

```
Type    Nom    Valeur
A       @      185.199.108.153
A       @      185.199.109.153
A       @      185.199.110.153
A       @      185.199.111.153
CNAME   www    USERNAME.github.io
```

**Remplacer `USERNAME` par votre nom d'utilisateur GitHub**

#### Sur GitHub

1. **Settings** → **Pages**
2. Custom domain : `www.imagin-deco.be`
3. Cliquer **Save**
4. Attendre 24-48h (propagation DNS)
5. Cocher **"Enforce HTTPS"**

---

## Utilisation quotidienne (mobile)

### Ajouter des photos

1. Ouvrir **GitHub Mobile** sur votre téléphone
2. Aller dans votre dépôt `imagin-portfolio`
3. Naviguer vers **`content/inbox/`**
4. Appuyer sur **"+"** en haut à droite
5. **"Upload files"**
6. Sélectionner 1 à 10 photos
7. Écrire un message : `Ajout photos - [description]`
8. **Commit changes**

### Le site se met à jour automatiquement !

- Le workflow démarre automatiquement
- Les photos sont optimisées (AVIF, WebP, JPEG)
- Le site est republié
- Temps total : ~3 minutes

### Vérifier le résultat

Aller sur : **https://www.imagin-deco.be**

---

## Commandes utiles (ordinateur)

### Tester en local

```bash
# Ajouter des photos dans content/inbox/
# Puis :
npm run build

# Ouvrir public/index.html dans un navigateur
```

### Voir les logs du workflow

1. Onglet **Actions** sur GitHub
2. Cliquer sur le dernier workflow
3. Cliquer sur **"build-and-deploy"**
4. Voir les logs détaillés

### Forcer une regénération

1. **Actions** → **"Refresh Portfolio"**
2. **"Run workflow"**

---

## Structure des dossiers

```
imagin-portfolio/
├─ content/inbox/        ← Uploadez VOS PHOTOS ici
├─ data/                 ← Exemples existants
│  └─ presentation.txt   ← Texte de présentation
├─ public/               ← Site généré (ne pas modifier)
│  ├─ index.html
│  ├─ styles.css
│  └─ portfolio/
├─ scripts/
│  └─ generate.js        ← Script de génération
└─ .github/workflows/
   └─ refresh.yml        ← Automatisation
```

---

## FAQ

### Puis-je uploader plus de 10 photos ?

Oui, mais en plusieurs fois. GitHub Mobile limite à 10-15 photos par commit.

### Quel format d'images ?

JPG, JPEG, PNG (max 100 MB par image)

### Combien de temps pour la mise à jour ?

~2-3 minutes après l'upload

### Le site ne se met pas à jour ?

1. Vérifier dans **Actions** que le workflow a réussi
2. Vider le cache du navigateur (Ctrl+Shift+R)
3. Attendre 5 minutes

### Je veux changer le texte de présentation ?

1. Modifier **`data/presentation.txt`**
2. Commit & push
3. Le workflow se lance automatiquement

---

## Support

- 📚 Documentation complète : [README.md](README.md)
- 🐛 Problèmes : Onglet **Issues** sur GitHub
- 📧 Email : contact@imagin-deco.be
