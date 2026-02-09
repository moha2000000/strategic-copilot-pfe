/**
 * API Projet — alignée sur le backend n8n (webhooks).
 * Uniquement données réelles : pas de données virtuelles. VITE_API_BASE_URL requis.
 */

import { API_BASE, WEBHOOK_PATHS, DEFAULT_PROJECT_IDS, hasApiConfig } from "./config";
import { get, post } from "./client";

const num = (x) => {
  const n = Number(x);
  return Number.isNaN(n) ? 0 : n;
};

// -----------------------------------------------------------------------------
// Mappage réponses backend → format attendu par les composants
// -----------------------------------------------------------------------------

function mapViabilityToUI(v, d, t, r) {
  const viability_score = num(v.viability_score);
  const skills_fit = num(v.skills_fit);
  const capacity = num(v.capacity);
  const budget = num(v.budget);
  const decision = v.decision || "Adjust";
  const recommendation = v.recommendation || "";
  const explanation = v.explanation || "";

  const alerts = Array.isArray(r.alerts) ? r.alerts : [];
  const risksList = alerts.map((a) => ({
    label: typeof a === "object" ? (a.message || a.type || a.label || "Risque") : String(a),
    severity: typeof a === "object" && a.severity ? a.severity.toLowerCase() : "medium",
  }));
  if (risksList.length === 0 && r.alert_message) {
    risksList.push({
      label: r.alert_message,
      severity: (r.severity_label || "medium").toLowerCase(),
    });
  }

  const adequacyScore = num(t.adequacy_score);
  const overloadPct = num(r.overload_ratio) || num(v.risk_overload_pct);
  const fragilityScore = num(r.fragility_score);

  const viability_breakdown = {
    items: [
      { name: "Score adéquation compétences", value: skills_fit, weight: 0.4 },
      { name: "Score charge capacité", value: capacity, weight: 0.35 },
      { name: "Score budget", value: budget, weight: 0.25 },
    ],
    final_score: viability_score,
    decision_rule: "≥7,5 Continue, 4–7,5 Adjust, <4 Stop",
  };

  const agent_scores = [
    { agent: "Analyse projet", score: budget, alert: d.project_id ? "Données chargées" : "—" },
    {
      agent: "Matching talents",
      score: Math.min(10, adequacyScore / 10),
      alert: t.gap_detected ? "Écart compétences" : "—",
    },
    {
      agent: "Agent risques",
      score: Math.min(10, Math.max(0, 10 - overloadPct / 10)),
      alert: overloadPct > 80 ? "Surcharge élevée" : "—",
    },
  ];

  const severityMap = { high: "High", medium: "Medium", low: "Low" };
  const rawSeverity = (r.severity_label || "").toLowerCase() || (fragilityScore >= 7 ? "high" : fragilityScore >= 4 ? "medium" : "low");
  const risk_indicators = {
    fragility_score: fragilityScore,
    fragility_max: 10,
    fragility_severity: severityMap[rawSeverity] || "Medium",
    dependency_risk: r.max_dependency_pct != null ? `Dépendance ${r.max_dependency_pct}%` : null,
    anxiety_pulse: r.anxiety_pulse || (overloadPct > 80 ? "Élevé" : "Normal"),
  };

  const agent_contributions = [
    {
      agent: "Agent Analyse Projet",
      contribution: explanation
        ? explanation.split(".")[0]
        : d.budget_health != null
          ? `Budget ${d.budget_health}/10`
          : "—",
    },
    {
      agent: "Agent Matching Talents",
      contribution: t.gap_detected ? "Écart compétences détecté" : `Adéquation ${adequacyScore}%`,
    },
    {
      agent: "Agent Risques",
      contribution: r.alert_message || (overloadPct > 0 ? `Surcharge ${overloadPct}%` : "—"),
    },
    { agent: "Orchestrateur Stratégique", contribution: recommendation || `Décision : ${decision}` },
  ];

  const recommended_talents = Array.isArray(t.recommended_talents) ? t.recommended_talents : [];
  const gapDetectedT = t.gap_detected === true;
  const actionsMsgT = Array.isArray(t.actions) && t.actions.length > 0 ? t.actions[0].message : null;
  const talents_on_project = recommended_talents.map((x) => ({
    name: x.name || x.label || "—",
    skill: Array.isArray(x.matched_skills) && x.matched_skills.length > 0
      ? x.matched_skills.join(", ")
      : (x.skill || x.role || "—"),
    load: x.skill_fit_pct != null ? `Adéquation ${x.skill_fit_pct}%` : (x.load != null ? `${x.load}%` : "—"),
    alert: x.alert || (gapDetectedT ? actionsMsgT : null),
  }));
  if (
    talents_on_project.length === 0 &&
    (t.adequacy_score != null || (t.actions && t.actions.length))
  ) {
    talents_on_project.push({
      name: "—",
      skill: "—",
      load: "—",
      alert: "Données agrégées uniquement",
    });
  }

  const decision_rationale = {
    primary_factors: recommendation ? [recommendation] : [],
    secondary_factors: explanation ? [explanation] : [],
    decision_rule: explanation || `Décision : ${decision}. ${recommendation}`,
  };

  return {
    viability_score,
    decision,
    risks: risksList,
    viability_breakdown,
    agent_scores,
    risk_indicators,
    agent_contributions,
    talents_on_project,
    decision_rationale,
  };
}

