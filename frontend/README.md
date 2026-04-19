# PayRollFlow — Documentation Complète

## Table des matières
1. [Structure du projet](#structure)
2. [Prérequis](#prerequis)
3. [Installation et configuration](#installation)
4. [Lancement avec Docker](#docker)
5. [Lancement sans Docker (dev local)](#local)
6. [Base de données](#bdd)
7. [API Endpoints](#api)
8. [Frontend — Pages et fichiers](#frontend)
9. [Backend — Fichiers et rôles](#backend)
10. [Comptes de test](#comptes)
11. [Erreurs rencontrées et solutions](#erreurs)
12. [Migration vers la production](#prod)

---

## 1. Structure du projet <a name="structure"></a>

```
payroll-app/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── entrypoint.sh          ← ✨ NOUVEAU : Automatisation seed + migrations
│   ├── package.json
│   ├── .env                   ← Variables d'environnement (non commité)
│   ├── prisma/
│   │   ├── schema.prisma      ← Schéma de la base de données
│   │   └── seed.js            ← Données de test initiales
│   └── src/
│       └── server.js          ← Serveur Express + toutes les routes API
└── frontend/
    ├── Dockerfile
    ├── nginx.conf             ← ✨ NOUVEAU : Configuration Nginx pour SPA
    ├── index.html
    ├── package.json
    └── src/
        ├── main.tsx           ← Point d'entrée React + BrowserRouter
        ├── App.tsx            ← Layout principal + Sidebar + routing
        ├── index.css          ← Reset CSS global (supprime le fond noir)
        ├── App.css            ← Vide (styles gérés en inline JSX)
        ├── vite-env.d.ts      ← Déclaration types Vite (fix TS2882)
        ├── PrivateRoute.tsx   ← Protection des routes authentifiées
        ├── context/
        │   └── AuthContext.tsx ← Gestion auth JWT + login/logout
        ├── services/
        │   └── api.ts         ← Instance axios + intercepteurs JWT
        ├── types/
        │   └── index.ts       ← Interfaces TypeScript (User, Employee)
        └── pages/
            ├── Login.tsx      ← Page de connexion (appel API réel)
            ├── Dashboard.tsx  ← Tableau de bord avec stats et graphiques
            └── Employees.tsx  ← Gestion des employés + table + filtres
```

---

## 2. Authentification Auth0 <a name="auth0"></a>

### 🔐 Configuration Auth0

L'application utilise **Auth0** pour une authentification sécurisée et moderne.

#### Étapes de configuration :

1. **Créer un compte Auth0** :
   - Aller sur [auth0.com](https://auth0.com)
   - Créer un compte gratuit

2. **Créer une application** :
   - Dashboard Auth0 > Applications > Create Application
   - Type : `Single Page Application`
   - Name : `PayRollFlow`

3. **Configurer l'application** :
   - **Domain** : Copier le domaine (ex: `dev-abc123.auth0.com`)
   - **Client ID** : Copier le Client ID
   - **Allowed Callback URLs** : `http://localhost:3000, http://localhost:8080`
   - **Allowed Logout URLs** : `http://localhost:3000, http://localhost:8080`
   - **Allowed Web Origins** : `http://localhost:3000, http://localhost:8080`

4. **Variables d'environnement** :
   ```bash
   # Copier le fichier d'exemple
   cp .env.example .env

   # Éditer .env avec vos valeurs Auth0
   VITE_AUTH0_DOMAIN=dev-abc123.auth0.com
   VITE_AUTH0_CLIENT_ID=your-client-id-here
   VITE_AUTH0_AUDIENCE=https://api.payroll-app.com
   ```

#### 🔑 Fonctionnalités Auth0 activées :
- ✅ **Connexion sociale** : Google, GitHub, Facebook
- ✅ **Authentification multi-facteurs (MFA)**
- ✅ **Gestion des utilisateurs**
- ✅ **JWT sécurisé**
- ✅ **Protection CSRF**
- ✅ **Sessions persistantes**

#### 🛡️ Sécurité :
- **OAuth 2.0** + **OpenID Connect**
- **Tokens JWT** signés
- **Refresh tokens** automatiques
- **Protection contre les attaques XSS/CSRF**

---

## 3. Prérequis <a name="prerequis"></a>

- **Docker Desktop** installé et lancé
- **Node.js 20+** (seulement si tu lances sans Docker)
- **VS Code** recommandé

---

## 3. Installation et configuration <a name="installation"></a>

### Fichiers à placer (dans l'ordre)

#### À la racine `payroll-app/`
| Fichier | Description |
|---------|-------------|
| `docker-compose.yml` | Orchestration des 3 containers |

#### Dans `backend/`
| Fichier | Description |
|---------|-------------|
| `Dockerfile` | Build du container backend avec entrypoint automatisé |
| `entrypoint.sh` | ✨ Script d'initialisation (migrations + seed auto) |
| `package.json` | Dépendances Node.js |
| `.env` | Variables d'environnement (ne pas commiter) |

#### Dans `backend/prisma/`
| Fichier | Description |
|---------|-------------|
| `schema.prisma` | Schéma PostgreSQL (User, Employee, Payslip) |
| `seed.js` | Script de peuplement automatique de la base |

#### Dans `frontend/`
| Fichier | Description |
|---------|-------------|
| `Dockerfile` | Build du container frontend |
| `nginx.conf` | ✨ Configuration Nginx pour SPA React |
| `package.json` | Dépendances Node.js |

#### Dans `backend/src/`
| Fichier | Description |
|---------|-------------|
| `server.js` | Serveur Express complet avec toutes les routes |

#### Dans `frontend/src/`
| Fichier | Description |
|---------|-------------|
| `main.tsx` | Ajouter `<BrowserRouter>` (fix page blanche) |
| `index.css` | Remplacer (fix fond noir) |
| `App.css` | Vider |
| `vite-env.d.ts` | Créer (fix erreur TS2882 import CSS) |
| `App.tsx` | Layout avec sidebar |
| `context/AuthContext.tsx` | Auth JWT réelle |
| `services/api.ts` | Axios + intercepteurs |
| `pages/Login.tsx` | Login réel avec API |
| `pages/Dashboard.tsx` | Dashboard avec graphiques |
| `pages/Employees.tsx` | Table employés avec filtres |

### Contenu du fichier `.env` (backend)
```env
DATABASE_URL="postgresql://payroll_user:payroll_pass@localhost:5432/payroll_db"
JWT_SECRET="payroll_dev_secret_change_in_prod"
PORT=5000
```
> ⚠️ Ce fichier ne doit jamais être commité sur Git. Ajoute `.env` dans ton `.gitignore`.

---

## 4. Lancement avec Docker <a name="docker"></a>

### 🚀 Démarrage automatisé complet

```bash
# À la racine du projet
docker-compose up --build
```

**Ce que fait Docker automatiquement :**
1. Télécharge **PostgreSQL 16**
2. Build le container **backend** avec entrypoint automatisé
3. Build le container **frontend** avec nginx configuré
4. Démarre PostgreSQL → attend le healthcheck
5. Démarre le backend → **migrations + seed automatiques**
6. Démarre le frontend → sert l'app React

**✅ Plus besoin de lancer le seed manuellement !** L'entrypoint.sh s'en charge automatiquement.

### Lancement normal (après le premier build)

```bash
docker-compose up
```

### Arrêter les containers

```bash
docker-compose down
```

### Arrêter ET supprimer les données PostgreSQL

```bash
docker-compose down -v
```
> ⚠️ Le `-v` supprime le volume PostgreSQL — toutes les données sont perdues.
> Tu devras attendre que Docker relance automatiquement le seed.

### Voir les logs en temps réel

```bash
docker-compose logs -f
docker-compose logs -f backend   # seulement le backend
docker-compose logs -f postgres  # seulement postgres
```

### Vérifier que tout tourne

```bash
docker-compose ps
```

Résultat attendu :
```
NAME                STATUS
payroll-postgres    Up (healthy)
payroll-backend     Up (healthy)
payroll-frontend    Up
```

### Arrêter les containers

```bash
docker-compose down
```

### Arrêter ET supprimer les données PostgreSQL

```bash
docker-compose down -v
```
> ⚠️ Le `-v` supprime le volume PostgreSQL — toutes les données sont perdues.
> Tu devras relancer le seed après.

### Voir les logs en temps réel

```bash
docker-compose logs -f
docker-compose logs -f backend   # seulement le backend
docker-compose logs -f postgres  # seulement postgres
```

### Vérifier que tout tourne

```bash
docker-compose ps
```

R�sultat attendu :
```
NAME                STATUS
payroll-postgres    Up (healthy)
payroll-backend     Up (healthy)
payroll-frontend    Up
```

---
## 4.1 Automatisation Docker <a name="automatisation"></a>

### ✨ Nouveautés d'automatisation

#### `backend/entrypoint.sh`
Script d'initialisation automatique qui :
1. **Attend PostgreSQL** : Boucle jusqu'à ce que la DB soit accessible
2. **Applique les migrations** : `npx prisma migrate deploy`
3. **Lance le seed** : `node prisma/seed.js`
4. **Démarre l'application** : `node src/server.js`

**Avantages :**
- ✅ Seed automatique à chaque démarrage
- ✅ Plus de commande manuelle `docker-compose exec backend node prisma/seed.js`
- ✅ Démarrage fiable même si PostgreSQL met du temps à s'initialiser
- ✅ Parfait pour le développement et le déploiement

#### `frontend/nginx.conf`
Configuration Nginx optimisée pour SPA React :
- Sert `index.html` pour toutes les routes (SPA routing)
- Cache les assets statiques (CSS, JS, images)
- Health check endpoint `/health`

---
## 5. Lancement sans Docker (dev local) <a name="local"></a>

Si tu veux modifier le code et voir les changements en direct :

```bash
# 1. Démarrer seulement PostgreSQL dans Docker
docker-compose up postgres -d

# 2. Backend (terminal 1)
cd backend
npm install
npm run db:migrate   # Crée les tables en base
npm run db:seed      # Insère les données de test
npm run dev          # Démarre avec nodemon sur http://localhost:5000

# 3. Frontend (terminal 2)
cd frontend
npm install
npm run dev          # Démarre Vite sur http://localhost:5173
```

---

## 6. Base de données <a name="bdd"></a>

### Technologie
- **PostgreSQL 16** dans Docker
- **Prisma ORM** pour les requêtes et migrations

### Schéma — 3 tables

#### `User`
| Colonne | Type | Description |
|---------|------|-------------|
| id | Int | Clé primaire auto |
| username | String | Unique |
| password | String | Hash bcrypt |
| role | String | "admin", "hr", "employee" |
| createdAt | DateTime | Date de création |

#### `Employee`
| Colonne | Type | Description |
|---------|------|-------------|
| id | Int | Clé primaire auto |
| name | String | Nom complet |
| email | String | Unique |
| position | String | Poste occupé |
| department | String | Département |
| salary | Float | Salaire annuel brut |
| status | String | "Active", "On Leave", "Terminated" |
| joinDate | DateTime | Date d'embauche |
| userId | Int | Lien vers User (optionnel) |

#### `Payslip`
| Colonne | Type | Description |
|---------|------|-------------|
| id | Int | Clé primaire auto |
| month | Int | Mois (1-12) |
| year | Int | Année |
| grossSalary | Float | Salaire brut mensuel |
| netSalary | Float | Salaire net mensuel |
| taxes | Float | Cotisations (22%) |
| bonus | Float | Prime éventuelle |
| status | String | "draft", "generated", "sent" |
| employeeId | Int | Lien vers Employee |

### Commandes Prisma utiles

```bash
# Créer une migration après modification du schema.prisma
npm run db:migrate

# Ouvrir l'interface graphique de la base
npm run db:studio

# Réinitialiser toute la base + reseed
npm run db:reset

# Appliquer les migrations en prod (sans créer de nouvelles)
npx prisma migrate deploy
```

### Connexion via client GUI (DBeaver, TablePlus, pgAdmin)
| Champ | Valeur |
|-------|--------|
| Host | localhost |
| Port | 5432 |
| Database | payroll_db |
| Username | payroll_user |
| Password | payroll_pass |

### Interface web Adminer
Adminer est une interface web légère incluse dans Docker pour gérer PostgreSQL :
- **URL** : http://localhost:8081
- **Système** : PostgreSQL
- **Serveur** : postgres (nom du service Docker)
- **Utilisateur** : payroll_user
- **Mot de passe** : payroll_pass
- **Base de données** : payroll_db

**Avantages d'Adminer :**
- ✅ Léger et rapide
- ✅ Interface moderne
- ✅ Pas de configuration complexe
- ✅ Accessible directement dans le navigateur

---

## 7. API Endpoints <a name="api"></a>

Base URL : `http://localhost:5000`

### Authentification
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/login` | ❌ | Retourne un token JWT (valable 8h) |

**Body :**
```json
{ "username": "admin", "password": "admin123" }
```
**Réponse :**
```json
{
  "token": "eyJhbGci...",
  "user": { "id": 1, "username": "admin", "role": "admin" }
}
```

### Employees
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/employees` | ✅ Token | Liste tous les employés |
| GET | `/api/employees/:id` | ✅ Token | Détail d'un employé |
| POST | `/api/employees` | 🔐 Admin | Créer un employé |
| PUT | `/api/employees/:id` | 🔐 Admin | Modifier un employé |
| DELETE | `/api/employees/:id` | 🔐 Admin | Supprimer un employé |

**Filtres disponibles sur GET `/api/employees` :**
```
?department=Engineering
?status=Active
?search=sarah
```

### Payslips
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/payslips` | 🔐 Admin | Tous les bulletins |
| GET | `/api/employees/:id/payslips` | ✅ Token | Bulletins d'un employé |
| POST | `/api/payslips/generate` | 🔐 Admin | Générer un bulletin |

**Body pour générer un bulletin :**
```json
{
  "employeeId": 1,
  "month": 4,
  "year": 2026,
  "bonus": 500
}
```

### Stats & Santé
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/stats` | ✅ Token | Stats pour le dashboard |
| GET | `/api/health` | ❌ | Vérifie que le backend + DB répondent |

**Tester le health check :**
```bash
curl http://localhost:5000/api/health
# Réponse : { "status": "ok", "db": "postgresql" }
```

### Comment utiliser le token JWT

Chaque requête protégée doit inclure le header :
```
Authorization: Bearer <token>
```
Le frontend le fait automatiquement via l'intercepteur Axios dans `api.ts`.

---

## 8. Frontend — Pages et fichiers <a name="frontend"></a>

### Accès
```
http://localhost        ← via Docker (Nginx)
http://localhost:5173   ← via Vite en dev local
```

### Pages

#### `/login` — Login
- Formulaire username + password
- Appel réel à `POST /api/login`
- Stocke le token JWT dans `localStorage`
- Redirige vers `/dashboard` si succès

#### `/dashboard` — Tableau de bord
- Stats : nombre d'employés, masse salariale, bulletins du mois
- Graphique courbe (évolution de la paie sur 6 mois)
- Graphique barres (répartition par département)
- Fil d'activité récente
- Actions rapides

#### `/employees` — Gestion des employés
- Table complète avec avatars colorés
- Barre de recherche en temps réel
- Filtres par département et statut
- Boutons Modifier / Supprimer par ligne
- Statuts colorés : Active (vert), On Leave (jaune), Terminated (rouge)

### Fichiers clés et leur rôle

#### `main.tsx`
Point d'entrée de l'application. Contient `<BrowserRouter>` qui est **indispensable** pour que `react-router-dom` fonctionne. Sans lui → page blanche.

#### `index.css`
Reset CSS global. Le fichier original du template Vite contenait `color-scheme: light dark` qui forçait le fond noir en mode sombre système. Remplacé par une palette claire fixe.

#### `vite-env.d.ts`
Contient `/// <reference types="vite/client" />`. Indique à TypeScript que Vite gère les imports de fichiers CSS, SVG et autres assets. Sans ce fichier → erreur TS2882.

#### `App.tsx`
Layout principal : sidebar + topbar + zone de contenu. La sidebar contient la navigation, l'avatar utilisateur et le bouton de déconnexion. Le routing est défini ici.

#### `context/AuthContext.tsx`
Gère l'état de connexion global. Expose `user`, `login()` et `logout()`. Le `login()` appelle l'API, stocke le token et l'utilisateur dans `localStorage` pour persister la session après un refresh de page.

#### `services/api.ts`
Instance Axios préconfigurée avec :
- `baseURL` pointant vers le backend
- Intercepteur **request** : injecte automatiquement `Authorization: Bearer <token>` dans chaque requête
- Intercepteur **response** : redirige vers `/login` si le serveur retourne 401 (token expiré)

#### `PrivateRoute.tsx`
Composant qui protège les routes. Si l'utilisateur n'est pas connecté, redirige vers `/login`.

---

## 9. Backend — Fichiers et rôles <a name="backend"></a>

#### `src/server.js`
Serveur Express avec :
- **CORS** activé pour accepter les requêtes du frontend
- **JWT** : middleware `auth` vérifie le token sur chaque route protégée
- **Middleware `adminOnly`** : vérifie que le rôle est "admin" ou "hr"
- Toutes les routes CRUD pour employees et payslips
- Route `/api/stats` qui agrège les données pour le dashboard
- Route `/api/health` qui fait un `SELECT 1` sur PostgreSQL pour vérifier la connexion

#### `prisma/schema.prisma`
Définit la structure de la base de données. Quand tu modifies ce fichier, tu dois créer une migration avec `npm run db:migrate`.

#### `prisma/seed.js`
Script qui peuple la base avec des données de test. À lancer **une seule fois** après le premier démarrage. Utilise `upsert` (insert ou update) donc peut être relancé sans créer de doublons.

#### `Dockerfile` (backend)
Build en 2 étapes :
1. **Builder** : installe les deps, génère le client Prisma (`--ignore-scripts` pour éviter que `postinstall` lance `prisma generate` avant que `prisma/` soit copié)
2. **Production** : image légère avec seulement ce qui est nécessaire au runtime

#### `.env`
Variables d'environnement locales. En Docker, elles sont définies directement dans `docker-compose.yml` (la variable `DATABASE_URL` pointe vers `postgres` — le nom du service Docker, pas `localhost`).

---

## 10. Comptes de test <a name="comptes"></a>

### 🔐 Avec Auth0 (nouveau système)

**Plus de comptes statiques !** Auth0 gère dynamiquement les utilisateurs.

#### Comment tester :

1. **Se connecter avec Auth0** :
   - Cliquer sur "🔐 Se connecter avec Auth0"
   - Choisir un fournisseur (Google, GitHub, email)
   - Auth0 crée automatiquement un compte

2. **Rôles utilisateur** :
   - **Admin** : Utilisateurs avec `role: "admin"` dans Auth0
   - **Employee** : Tous les autres utilisateurs
   - **HR** : Utilisateurs avec `role: "hr"` dans Auth0

3. **Configuration des rôles dans Auth0** :
   - Aller dans Auth0 Dashboard > User Management > Users
   - Sélectionner un utilisateur
   - Ajouter dans "app_metadata" : `{"role": "admin"}`

#### 🧪 Comptes de test recommandés :
- Créer des comptes avec différents emails
- Assigner des rôles via Auth0 Dashboard
- Tester les permissions (admin vs employee)

**Note :** Le backend utilise encore la base de données pour certains rôles, mais Auth0 prend le dessus pour l'authentification principale.

---

## 11. Erreurs rencontrées et solutions <a name="erreurs"></a>

### ❌ TS2307 — Cannot find module '../services/api'
**Cause :** Le serveur TypeScript n'avait pas encore indexé le nouveau fichier, ou le fichier n'existait pas.
**Solution :** Redémarrer le TS Server dans VS Code (`Ctrl+Shift+P` → "TypeScript: Restart TS Server").

---

### ❌ TS2882 — Cannot find module for side-effect import of './index.css'
**Cause :** `verbatimModuleSyntax: true` dans `tsconfig.app.json` + fichier `vite-env.d.ts` absent.
**Solution :** Créer `frontend/src/vite-env.d.ts` avec :
```ts
/// <reference types="vite/client" />
```

---

### ❌ Page blanche au démarrage
**Cause :** `<BrowserRouter>` manquait dans `main.tsx`. React Router plantait silencieusement.
**Solution :** Entourer `<App />` avec `<BrowserRouter>` dans `main.tsx` :
```tsx
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
```

---

### ❌ Dashboard fond noir
**Cause :** Le `index.css` original du template Vite contenait `color-scheme: light dark` qui activait le mode sombre du navigateur.
**Solution :** Remplacer tout `index.css` par un reset CSS propre sans `color-scheme`.

---

### ❌ npm error — package-lock.json not in sync (npm ci)
**Cause :** Le `Dockerfile` utilisait `npm ci` mais l'ancien `package-lock.json` ne contenait pas les nouvelles dépendances (Prisma, bcryptjs, jsonwebtoken).
**Solution 1 :** Remplacer `npm ci` par `npm install` dans le Dockerfile.
**Solution 2 :** Supprimer l'ancien `backend/package-lock.json`.

---

### ❌ Prisma schema not found (lors du build Docker)
**Cause :** Dans le Dockerfile, `COPY prisma ./prisma` était placé **après** `RUN npm install`. Or `postinstall` dans `package.json` lançait `prisma generate` immédiatement après `npm install`, avant que le dossier `prisma/` soit disponible.
**Solution :** 
1. Copier `prisma/` **avant** `npm install`
2. Utiliser `npm install --ignore-scripts` pour bloquer le `postinstall`
3. Lancer `npx prisma generate` manuellement ensuite
4. Supprimer `postinstall` du `package.json`

```dockerfile
COPY package.json ./
COPY prisma ./prisma          # ← avant npm install
RUN npm install --ignore-scripts
RUN npx prisma generate       # ← manuel, après la copie
```

---

### ❌ schema.prisma vide dans Docker
**Cause :** Le fichier `backend/prisma/schema.prisma` dans le zip original était vide. Docker copiait ce fichier vide, donc Prisma ne trouvait aucun datasource.
**Solution :** Écraser manuellement le fichier sur le disque avec le bon contenu avant de relancer `docker-compose up --build`.

---

### ❌ OpenSSL non détecté par Prisma (dans le builder Docker)
**Cause :** L'image `node:20-alpine` ne contient pas OpenSSL par défaut. Prisma en a besoin pour générer le client.
**Solution :** Ajouter `openssl` dans **les deux stages** du Dockerfile :
```dockerfile
# Dans le builder
RUN apk add --no-cache openssl

# Dans la production
RUN apk add --no-cache openssl wget
```

---

### ❌ ERR_NAME_NOT_RESOLVED — backend:5000/api/login
**Cause :** Le frontend appelait `backend:5000` (nom du service Docker) au lieu de `localhost:5000` (accessible depuis le navigateur).
**Solution :** Modifier `frontend/src/services/api.ts` :
```ts
baseURL: 'http://localhost:5000/api'
```

---

### ❌ net::ERR_CONNECTION_REFUSED — localhost:5000
**Cause :** Le backend n'était pas démarré ou le port 5000 n'était pas exposé.
**Solution :** Vérifier avec `docker-compose ps` que le backend est `Up (healthy)`.

---

### ❌ Module '/app/prisma/seed.js' not found
**Cause :** Le fichier seed était nommé `send.js` au lieu de `seed.js`.
**Solution :** Renommer `backend/prisma/send.js` → `backend/prisma/seed.js` et rebuild.

---

### ❌ Empty nginx.conf — page blanche
**Cause :** Le fichier `frontend/nginx.conf` était vide, Nginx ne savait pas servir l'app React.
**Solution :** Ajouter la configuration SPA dans `nginx.conf` :
```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

### ❌ Database connection failed — Connection refused
**Cause :** L'entrypoint.sh essaie de se connecter à PostgreSQL avant qu'il soit prêt.
**Solution :** Le script inclut déjà une boucle d'attente :
```bash
while ! nc -z postgres 5432; do sleep 1; done
```
Attendre que Docker affiche `payroll-postgres Up (healthy)`.

### ❌ Seed fails — Table does not exist
**Cause :** Les migrations n'ont pas été appliquées avant le seed.
**Solution :** L'entrypoint.sh applique les migrations **avant** le seed :
```bash
npx prisma migrate deploy
node prisma/seed.js
```

### ❌ netcat not found in Alpine
**Cause :** L'image `node:20-alpine` n'a pas `nc` (netcat) installé.
**Solution :** Ajouter dans le Dockerfile :
```dockerfile
RUN apk add --no-cache netcat-openbsd
```

---

### ❌ Auth0 — Invalid redirect URI
**Cause :** L'URL de callback dans Auth0 ne correspond pas à l'URL de l'application.
**Solution :**
1. Aller dans Auth0 Dashboard > Applications > Your App > Settings
2. Dans "Allowed Callback URLs", ajouter : `http://localhost:3000`
3. Dans "Allowed Logout URLs", ajouter : `http://localhost:3000`
4. Sauvegarder et redémarrer l'application

---

### ❌ Auth0 — Domain not found
**Cause :** Le domaine Auth0 dans `.env` est incorrect.
**Solution :**
1. Vérifier dans Auth0 Dashboard > Applications > Your App > Settings > Domain
2. Copier le domaine exact (ex: `dev-abc123.auth0.com`)
3. Mettre à jour `VITE_AUTH0_DOMAIN` dans `.env`

---

### ❌ Auth0 — Client ID invalid
**Cause :** Le Client ID dans `.env` ne correspond pas.
**Solution :**
1. Copier le Client ID depuis Auth0 Dashboard
2. Mettre à jour `VITE_AUTH0_CLIENT_ID` dans `.env`

---

### ❌ Auth0 — Boucle de redirection infinie
**Cause :** Problème de configuration des URLs autorisées.
**Solution :**
1. Vérifier que l'URL actuelle est dans "Allowed Callback URLs"
2. Vider le cache du navigateur (`Ctrl+Shift+R`)
3. Redémarrer l'application

---

### ❌ Auth0 — Access token undefined
**Cause :** L'audience API n'est pas configurée correctement.
**Solution :**
1. Dans Auth0 Dashboard > APIs, créer une API si nécessaire
2. Copier l'identifier (ex: `https://api.payroll-app.com`)
3. Mettre à jour `VITE_AUTH0_AUDIENCE` dans `.env`

---

## 12. Migration vers la production <a name="prod"></a>

Le schéma Prisma est déjà en PostgreSQL, donc **aucun changement de provider**.

### Services PostgreSQL compatibles
| Service | Plan gratuit | Recommandé |
|---------|-------------|------------|
| **Supabase** | ✅ 500MB | ⭐ Interface graphique incluse |
| **Neon** | ✅ 3GB | PostgreSQL serverless |
| **Railway** | ✅ $5 crédit | Simple, full-stack |
| **Render** | ✅ limité | Bonne intégration Docker |
| **Aiven** | ✅ 1 nœud | Entreprise |

### Étapes migration

**1. Récupérer l'URL PostgreSQL chez le provider**
```
postgresql://user:password@host.supabase.co:5432/postgres
```

**2. Mettre à jour les variables d'environnement sur le serveur**
```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
JWT_SECRET="un_secret_long_et_aleatoire_minimum_32_caracteres"
```

**3. Appliquer les migrations**
```bash
npx prisma migrate deploy
```

**4. Seed initial (si nécessaire)**
```bash
node prisma/seed.js
```

C'est tout. Pas de modification de code, pas de changement de provider. Seule l'URL change.

---

## Résumé des commandes essentielles

```bash
# 🚀 Démarrage complet automatisé (migrations + seed inclus)
docker-compose up --build

# Démarrage rapide (après le premier build)
docker-compose up

# Arrêter tout
docker-compose down

# Arrêter + supprimer les données
docker-compose down -v

# Logs en temps réel
docker-compose logs -f
docker-compose logs -f backend

# Vérifier l'état des services
docker-compose ps

# Accès aux services
# Frontend    → http://localhost
# API         → http://localhost:5000/api/health
# Adminer     → http://localhost:8081 (interface graphique PostgreSQL)
# PostgreSQL  → localhost:5432 (user: payroll_user, pass: payroll_pass)

# ✨ Plus besoin de seed manuel !
# Le script entrypoint.sh s'en charge automatiquement
```
```