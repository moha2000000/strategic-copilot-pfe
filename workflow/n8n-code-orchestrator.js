// =============================================================================
// PFE - WF_Strategic_Orchestrator — Code in JavaScript (nœud Code n8n)
// =============================================================================
// Fonctionne avec Webhook → Code (sans HTTP) ou Webhook → Merge → Code (avec 3 HTTP).
// Formule (§7.4) : 0,4×Skills_Fit + 0,35×Capacité + 0,25×Budget (0–10).
// Règles (§7.5) : ≥7,5 Continue, 4–7,5 Adjust, <4 Stop.
// =============================================================================

function getResponse(nodeName) {
  try {
    const item = $(nodeName).first();
    return item && item.json ? item.json : {};
  } catch (e) {
    return {};
  }
}

// project_id : Webhook (déclencheur) ou l'une des 3 sorties du Merge (sous-workflows renvoient project_id)
// Ne jamais envoyer "" à Postgres (invalid uuid) : normaliser en null si vide
function getProjectIdFromWebhook() {
  const names = ['Webhook', 'Webhook 1', 'Webhook GET', 'Webhook GET 1'];
  for (const name of names) {
    try {
      const w = $(name).first().json;
      const q = w && w.query && w.query.project_id ? String(w.query.project_id).trim() : '';
      if (q) return q;
    } catch (e) {}
  }
  return null;
}
let projectId = getProjectIdFromWebhook();
// Repli 1 : 3 sorties du Merge (items 0, 1, 2 = Project Analysis, Talent Matching, Risk KPI)
if (!projectId) {
  const itemsForId = $input.all();
  for (const it of itemsForId) {
    const j = it.json || {};
    const pid = (j.query && j.query.project_id) || j.project_id;
    if (pid && String(pid).trim()) { projectId = String(pid).trim(); break; }
  }
}
// Repli 2 : Merge peut produire 1 item avec Input 1 / Input 2 / Input 3
if (!projectId && $input.first()) {
  const j = $input.first().json || {};
  const inp1 = j['Input 1'] || j.input1 || j['Input1'];
  if (inp1 && inp1.project_id) projectId = String(inp1.project_id).trim();
  if (!projectId && j.project_id) projectId = String(j.project_id).trim();
}
// Repli 3 : sortie du nœud qui appelle Project Analysis (par nom de nœud)
if (!projectId) {
  const subNames = ["Call 'PFE - WF_Project_Analysis >>'", "Call 'PFE - WF_Project_Analysis'", "Execute Workflow", "Execute Workflow 1"];
  for (const name of subNames) {
    try {
      const out = $(name).first().json;
      if (out && out.project_id && String(out.project_id).trim()) {
        projectId = String(out.project_id).trim();
        break;
      }
    } catch (e) {}
  }
}
if (!projectId || projectId === '') projectId = null;

// Entrée : soit depuis Merge (3 items : Project Analysis, Talent Matching, Risk KPI), soit depuis noms de nœuds HTTP/Execute Workflow
const items = $input.all();
let projectAnalysis = {};
let talentMatching = {};
let riskKpi = {};
if (items.length >= 3) {
  projectAnalysis = items[0].json || {};
  talentMatching = items[1].json || {};
  riskKpi = items[2].json || {};
} else {
  projectAnalysis = getResponse('HTTP Project Analysis') || getResponse('Execute Workflow');
  talentMatching = getResponse('HTTP Talent Matching') || getResponse('Execute Workflow1');
  riskKpi = getResponse('HTTP Risk KPI') || getResponse('Execute Workflow2');
}

// Skills_Fit (0–10) : depuis Talent Matching, adequacy_score 0–100 → 0–10
const adequacyScore = Number(talentMatching.adequacy_score) || 0;
const skillsFit = Math.min(10, Math.max(0, adequacyScore / 10));

// Capacité (0–10) : depuis Risk KPI, overload_ratio 0–100 → plus overload = moins de capacité
const overloadPct = Number(riskKpi.overload_ratio) || 0;
const capacity = Math.min(10, Math.max(0, 10 - (overloadPct / 100) * 10));

// Budget (0–10) : depuis Project Analysis si champ présent, sinon neutre 5
let budget = 5;
if (projectAnalysis.budget_health != null) {
  budget = Math.min(10, Math.max(0, Number(projectAnalysis.budget_health)));
} else if (projectAnalysis.kpi != null && typeof projectAnalysis.kpi === 'number') {
  budget = Math.min(10, Math.max(0, projectAnalysis.kpi));
} else if (projectAnalysis.viability_budget != null) {
  budget = Math.min(10, Math.max(0, Number(projectAnalysis.viability_budget)));
}

// Objet uniquement sérialisable (pas d'undefined, pas de NaN)
const viabilityScore = Math.round((0.4 * skillsFit + 0.35 * capacity + 0.25 * budget) * 100) / 100;
const viabilityScoreNum = Math.min(10, Math.max(0, viabilityScore));

let decision = 'Adjust';
if (viabilityScoreNum >= 7.5) decision = 'Continue';
else if (viabilityScoreNum < 4) decision = 'Stop';

const recommendation = decision === 'Continue'
  ? 'Projet viable : poursuivre tel quel.'
  : decision === 'Adjust'
    ? 'Ajustements recommandés : renforcer compétences ou capacité.'
    : 'Projet à risque : revue stratégique ou arrêt.';

const explanation = `Score ${viabilityScoreNum}/10 (Skills_Fit=${skillsFit.toFixed(2)}, Capacité=${capacity.toFixed(2)}, Budget=${budget.toFixed(2)}). Décision: ${decision}.`;

// Ne jamais envoyer "" à Postgres (invalid uuid) : uniquement chaîne UUID valide
const raw = (projectId && String(projectId).trim()) ? String(projectId).trim() : '';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const safeProjectId = raw && UUID_REGEX.test(raw) ? raw : null;
if (!safeProjectId) {
  throw new Error('project_id manquant ou invalide (reçu: "' + raw + '"). Vérifier : 1) URL avec ?project_id=UUID 2) Nœud Webhook nommé "Webhook" 3) Les 3 sous-workflows renvoient project_id.');
}
const payload = {
  project_id: safeProjectId,
  viability_score: viabilityScoreNum,
  decision,
  recommendation,
  explanation,
  skills_fit: Math.round(skillsFit * 100) / 100,
  capacity: Math.round(capacity * 100) / 100,
  budget: Math.round(budget * 100) / 100,
  project_analysis_summary: projectAnalysis.project_id != null ? { has_data: true } : { has_data: false },
  talent_matching_adequacy: adequacyScore,
  risk_overload_pct: overloadPct
};

return [{ json: payload }];
