export default function ViabilityExplanationCard({ breakdown }) {
  if (!breakdown) {
    return (
      <p className="text-sm text-gray-400">Aucun détail de score disponible.</p>
    );
  }

  const { items, final_score, decision_rule } = breakdown;

  return (
    <div className="space-y-3 text-sm">
      {items?.length > 0 && (
        <ul className="space-y-1.5 text-gray-700">
          {items.map((item, i) => (
            <li key={i}>
              <span className="font-medium text-gray-800">{item.name}:</span>{" "}
              <span className="text-gray-600">{item.value}</span>
              <span className="text-gray-500"> (× {item.weight})</span>
            </li>
          ))}
        </ul>
      )}
      {final_score != null && (
        <p className="font-semibold text-gray-800 pt-1 border-t border-gray-200">
          Score final : {final_score}
        </p>
      )}
      {decision_rule && (
        <p className="text-gray-600 text-xs">
          Règle de décision appliquée : {decision_rule}
        </p>
      )}
    </div>
  );
}
