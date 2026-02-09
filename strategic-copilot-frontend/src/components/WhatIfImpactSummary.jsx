const decisionLabels = { Continue: "Continuer", Adjust: "Ajuster", Stop: "Arrêter" };
const decisionLabel = (d) => (d ? (decisionLabels[d] ?? d) : "");

export default function WhatIfImpactSummary({ simulation, decisionBefore }) {
  if (!simulation) return null;

  const summary = simulation.impact_summary;
  const breakdown = simulation.impact_breakdown;
  const newDecision = simulation.new_decision;
  const before = simulation.decision_before ?? decisionBefore;
  const after = simulation.decision_after ?? newDecision;
  const mainImpacts = simulation.main_impacts;

  return (
    <div className="mt-3 pt-3 border-t border-green-200 space-y-3">
      <p className="text-xs font-semibold text-gray-700">Impact What-If</p>

      {/* Before / After score + decision */}
      {(summary?.score_before != null || summary?.score_after != null) && (
        <div className="text-sm">
          <p className="text-gray-600">
            <span className="font-medium">Avant :</span>{" "}
            <span className="line-through">{summary.score_before}</span>
            {before && ` → ${decisionLabel(before)}`}
          </p>
          <p className="text-gray-700 mt-1">
            <span className="font-medium">Après :</span>{" "}
            <span className="font-semibold text-green-700">{summary?.score_after ?? simulation.new_score}</span>
            {after && ` → ${decisionLabel(after)}`}
          </p>
        </div>
      )}

      {/* Main impacts */}
      {mainImpacts?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-600 mb-1">Impacts principaux :</p>
          <ul className="text-sm text-green-700 space-y-0.5">
            {mainImpacts.map((impact, i) => (
              <li key={i}>+ {impact}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Decision changed */}
      {before && after && before !== after && (
        <p className="text-sm font-medium text-gray-700">
          Décision modifiée : {decisionLabel(before)} → <span className="text-green-700">{decisionLabel(after)}</span>
        </p>
      )}

      {/* Impact breakdown par agent */}
      {breakdown?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-600 mb-2">Par agent</p>
          <ul className="text-sm text-gray-700 space-y-1">
            {breakdown.map((item, i) => (
              <li key={i}>
                <span className="font-medium text-gray-700">{item.agent}</span>
                {" → "}
                <span className="text-green-700">{item.impact}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!summary && !breakdown?.length && !newDecision && !mainImpacts?.length && (
        <p className="text-sm text-gray-600">{simulation.impact}</p>
      )}
    </div>
  );
}
