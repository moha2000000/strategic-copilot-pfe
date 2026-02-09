# PFE — Agentic AI Talent & Project Strategic Copilot

Copilote stratégique projets & talents : aide à la décision (viabilité, risques, matching talents, simulation What-If).  
**Stack :** React (frontend) + n8n (backend / orchestration) + PostgreSQL (Supabase).

---

## Structure du projet

```
projet-pfe/
├── strategic-copilot-frontend/   # Frontend React (Vite 7, React 19, React Router 7, Tailwind 4)
│   ├── src/
│   │   ├── api/                  # config.js, client.js, projectApi.js → appels HTTP vers n8n
│   │   ├── components/            # StatCard, DecisionBadge, ViabilityExplanationCard, WhatIfPanel, etc.
│   │   └── pages/                # PortfolioDashboard, ProjectsListPage, ProjectDashboard, TalentsPage, DecisionLogPage
│   ├── package.json
│   └── .env                      # VITE_API_BASE_URL (non versionné)
├── workflow/                     # Backend : workflows n8n, scripts de test, BDD
│   ├── n8n-code-*.js             # Code des nœuds Function des workflows n8n
│   ├── pfe-test-workflows.js     # Script unique : tests de tous les webhooks (viability, details, talents, risks, what-if)
│   ├── pfe-schema.sql            # Schéma BDD (13 tables)
│   ├── pfe-seed-data.sql         # Données de test
│   ├── pfe-verify-db.sql         # Vérification des tables
│   └── .env                      # URLs des webhooks n8n (voir .env.example)
└── README.md                     # Ce fichier
```

---

## Architecture

- **Frontend (React)** : UI uniquement — affichage et appels API. Aucun calcul métier côté client.
- **Backend (n8n)** : Workflows P0 (Data_Sync), P1 (Project_Analysis), P2 (Talent_Matching), P3 (Risk_KPI), P4 (Strategic_Orchestrator), P5 (What_If). Score de viabilité : 0,4×Skills_Fit + 0,35×Capacité + 0,25×Budget. Règles : ≥7,5 Continue, 4–7,5 Adjust, &lt;4 Stop.
- **Base de données (PostgreSQL)** : 13 tables (projects, project_tasks, talents, project_assignments, skills, talent_skills, project_requirements, project_viability_scores, ai_decisions_log, workload_snapshots, talent_matching_results, risk_alerts, project_analysis_results).

**APIs (webhooks n8n)** — base : `https://n8nprod.aphelionxinnovations.com`  
| Usage | Méthode | Path | Paramètres / Body |
|-------|--------|------|-------------------|
| Viabilité | GET | `/webhook/pfe-project-viability` | `?project_id=<UUID>` |
| Détails projet | GET | `/webhook/pfe-project-details` | `?project_id=<UUID>` |
| Talents / matching | GET | `/webhook/pfe-project-talents` | `?project_id=<UUID>` |
| Risques | GET | `/webhook/pfe-project-risks` | `?project_id=<UUID>` |
| What-If (simulation) | POST | `/webhook/pfe-project-what-if` | Body: `{ "project_id": "<UUID>", "modifications": {} }` |

Portfolio / vue direction : pas d’endpoint dédié ; le frontend agrège plusieurs appels viabilité par projet.

---

## Démarrage

### Frontend

```bash
cd strategic-copilot-frontend
npm install
```

Créer un fichier `.env` à la racine du frontend :

```env
VITE_API_BASE_URL=https://n8nprod.aphelionxinnovations.com
```

Puis :

```bash
npm run dev
```

