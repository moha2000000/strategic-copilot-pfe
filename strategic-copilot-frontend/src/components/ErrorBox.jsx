/**
 * Bloc d’erreur avec message et action optionnelle (ex. Réessayer).
 */
export default function ErrorBox({ message, onRetry, retryLabel = "Réessayer" }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
      <p className="text-sm font-medium text-red-800">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
