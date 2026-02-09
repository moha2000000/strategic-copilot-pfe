export default function StatCard({ title, value }) {
  return (
    <div className="rounded-xl border p-4 bg-white h-full">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-semibold mt-2">{value}</p>
    </div>
  );
}
