/**
 * PFE — Tests de tous les workflows n8n (un seul fichier)
 *
 * Usage :
 *   node pfe-test-workflows.js [workflow] [project_id]
 *
 * workflow : viability | details | talents | risks | what-if | all (défaut: all)
 * project_id : UUID du projet (défaut: a0000000-0000-0000-0000-000000000001)
 *
 * Exemples :
 *   node pfe-test-workflows.js
 *   node pfe-test-workflows.js all
 *   node pfe-test-workflows.js viability a0000000-0000-0000-0000-000000000001
 *   node pfe-test-workflows.js what-if a0000000-0000-0000-0000-000000000001
 */
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
try {
  const dotenv = await import("dotenv");
  dotenv.config({ path: join(__dirname, ".env") });
} catch (_) {}

const DEFAULT_PROJECT_ID = "a0000000-0000-0000-0000-000000000001";
const REQUEST_TIMEOUT_MS = 60000;

const ENV_KEYS = {
  viability: "N8N_PFE_VIABILITY_URL",
  details: "N8N_PFE_WF_Project_Analysis",
  talents: "N8N_PFE_TALENT_MATCHING_URL",
  risks: "N8N_PFE_RISKS_URL",
  whatif: "N8N_PFE_WHAT_IF_URL",
};

function getUrl(key) {
  const url = (process.env[ENV_KEYS[key]] || "").trim().split(/\s/)[0];
  return url || null;
}

async function fetchGet(url, projectId) {
  const u = new URL(url);
  if (projectId) u.searchParams.set("project_id", projectId);
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const res = await fetch(u.toString(), { method: "GET", signal: controller.signal });
  clearTimeout(t);
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text}`);
  if (!text.trim()) return {};
  try {
    const data = JSON.parse(text);
    if (data && typeof data.__responseBody === "string") {
      try {
        return JSON.parse(data.__responseBody);
      } catch {
        return data;
      }
    }
    return data;
  } catch {
    return { raw: text };
  }
}

async function fetchPost(url, body) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: controller.signal,
  });
  clearTimeout(t);
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text}`);
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

async function testViability(projectId) {
  const url = getUrl("viability");
  if (!url) {
    console.error("Définissez N8N_PFE_VIABILITY_URL dans .env");
    return;
  }
  console.log("\n--- Viabilité (GET) ---");
  const data = await fetchGet(url, projectId);
  console.log(JSON.stringify(data, null, 2));
}

async function testDetails(projectId) {
  const url = getUrl("details");
  if (!url) {
    console.error("Définissez N8N_PFE_WF_Project_Analysis dans .env");
    return;
  }
  console.log("\n--- Détails projet (GET) ---");
  const data = await fetchGet(url, projectId);
  console.log(JSON.stringify(data, null, 2));
}

async function testTalents(projectId) {
  const url = getUrl("talents");
  if (!url) {
    console.error("Définissez N8N_PFE_TALENT_MATCHING_URL dans .env");
    return;
  }
  console.log("\n--- Talents / matching (GET) ---");
  const data = await fetchGet(url, projectId);
  console.log(JSON.stringify(data, null, 2));
}

async function testRisks(projectId) {
  const url = getUrl("risks");
  if (!url) {
    console.error("Définissez N8N_PFE_RISKS_URL dans .env");
    return;
  }
  console.log("\n--- Risques (GET) ---");
  const data = await fetchGet(url, projectId);
  console.log(JSON.stringify(data, null, 2));
}

async function testWhatIf(projectId) {
  const url = getUrl("whatif");
  if (!url) {
    console.error("Définissez N8N_PFE_WHAT_IF_URL dans .env");
    return;
  }
  console.log("\n--- What-If (POST) ---");
  const data = await fetchPost(url, {
    project_id: projectId,
    modifications: { allocation_pct: 30 },
  });
  console.log(JSON.stringify(data, null, 2));
}

async function run(workflow, projectId) {
  const id = projectId || DEFAULT_PROJECT_ID;
  console.log(`Workflow: ${workflow}, project_id: ${id}`);

  switch (workflow) {
    case "viability":
      await testViability(id);
      break;
    case "details":
      await testDetails(id);
      break;
    case "talents":
      await testTalents(id);
      break;
    case "risks":
      await testRisks(id);
      break;
    case "what-if":
    case "whatif":
      await testWhatIf(id);
      break;
    case "all":
      await testViability(id);
      await testDetails(id);
      await testTalents(id);
      await testRisks(id);
      await testWhatIf(id);
      break;
    default:
      console.error("Workflow inconnu. Utilisez: viability | details | talents | risks | what-if | all");
      process.exit(1);
  }
}

const workflow = (process.argv[2] || "all").toLowerCase();
const projectId = process.argv[3] || DEFAULT_PROJECT_ID;

run(workflow, projectId).catch((err) => {
  console.error("Erreur:", err.message);
  process.exit(1);
});
