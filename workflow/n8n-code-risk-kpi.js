  // =============================================================================
  // PFE - WF_Risk_KPI — Code in JavaScript (nœud Code n8n)
  // =============================================================================
  // Copier TOUT ce code dans le nœud "Code in JavaScript" du workflow.
  //
  // Respond to Webhook (config obligatoire) :
  //   - Respond With  = JSON  (pas Text, pour que n8n évalue $json)
  //   - Response Body = {{ $json }}   (objet envoyé directement, pas d'expression littérale)
  // =============================================================================

  const items = $input.all();

  if (items.length === 0) {
    const emptyPayload = { project_id: null, fragility_score: 0, anxiety_pulse: 0, alerts: [], max_dependency_pct: 0, overload_ratio: 0 };
    return [{ json: emptyPayload }];
  }

  // project_id : trigger (item = { project_id, ... } quand appelé par WF_What_If, sinon query.project_id), puis Webhook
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

  const snapshots = [];
  const assignments = [];

  for (const item of items) {
    const j = item.json;
    if (j.hours_allocated !== undefined || j.capacity_hours !== undefined) {
      snapshots.push(j);
    } else if (j.allocation_pct !== undefined) {
      assignments.push(j);
    }
  }

  const projectTotalAllocation = {};
  const projectMaxTalentAllocation = {};

  for (const a of assignments) {
    const pid = a.project_id || 'default';
    projectTotalAllocation[pid] = (projectTotalAllocation[pid] || 0) + Number(a.allocation_pct || 0);
    const tid = a.talent_id;
    if (!projectMaxTalentAllocation[pid]) projectMaxTalentAllocation[pid] = {};
    projectMaxTalentAllocation[pid][tid] = (projectMaxTalentAllocation[pid][tid] || 0) + Number(a.allocation_pct || 0);
  }

  let maxDependency = 0;
  for (const pid of Object.keys(projectMaxTalentAllocation)) {
    const total = projectTotalAllocation[pid] || 1;
    for (const tid of Object.keys(projectMaxTalentAllocation[pid])) {
      const pct = projectMaxTalentAllocation[pid][tid] / total;
      if (pct > maxDependency) maxDependency = pct;
    }
  }

  let overloadRatio = 0;
  if (snapshots.length > 0) {
    let totalAlloc = 0, totalCap = 0;
    for (const s of snapshots) {
      totalAlloc += Number(s.hours_allocated || 0);
      totalCap += Number(s.capacity_hours || 1);
    }
    overloadRatio = totalCap > 0 ? Math.min(1, totalAlloc / totalCap) : 0;
  }

  const fragilityRaw = (maxDependency * 0.4) + (overloadRatio * 0.3) + 0;
  const fragilityScore = Math.round(Math.min(10, Math.max(0, fragilityRaw * 10)) * 10) / 10;

  const alertsList = [];
  if (fragilityScore >= 7) alertsList.push({ severity: 1, type: 'fragility_high', message: 'Fragilité élevée (score >= 7)' });
  if (maxDependency > 0.5) alertsList.push({ severity: 1, type: 'key_talent_dependency', message: 'Dépendance forte à un talent clé' });
  const anxietyPulse = alertsList.length;

  // Pour l'écriture Postgres (table risk_alerts)
  const severityLabel = fragilityScore >= 7 ? 'high' : fragilityScore >= 4 ? 'medium' : 'low';
  const alertMessage = alertsList.length > 0
    ? alertsList.map(a => a.message || a.type).join(' ; ')
    : 'Aucune alerte';

  // Payload 100 % sérialisable (pas d'undefined, pas de NaN)
  const payload = {
    project_id: projectId,
    fragility_score: fragilityScore,
    anxiety_pulse: anxietyPulse,
    alerts: alertsList,
    max_dependency_pct: Math.round(maxDependency * 100),
    overload_ratio: Math.round(overloadRatio * 100),
    severity_label: severityLabel,
    alert_message: alertMessage
  };

  // On renvoie l'objet payload directement → Respond to Webhook (mode JSON) l'envoie tel quel
  // Pas de chaîne __responseBody : avec Respond With = Text, ton n8n n'évalue pas les expressions
  return [{ json: payload }];
  