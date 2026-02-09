export default function RiskList({ risks }) {
  if (!risks || risks.length === 0) {
    return <span className="text-gray-400">--</span>;
  }

  const severityStyles = {
    high: "text-red-600",
    medium: "text-orange-600",
    low: "text-yellow-600",
  };

  return (
    <ul className="space-y-1">
      {risks.map((risk, index) => (
        <li key={index} className="flex items-center gap-2">
          <span className={`text-sm font-medium ${severityStyles[risk.severity]}`}>
            ●
          </span>
          <span className="text-sm">{risk.label}</span>
        </li>
      ))}
    </ul>
  );
}
