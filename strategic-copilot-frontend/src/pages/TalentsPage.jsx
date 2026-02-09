import { useEffect, useState, useCallback } from "react";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBox from "../components/ErrorBox";
import {
  getProjectTalents,
  DEFAULT_PROJECT_IDS,
  hasApiConfig,
} from "../api/projectApi";

export default function TalentsPage() {
  const [projectId, setProjectId] = useState(DEFAULT_PROJECT_IDS[0] || "");
  const [talents, setTalents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (signal = null) => {
      if (!projectId) return;
      setError(null);
      setLoading(true);
      try {
        if (!hasApiConfig()) {
          setTalents([]);
          return;
        }
        const data = await getProjectTalents(projectId, signal);
        setTalents(data);
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Impossible de charger les talents.");
      } finally {
        setLoading(false);
      }
    },
    [projectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  if (!hasApiConfig()) {
    return (
      <div className="w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <h1 className="page-title text-gray-900">Talents & compétences</h1>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <p className="text-sm text-amber-800">
              Configurez <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">VITE_API_BASE_URL</code> dans
              un fichier <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">.env</code> à la racine du
              projet pour charger les données depuis le backend n8n.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="page-title text-gray-900">
            Talents & compétences
          </h1>
          <p className="page-subtitle max-w-2xl">
            Vue Talent Matching Agent — par projet. Sélectionnez un projet pour afficher les talents recommandés.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label htmlFor="project-select" className="text-sm font-medium text-gray-700">
            Projet
          </label>
          <select
            id="project-select"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
          >
            {DEFAULT_PROJECT_IDS.map((id) => (
              <option key={id} value={id}>
                Projet {id.slice(0, 8)}…
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorBox message={error} onRetry={() => load()} retryLabel="Réessayer" />
          </div>
        )}

        {loading && (
          <div className="flex min-h-[30vh] items-center justify-center">
            <LoadingSpinner label="Chargement des talents…" />
          </div>
        )}

        {!loading && !error && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
              Talents recommandés
            </h2>
            <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50/80 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-4 font-semibold text-gray-700">Nom</th>
                    <th className="px-5 py-4 font-semibold text-gray-700">Compétences</th>
                    <th className="px-5 py-4 font-semibold text-gray-700">Charge</th>
                    <th className="px-5 py-4 font-semibold text-gray-700">Alerte</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {talents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-12 text-center text-gray-500">
                        Aucun talent recommandé pour ce projet.
                      </td>
                    </tr>
                  ) : (
                    talents.map((t) => (
                      <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-4 font-medium text-gray-900">{t.name}</td>
                        <td className="px-5 py-4 text-gray-600">{t.skills}</td>
                        <td className="px-5 py-4 text-gray-600">{t.load}</td>
                        <td className="px-5 py-4">
                          {t.alert ? (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                              {t.alert}
                            </span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
