export default function StrategicSummary({ projects, systemicRisk }) {
  if (!projects || projects.length === 0) return null;

  const stop = projects.filter((p) => p.decision === "Stop").length;
  const adjust = projects.filter((p) => p.decision === "Adjust").length;
  const continueCount = projects.filter((p) => p.decision === "Continue").length;

  const items = [];
  if (stop > 0) items.push({ label: "projet(s) à haut risque", count: stop, color: "text-red-700", bg: "bg-red-50" });
  if (adjust > 0) items.push({ label: "projet(s) à ajuster", count: adjust, color: "text-orange-700", bg: "bg-orange-50" });
  if (continueCount > 0) items.push({ label: "projet(s) viables", count: continueCount, color: "text-green-700", bg: "bg-green-50" });

  if (items.length === 0 && !systemicRisk) return null;

  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/80 p-5 mb-8 shadow-sm">
      <h2 className="text-sm font-semibold text-gray-800 mb-4">Vue d’ensemble du portefeuille</h2>
      {items.length > 0 && (
        <ul className="text-sm space-y-2 mb-4">
          {items.map((item, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-semibold text-sm ${item.bg} ${item.color}`}>
                {item.count}
              </span>
              <span className={item.color}>{item.label}</span>
            </li>
          ))}
        </ul>
      )}
      {systemicRisk && (
        <p className="text-sm text-gray-700 pt-4 border-t border-indigo-200/80">
          <span className="font-semibold text-gray-800">Risque systémique principal :</span>{" "}
          {systemicRisk}
        </p>
      )}
    </div>
  );
}
