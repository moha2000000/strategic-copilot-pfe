-- PFE — Vérification BDD (PostgreSQL)
-- Exécuter ce script dans ta base (Supabase SQL Editor, psql, ou n8n Execute Query)
-- pour vérifier que les tables du schéma PFE existent.

-- 1) Tables attendues (pfe-schema.sql) — présence ou manquante
SELECT
  att.tn AS table_attendue,
  CASE WHEN t.table_name IS NOT NULL THEN 'OK' ELSE 'MANQUANT' END AS statut
FROM (
  VALUES
    ('projects'),
    ('project_tasks'),
    ('talents'),
    ('project_assignments'),
    ('skills'),
    ('talent_skills'),
    ('project_requirements'),
    ('project_viability_scores'),
    ('ai_decisions_log'),
    ('workload_snapshots'),
    ('talent_matching_results'),
    ('risk_alerts'),
    ('project_analysis_results')
) AS att(tn)
LEFT JOIN information_schema.tables t
  ON t.table_schema = 'public' AND t.table_name = att.tn
ORDER BY att.tn;

-- 2) Résumé : nombre de tables présentes sur 13
SELECT
  COUNT(*) AS tables_presentes,
  13 AS tables_attendues,
  CASE WHEN COUNT(*) = 13 THEN 'BDD OK' ELSE 'Il manque des tables (exécuter pfe-schema.sql)' END AS verdict
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'projects', 'project_tasks', 'talents', 'project_assignments',
    'skills', 'talent_skills', 'project_requirements',
    'project_viability_scores', 'ai_decisions_log', 'workload_snapshots',
    'talent_matching_results', 'risk_alerts', 'project_analysis_results'
  );
