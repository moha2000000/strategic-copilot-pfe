import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import DecisionBadge from "../components/DecisionBadge";
import StrategicSummary from "../components/StrategicSummary";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBox from "../components/ErrorBox";
import { getPortfolioOverview, DEFAULT_PROJECT_IDS, hasApiConfig } from "../api/projectApi";

export default function PortfolioDashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      if (!hasApiConfig()) {
        setProjects(
          DEFAULT_PROJECT_IDS.map((id) => ({
            id,
            name: `Projet ${id.slice(0, 8)}…`,
            score: 0,
            decision: "Adjust",
          }))
        );
        return;
      }
      const data = await getPortfolioOverview(DEFAULT_PROJECT_IDS);
      setProjects(data);
    } catch (err) {
      setError(err?.message || "Impossible de charger le portefeuille.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <LoadingSpinner label="Chargement du portefeuille…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8">
        <ErrorBox message={error} onRetry={load} retryLabel="Réessayer" />
      </div>
    );
  }

  const systemicRisk =
    projects.some((p) => p.decision === "Stop") ||
    projects.some((p) => p.decision === "Adjust")
      ? "Risques projet et surcharge à surveiller (voir détail par projet)."
      : null;

  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="page-title text-gray-900">
            Tableau de bord
          </h1>
          <p className="page-subtitle max-w-2xl">
            Vue Direction — alignement projets / stratégie. Données issues du backend n8n.
          </p>
        </div>

        <StrategicSummary projects={projects} systemicRisk={systemicRisk} />

        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
            Portefeuille projets
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200 block text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                      {project.name}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Score : <span className="font-semibold text-gray-700">{project.score}</span>/10
                    </p>
                  </div>
                  <svg className="w-5 h-5 text-gray-400 shrink-0 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <div className="mt-4">
                  <DecisionBadge decision={project.decision} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
