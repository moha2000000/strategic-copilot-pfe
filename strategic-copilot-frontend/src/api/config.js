/**
 * Configuration API — backend n8n (webhooks).
 * Une seule source de vérité pour l’URL de base et les paths.
 */

export const API_BASE = import.meta.env.VITE_API_BASE_URL?.trim() || "";

export const WEBHOOK_PATHS = {
  viability: "/webhook/pfe-project-viability",
  details: "/webhook/pfe-project-details",
  talents: "/webhook/pfe-project-talents",
  risks: "/webhook/pfe-project-risks",
  whatIf: "/webhook/pfe-project-what-if",
};

/** IDs de projets par défaut (alignés avec pfe-seed-data.sql — 5 projets). */
export const DEFAULT_PROJECT_IDS = [
  "a0000000-0000-0000-0000-000000000001",
  "a0000000-0000-0000-0000-000000000002",
  "a0000000-0000-0000-0000-000000000003",
  "a0000000-0000-0000-0000-000000000004",
  "a0000000-0000-0000-0000-000000000005",
];

export function hasApiConfig() {
  return Boolean(API_BASE);
}