// -----------------------------------------------------------------------------
// API publique
// -----------------------------------------------------------------------------

/**
 * Charge l’analyse complète d’un projet (viabilité + détails + talents + risques).
 * Données réelles uniquement : backend requis (VITE_API_BASE_URL dans .env).
 */
export async function getProjectViability(projectId, signal = null) {
  if (!hasApiConfig()) throw new Error("VITE_API_BASE_URL manquant dans .env");
  if (!projectId) throw new Error("project_id requis");

  const [viability, details, talents, risks] = await Promise.allSettled([
    get(API_BASE, WEBHOOK_PATHS.viability, { project_id: projectId }, signal),
    get(API_BASE, WEBHOOK_PATHS.details, { project_id: projectId }, signal),
    get(API_BASE, WEBHOOK_PATHS.talents, { project_id: projectId }, signal),
    get(API_BASE, WEBHOOK_PATHS.risks, { project_id: projectId }, signal),
  ]);

  const v = viability.status === "fulfilled" ? viability.value : {};
  const d = details.status === "fulfilled" ? details.value : {};
  const t = talents.status === "fulfilled" ? talents.value : {};
  const r = risks.status === "fulfilled" ? risks.value : {};

  return mapViabilityToUI(v, d, t, r);
}

/**
 * Liste des projets (IDs par défaut ou surcharge).
 * Pour le portfolio / liste : affichage puis lien vers détail.
 */
export function getProjectList(projectIds = DEFAULT_PROJECT_IDS) {
  return projectIds.map((id) => ({
    id,
    name: `Projet ${id.slice(0, 8)}…`,
  }));
}

/**
 * Vue portfolio : pour chaque ID, récupère score et décision (viabilité seule).
 * Données réelles uniquement : backend requis.
 */
export async function getPortfolioOverview(projectIds = DEFAULT_PROJECT_IDS, signal = null) {
  if (!hasApiConfig()) throw new Error("VITE_API_BASE_URL manquant dans .env");

  const results = await Promise.allSettled(
    projectIds.map((id) =>
      get(API_BASE, WEBHOOK_PATHS.viability, { project_id: id }, signal).then((data) => ({
        id,
        name: `Projet ${id.slice(0, 8)}…`,
        score: num(data.viability_score),
        decision: data.decision || "Adjust",
      }))
    )
  );

  return results.map((r, i) =>
    r.status === "fulfilled"
      ? r.value
      : { id: projectIds[i], name: `Projet ${String(projectIds[i]).slice(0, 8)}…`, score: 0, decision: "Adjust" }
  );
}

/**
 * Talents d’un projet (endpoint talents seul).
 */
/**
 * Talents recommandés par le backend n8n.
 * Backend renvoie : recommended_talents[] avec { talent_id, name, skill_fit_pct, matched_skills[] }.
 */
export async function getProjectTalents(projectId, signal = null) {
  if (!hasApiConfig()) throw new Error("VITE_API_BASE_URL manquant dans .env");
  if (!projectId) throw new Error("project_id requis");

  const t = await get(API_BASE, WEBHOOK_PATHS.talents, { project_id: projectId }, signal);
  const recommended_talents = Array.isArray(t.recommended_talents) ? t.recommended_talents : [];
  const gapDetected = t.gap_detected === true;
  const actionsMsg = Array.isArray(t.actions) && t.actions.length > 0 ? t.actions[0].message : null;

  return recommended_talents.map((x) => ({
    id: x.talent_id || x.name || Math.random().toString(36).slice(2),
    name: x.name || x.label || "—",
    skills: Array.isArray(x.matched_skills) && x.matched_skills.length > 0
      ? x.matched_skills.join(", ")
      : (x.skill || x.role || x.skills || "—"),
    load: x.skill_fit_pct != null ? `Adéquation ${x.skill_fit_pct}%` : (x.load != null ? `${x.load}%` : "—"),
    alert: x.alert || (gapDetected ? actionsMsg : null),
  }));
}

/**
 * Simulation What-If. POST avec project_id et modifications.
 * Réponse backend : score_before, new_score, delta, decision, impact_explained.
 */
export async function simulateWhatIf(projectId, modifications = {}, signal = null) {
  if (!hasApiConfig()) throw new Error("VITE_API_BASE_URL manquant dans .env");
  if (!projectId) throw new Error("project_id requis pour What-If");

  const data = await post(
    API_BASE,
    WEBHOOK_PATHS.whatIf,
    { project_id: projectId, modifications },
    signal
  );

  const score_before = num(data.score_before);
  const raw_new = data.new_score != null ? Number(data.new_score) : score_before;
  const new_score = Number.isNaN(raw_new) ? score_before : raw_new;
  const impact_explained = data.impact_explained || "";
  const decision_after = data.decision || "Continue";

  return {
    new_score,
    impact: impact_explained,
    impact_summary: {
      score_before,
      score_after: new_score,
      risk_reduced: null,
      skill_gap_improved: null,
    },
    decision_before: null,
    decision_after: decision_after,
    main_impacts: impact_explained ? [impact_explained] : [],
    impact_breakdown: [],
    new_decision: decision_after,
  };
}

export { hasApiConfig, DEFAULT_PROJECT_IDS };
