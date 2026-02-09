const severityStyles = {
  Low: "bg-green-100 text-green-700",
  Medium: "bg-orange-100 text-orange-700",
  High: "bg-red-100 text-red-700",
  Faible: "bg-green-100 text-green-700",
  Moyen: "bg-orange-100 text-orange-700",
  Élevé: "bg-red-100 text-red-700",
};

export default function RiskIndicatorsPanel({ indicators }) {
  if (!indicators) {
    return (
      <p className="text-sm text-gray-400">Aucun indicateur de risque avancé.</p>
    );
  }

  const {
    fragility_score,
    fragility_max,
    fragility_severity,
    dependency_risk,
    anxiety_pulse,
  } = indicators;

  const severityClass = severityStyles[fragility_severity] ?? "bg-gray-100 text-gray-600";

  return (
    <div className="space-y-3 text-sm">
      {fragility_score != null && fragility_max != null && (
        <div>
          <p className="text-gray-600 mb-1">
            Score de fragilité (BANI) :{" "}
            <span className="font-semibold text-gray-800">
              {fragility_score} / {fragility_max}
            </span>
            {" → "}
            <span
              className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${severityClass}`}
            >
              {({ High: "Élevé", Medium: "Moyen", Low: "Faible" }[fragility_severity] ?? fragility_severity ?? "—")}
            </span>
          </p>
        </div>
      )}
      {dependency_risk && (
        <p className="text-gray-600">
          <span className="font-medium text-gray-700">Risque de dépendance :</span>{" "}
          {dependency_risk}
        </p>
      )}
      {anxiety_pulse && (
        <p className="text-gray-600">
          <span className="font-medium text-gray-700">Indicateur d’anxiété :</span>{" "}
          {anxiety_pulse}
        </p>
      )}
    </div>
  );
}
