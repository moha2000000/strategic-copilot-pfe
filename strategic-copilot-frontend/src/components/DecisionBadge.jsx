export default function DecisionBadge({ decision }) {
  const styles = {
    Continue: "bg-green-100 text-green-700",
    Adjust: "bg-orange-100 text-orange-700",
    Stop: "bg-red-100 text-red-700",
  };

  const labels = { Continue: "Continuer", Adjust: "Ajuster", Stop: "Arrêter" };
  const label = decision ? (labels[decision] ?? decision) : "--";

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
        styles[decision] || "bg-gray-100 text-gray-500"
      }`}
    >
      {label}
    </span>
  );
}
