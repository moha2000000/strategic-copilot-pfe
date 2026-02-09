/**
 * Client HTTP minimal — appels vers le backend n8n.
 * Gestion d’erreurs explicite, support AbortSignal pour annulation.
 */

export class ApiError extends Error {
  constructor(message, { status, statusText, body } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.body = body;
  }
}

/**
 * Construit une URL avec query params.
 */
export function buildUrl(base, path, params = {}) {
  const baseClean = (base || "").replace(/\/$/, "");
  const pathNorm = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${baseClean}${pathNorm}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value != null && value !== "") url.searchParams.set(key, String(value));
  });
  return url.toString();
}

/**
 * GET JSON. Lance ApiError si !res.ok.
 */
export async function get(base, path, params = {}, signal = null) {
  const url = buildUrl(base, path, params);
  const res = await fetch(url, { method: "GET", signal });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(body?.message || body?.error || res.statusText || "Erreur API", {
      status: res.status,
      statusText: res.statusText,
      body,
    });
  }
  return body;
}

/**
 * POST JSON. Lance ApiError si !res.ok.
 */
export async function post(base, path, payload = {}, signal = null) {
  const url = buildUrl(base, path);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(body?.message || body?.error || res.statusText || "Erreur API", {
      status: res.status,
      statusText: res.statusText,
      body,
    });
  }
  return body;
}
