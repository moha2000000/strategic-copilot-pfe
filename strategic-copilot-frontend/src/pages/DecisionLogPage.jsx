import DecisionBadge from "../components/DecisionBadge";

const mockDecisions = [
  { id: "1", date: "2025-02-05", project: "Projet Alpha", score: 6.8, decision: "Adjust", reason: "Surcharge + skills gap détectés par les agents." },
  { id: "2", date: "2025-02-04", project: "Projet Beta", score: 8.2, decision: "Continue", reason: "Aucun signal faible." },
  { id: "3", date: "2025-02-03", project: "Projet Gamma", score: 3.2, decision: "Stop", reason: "Risques critiques identifiés par l’orchestrateur." },
];

export default function DecisionLogPage() {
  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="page-title text-gray-900">
            Journal des décisions
          </h1>
          <p className="page-subtitle max-w-2xl">
            Historique des décisions — traçabilité et explicabilité IA (Strategic Orchestrator).
          </p>
        </div>

        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
            Décisions récentes
          </h2>
          <div className="space-y-4">
            {mockDecisions.map((d) => (
              <article
                key={d.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 mb-3">
                  <time dateTime={d.date} className="font-medium text-gray-600">
                    {d.date}
                  </time>
                  <span className="text-gray-300">•</span>
                  <span className="font-semibold text-gray-900">{d.project}</span>
                  <span className="text-gray-300">•</span>
                  <span className="text-gray-600">Score {d.score}/10</span>
                  <span className="ml-auto">
                    <DecisionBadge decision={d.decision} />
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{d.reason}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
