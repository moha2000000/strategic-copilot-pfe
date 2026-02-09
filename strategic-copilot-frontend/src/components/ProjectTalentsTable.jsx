export default function ProjectTalentsTable({ talents }) {
  if (!talents || talents.length === 0) {
    return (
      <p className="text-sm text-gray-400">Aucun talent assigné à ce projet.</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left min-w-[280px]">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-3 py-2 font-medium rounded-tl-lg">Nom</th>
            <th className="px-3 py-2 font-medium">Compétence clé</th>
            <th className="px-3 py-2 font-medium">Charge</th>
            <th className="px-3 py-2 font-medium rounded-tr-lg">Alerte</th>
          </tr>
        </thead>
        <tbody className="divide-y border border-t-0 rounded-b-lg">
          {talents.map((t, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className="px-3 py-2 font-medium text-gray-800">{t.name}</td>
              <td className="px-3 py-2 text-gray-600">{t.skill}</td>
              <td className="px-3 py-2 text-gray-600">{t.load}</td>
              <td className="px-3 py-2">
                {t.alert ? (
                  <span className="text-orange-600 text-xs font-medium">{t.alert}</span>
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
