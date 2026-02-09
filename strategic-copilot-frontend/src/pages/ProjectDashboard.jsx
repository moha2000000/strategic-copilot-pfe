import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import DecisionBadge from "../components/DecisionBadge";
import RiskList from "../components/RiskList";
import WhatIfPanel from "../components/WhatIfPanel";
import AgentContributions from "../components/AgentContributions";
import ProjectTalentsTable from "../components/ProjectTalentsTable";
import DecisionRationale from "../components/DecisionRationale";
import ViabilityExplanationCard from "../components/ViabilityExplanationCard";
import AgentScorePanel from "../components/AgentScorePanel";
import RiskIndicatorsPanel from "../components/RiskIndicatorsPanel";
import WhatIfImpactSummary from "../components/WhatIfImpactSummary";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBox from "../components/ErrorBox";
import { getProjectViability, simulateWhatIf } from "../api/projectApi";

export default function ProjectDashboard() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [simulation, setSimulation] = useState(null);
  const [simulationLoading, setSimulationLoading] = useState(false);
  const [simulationError, setSimulationError] = useState(null);

  const loadProject = useCallback(
    async (signal = null) => {
      if (!id) return;
      setError(null);
      setLoading(true);
      try {
        const result = await getProjectViability(id, signal);
        setData(result);
      } catch (err) {
        setError(err?.message || "Impossible de charger l’analyse projet.");
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadProject(controller.signal);
    return () => controller.abort();
  }, [loadProject]);

  function handleSimulate(allocation) {
    if (!id) return;
    setSimulationError(null);
    setSimulation(null);
    setSimulationLoading(true);
    simulateWhatIf(id, { allocation_pct: Number(allocation) })
      .then(setSimulation)
      .catch((err) => setSimulationError(err?.message || "Erreur simulation What-If."))
      .finally(() => setSimulationLoading(false));
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner label="Chargement de l’analyse projet…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link to="/projects" className="text-sm text-indigo-600 hover:text-indigo-700">
          ← Projets
        </Link>
        <div className="mt-4">
          <ErrorBox message={error} onRetry={() => loadProject()} retryLabel="Réessayer" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6 flex items-center gap-4">
          <Link to="/projects" className="text-sm text-indigo-600 hover:text-indigo-700">
            ← Projets
          </Link>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">
            Projet {id}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard title="Score de viabilité" value={data.viability_score} />
          <StatCard
            title="Décision"
            value={<DecisionBadge decision={data.decision} />}
          />
          <StatCard title="Risques" value={<RiskList risks={data.risks} />} />
        </div>

        <div className="mt-6 rounded-xl border p-4 bg-white">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            Détail du score de viabilité
          </h2>
          <ViabilityExplanationCard breakdown={data.viability_breakdown} />
        </div>

        <div className="mt-6 rounded-xl border p-4 bg-white">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            Indicateurs de risque
          </h2>
          <RiskIndicatorsPanel indicators={data.risk_indicators} />
        </div>

        <p className="mt-4 text-xs sm:text-sm text-gray-500 max-w-3xl leading-relaxed">
          Ce tableau de bord présente l’analyse projet assistée par IA.
          Toutes les décisions sont calculées par le système d’agents côté backend.
          Le frontend se limite strictement à la visualisation et au déclenchement des simulations.
        </p>

        <div className="mt-8 rounded-xl border p-4 bg-white">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            Contributions des agents
          </h2>
          <AgentContributions contributions={data.agent_contributions} />
        </div>

        <div className="mt-6 rounded-xl border p-4 bg-white">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            Sorties des agents
          </h2>
          <AgentScorePanel agentScores={data.agent_scores} />
        </div>

        <div className="mt-6 rounded-xl border p-4 bg-white">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            Justification de la décision
          </h2>
          <DecisionRationale rationale={data.decision_rationale} />
        </div>

        <div className="mt-6 rounded-xl border p-4 bg-white">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            Talents impactant ce projet
          </h2>
          <ProjectTalentsTable talents={data.talents_on_project} />
        </div>

        <div className="mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WhatIfPanel
              onSimulate={handleSimulate}
              disabled={simulationLoading}
              loading={simulationLoading}
            />

            <div className="rounded-xl border p-4 bg-green-50 min-h-[120px]">
              {simulationError && (
                <ErrorBox
                  message={simulationError}
                  onRetry={() => handleSimulate(20)}
                  retryLabel="Réessayer la simulation"
                />
              )}
              {simulationLoading && (
                <LoadingSpinner label="Simulation en cours…" />
              )}
              {!simulationError && !simulationLoading && simulation && (
                <>
                  <p className="text-sm text-gray-600">Nouveau score de viabilité</p>
                  <p className="text-2xl font-semibold mt-1">{simulation.new_score}</p>
                  <p className="text-sm mt-2">{simulation.impact}</p>
                  <WhatIfImpactSummary
                    simulation={simulation}
                    decisionBefore={data.decision}
                  />
                </>
              )}
              {!simulationError && !simulationLoading && !simulation && (
                <p className="text-sm text-gray-500">
                  Ajustez le curseur et cliquez sur « Simuler » pour voir l’impact.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
