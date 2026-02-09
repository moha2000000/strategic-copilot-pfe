-- PFE Agentic AI Strategic Talents — Schéma PostgreSQL
-- Référence : document Word "PFE Agentic AI Strategic Talents.docx" (sections 7–8, processus P0–P5)
-- Partie 2 : définition des tables pour les agents n8n
-- Exécuter ce script dans une BDD Postgres (Neon, Supabase, etc.)

-- Extension UUID (si pas déjà activée)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========== PROJETS ==========
CREATE TABLE IF NOT EXISTS projects (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  status        VARCHAR(50) DEFAULT 'active',
  priority      INT DEFAULT 5,
  milestone_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ========== TÂCHES PROJET ==========
CREATE TABLE IF NOT EXISTS project_tasks (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id            UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name                  VARCHAR(255),
  effort_hours_planned  NUMERIC(10,2) NOT NULL DEFAULT 0,
  effort_hours_actual   NUMERIC(10,2) DEFAULT 0,
  due_date              DATE,
  completed_at          TIMESTAMPTZ,
  is_critical           BOOLEAN DEFAULT FALSE,
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_tasks_project ON project_tasks(project_id);

-- ========== TALENTS (collaborateurs) ==========
CREATE TABLE IF NOT EXISTS talents (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  capacity_hours_per_week NUMERIC(5,2) DEFAULT 40,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ========== AFFECTATIONS PROJET ↔ TALENT ==========
CREATE TABLE IF NOT EXISTS project_assignments (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id    UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  talent_id     UUID NOT NULL REFERENCES talents(id) ON DELETE CASCADE,
  allocation_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  start_date    DATE,
  end_date      DATE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, talent_id)
);

CREATE INDEX IF NOT EXISTS idx_assignments_project ON project_assignments(project_id);
CREATE INDEX IF NOT EXISTS idx_assignments_talent ON project_assignments(talent_id);

-- ========== RÉFÉRENTIEL COMPÉTENCES ==========
CREATE TABLE IF NOT EXISTS skills (
  id    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name  VARCHAR(255) NOT NULL UNIQUE
);

-- ========== COMPÉTENCES PAR TALENT (niveau 1–5) ==========
CREATE TABLE IF NOT EXISTS talent_skills (
  talent_id   UUID NOT NULL REFERENCES talents(id) ON DELETE CASCADE,
  skill_id    UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  level       INT NOT NULL CHECK (level >= 1 AND level <= 5),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (talent_id, skill_id)
);

-- ========== COMPÉTENCES REQUISES PAR PROJET ==========
CREATE TABLE IF NOT EXISTS project_requirements (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  skill_id    UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  level_required INT NOT NULL CHECK (level_required >= 1 AND level_required <= 5),
  criticity   NUMERIC(3,2) DEFAULT 1,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_requirements_project ON project_requirements(project_id);

-- ========== SCORES DE VIABILITÉ (Orchestrator) ==========
CREATE TABLE IF NOT EXISTS project_viability_scores (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  viability_score NUMERIC(4,2) NOT NULL,
  decision        VARCHAR(20) NOT NULL,
  computed_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_viability_project ON project_viability_scores(project_id);

-- ========== LOG DÉCISIONS IA (audit) ==========
CREATE TABLE IF NOT EXISTS ai_decisions_log (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id    UUID REFERENCES projects(id),
  decision      VARCHAR(20),
  recommendation TEXT,
  explanation   TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ========== WORKLOAD SNAPSHOTS (Risk & KPI Agent, doc PFE §8.4) ==========
CREATE TABLE IF NOT EXISTS workload_snapshots (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id    UUID REFERENCES projects(id) ON DELETE CASCADE,
  talent_id     UUID REFERENCES talents(id) ON DELETE CASCADE,
  snapshot_at   TIMESTAMPTZ DEFAULT NOW(),
  hours_allocated NUMERIC(10,2) DEFAULT 0,
  capacity_hours NUMERIC(10,2) DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_workload_project ON workload_snapshots(project_id);

-- ========== RÉSULTATS TALENT MATCHING (P2 – doc §8.3) ==========
CREATE TABLE IF NOT EXISTS talent_matching_results (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  talent_id       UUID REFERENCES talents(id) ON DELETE SET NULL,
  skill_fit_score NUMERIC(5,2),
  adequacy_score  NUMERIC(5,2),
  gap_detected    BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_talent_matching_project ON talent_matching_results(project_id);

-- ========== ALERTES RISQUES (P3 – doc §8.4) ==========
CREATE TABLE IF NOT EXISTS risk_alerts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID REFERENCES projects(id) ON DELETE CASCADE,
  alert_type  VARCHAR(50),
  severity    VARCHAR(20) DEFAULT 'medium',
  message     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_risk_alerts_project ON risk_alerts(project_id);

-- ========== RÉSULTATS ANALYSE PROJET (P1 – optionnel, doc §8.2) ==========
CREATE TABLE IF NOT EXISTS project_analysis_results (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  kpi_json    JSONB,
  alerts      JSONB,
  computed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_analysis_project ON project_analysis_results(project_id);

-- ========== DONNÉES DE TEST (optionnel) ==========
-- Décommenter pour insérer des données de démo

/*
INSERT INTO projects (id, name, status, priority) VALUES
  ('a0000000-0000-0000-0000-000000000001'::UUID, 'Projet Alpha', 'active', 8),
  ('a0000000-0000-0000-0000-000000000002'::UUID, 'Projet Beta', 'active', 5);

INSERT INTO talents (id, name, capacity_hours_per_week) VALUES
  ('b0000000-0000-0000-0000-000000000001'::UUID, 'Alice', 40),
  ('b0000000-0000-0000-0000-000000000002'::UUID, 'Bob', 40);

INSERT INTO skills (id, name) VALUES
  ('c0000000-0000-0000-0000-000000000001'::UUID, 'JavaScript'),
  ('c0000000-0000-0000-0000-000000000002'::UUID, 'React');
*/
