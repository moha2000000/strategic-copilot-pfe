// =============================================================================
// PFE - WF_Project_Analysis — Code in JavaScript (nœud Code n8n)
// =============================================================================
// À copier dans le nœud "Code in JavaScript" de PFE - WF_Project_Analysis.
// Ne jamais utiliser $('Webhook') seul : quand l'orchestrateur appelle le
// sous-workflow, le Webhook n'est pas exécuté → "Node 'Webhook' hasn't been executed".
// On lit project_id depuis le trigger actif (When Executed by Another Workflow OU Webhook).
// =============================================================================

// project_id : trigger "When Executed by Another Workflow" (item = { project_id, ... } ou query.project_id), puis Webhook (query.project_id)
let projectId = null;
try {
  const trigger = $('When Executed by Another Workflow').first().json;
  projectId = trigger.project_id ?? trigger.query?.project_id;
} catch (e) {}
if (projectId == null) {
  try {
    projectId = $('Webhook').first().json.query?.project_id;
  } catch (e) {}
}
if (projectId != null) projectId = String(projectId);

// Entrée : sortie du Merge (projet, taches, affectations)
const items = $input.all();
const projectRows = [];
const taskRows = [];
const assignmentRows = [];

for (const item of items) {
  const j = item.json;
  if (j.milestone_at !== undefined || (j.name !== undefined && j.status !== undefined)) {
    projectRows.push(j);
  } else if (j.effort_hours_planned !== undefined || j.due_date !== undefined) {
    taskRows.push(j);
  } else if (j.allocation_pct !== undefined) {
    assignmentRows.push(j);
  }
}

const project = projectRows[0] || {};
const tasks = taskRows;
const assignments = assignmentRows;

// Calculs simples pour la viabilité (avancement, charge)
let totalPlanned = 0, totalActual = 0;
for (const t of tasks) {
  totalPlanned += Number(t.effort_hours_planned || 0);
  totalActual += Number(t.effort_hours_actual || 0);
}
const progressPct = totalPlanned > 0 ? Math.round((totalActual / totalPlanned) * 100) : 0;
let totalAlloc = 0;
for (const a of assignments) {
  totalAlloc += Number(a.allocation_pct || 0);
}

// KPI / budget_health 0–10 pour l'orchestrateur
const budgetHealth = progressPct <= 100 ? Math.min(10, Math.max(0, (100 - progressPct) / 10)) : 5;

const payload = {
  project_id: projectId || project.id || null,
  kpi: { progress_pct: progressPct, total_planned: totalPlanned, total_actual: totalActual, allocation_pct: totalAlloc },
  budget_health: budgetHealth,
  viability_budget: budgetHealth
};

return [{ json: payload }];
