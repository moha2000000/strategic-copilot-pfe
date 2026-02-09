// =============================================================================
// PFE - WF_What_If — Code 1 (nœud Code n8n)
// =============================================================================
// Lit le body POST du Webhook : project_id, modifications.
// n8n peut mettre le body en item.json directement ou dans item.json.body.
// Sortie : un seul item { project_id, modifications } pour Postgres et Execute Sub-workflow.
// =============================================================================

const item = $input.first();
const raw = (item && item.json) ? item.json : {};
// Body : top-level, ou nested (raw.body / raw.data / raw.payload), ou chaîne JSON
let body = raw;
for (const key of ['body', 'data', 'payload']) {
  if (raw[key] == null) continue;
  if (typeof raw[key] === 'object') { body = raw[key]; break; }
  if (typeof raw[key] === 'string') {
    try { body = JSON.parse(raw[key]); break; } catch (_) {}
  }
}

let projectId = (body.project_id != null) ? String(body.project_id).trim() : '';
// Repli : query.project_id (si passé en query string)
if (!projectId && raw.query && raw.query.project_id) {
  projectId = String(raw.query.project_id).trim();
}
const modifications = body.modifications != null ? body.modifications : {};

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
if (!projectId || !uuidRegex.test(projectId)) {
  throw new Error('WF_What_If: body.project_id manquant ou invalide (UUID attendu).');
}

return [{ json: { project_id: projectId, modifications } }];
