export default function AgentContributions({ contributions }) {
  if (!contributions || contributions.length === 0) {
    return (
      <p className="text-sm text-gray-400">Aucune contribution agent disponible.</p>
    );
  }

  return (
    <ul className="space-y-2">
      {contributions.map((item, index) => (
        <li key={index} className="flex flex-wrap gap-2 text-sm">
          <span className="font-medium text-gray-700 min-w-[140px] sm:min-w-[180px]">
            {item.agent}
          </span>
          <span className="text-gray-500">→</span>
          <span className="text-gray-600">{item.contribution}</span>
        </li>
      ))}
    </ul>
  );
}
