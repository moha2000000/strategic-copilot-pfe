// =============================================================================
// PFE - WF_What_If — Code 2 (nœud Code n8n)
// =============================================================================
// Reçoit 2 items du Merge : [0] = Postgres "score avant", [1] = sortie Orchestrator "score après".
// Calcule delta et impact_explained, renvoie un item pour Respond to Webhook.
// =============================================================================

const items = $input.all();
if (items.length < 2) {
  throw new Error('WF_What_If Code 2: attend 2 items (avant, après).');
}

const beforeRow = items[0].json || {};
const afterRow = items[1].json || {};

let scoreBefore = Number(beforeRow.viability_score);
let scoreAfter = Number(afterRow.viability_score);
if (Number.isNaN(scoreBefore)) scoreBefore = 0;
if (Number.isNaN(scoreAfter)) scoreAfter = scoreBefore; // repli : inchangé si sortie orchestrator invalide
const decisionBefore = (beforeRow.decision || '').trim();
const decisionAfter = (afterRow.decision || '').trim();

const delta = typeof scoreAfter === 'number' && !Number.isNaN(scoreAfter)
  ? (typeof scoreBefore === 'number' && !Number.isNaN(scoreBefore) ? scoreAfter - scoreBefore : scoreAfter)
  : 0;

const fmt = (n) => (typeof n === 'number' && !Number.isNaN(n) ? n.toFixed(2) : '0.00');
let impactExplained = '';
if (delta > 0) {
  impactExplained = `Score en hausse de ${delta.toFixed(2)} (${fmt(scoreBefore)} → ${fmt(scoreAfter)}). Décision : ${decisionBefore} → ${decisionAfter}. Impact positif sur la viabilité.`;
} else if (delta < 0) {
  impactExplained = `Score en baisse de ${Math.abs(delta).toFixed(2)} (${fmt(scoreBefore)} → ${fmt(scoreAfter)}). Décision : ${decisionBefore} → ${decisionAfter}. À surveiller.`;
} else {
  impactExplained = `Score inchangé (${fmt(scoreAfter)}). Décision : ${decisionAfter}.`;
}

return [{
  json: {
    new_score: scoreAfter,
    score_before: scoreBefore,
    delta,
    decision: decisionAfter,
    impact_explained: impactExplained,
  },
}];
