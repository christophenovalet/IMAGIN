# Configuration Initiale - Imagin'In Portfolio

Ce document explique comment configurer le dépôt GitHub pour la première fois.

## Prérequis

- Un compte GitHub (gratuit)
- L'application GitHub Mobile sur votre téléphone
- Accès au terminal/console sur votre ordinateur (pour la première mise en place uniquement)

## Étape 1 : Créer le dépôt GitHub

### Sur GitHub.com

1. Aller sur [github.com](https://github.com) et se connecter
2. Cliquer sur le bouton **"+"** en haut à droite → **"New repository"**
3. Remplir les informations :
   - **Repository name :** `imagin-portfolio` (ou un autre nom)
   - **Description :** "Portfolio automatique Imagin'In - Peinture décorative"
   - **Visibility :** **Public** (obligatoire pour GitHub Pages gratuit)
   - ⚠️ **Ne pas** cocher "Add a README file"
   - ⚠️ **Ne pas** ajouter .gitignore ou licence
4. Cliquer sur **"Create repository"**

## Étape 2 : Publier le code

### Sur votre ordinateur (une seule fois)

Ouvrir le terminal/invite de commandes et exécuter :

```bash
# Aller dans le dossier du projet
cd U:\CLIENTS\IMAGIN

# Initialiser Git
git init
git add .
git commit -m "Initial commit - Portfolio automatique"

# Connecter au dépôt GitHub
# ⚠️ Remplacer USERNAME par votre nom d'utilisateur GitHub
git remote add origin https://github.com/USERNAME/imagin-portfolio.git

# Envoyer le code
git branch -M main
git push -u origin main
```

> **Note :** Vous devrez peut-être entrer votre nom d'utilisateur et mot de passe GitHub (ou un token d'accès personnel).

### Obtenir un token d'accès personnel (si nécessaire)

Si Git vous demande un mot de passe :

1. Sur GitHub.com, aller dans **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**
2. Cliquer sur **"Generate new token"** → **"Generate new token (classic)"**
3. Cocher **"repo"** (accès complet aux dépôts)
4. Copier le token généré
5. Utiliser ce token comme mot de passe dans le terminal

## Étape 3 : Activer GitHub Actions

### Sur GitHub.com

1. Aller dans votre dépôt `imagin-portfolio`
2. Aller dans l'onglet **"Actions"**
3. Si un message apparaît, cliquer sur **"I understand my workflows, go ahead and enable them"**

## Étape 4 : Premier lancement

### Déclencher le workflow manuellement

1. Dans l'onglet **Actions**
2. Cliquer sur **"Refresh Portfolio"** dans la liste de gauche
3. Cliquer sur **"Run workflow"** (bouton bleu en haut à droite)
4. Sélectionner **"Branch: main"**
5. Cliquer sur **"Run workflow"** (bouton vert)
6. Attendre 2-3 minutes

Le workflow va :
- Installer les dépendances Node.js
- Générer le site HTML
- Créer le branch `gh-pages`
- Publier le site

## Étape 5 : Activer GitHub Pages

### Configuration

1. Aller dans **Settings** (⚙️) → **Pages** (dans le menu de gauche)
2. **Source :** Sélectionner **"Deploy from a branch"**
3. **Branch :** Sélectionner **`gh-pages`** → **`/ (root)`**
4. Cliquer sur **"Save"**

### Vérifier le déploiement

Après quelques minutes, votre site sera accessible à :

```
https://USERNAME.github.io/imagin-portfolio/
```

(Remplacer USERNAME par votre nom d'utilisateur GitHub)

## Étape 6 : Domaine personnalisé (optionnel)

### Configuration DNS

Chez votre registrar de domaine (OVH, Gandi, etc.), ajouter ces enregistrements DNS :

| Type  | Nom | Valeur                | TTL  |
|-------|-----|-----------------------|------|
| A     | @   | 185.199.108.153       | 3600 |
| A     | @   | 185.199.109.153       | 3600 |
| A     | @   | 185.199.110.153       | 3600 |
| A     | @   | 185.199.111.153       | 3600 |
| CNAME | www | USERNAME.github.io.   | 3600 |

⚠️ **Remplacer `USERNAME` par votre nom d'utilisateur GitHub**

### Configuration GitHub

1. Aller dans **Settings** → **Pages**
2. **Custom domain :** Entrer `www.imagin-deco.be`
3. Cliquer sur **"Save"**
4. ⏳ Attendre 24-48 heures (propagation DNS)
5. Une fois la vérification DNS réussie, cocher **"Enforce HTTPS"**

Le site sera accessible sur : **https://www.imagin-deco.be**

## Étape 7 : Installer l'app mobile

### GitHub Mobile

1. Télécharger **GitHub Mobile** :
   - iOS : [App Store](https://apps.apple.com/app/github/id1477376905)
   - Android : [Google Play](https://play.google.com/store/apps/details?id=com.github.android)
2. Se connecter avec votre compte GitHub
3. Trouver votre dépôt `imagin-portfolio` dans la liste

## ✅ Configuration terminée !

Vous pouvez maintenant :

1. **Uploader des photos** depuis l'app GitHub Mobile dans `content/inbox/`
2. Le site se **met à jour automatiquement** en 2-3 minutes
3. Consulter le site sur **https://www.imagin-deco.be**

---

## Utilisation quotidienne

### Ajouter des photos (depuis mobile)

1. Ouvrir **GitHub Mobile**
2. Aller dans `imagin-portfolio` → `content/inbox/`
3. Appuyer sur **"+"** → **"Upload files"**
4. Sélectionner 1-10 photos
5. Message : "Ajout photos [date/description]"
6. **Commit**

Le workflow démarre automatiquement !

---

## Vérification de l'état

### Voir si le workflow fonctionne

1. Onglet **Actions** sur GitHub
2. Voir le workflow en cours (point orange 🟠)
3. Quand il est vert ✅, le site est mis à jour

### En cas d'erreur

1. Cliquer sur le workflow qui a échoué
2. Cliquer sur **"build-and-deploy"**
3. Lire les logs pour comprendre l'erreur
4. Les erreurs communes :
   - Image trop grande (> 100 MB)
   - Format non supporté (doit être JPG/PNG)
   - Problème de dépendances (réessayer le workflow)

---

## Support

- 📚 **Documentation complète :** [README.md](README.md)
- 🚀 **Guide rapide :** [QUICKSTART.md](QUICKSTART.md)
- 🐛 **Signaler un problème :** Onglet Issues sur GitHub

---

## Sécurité

### Ne jamais commiter :

- Mots de passe
- Clés API
- Informations personnelles sensibles
- Photos avec données GPS sensibles (le script les supprime automatiquement)

### Branches protégées

Le branch `gh-pages` est géré automatiquement. **Ne pas modifier manuellement.**

---

## Mise à jour du système

Si vous voulez modifier le design ou les fonctionnalités :

1. Modifier les fichiers en local
2. Tester avec `npm run build`
3. Commit et push
4. Le workflow se lance automatiquement

---

**Configuration réalisée le :** [Date]
**Version :** 1.0.0
**Contact :** contact@imagin-deco.be
