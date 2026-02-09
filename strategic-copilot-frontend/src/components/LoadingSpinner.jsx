export default function LoadingSpinner({ label = "Chargement…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-gray-500">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600"
        aria-hidden
      />
      <p className="text-sm">{label}</p>
    </div>
  );
}
