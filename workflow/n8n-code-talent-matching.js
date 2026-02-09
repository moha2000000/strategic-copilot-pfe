// Copier ce code dans le nœud "Code in JavaScript" du workflow n8n PFE - WF_Talent_Matching.
//
// Respond to Webhook : NE PAS remplir "Response Body" à la main.
// Utiliser l’option qui envoie les données du nœud précédent (ex. "Respond with" = "Using 'Respond to Webhook' Input" ou
// "Include Response Body" = "From Input" / laisser vide selon ta version n8n).

const items = $input.all();

const requirements = [];
const talentRows = [];

for (const item of items) {
  const j = item.json;
  if (j.level_required !== undefined && j.criticity !== undefined) {
    requirements.push(j);
  } else if (j.talent_id !== undefined && j.skill_id !== undefined && j.level !== undefined) {
    talentRows.push(j);
  }
}

const talentsMap = new Map();
for (const row of talentRows) {
  if (!talentsMap.has(row.talent_id)) {
    talentsMap.set(row.talent_id, {
      talent_id: row.talent_id,
      talent_name: row.talent_name,
      skills: {}
    });
  }
  const t = talentsMap.get(row.talent_id);
  t.skills[row.skill_id] = { level: row.level, skill_name: row.skill_name };
}

let totalWeight = 0;
let coveredWeight = 0;
const recommendedTalentsMap = new Map();

for (const req of requirements) {
  const reqSkillId = req.skill_id;
  const reqLevel = Number(req.level_required || 0);
  const weight = Number(req.criticity || 1);
  totalWeight += weight;
  let thisRequirementCovered = false;

  for (const [talentId, talent] of talentsMap.entries()) {
    const skillInfo = talent.skills[reqSkillId];
    if (!skillInfo) continue;
    const talentLevel = Number(skillInfo.level || 0);
    if (talentLevel >= reqLevel) {
      thisRequirementCovered = true;
      if (!recommendedTalentsMap.has(talentId)) {
        recommendedTalentsMap.set(talentId, {
          talent_id: talentId,
          name: talent.talent_name,
          matched_skills: [],
          matched_weight: 0
        });
      }
      const rec = recommendedTalentsMap.get(talentId);
      rec.matched_skills.push(skillInfo.skill_name);
      rec.matched_weight += weight;
    }
  }
  if (thisRequirementCovered) coveredWeight += weight;
}

const adequacyScore = totalWeight > 0 ? Math.round((coveredWeight / totalWeight) * 1000) / 10 : 0;

const recommendedTalents = [];
for (const [talentId, rec] of recommendedTalentsMap.entries()) {
  const skillFitPct = totalWeight > 0 ? Math.round((rec.matched_weight / totalWeight) * 1000) / 10 : 0;
  recommendedTalents.push({
    talent_id: rec.talent_id,
    name: rec.name,
    skill_fit_pct: skillFitPct,
    matched_skills: rec.matched_skills
  });
}

const actions = [];
if (totalWeight > coveredWeight) {
  actions.push({ type: 'recruitment', message: 'Certaines compétences requises ne sont pas couvertes : envisager un recrutement ciblé.' });
} else if (totalWeight > 0 && adequacyScore < 80) {
  actions.push({ type: 'training', message: 'Toutes les compétences sont présentes mais le niveau est limite : envisager une formation.' });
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

// Pour l'écriture Postgres (table talent_matching_results)
const gapDetected = totalWeight > coveredWeight;

// Objet uniquement sérialisable en JSON (pas d'undefined, pas de Map/Set)
const payload = {
  project_id: projectId || null,
  adequacy_score: adequacyScore,
  gap_detected: gapDetected,
  recommended_talents: recommendedTalents,
  actions
};

// Une seule sortie : le nœud "Respond to Webhook" doit envoyer CET objet (sans champ Response Body personnalisé)
return [{ json: payload }];
