export default function DecisionRationale({ rationale }) {
  if (!rationale) {
    return (
      <p className="text-sm text-gray-400">Aucune justification décisionnelle disponible.</p>
    );
  }

  const { primary_factors, secondary_factors, decision_rule } = rationale;

  return (
    <div className="space-y-3 text-sm">
      {primary_factors && primary_factors.length > 0 && (
        <div>
          <p className="font-medium text-gray-700 mb-1">Facteurs primaires :</p>
          <ul className="list-disc list-inside text-gray-600 space-y-0.5">
            {primary_factors.map((factor, i) => (
              <li key={i}>{factor}</li>
            ))}
          </ul>
        </div>
      )}
      {secondary_factors && secondary_factors.length > 0 && (
        <div>
          <p className="font-medium text-gray-700 mb-1">Facteurs secondaires :</p>
          <ul className="list-disc list-inside text-gray-600 space-y-0.5">
            {secondary_factors.map((factor, i) => (
              <li key={i}>{factor}</li>
            ))}
          </ul>
        </div>
      )}
      {decision_rule && (
        <div className="pt-2 border-t border-gray-200">
          <p className="font-medium text-gray-700 mb-1">Règle de décision :</p>
          <p className="text-gray-600">→ {decision_rule}</p>
        </div>
      )}
    </div>
  );
}