Ouvrir l’URL affichée (ex. http://localhost:5173).

### Backend (tests en local)

```bash
cd workflow
npm install
```

Créer un `.env` avec les URLs des webhooks n8n (voir `.env.example`). Exemple de test :

```bash
npm run pfe:test
```

### Base de données

Exécuter dans PostgreSQL (Supabase ou autre), dans cet ordre :

1. **`workflow/pfe-schema.sql`** — création des tables  
2. **`workflow/pfe-seed-data.sql`** — données de test  
3. **`workflow/pfe-verify-db.sql`** — vérification (13 tables OK)

---

## Comment tester que le backend et le frontend fonctionnent bien

### Étape 1 — Tester le backend seul (sans le frontend)

Depuis le dossier `workflow`, avec un fichier `.env` rempli (voir `.env.example`), exécuter :

```bash
cd workflow
node pfe-test-workflows.js viability a0000000-0000-0000-0000-000000000001
```

**Si le backend fonctionne** : tu obtiens du JSON avec `viability_score`, `decision`, `recommendation`, `skills_fit`, `capacity`, `budget`, etc.

**Si erreur** : vérifier que les workflows n8n sont **activés** (Production), que les URLs dans `.env` pointent vers les **Production URL** des webhooks (pas les Test URL), et que la BDD est à jour (`pfe-schema.sql` + `pfe-seed-data.sql`).

Tu peux aussi tester les autres endpoints :

```bash
node pfe-test-workflows.js details a0000000-0000-0000-0000-000000000001
node pfe-test-workflows.js talents a0000000-0000-0000-0000-000000000001
node pfe-test-workflows.js risks a0000000-0000-0000-0000-000000000001
node pfe-test-workflows.js what-if a0000000-0000-0000-0000-000000000001
```

### Étape 2 — Tester le frontend connecté au backend

1. **Frontend** : dans `strategic-copilot-frontend`, créer un `.env` avec :
   ```env
   VITE_API_BASE_URL=https://n8nprod.aphelionxinnovations.com
   ```
   (Utiliser la **même base** que celle des webhooks n8n.)

2. **Lancer le frontend** :
   ```bash
   cd strategic-copilot-frontend
   npm install
   npm run dev
   ```

3. **Ouvrir** l’URL affichée (ex. http://localhost:5173) dans le navigateur.

4. **Vérifications** :
   - **Dashboard** : tu vois une liste de projets avec un **score** et un **badge** (Continue / Adjust / Stop) → le frontend appelle bien le backend.
   - **Cliquer sur un projet** : la page détail affiche score, breakdown, décision, risques, talents, bloc What-If. Données cohérentes = chaîne **BDD → n8n → frontend** OK.
   - **What-If** : bouger le curseur et cliquer « Simuler » → encadré avec nouveau score, avant/après, impacts.
   - **Talents** : menu Talents, choisir un projet → tableau des talents recommandés.

**Si la page reste sur « Chargement… » ou affiche une erreur** :
- Ouvrir les **outils développeur** (F12) → onglet **Réseau (Network)** : regarder les requêtes vers `n8nprod.aphelionxinnovations.com`. Si statut **4xx/5xx**, le backend ou l’URL est incorrect.
- Onglet **Console** : si tu vois une erreur **CORS**, le navigateur bloque les appels. Il faut autoriser l’origine du frontend (ex. `http://localhost:5173`) dans les paramètres CORS de n8n.

### Étape 3 — Ordre recommandé (chaîne complète)

1. **BDD** : exécuter `pfe-verify-db.sql` dans Supabase → verdict **BDD OK**.
2. **Backend** : `node pfe-test-workflows.js all` (ou `npm run pfe:test`) avec un `project_id` valide → réponses JSON.
3. **Frontend** : `npm run dev` puis parcourir Dashboard → Projets → Détail projet → What-If et Talents.

Si les trois étapes passent, **backend et frontend fonctionnent bien ensemble**.

**CORS** : si le frontend est sur un autre domaine (ex. localhost:5173), configurer CORS côté n8n pour autoriser cette origine.

---

## Soutenance (rappel)

- **Checklist frontend** : score de viabilité expliqué (breakdown), décision justifiée (rationale), agents + scores visibles, What-If avant/après, portfolio avec synthèse, aucun calcul métier côté React.
- **Déroulé démo** : problème métier → architecture multi-agents → démo page Projet (score, décision, agents, risques) → simulation What-If → valeur & perspectives. Pas de code à l’écran.

---

## Scripts utiles

| Objectif | Où | Commande |
|----------|-----|----------|
| Lancer le frontend | `strategic-copilot-frontend` | `npm run dev` |
| Tester tous les workflows | `workflow` | `npm run pfe:test` ou `node pfe-test-workflows.js all [project_id]` |
| Tester un workflow | `workflow` | `node pfe-test-workflows.js viability|details|talents|risks|what-if [project_id]` |

ID de test courant dans les exemples : `a0000000-0000-0000-0000-000000000001`.
