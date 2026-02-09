export default function AgentScorePanel({ agentScores }) {
  if (!agentScores || agentScores.length === 0) {
    return (
      <p className="text-sm text-gray-400">Aucun score agent disponible.</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left min-w-[260px]">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-3 py-2 font-medium rounded-tl-lg">Agent</th>
            <th className="px-3 py-2 font-medium">Score</th>
            <th className="px-3 py-2 font-medium rounded-tr-lg">Alertes</th>
          </tr>
        </thead>
        <tbody className="divide-y border border-t-0">
          {agentScores.map((row, i) => (
            <tr key={i} className="hover:bg-gray-50">
              <td className="px-3 py-2 font-medium text-gray-800">{row.agent}</td>
              <td className="px-3 py-2 text-gray-700 font-semibold">{row.score}</td>
              <td className="px-3 py-2 text-gray-600">{row.alert ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
